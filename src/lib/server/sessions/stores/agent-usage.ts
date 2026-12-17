// Layer 2, server. What a Claude subagent spent and edited, read from its own transcript: the
// model it ran, its tokens by kind and their list price, for the Agents section of a session, and
// the files its edit tools wrote, which a session's Changes section counts as the session's own.
//
// An agent's transcript (`<session>/subagents/agent-<agent id>.jsonl`, background.ts `agentFile`)
// grows while the agent works and can run to megabytes, and a sessions watch scans again on every
// change. So the reads of one watch keep, per file, the byte read up to, the sums so far and the
// files edited so far, and a scan reads only the bytes written since, up to the last whole line; a
// line still being written waits for the next scan. A file that shrank, or that is another file at
// the same path, is read again from its start, and so is every file after a restart, since the
// reads live with the watch and the session cache holds none of it.
//
// Claude Code writes one assistant message on as many lines as it has content blocks, each with the
// message's id and its whole usage, so a message counts once, at its first line, and its tool calls
// are read on every line. A file is one of the agent's edits when a tool of fold.ts's `EDIT_TOOLS`
// names it; each path is kept once, with the tool that last wrote it, how often and when, its real
// path and the repository that held it (the nearest folder above it with a `.git`), both read once,
// when it is first written, and the newest MAX_SESSION_FILES are kept, the ones dropped counted by
// their repository. A finished record's agent lists the files of the session's own repository (the
// one its working folder is in), each not on the disk now marked `gone`, and counts those of the
// repository the cap dropped (`filesLeftOut`), so a builder's worktree, another repository and a
// removed worktree's files are none of the session's. Whether a file is on the disk is asked again
// at each scan.
//
// The session's transcript names an agent's id only in the result of its Agent call, so a
// foreground agent still working has none there. Claude Code writes `agent-<agent id>.meta.json`
// beside the agent's transcript when the agent starts, holding the call's id as `toolUseId`, so an
// agent with no id is found by that file. The `subagents/` folder is listed once per scan of a
// record, and the reads of one watch keep what each meta file named, so a scan reads only a meta
// file it has not read; one that did not parse is read again only once its size or its time
// changed.

import { existsSync, readdirSync, statSync } from 'node:fs';
import { dirname, isAbsolute, join } from 'node:path';
import { z } from 'zod';
import type { SessionFile, SessionRecord, SizedAgent } from '../../../data/model/index.ts';
import { MAX_SESSION_FILES } from '../../../data/model/model-sessions.ts';
import { readAs } from '../../../data/shapes/shapes.ts';
import { readJson } from '../../core/json.ts';
import { claudeMessageFields, usageOf } from '../../transcripts/usage.ts';
import { EDIT_TOOLS, SYNTHETIC_MODEL, toolPath, toolUseShape } from '../fold.ts';
import { realFolder } from '../folders.ts';
import { gitRoot } from '../group.ts';
import { inRealFolder, stampShape, textShape, type Acc } from '../record.ts';
import { agentFile, agentsFolder } from './background.ts';
import { messagePrice } from './prices.ts';

/** The message ids last counted, against which a message written on several lines counts once. */
const COUNTED_IDS = 64;

/** A file an agent's edit tools wrote and the repository that held it when it was first written. */
type Edited = {
    file: SessionFile;
    /** The nearest folder above the file's real path with a `.git`, empty for none. */
    repository: string;
};

/** What an agent's transcript says it spent and edited, as far as it has been read. */
type AgentUsage = {
    /** The model of its newest assistant message, null before one names a model. */
    model: string | null;
    /** Its tokens of every kind: input, output, cache reads and cache writes. */
    tokens: number;
    /** The list price of those tokens in dollars, null while a message's model has no price. */
    cost: number | null;
    /** The files its edit tools wrote, the newest first. */
    edited: Edited[];
    /** How many files its edit tools wrote that the cap left out, by the repository of each. */
    left: ReadonlyMap<string, number>;
};

/** What is kept of one agent file between the scans of one watch. */
type Held = {
    ino: number;
    offset: number;
    model: string | null;
    tokens: number;
    cost: number;
    priced: boolean;
    counted: string[];
    /** The files edited so far by the path the call named, the least recently written first. */
    files: Map<string, Edited>;
    /**
     * How many edited files were dropped past MAX_SESSION_FILES, by the repository of each; a
     * dropped file edited again comes back as a new entry and is then counted in both.
     */
    left: Map<string, number>;
};

/** The reader the sums are taken with: every whole line from a byte on, and the bytes consumed. */
export type LineRead = (
    path: string,
    offset: number,
    apply: (record: Record<string, unknown>) => void
) => number;

/** The usages of the agent files one owner reads, a sessions watch or a single read. */
export type AgentUsages = {
    /**
     * What the agent file at `path` says its agent spent and edited, or null when the file is not
     * there.
     */
    of: (path: string) => AgentUsage | null;
    /**
     * The agent ids the meta files of the `subagents/` folder `folder` name, by the id of the
     * Agent call that started each; empty for a folder that is not there.
     */
    links: (folder: string) => ReadonlyMap<string, string>;
};

/** The name of an agent's meta file, its agent id caught. */
const META_NAME = /^agent-(.+)\.meta\.json$/;

/** The one field of an agent's meta file that links it: the id of the Agent call. */
const metaShape = z.object({ toolUseId: z.string().min(1) });

/** What was read of one meta file: the call id it names, or null with the size and time it had. */
type Meta = { call: string } | { call: null; size: number; mtimeMs: number };

/** Read one meta file: the call id it names, or null for a file that does not parse or has none. */
function readMeta(path: string): Meta {
    let size = -1;
    let mtimeMs = -1;
    try {
        ({ size, mtimeMs } = statSync(path));
    } catch {
        return { call: null, size, mtimeMs };
    }
    const call = readAs(metaShape, readJson(path))?.toolUseId ?? null;
    return call === null ? { call, size, mtimeMs } : { call };
}

/** Whether a meta file read before is to be read again: one that did not link and has changed. */
function stale(meta: Meta, path: string): boolean {
    if (meta.call !== null) return false;
    try {
        const { size, mtimeMs } = statSync(path);
        return size !== meta.size || mtimeMs !== meta.mtimeMs;
    } catch {
        return false;
    }
}

/** An assistant line of an agent's transcript, as far as its usage and its tool calls go. */
const assistantShape = z
    .object({
        type: textShape,
        timestamp: stampShape,
        message: z
            .object({
                ...claudeMessageFields,
                content: z.array(toolUseShape).optional().catch(undefined)
            })
            .optional()
            .catch(undefined)
    })
    .catch(() => ({ type: undefined, timestamp: null, message: undefined }));

/** The tool calls of one assistant line. */
type Calls = z.output<typeof toolUseShape>[];

function fresh(ino: number): Held {
    return {
        ino,
        offset: 0,
        model: null,
        tokens: 0,
        cost: 0,
        priced: true,
        counted: [],
        files: new Map(),
        left: new Map()
    };
}

/**
 * Note the files the edit tools of one line wrote: a path met again moves to the newest end with
 * its count raised, and past MAX_SESSION_FILES the least recently written is dropped and counted
 * under its repository in `left`.
 */
function noteEdits(held: Held, calls: Calls, stamp: string | null): void {
    for (const call of calls) {
        const tool = call.name ?? '';
        if (call.type !== 'tool_use' || !EDIT_TOOLS.includes(tool)) continue;
        const path = toolPath(call);
        if (path === undefined) continue;
        let one = held.files.get(path);
        if (one === undefined) {
            const real = inRealFolder(path);
            const repository = isAbsolute(real) ? gitRoot(dirname(real)) : '';
            const file = { path, tool, count: 0, last: null, edited: true, real };
            one = { file, repository };
        }
        held.files.delete(path);
        one.file.tool = tool;
        one.file.count += 1;
        one.file.last = stamp;
        held.files.set(path, one);
        const oldest = held.files.entries().next();
        if (held.files.size > MAX_SESSION_FILES && oldest.done !== true) {
            const [dropped, { repository }] = oldest.value;
            held.files.delete(dropped);
            held.left.set(repository, (held.left.get(repository) ?? 0) + 1);
        }
    }
}

/** Add one line of the agent's transcript to the sums and its edits to the files. */
function take(held: Held, record: Record<string, unknown>): void {
    const line = assistantShape.parse(record);
    if (line.type !== 'assistant' || line.message === undefined) return;
    const message = line.message;
    noteEdits(held, message.content ?? [], line.timestamp);
    const model = message.model ?? '';
    if (model === SYNTHETIC_MODEL) return;
    if (model !== '') held.model = model;
    if (message.usage === null || message.usage === undefined) return;
    const id = message.id ?? '';
    if (id !== '') {
        if (held.counted.includes(id)) return;
        held.counted.push(id);
        if (held.counted.length > COUNTED_IDS) held.counted = held.counted.slice(-COUNTED_IDS);
    }
    const usage = usageOf(null, message);
    held.tokens += usage.input + usage.output + usage.cacheRead + usage.cacheCreation;
    const price = messagePrice(model, {
        input: usage.input,
        output: usage.output,
        cacheRead: usage.cacheRead,
        cacheWrite: usage.cacheCreation,
        cacheWrite1h: usage.cacheCreation1h ?? 0
    });
    if (price === null) held.priced = false;
    else held.cost += price;
}

/**
 * The usages of one owner. `read` folds the whole lines of a file from a byte on and answers the
 * bytes it consumed (transcripts.ts `foldFrom`); it is handed in because that module reads this
 * one.
 */
export function createAgentUsages(read: LineRead): AgentUsages {
    const kept = new Map<string, Held>();
    /** Per `subagents/` folder, what each of its meta files named, by the file's name. */
    const metas = new Map<string, Map<string, Meta>>();
    return {
        links(folder) {
            let names: string[];
            try {
                names = readdirSync(folder);
            } catch {
                metas.delete(folder);
                return new Map();
            }
            const before = metas.get(folder);
            const now = new Map<string, Meta>();
            const found = new Map<string, string>();
            for (const name of names) {
                const agentId = META_NAME.exec(name)?.[1];
                if (agentId === undefined) continue;
                const path = join(folder, name);
                const held = before?.get(name);
                const meta = held === undefined || stale(held, path) ? readMeta(path) : held;
                now.set(name, meta);
                if (meta.call !== null) found.set(meta.call, agentId);
            }
            metas.set(folder, now);
            return found;
        },
        of(path) {
            let size: number;
            let ino: number;
            try {
                ({ size, ino } = statSync(path));
            } catch {
                kept.delete(path);
                return null;
            }
            let held = kept.get(path);
            if (held?.ino !== ino || size < held.offset) held = fresh(ino);
            kept.set(path, held);
            if (size > held.offset) {
                const sums = held;
                const consumed = read(path, held.offset, (record) => take(sums, record));
                held.offset += consumed;
            }
            return {
                model: held.model,
                tokens: held.tokens,
                cost: held.priced && held.tokens > 0 ? held.cost : null,
                edited: [...held.files.values()].reverse(),
                left: held.left
            };
        }
    };
}

/**
 * On a finished Claude record, each subagent whose own transcript is there takes its model, its
 * tokens and its cost from that transcript; the model stays the Agent call's while the transcript
 * names none, and the tokens stay what the call's result reports while the transcript holds no
 * usage. A subagent whose transcript is not there keeps the tokens its call's result reports, and
 * no cost. A subagent the record names no agent id for, a foreground one still working, is found
 * by the meta file that names its call, and its record keeps no agent id.
 *
 * Each such subagent also takes, as `files`, a copy of the files its edit tools wrote that its
 * read found in the session's repository, the nearest folder with a `.git` above the session's
 * working folder, each not on the disk now marked `gone`; one with none takes no `files`. One
 * whose read dropped files of that repository past the cap takes their count as `filesLeftOut`.
 * The files live on the record's agent, never on the accumulator, so the session cache holds none
 * of them.
 */
export function settleAgentUsage(acc: Acc, record: SessionRecord, usages: AgentUsages): void {
    if (acc.tool !== 'claude') return;
    let home: string | null = null;
    let links: ReadonlyMap<string, string> | null = null;
    for (const agent of record.agents) {
        let agentId = agent.agentId;
        if (agentId === '') {
            links ??= usages.links(agentsFolder(acc.path, acc.id));
            agentId = links.get(agent.id) ?? '';
        }
        if (agentId === '') continue;
        const usage = usages.of(agentFile(acc.path, acc.id, agentId));
        if (usage === null) continue;
        const sized: SizedAgent = agent;
        if (usage.model !== null) sized.model = usage.model;
        if (usage.tokens > 0) sized.tokens = usage.tokens;
        if (usage.cost !== null) sized.cost = usage.cost;
        if (usage.edited.length === 0) continue;
        home ??= sessionRepository(acc.cwd);
        const files = ownFiles(usage.edited, home);
        if (files.length > 0) sized.files = files;
        const left = home === '' ? 0 : (usage.left.get(home) ?? 0);
        if (left > 0) sized.filesLeftOut = left;
    }
}

/** The repository a session works in: the nearest folder with a `.git` above its working folder. */
function sessionRepository(cwd: string | null): string {
    return cwd !== null && isAbsolute(cwd) ? gitRoot(realFolder(cwd)) : '';
}

/**
 * Copies of the edited files the repository `home` held, in the order given, each one not on the
 * disk now marked `gone`. Each scan looks for each file again, so a file removed after the agent
 * finished is marked.
 */
function ownFiles(edited: readonly Edited[], home: string): SessionFile[] {
    if (home === '') return [];
    return edited
        .filter((one) => one.repository === home)
        .map((one) => (existsSync(one.file.real) ? { ...one.file } : { ...one.file, gone: true }));
}
