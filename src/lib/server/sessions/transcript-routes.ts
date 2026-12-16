// Layer 2, server. The /api/transcript endpoint. A route module may export only its verbs, so
// everything the request does is here and src/routes/api/(sessions)/transcript/+server.ts is the
// one line that joins them, the pattern lib/server/content/docs.ts already holds.
//
// The path read is never the request's. The id names a session the last published `sessions`
// payload holds, and the path and the tool come off that record, so the page can ask for a session
// it can already see and for nothing else. An `agent` beside the id names one subagent that record
// lists, by the agent's id there: a Claude agent's own transcript is the file its agent id names
// beside the session's (stores/background.ts `agentFile`), and a Codex agent's is the rollout of
// the Codex session record whose id is the agent's thread id. An agent the record does not list,
// one whose agent id is empty and one whose transcript is not there are refused as an unknown
// session is. A read, so it is same-origin and carries no write token.

import { existsSync, statSync } from 'node:fs';
import { json } from '@sveltejs/kit';
import { agentFile } from './stores/background.ts';
import {
    readTurns,
    renderTurns,
    type TurnsAnswer,
    type TurnsAsk,
    type TurnsRead
} from './stores/turns.ts';
import { words } from '../core/words.ts';
import type { SessionAgent, SessionRecord, SessionTool, Turn } from '../../data/model/index.ts';

/**
 * How many turns a read of a file's end answers with. A session that has run all day holds
 * thousands, and the page draws the tail of the conversation, so a first read takes only the end of
 * the file (`FIRST_READ_BYTES`) and keeps its last turns; sending more costs the wire and the
 * client's memory for turns the reader may never scroll back to, and a reader who does gets the
 * turns before those by a read before the `head` byte it answered, kept to the same count. The
 * turns of one line stay together, since a read can start only at a line, so an answer may hold a
 * few more. The offset a first read answers is the end of the last whole line it read, so a line
 * still being written reaches the next read whole. A later read asks from a byte offset and is not
 * capped, since it carries only what was appended since.
 */
export const FIRST_READ_TURNS = 200;

/**
 * How far before its end a read of a file's end starts, so what it takes is the tail of the file
 * whatever its size, widened only while the tail holds no turn: the distance doubles then, and a
 * file with no turn at all is read to its head. `MAX_FIRST_READ_BYTES` of cache.ts is a separate
 * limit, the most the scan folds of a file, which leaves a larger part to its background pass.
 */
const FIRST_READ_BYTES = 32 * 1024 * 1024;

export type TranscriptOptions = {
    /**
     * The session record a read is about, from the last published `sessions` payload. Defaulted to
     * Tests and the route pass the source they own.
     */
    recordFor?: (id: string) => SessionRecord | null;
    /** The live session whose process has this id, from the same payload, or null for none. */
    recordOfPid?: (pid: number) => SessionRecord | null;
    /** The text catalog the export's headings are worded from; an export without one is refused. */
    catalogFor?: () => Record<string, string>;
};

/** What every answer of this route carries besides its type: nothing of it is cached. */
const NO_STORE = { 'cache-control': 'no-store' };

/** The characters of an agent id Claude Code names a subagent's transcript file with. */
const CLAUDE_AGENT_ID = /^[A-Za-z0-9_-]+$/;

/**
 * The address another Claude session on this machine sends a message from: its socket, which
 * Claude Code names by the sending process's id.
 */
const PEER_SOCKET = /^uds:.*\/(\d+)\.sock$/;

/** How a read finds the records it names: a session by its id, a live session by its process. */
type Lookup = {
    recordFor: (id: string) => SessionRecord | null;
    recordOfPid: (pid: number) => SessionRecord | null;
};

/**
 * The record of the session a message came from: the one of that id, or for a socket address the
 * live session of that process that had started by the message's time, so a process id a later
 * session took over names no sender.
 */
function senderRecord(lookup: Lookup, from: string, at: string | null): SessionRecord | null {
    const held = lookup.recordFor(from);
    if (held !== null) return held;
    const pid = PEER_SOCKET.exec(from)?.[1];
    if (pid === undefined) return null;
    const live = lookup.recordOfPid(Number(pid));
    const started = live?.started == null ? Number.NaN : Date.parse(live.started);
    const sent = at === null ? Number.NaN : Date.parse(at);
    return live !== null && started <= sent ? live : null;
}

/**
 * The transcript one request reads: its file, the tool that wrote it, and what its messages are
 * read by: whether it is a subagent's own, which opens with its brief, the agent ids of the
 * session's subagents, whose messages are hand-backs, and the title of the session a message came
 * from.
 */
type Source = Required<Pick<TurnsAsk, 'agent' | 'agents' | 'titleOf'>> & {
    path: string;
    tool: SessionTool;
};

/** The read of a transcript that `record` is about: its file, or the file of one of its agents. */
function sourceOf(
    record: SessionRecord,
    path: string,
    tool: SessionTool,
    agent: boolean,
    lookup: Lookup
): Source {
    const agents = new Set(record.agents.flatMap((one) => (one.agentId ? [one.agentId] : [])));
    const titleOf = (from: string, at: string | null): string | null => {
        const title = senderRecord(lookup, from, at)?.title ?? '';
        return title === '' ? null : title;
    };
    return { path, tool, agent, agents, titleOf };
}

/**
 * The transcript of the agent `agent` of `record`, or null when the record lists no such agent,
 * its agent id is empty, or its transcript is not there. The path comes off the record, or off the
 * record of the agent's own Codex rollout, never off the request.
 */
function agentSource(
    record: SessionRecord,
    agent: SessionAgent | undefined,
    lookup: Lookup
): Source | null {
    if (agent === undefined || agent.agentId === '') return null;
    if (record.tool === 'codex') {
        const own = lookup.recordFor(agent.agentId);
        return own?.tool === 'codex' ? sourceOf(own, own.path, own.tool, true, lookup) : null;
    }
    if (!CLAUDE_AGENT_ID.test(agent.agentId)) return null;
    const path = agentFile(record.path, record.id, agent.agentId);
    return existsSync(path) ? sourceOf(record, path, record.tool, true, lookup) : null;
}

/** What a read of `source` asks for beside its bytes. */
function askOf(source: Source): TurnsAsk {
    return { agent: source.agent, agents: source.agents, titleOf: source.titleOf };
}

/** A file's size, or 0 for one that cannot be read, whose read answers nothing. */
function sizeOf(path: string): number {
    try {
        return statSync(path).size;
    } catch {
        return 0;
    }
}

/** The pass of a read that found its turns, and the byte it started at. */
type EndPass = { read: TurnsRead; start: number };

/**
 * The end of a transcript, or of the part of it ahead of the byte `before`: a read that starts
 * `FIRST_READ_BYTES` ahead of that end, or at the file's head when that is nearer, and again from
 * twice as far while it holds no turn and the file holds more, so a tail of one long line still
 * answers with a turn. The answer is the one pass that found a turn, or the pass from the head. A
 * pass starts one byte early, on the end of the line before, and drops what it reads up to the
 * first line feed: a start inside a line loses that line, and a start on a line's first byte loses
 * nothing. A `before` past the file's end ends at the file's end, and a `before` of 0 reads
 * nothing.
 */
async function endPass(source: Source, before?: number): Promise<EndPass> {
    const end = Math.min(sizeOf(source.path), before ?? Number.POSITIVE_INFINITY);
    for (let distance = FIRST_READ_BYTES; ; distance *= 2) {
        const start = Math.max(0, end - distance - 1);
        const how = { ...askOf(source), insideLine: start > 0, until: before };
        const read = await readTurns(source.path, source.tool, start, how);
        if (start === 0 || read.turns.length > 0) return { read, start };
    }
}

/** What a pass answers: the turns it keeps, where a read of older turns goes on, the outcomes. */
type EndKept = Omit<TurnsAnswer, 'offset'> & { head: number };

/**
 * The last `FIRST_READ_TURNS` turns of a pass and every turn that shares a line with them, since
 * the byte of a line is the only place a later read can start. `head` is the line of the oldest
 * turn kept, or 0 when the pass began at the file's head and kept all it read, so nothing older
 * can hold a turn. The outcome of a call among the turns dropped goes in `results` beside the
 * outcomes the pass read for calls it does not hold, so a later read of that call can draw it; a
 * Codex turn has no id and carries its own outcome, so nothing of Codex goes there.
 */
function kept({ read, start }: EndPass): EndKept {
    const { turns, lines } = read;
    let cut = Math.max(0, turns.length - FIRST_READ_TURNS);
    while (cut > 0 && lines[cut - 1] === lines[cut]) cut -= 1;
    const results = { ...read.results };
    for (const { tool } of turns.slice(0, cut)) {
        if (tool !== null && tool.id !== '' && tool.ok !== null) {
            results[tool.id] = { ok: tool.ok, result: tool.result };
        }
    }
    const whole = start === 0 && cut === 0;
    return { turns: turns.slice(cut), head: whole ? 0 : lines[cut], results };
}

/** The turns a pass keeps, rendered: only those, since a render costs far more than a fold. */
async function renderedEnd(pass: EndPass): Promise<EndKept> {
    const end = kept(pass);
    return { ...end, turns: await renderTurns(end.turns) };
}

/** A query's byte: `undefined` when it is empty or left out, NaN when it names no byte. */
function askedByte(asked: string | null): number | undefined {
    if (asked === null || asked === '') return undefined;
    const byte = Number(asked);
    return Number.isInteger(byte) && byte >= 0 ? byte : Number.NaN;
}

/**
 * GET /api/transcript: the turns of one session from the byte offset `from`, or the last turns of
 * its file when no offset is asked, and the offset to ask next, the end of the last whole line
 * read; with `before`, the last turns ahead of that byte, which a reader who scrolled up asks with
 * the `head` the last such read answered. `head` is answered by a read of a file's end alone: a
 * first read answers `turns`, `offset`, `results` and `head`, a read from `from` the first three,
 * and a read before a byte all but `offset`. `before` wins over `from`, and `format=markdown` over
 * both: the whole conversation as a Markdown file to save.
 */
export async function handleTranscript(
    request: Request,
    options: TranscriptOptions = {}
): Promise<Response> {
    const url = new URL(request.url);
    const from = askedByte(url.searchParams.get('from')) ?? 0;
    const before = askedByte(url.searchParams.get('before'));
    if (Number.isNaN(from) || Number.isNaN(before)) {
        const asked = url.searchParams.get(Number.isNaN(from) ? 'from' : 'before');
        return json({ error: `not a byte offset: ${asked}` }, { status: 400, headers: NO_STORE });
    }
    const id = url.searchParams.get('id') ?? '';
    const recordFor = options.recordFor ?? (() => null);
    const lookup = { recordFor, recordOfPid: options.recordOfPid ?? (() => null) };
    const record = recordFor(id);
    if (record === null)
        return json({ error: `no session with the id ${id}` }, { status: 404, headers: NO_STORE });
    const named = url.searchParams.get('agent');
    const agent = named === null ? undefined : record.agents.find((one) => one.id === named);
    const source =
        named === null
            ? sourceOf(record, record.path, record.tool, false, lookup)
            : agentSource(record, agent, lookup);
    if (source === null) {
        return json(
            { error: `no agent transcript of the session ${id}` },
            { status: 404, headers: NO_STORE }
        );
    }
    if (url.searchParams.get('format') === 'markdown') {
        if (options.catalogFor === undefined) throw new Error('an export needs the text catalog');
        return exported(record, agent, source, options.catalogFor());
    }
    if (before !== undefined) {
        const answer = await renderedEnd(await endPass(source, before));
        return json(answer, { headers: NO_STORE });
    }
    if (from > 0) {
        const read = await readTurns(source.path, source.tool, from, askOf(source));
        const { turns, offset, results } = read;
        const rendered = await renderTurns(turns);
        return json({ turns: rendered, offset, results }, { headers: NO_STORE });
    }
    // The offset is the read's own, so the client's append path continues where the read stopped;
    // what is dropped is the oldest turns, which the reader reaches through `head`.
    const pass = await endPass(source);
    const answer = await renderedEnd(pass);
    return json({ ...answer, offset: pass.read.offset }, { headers: NO_STORE });
}

/**
 * The file name an export is offered under: the title's letters and digits, else the id; for an
 * agent's transcript, the agent's description joined after them.
 */
export function exportName(record: SessionRecord, agent?: SessionAgent): string {
    const words = agent === undefined ? record.title : `${record.title} ${agent.description}`;
    const stem = words
        .replace(/[^A-Za-z0-9._-]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 80);
    return `${stem === '' ? record.id : stem}.md`;
}

/**
 * One session's whole conversation as Markdown, in pieces: a heading with the session's facts, then
 * each turn under who said it and when, an assistant turn as the Markdown it was written in, a user
 * turn and a message as a quoted block so its own line breaks stand, a message headed by its
 * sender, and a tool call as one line naming the tool, its result left out.
 * Every heading is worded by the server's one `words` of server/core/words.ts, which throws on a
 * key the catalog lacks. The pieces joined are the text `lines.join('\n')` of the whole file, and
 * the file is those pieces with every run of three or more line feeds cut to two and the end
 * trimmed: `markdownStream` applies both one piece at a time, so no string holds the file. The
 * heading needs nothing of the file, so `read` is called only once it has been asked past.
 */
async function* transcriptPieces(
    record: SessionRecord,
    read: () => Promise<Turn[]>,
    catalog: Record<string, string>
): AsyncGenerator<string> {
    yield [
        `# ${record.title === '' ? record.id : record.title}`,
        '',
        `- ${words(catalog, 'server.export.session', record.id)}`,
        `- ${words(catalog, 'server.export.agent', record.tool)}`,
        `- ${words(catalog, 'server.export.folder', record.cwd ?? '')}`,
        `- ${words(catalog, 'server.export.started', record.started ?? '')}`,
        ''
    ].join('\n');
    for (const turn of await read()) {
        if (turn.role === 'tool' && turn.tool !== null) {
            const state =
                turn.tool.ok === null
                    ? words(catalog, 'server.export.running')
                    : turn.tool.ok
                      ? words(catalog, 'server.export.ok')
                      : words(catalog, 'server.export.error');
            const line = words(
                catalog,
                'server.export.tool',
                turn.tool.name,
                turn.tool.summary,
                state
            );
            yield `\n- ${line}`;
            continue;
        }
        const who = speaker(turn, catalog);
        const body =
            turn.role === 'assistant'
                ? [turn.text]
                : turn.text.split('\n').map((line) => `> ${line}`.trimEnd());
        yield ['', '', `## ${who} ${turn.at ?? ''}`.trimEnd(), '', ...body, ''].join('\n');
    }
}

/** Who said a turn, as its export heading names it, a message by its sender. */
function speaker(turn: Turn, catalog: Record<string, string>): string {
    if (turn.role === 'user') return words(catalog, 'server.export.user');
    if (turn.role !== 'message') return words(catalog, 'server.export.assistant');
    if (turn.from === 'brief') return words(catalog, 'server.export.brief');
    if (turn.from === 'coordinator') return words(catalog, 'server.export.coordinator');
    return words(catalog, 'server.export.peer', turn.from ?? '');
}

/**
 * The file's text from its pieces, a piece at a time. The whitespace at the end of each piece is
 * held back and joined to the next, because a run of line feeds that a piece ends with goes on into
 * the next piece, and the end of the file is trimmed.
 */
async function* markdownStream(pieces: AsyncIterable<string>): AsyncGenerator<string> {
    let held = '';
    for await (const piece of pieces) {
        const text = (held + piece).replace(/\n{3,}/g, '\n\n');
        const kept = text.trimEnd().length;
        held = text.slice(kept);
        if (kept > 0) yield text.slice(0, kept);
    }
    yield '\n';
}

/**
 * The export's answer: the Markdown of the transcript `source` as a file the browser saves,
 * streamed, headed with the session's facts. The first chunk is that heading, so the download
 * starts on the wire before the file is read: a server sends the response head with the first
 * chunk. The next chunk asked for reads the file whole, since a tool call's turn takes the outcome
 * of a result further on and so no turn is final until the read ends. A client that leaves cancels
 * the stream, which ends the read at its next piece, and each export holds its own read, so two
 * presses share nothing. No chunk is queued ahead of the reader (`highWaterMark: 0`), so a body
 * nobody reads reads no file.
 */
function exported(
    record: SessionRecord,
    agent: SessionAgent | undefined,
    source: Source,
    catalog: Record<string, string>
): Response {
    const left = new AbortController();
    const whole = {
        ...askOf(source),
        cap: Number.POSITIVE_INFINITY,
        texts: false,
        signal: left.signal
    };
    const read = async (): Promise<Turn[]> =>
        (await readTurns(source.path, source.tool, 0, whole)).turns;
    const pieces = markdownStream(transcriptPieces(record, read, catalog));
    const encoder = new TextEncoder();
    const body = new ReadableStream<Uint8Array>(
        {
            async pull(controller) {
                const next = await pieces.next();
                if (left.signal.aborted) return;
                if (next.done === true) controller.close();
                else controller.enqueue(encoder.encode(next.value));
            },
            cancel() {
                left.abort();
            }
        },
        { highWaterMark: 0 }
    );
    return new Response(body, {
        status: 200,
        headers: {
            'content-type': 'text/markdown; charset=utf-8',
            'content-disposition': `attachment; filename="${exportName(record, agent)}"`,
            'cache-control': 'no-store'
        }
    });
}
