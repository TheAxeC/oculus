// Layer 2, server. The accumulator both folds write into, and the record they both finish into.
//
// A session is one pass over a line-delimited file, so nothing is held but a running total: what
// was said, which tools ran, which files were touched, which subagents were dispatched and what
// the turn cost. The accumulator is JSON-safe on purpose, because the transcript cache stores it
// and resumes the next pass from it (cache.ts), which folds again whatever was cached by another
// version of this code, since its digest is the cache's version.
//
// The caps below, with the cap of a session's files (data/model/model-sessions.ts
// MAX_SESSION_FILES), are what stops a long session growing without bound: they are applied when
// the accumulator is pruned, so the cache entry stays small, and again when the record is finished.

import { basename, dirname, isAbsolute, join } from 'node:path';
import { z } from 'zod';
import { byKey } from '../../data/helpers/guards.ts';
import type {
    SizedAgent,
    SessionCache,
    SessionFile,
    SessionRecord,
    SessionTokens,
    SessionTool,
    SessionTurn,
    TurnUsage
} from '../../data/model/index.ts';
import { MAX_SESSION_FILES, newestFiles } from '../../data/model/model-sessions.ts';
import { messagePrice, type MessageTokens } from './stores/prices.ts';
import { realFolder } from './folders.ts';

/** A file untouched for this long is idle, whatever its last record looks like. */
export const IDLE_AFTER_SECONDS = 30 * 60;
/** A cache creation above this, straight after a read above it, is a bust. */
export const CACHE_BUST_TOKENS = 10000;
/** The newest turns of the Timeline a record keeps, each whole. */
export const MAX_TURNS = 200;
export const MAX_AGENTS = 100;
/** The longest prompt text a Timeline turn keeps, the cap a said turn of a transcript has. */
const PROMPT_CHARS = 20000;
/** The message ids last counted, against which a message written on several lines counts once. */
const COUNTED_IDS = 64;
/** The length the fallback title is cut to. */
export const TITLE_CHARS = 60;
/** The longest first prompt a record carries whole; a longer one is carried as null. */
const FIRST_PROMPT_CHARS = 1000;

/**
 * One turn of the Timeline as a fold builds it: the record's turn with the stamp of its last
 * record, the summed durations it carries, the sum of its messages' prices, and whether each of
 * those messages had a price.
 */
export type AccTurn = Omit<SessionTurn, 'cost'> & {
    last: string | null;
    cost: number;
    priced: boolean;
};

/** The running state of one fold. Everything in it survives JSON.stringify and JSON.parse. */
export type Acc = {
    id: string;
    path: string;
    slug: string;
    tool: SessionTool;
    cwd: string | null;
    /** The working folder of the first record that names one, which the session is listed by. */
    firstCwd: string | null;
    branch: string | null;
    version: string | null;
    permissionMode: string | null;
    entrypoint: string | null;
    model: string | null;
    effort: string | null;
    aiTitle: string | null;
    /** The name the session was started under (`claude --name`), from its `agent-name` record. */
    agentName: string | null;
    firstPrompt: string | null;
    lastPrompt: string;
    started: string | null;
    lastActivity: string | null;
    prompts: number;
    messages: number;
    /** How many records the fold understood. Zero means the state is unknown, not idle. */
    seen: number;
    tokens: SessionTokens;
    cache: SessionCache;
    /** The previous turn's cache read, which is what makes the next creation a bust or not. */
    prevCacheRead: number;
    context: number;
    contextWindow: number | null;
    tools: Record<string, number>;
    files: Record<string, SessionFile>;
    /** How many edited files `prune` has dropped from `files` at the cap, as the oldest. */
    filesLeftOut: number;
    agents: Record<string, SizedAgent>;
    /**
     * The subagents started in the background, by tool-use id, each with the agent id its launch
     * answer named ('' until it names one). A launch answers at once while the subagent works on,
     * so such an agent stays running until its completion notice or its own transcript says more.
     */
    background: Record<string, string>;
    /** The turns of the Timeline, oldest first; the last is the one records fold into. */
    turns: AccTurn[];
    /** The ids of the messages last counted, so a message written on several lines counts once. */
    counted: string[];
    /** Tool-use ids with no result yet, which is what makes a Claude session look busy. */
    pending: Record<string, number>;
    lastKind: string | null;
    lastToolIds: string[];
    /** Codex only: a turn started and neither completed nor aborted since. */
    turnOpen: boolean;
    /**
     * Codex only: the rollout's own `session_meta` has been folded. A forked rollout carries the
     * parent's meta after its own, and the second one must not rename the session.
     */
    metaSeen: boolean;
};

export function newAcc(id: string, path: string, slug: string, tool: SessionTool): Acc {
    return {
        id,
        path,
        slug,
        tool,
        cwd: null,
        firstCwd: null,
        branch: null,
        version: null,
        permissionMode: null,
        entrypoint: null,
        model: null,
        effort: null,
        aiTitle: null,
        agentName: null,
        firstPrompt: null,
        lastPrompt: '',
        started: null,
        lastActivity: null,
        prompts: 0,
        messages: 0,
        seen: 0,
        tokens: { input: 0, output: 0, cacheRead: 0, cacheCreation: 0, thinking: 0 },
        cache: { ttl: null, lastCreation: null, lastRead: null, busts: 0 },
        prevCacheRead: 0,
        context: 0,
        contextWindow: null,
        tools: {},
        files: {},
        filesLeftOut: 0,
        agents: {},
        background: {},
        turns: [],
        counted: [],
        pending: {},
        lastKind: null,
        lastToolIds: [],
        turnOpen: false,
        metaSeen: false
    };
}

const nullableTextShape = z.string().nullable();
const countsShape = z.record(z.string(), z.number());

/**
 * A stored accumulator, as the cache file holds it. Every field is optional, since an entry
 * written before a field existed lacks it and `rehydrate` fills it in; a field that is present
 * has the type `Acc` declares.
 */
export const accShape = z.object({
    id: z.string().optional(),
    path: z.string().optional(),
    slug: z.string().optional(),
    tool: z.enum(['claude', 'codex']).optional(),
    cwd: nullableTextShape.optional(),
    firstCwd: nullableTextShape.optional(),
    branch: nullableTextShape.optional(),
    version: nullableTextShape.optional(),
    permissionMode: nullableTextShape.optional(),
    entrypoint: nullableTextShape.optional(),
    model: nullableTextShape.optional(),
    effort: nullableTextShape.optional(),
    aiTitle: nullableTextShape.optional(),
    agentName: nullableTextShape.optional(),
    firstPrompt: nullableTextShape.optional(),
    lastPrompt: z.string().optional(),
    started: nullableTextShape.optional(),
    lastActivity: nullableTextShape.optional(),
    prompts: z.number().optional(),
    messages: z.number().optional(),
    seen: z.number().optional(),
    tokens: z
        .object({
            input: z.number(),
            output: z.number(),
            cacheRead: z.number(),
            cacheCreation: z.number(),
            thinking: z.number()
        })
        .optional(),
    cache: z
        .object({
            ttl: nullableTextShape,
            lastCreation: nullableTextShape,
            lastRead: nullableTextShape,
            busts: z.number()
        })
        .optional(),
    prevCacheRead: z.number().optional(),
    context: z.number().optional(),
    contextWindow: z.number().nullable().optional(),
    tools: countsShape.optional(),
    files: z
        .record(
            z.string(),
            z.object({
                path: z.string(),
                tool: z.string(),
                count: z.number(),
                last: nullableTextShape,
                edited: z.boolean(),
                real: z.string()
            })
        )
        .optional(),
    filesLeftOut: z.number().optional(),
    agents: z
        .record(
            z.string(),
            z.object({
                id: z.string(),
                description: z.string(),
                subagentType: z.string(),
                model: nullableTextShape,
                started: nullableTextShape,
                ended: nullableTextShape,
                status: z.string(),
                agentId: z.string(),
                tokens: z.number().optional()
            })
        )
        .optional(),
    background: z.record(z.string(), z.string()).optional(),
    turns: z
        .array(
            z.object({
                prompt: nullableTextShape,
                start: nullableTextShape,
                last: nullableTextShape,
                ms: z.number(),
                tools: z.number(),
                files: z.array(z.string()),
                usage: z.array(
                    z.object({
                        model: z.string(),
                        input: z.number(),
                        output: z.number(),
                        cacheRead: z.number(),
                        cacheWrite: z.number(),
                        cacheWrite1h: z.number()
                    })
                ),
                rewrites: z.object({ count: z.number(), tokens: z.number() }),
                cost: z.number(),
                priced: z.boolean()
            })
        )
        .optional(),
    counted: z.array(z.string()).optional(),
    pending: countsShape.optional(),
    lastKind: nullableTextShape.optional(),
    lastToolIds: z.array(z.string()).optional(),
    turnOpen: z.boolean().optional(),
    metaSeen: z.boolean().optional()
}) satisfies z.ZodType<Partial<Acc>>;

/** A text field of a record, read as absent unless it is a string. */
export const textShape = z.string().optional().catch(undefined);

/** The stamp a record carries, or null when it carries none. */
export const stampShape = z.string().min(1).nullable().catch(null);

/**
 * Note the moment: the first stamp seen opens the session and every one moves its last activity.
 */
export function touch(acc: Acc, stamp: string | null): void {
    if (stamp === null) return;
    acc.started ??= stamp;
    acc.lastActivity = stamp;
}

/**
 * Note the folder a record says the session works in: the first one named is the folder the
 * Sessions list files the session by and stays, and `cwd` follows every one, so the session's
 * workspace, a resume and an export use the latest.
 */
export function workIn(acc: Acc, cwd: string): void {
    acc.firstCwd ??= cwd;
    acc.cwd = cwd;
}

/** A turn of the Timeline that holds nothing yet, opened by `prompt` (null before the first). */
function emptyTurn(prompt: string | null, stamp: string | null): AccTurn {
    return {
        prompt,
        start: stamp,
        last: stamp,
        ms: 0,
        tools: 0,
        files: [],
        usage: [],
        rewrites: { count: 0, tokens: 0 },
        cost: 0,
        priced: true
    };
}

/** Open the turn of a prompt a person wrote, which the records after it fold into. */
export function openTurn(acc: Acc, prompt: string, stamp: string | null): void {
    acc.turns.push(emptyTurn(prompt.slice(0, PROMPT_CHARS), stamp));
    // Trimmed at twice the cap rather than every push, so a long fold does not copy the list often.
    if (acc.turns.length > 2 * MAX_TURNS) acc.turns = acc.turns.slice(-MAX_TURNS);
}

/**
 * The turn records fold into now, its last record moved to `stamp`: the turn of the latest prompt,
 * or before the first prompt the turn of the records before it, opened here.
 */
export function turnNow(acc: Acc, stamp: string | null): AccTurn {
    let turn = acc.turns.at(-1);
    if (turn === undefined) {
        turn = emptyTurn(null, stamp);
        acc.turns.push(turn);
    }
    if (stamp !== null) turn.last = stamp;
    return turn;
}

/** Note a record of the turn at `stamp`, which moves its last record and opens nothing. */
export function turnSeen(acc: Acc, stamp: string | null): void {
    const turn = acc.turns.at(-1);
    if (turn !== undefined && stamp !== null) turn.last = stamp;
}

/** Count a file the turn edited, each path once. */
export function turnFile(acc: Acc, path: string, stamp: string | null): void {
    const turn = turnNow(acc, stamp);
    if (!turn.files.includes(path)) turn.files.push(path);
}

/**
 * Whether the message `id` was counted already; one not counted yet is counted now. A message
 * Claude Code writes on several lines carries the same id and the same usage on each, so its usage
 * and its cache rewrite count at its first line. An empty id is never counted.
 */
export function countedBefore(acc: Acc, id: string): boolean {
    if (id === '') return false;
    if (acc.counted.includes(id)) return true;
    acc.counted.push(id);
    if (acc.counted.length > COUNTED_IDS) acc.counted = acc.counted.slice(-COUNTED_IDS);
    return false;
}

/** Add one message's tokens on `model` to the turn, with their price. */
export function turnUsage(
    acc: Acc,
    model: string,
    tokens: MessageTokens,
    stamp: string | null
): void {
    const turn = turnNow(acc, stamp);
    let held = turn.usage.find((one) => one.model === model);
    if (held === undefined) {
        held = { model, input: 0, output: 0, cacheRead: 0, cacheWrite: 0, cacheWrite1h: 0 };
        turn.usage.push(held);
    }
    held.input += tokens.input;
    held.output += tokens.output;
    held.cacheRead += tokens.cacheRead;
    held.cacheWrite += tokens.cacheWrite;
    held.cacheWrite1h += tokens.cacheWrite1h;
    const price = messagePrice(model, tokens);
    if (price === null) turn.priced = false;
    else turn.cost += price;
}

/** The record's turns: the newest kept, each with its length and its cost settled. */
function finishedTurns(turns: readonly AccTurn[]): SessionTurn[] {
    return turns
        .slice(-MAX_TURNS)
        .filter(
            (turn) =>
                turn.prompt !== null ||
                turn.tools > 0 ||
                turn.files.length > 0 ||
                turn.usage.length > 0
        )
        .map(({ last, cost, priced, ...turn }) => ({
            ...turn,
            files: [...turn.files],
            usage: turn.usage.map((one): TurnUsage => ({ ...one })),
            rewrites: { ...turn.rewrites },
            ms: turn.ms > 0 ? turn.ms : spanOf(turn.start, last),
            cost: priced && turn.usage.length > 0 ? cost : null
        }));
}

/** The milliseconds from one stamp to another, 0 when either is missing or out of order. */
function spanOf(start: string | null, end: string | null): number {
    const span = Date.parse(end ?? '') - Date.parse(start ?? '');
    return Number.isNaN(span) || span < 0 ? 0 : span;
}

export function countTool(acc: Acc, name: string): void {
    if (!name) return;
    acc.tools[name] = (acc.tools[name] ?? 0) + 1;
}

/**
 * Count one touched file under the tool that touched it. The first write by an edit tool (`edited`)
 * marks the file edited and reads its real path once, so a later scan reads nothing of the disk.
 */
export function countFile(
    acc: Acc,
    path: string,
    tool: string,
    stamp: string | null,
    edited = false
): void {
    const entry = acc.files[path] ?? { path, tool, count: 0, last: null, edited: false, real: '' };
    entry.tool = tool;
    entry.count += 1;
    entry.last = stamp;
    if (edited && !entry.edited) {
        entry.edited = true;
        entry.real = inRealFolder(path);
    }
    acc.files[path] = entry;
}

/**
 * A file's path with every link of its folder resolved and the file's own name kept, as git's top
 * is written: the path itself when it is relative, and with the folder's absolute path when the
 * folder is not there. Unlike core/paths.ts `realPath` it resolves the folder only and never
 * answers null.
 */
export function inRealFolder(path: string): string {
    return isAbsolute(path) ? join(realFolder(dirname(path)), basename(path)) : path;
}

/** Open, or update, one subagent entry. Keyed by tool-use id (Claude) or agent path (Codex). */
export function agentEntry(acc: Acc, id: string, stamp: string | null): SizedAgent {
    const existing = byKey(acc.agents, id);
    if (existing !== undefined) return existing;
    const agent: SizedAgent = {
        id,
        description: '',
        subagentType: '',
        model: null,
        started: stamp,
        ended: null,
        status: 'running',
        agentId: ''
    };
    acc.agents[id] = agent;
    return agent;
}

/**
 * A session's files held to MAX_SESSION_FILES, the newest kept, with how many edited files the
 * cap left out.
 */
function cappedFiles(files: Record<string, SessionFile>): { kept: SessionFile[]; left: number } {
    const all = Object.values(files);
    const kept = newestFiles(all);
    const held = new Set(kept);
    return { kept, left: all.filter((file) => file.edited && !held.has(file)).length };
}

/**
 * Hold the accumulator at its published caps, so the cache entry it becomes stays small. The
 * edited files the cap of the files drops are counted in `filesLeftOut`; a dropped file edited
 * again comes back as a new entry and is then counted in both.
 */
export function prune(acc: Acc): void {
    if (Object.keys(acc.files).length > MAX_SESSION_FILES) {
        const { kept, left } = cappedFiles(acc.files);
        acc.filesLeftOut += left;
        acc.files = {};
        for (const entry of kept) acc.files[entry.path] = entry;
    }
    const ids = Object.keys(acc.agents);
    if (ids.length > MAX_AGENTS) {
        const keep = ids.slice(-MAX_AGENTS);
        const agents: Record<string, SizedAgent> = {};
        for (const id of keep) agents[id] = acc.agents[id];
        acc.agents = agents;
    }
    // A background launch is kept only while its agent is.
    for (const id of Object.keys(acc.background)) {
        // eslint-disable-next-line @typescript-eslint/no-dynamic-delete -- the accumulator is plain JSON the cache stores
        if (!(id in acc.agents)) delete acc.background[id];
    }
    if (acc.turns.length > MAX_TURNS) acc.turns = acc.turns.slice(-MAX_TURNS);
}

/**
 * The command a prompt that opens a slash command runs, with its arguments on one line: the prompt
 * the harness writes for `/spec 38.2 20b` is its `<command-name>` and `<command-args>` tags, which
 * read as markup at the head of a title. Only a prompt that starts with a `<command-` tag counts,
 * so a prompt that quotes the markup mid-sentence keeps its own words. Null for any other prompt.
 */
function slashCommand(prompt: string): string | null {
    const text = prompt.trimStart();
    if (!text.startsWith('<command-')) return null;
    const name = /<command-name>([\s\S]*?)<\/command-name>/.exec(text)?.[1].trim();
    if (!name) return null;
    const args = /<command-args>([\s\S]*?)<\/command-args>/.exec(text)?.[1].replace(/\s+/g, ' ');
    const words = args?.trim() ?? '';
    return words === '' ? name : `${name} ${words}`;
}

/**
 * The AI title, else the opening of the first prompt, else the session id. The opening of a prompt
 * that runs a slash command is the command and its arguments, cut to the same length.
 */
export function title(acc: Acc): string {
    if (acc.aiTitle) return acc.aiTitle;
    const prompt = acc.firstPrompt ?? '';
    const opening = (slashCommand(prompt) ?? prompt).slice(0, TITLE_CHARS).trim();
    return opening || acc.id;
}

/**
 * The record, from the accumulator and the state its own fold worked out. The live fields are the
 * not-live defaults; registry.ts fills them in when the session's process is running.
 */
export function finish(acc: Acc, state: string): SessionRecord {
    const { kept: files, left } = cappedFiles(acc.files);
    const agents = Object.values(acc.agents).slice(-MAX_AGENTS).reverse();
    return {
        id: acc.id,
        path: acc.path,
        slug: acc.slug,
        tool: acc.tool,
        cwd: acc.cwd,
        firstCwd: acc.firstCwd,
        branch: acc.branch,
        title: title(acc),
        lastPrompt: acc.lastPrompt,
        firstPrompt:
            acc.firstPrompt !== null && acc.firstPrompt.length <= FIRST_PROMPT_CHARS
                ? acc.firstPrompt
                : null,
        model: acc.model,
        effort: acc.effort,
        permissionMode: acc.permissionMode,
        version: acc.version,
        entrypoint: acc.entrypoint,
        started: acc.started,
        lastActivity: acc.lastActivity,
        state,
        live: false,
        liveStatus: null,
        pid: null,
        registryName: null,
        hidden: false,
        prompts: acc.prompts,
        messages: acc.messages,
        tokens: { ...acc.tokens },
        contextTokens: acc.context,
        // The accumulator's prevCacheRead is the read of the turn it last folded, which is the last
        // turn of the whole transcript once the fold has finished.
        lastCacheRead: acc.prevCacheRead,
        contextWindow: acc.contextWindow,
        cache: { ...acc.cache },
        tools: { ...acc.tools },
        files: files.map((entry) => ({ ...entry })),
        filesLeftOut: acc.filesLeftOut + left,
        agents: agents.map((agent) => ({ ...agent })),
        turns: finishedTurns(acc.turns),
        truncated: false,
        hook: null
    };
}
