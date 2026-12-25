// Layer 2, server. What a Claude subagent spent and edited, read from its own transcript: the
// model it ran, its tokens by kind and their list price, for the Agents section of a session, and
// the files its edit tools wrote, which a session's Changes section counts as the session's own.
//
// An agent's transcript (`<session>/subagents/agent-<agent id>.jsonl`, background.ts `agentFile`)
// grows while the agent works and can run to megabytes, and a sessions watch scans again on every
// change. So the transcript cache keeps, per file (cache/cache.ts `AgentEntry`), the byte read up
// to, the sums so far and the files edited so far, and a scan reads only the bytes written since,
// up to the last whole line; a line still being written waits for the next scan. A file that
// shrank, or that is another file at the same path, is read again from its start; one that is there
// and cannot be read is answered by what was read of it before; a new thread, as after a restart,
// starts from what the cache's file for it holds.
//
// Claude Code writes one assistant message on as many lines as it has content blocks, each with the
// message's id and its whole usage, so a message counts once, at its first line, and its tool calls
// are read on every line. A file is one of the agent's edits when a tool of fold.ts's `EDIT_TOOLS`
// names it; each path is kept once, with the tool that last wrote it, how often and when, its real
// path and the repository that held it (the nearest folder above it with a `.git`), both read once,
// when it is first written, and every one is kept. A finished record's agent lists the files of
// the session's own repository (the one its working folder is in), each not on the disk now marked
// `gone`, so a builder's worktree, another repository and a removed worktree's files are none of
// the session's. Whether a file is on the disk is asked again at each scan.
//
// The session's transcript names an agent's id only in the result of its Agent call, so a
// foreground agent still working has none there. Claude Code writes `agent-<agent id>.meta.json`
// beside the agent's transcript when the agent starts, holding the call's id as `toolUseId`, so an
// agent with no id is found by that file. The `subagents/` folder is listed once per scan of a
// record, and the reads of one watch keep what each meta file named, so a scan reads only a meta
// file it has not read; one that did not parse is read again only once its size or its time
// changed.

import { accessSync, constants, existsSync, readdirSync, statSync, type Stats } from 'node:fs';
import { dirname, isAbsolute, join } from 'node:path';
import { z } from 'zod';
import type { SessionFile, SessionRecord, SizedAgent } from '../../../data/model/index.ts';
import { readAs } from '../../../data/shapes/shapes.ts';
import { exists } from '../../core/git/run.ts';
import { readJson } from '../../core/json.ts';
import { dropWhenGone, type AgentEntries, type Edited, type UsageRead } from '../cache/cache.ts';
import { foldFrom } from '../../transcripts/pieces.ts';
import { claudeMessageFields, usageOf } from '../../transcripts/usage.ts';
import { EDIT_TOOLS, SYNTHETIC_MODEL, toolPath, toolUseShape } from '../fold.ts';
import { realFolder } from '../folders.ts';
import { gitRoot } from '../group.ts';
import { inRealFolder, stampShape, textShape, type Acc } from '../record.ts';
import { agentFile, agentsFolder } from './background.ts';
import { messagePrice } from './prices.ts';

/** The message ids last counted, against which a message written on several lines counts once. */
const COUNTED_IDS = 64;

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
};

/**
 * The sums of one agent file while a read adds to them: its kept usage, with the files edited so
 * far by the path the call named, the least recently written first.
 */
type Held = Omit<UsageRead, 'files'> & { files: Map<string, Edited> };

/** The usages of the agent files one owner reads, a sessions watch or a single read. */
export type AgentUsages = {
    /**
     * What the agent file at `path` says its agent spent and edited, or null when the file is not
     * there. One that is there and cannot be read answers what was read of it before, or null when
     * nothing was.
     */
    of: (path: string) => AgentUsage | null;
    /**
     * The agent ids the meta files of the `subagents/` folder `folder` name, by the id of the
     * Agent call that started each; empty for a folder that is not there. One that is there and
     * cannot be listed answers what its meta files named before.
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

/** The agent ids the meta files of one folder name, by the id of the Agent call. */
function linked(metas: ReadonlyMap<string, Meta>): Map<string, string> {
    const found = new Map<string, string>();
    for (const [name, { call }] of metas) {
        const agentId = META_NAME.exec(name)?.[1];
        if (call !== null && agentId !== undefined) found.set(call, agentId);
    }
    return found;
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

/** The usage of an agent file not read yet, the file at inode `inode` last written at `mtime`. */
function fresh(inode: number, mtime: number): UsageRead {
    return {
        inode,
        mtime,
        offset: 0,
        model: null,
        tokens: 0,
        cost: 0,
        priced: true,
        counted: [],
        files: []
    };
}

/** A kept usage to add a read to, its lists copied so the kept one is not changed. */
function opened(usage: UsageRead): Held {
    const files = usage.files.map((one) => ({ file: { ...one.file }, repository: one.repository }));
    return {
        ...usage,
        counted: [...usage.counted],
        files: new Map(files.map((one) => [one.file.path, one]))
    };
}

/**
 * Note the files the edit tools of one line wrote: a path met again moves to the newest end with
 * its count raised.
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

/** What a kept usage says of its agent, or null for none. */
function answered(usage: UsageRead | undefined): AgentUsage | null {
    if (usage === undefined) return null;
    return {
        model: usage.model,
        tokens: usage.tokens,
        cost: usage.priced && usage.tokens > 0 ? usage.cost : null,
        edited: [...usage.files].reverse()
    };
}

/** Whether the file at `path` may be read. */
function readable(path: string): boolean {
    try {
        accessSync(path, constants.R_OK);
        return true;
    } catch {
        return false;
    }
}

/**
 * The usages of one owner, kept in `kept`: a scan thread's in the transcript cache it holds, so a
 * new thread reads them from the cache's files, and a single read's in memory.
 */
export function createAgentUsages(kept: AgentEntries): AgentUsages {
    /** Per `subagents/` folder, what each of its meta files named, by the file's name. */
    const metas = new Map<string, Map<string, Meta>>();
    return {
        links(folder) {
            const before = metas.get(folder) ?? new Map<string, Meta>();
            let names: string[];
            try {
                names = readdirSync(folder);
            } catch {
                if (exists(folder)) return linked(before);
                metas.delete(folder);
                return new Map();
            }
            const now = new Map<string, Meta>();
            for (const name of names.filter((one) => META_NAME.test(one))) {
                const path = join(folder, name);
                const held = before.get(name);
                now.set(name, held === undefined || stale(held, path) ? readMeta(path) : held);
            }
            metas.set(folder, now);
            return linked(now);
        },
        of(path) {
            const entry = kept.get(path);
            const held = entry?.usage;
            let found: Stats;
            try {
                found = statSync(path);
            } catch {
                dropWhenGone(kept, path);
                return answered(kept.get(path)?.usage);
            }
            const { size, ino, mtimeMs: mtime } = found;
            const goesOn = held?.inode === ino && size >= held.offset;
            // What was read to the file's end, or up to a line not yet whole, stands at this last
            // write too, which the entry in memory says, so an earlier read another server wrote is
            // not taken for a later one. That alone is no reason to write the file.
            if (goesOn && size === held.offset) {
                held.mtime = mtime;
                return answered(held);
            }
            const from = goesOn ? held : fresh(ino, mtime);
            const sums = opened(from);
            const consumed = foldFrom(path, from.offset, (record) => take(sums, record));
            if (consumed > 0) {
                const files = [...sums.files.values()];
                const usage = { ...sums, mtime, offset: from.offset + consumed, files };
                kept.put({ ...entry, path, usage });
                return answered(usage);
            }
            if (!readable(path)) return answered(held);
            if (goesOn) held.mtime = mtime;
            else if (held !== undefined) kept.put({ ...entry, path, usage: from });
            return answered(from);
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
 * working folder, each not on the disk now marked `gone`; one with none takes no `files`. The
 * files live on the record's agent and in the agent file's own cache entry, never on the session's
 * accumulator.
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
