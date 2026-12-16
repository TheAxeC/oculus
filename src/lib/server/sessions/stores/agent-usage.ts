// Layer 2, server. What a Claude subagent spent, read from its own transcript: the model it ran,
// its tokens by kind and their list price, for the Agents section of a session.
//
// An agent's transcript (`<session>/subagents/agent-<agent id>.jsonl`, background.ts `agentFile`)
// grows while the agent works and can run to megabytes, and a sessions watch scans again on every
// change. So the reads of one watch keep, per file, the byte read up to and the sums so far, and a
// scan reads only the bytes written since, up to the last whole line; a line still being written
// waits for the next scan. A file that shrank, or that is another file at the same path, is read
// again from its start.
//
// Claude Code writes one assistant message on as many lines as it has content blocks, each with
// the message's id and its whole usage, so a message counts once, at its first line.
//
// The session's transcript names an agent's id only in the result of its Agent call, so a
// foreground agent still working has none there. Claude Code writes `agent-<agent id>.meta.json`
// beside the agent's transcript when the agent starts, holding the call's id as `toolUseId`, so an
// agent with no id is found by that file. The `subagents/` folder is listed once per scan of a
// record, and the reads of one watch keep what each meta file named, so a scan reads only a meta
// file it has not read; one that did not parse is read again only once its size or its time
// changed.

import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';
import type { SessionRecord, SizedAgent } from '../../../data/model/index.ts';
import { readAs } from '../../../data/shapes/shapes.ts';
import { readJson } from '../../core/json.ts';
import { claudeMessageFields, usageOf } from '../../transcripts/usage.ts';
import { SYNTHETIC_MODEL } from '../fold.ts';
import { textShape, type Acc } from '../record.ts';
import { agentFile, agentsFolder } from './background.ts';
import { messagePrice } from './prices.ts';

/** The message ids last counted, against which a message written on several lines counts once. */
const COUNTED_IDS = 64;

/** What an agent's transcript says it spent, as far as it has been read. */
type AgentUsage = {
    /** The model of its newest assistant message, null before one names a model. */
    model: string | null;
    /** Its tokens of every kind: input, output, cache reads and cache writes. */
    tokens: number;
    /** The list price of those tokens in dollars, null while a message's model has no price. */
    cost: number | null;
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
};

/** The reader the sums are taken with: every whole line from a byte on, and the bytes consumed. */
export type LineRead = (
    path: string,
    offset: number,
    apply: (record: Record<string, unknown>) => void
) => number;

/** The usages of the agent files one owner reads, a sessions watch or a single read. */
export type AgentUsages = {
    /** What the agent file at `path` says its agent spent, or null when the file is not there. */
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

/** An assistant line of an agent's transcript, as far as its usage goes. */
const assistantShape = z
    .object({
        type: textShape,
        message: z.object(claudeMessageFields).optional().catch(undefined)
    })
    .catch(() => ({ type: undefined, message: undefined }));

function fresh(ino: number): Held {
    return { ino, offset: 0, model: null, tokens: 0, cost: 0, priced: true, counted: [] };
}

/** Add one line of the agent's transcript to the sums. */
function take(held: Held, record: Record<string, unknown>): void {
    const line = assistantShape.parse(record);
    if (line.type !== 'assistant' || line.message === undefined) return;
    const message = line.message;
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
                held.offset += read(path, held.offset, (record) => take(sums, record));
            }
            return {
                model: held.model,
                tokens: held.tokens,
                cost: held.priced && held.tokens > 0 ? held.cost : null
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
 */
export function settleAgentUsage(acc: Acc, record: SessionRecord, usages: AgentUsages): void {
    if (acc.tool !== 'claude') return;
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
    }
}
