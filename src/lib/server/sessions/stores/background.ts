// Layer 2, server. The subagents a Claude session starts in the background, which the Agent call's
// answer does not end.
//
// An Agent call made with `run_in_background` answers at once with a launch notice naming the
// subagent's agent id, and the subagent works on in a transcript of its own,
// `<session>/subagents/agent-<agent id>.jsonl` beside the session's file. So the answer of such a
// call starts the agent rather than ending it: the agent is running until a later record of the
// session carries its completion notice (a `<task-notification>`, in a user message, or in the
// attachment of a queued command when the session was busy, naming the call's `<tool-use-id>`,
// or its agent id as the `<task-id>`, with the `<status>` it ended in), and without one it is
// running while the latest record of its own transcript is within IDLE_AFTER_SECONDS of now, the
// time after which a session reads idle, and done at that record once it is older. A subagent whose
// transcript is not found is judged by the latest record of the session's own transcript the same
// way.
//
// When a subagent last worked is the timestamp its latest record carries (stores/stamps.ts), never
// a file's modification time: a copy, a restore or a sync moves that time while no record is
// written, and a transcript days old would read as running again.
//
// A notice fires each time the agent stops, so a subagent resumed after its notice is ended again
// by the next one: the row reads what the latest notice says. `completed` reads done and `killed`,
// an agent stopped before it finished, reads stopped; any other status reads error. Between a
// resume and its next notice the subagent writes records into its own transcript again, stamped
// later than the notice that ended it, and those records put the row back to running.

import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { z } from 'zod';
import type { SessionRecord } from '../../../data/model/index.ts';
import { IDLE_AFTER_SECONDS, textShape, type Acc } from '../record.ts';
import type { Stamps } from './stamps.ts';

/** How a launch notice names the subagent, when the answer carries no structured field for it. */
const AGENT_ID = /agentId:\s*([A-Za-z0-9_-]+)/;

/** One completion notice, and the two ids and the status it carries. */
const NOTICE = /<task-notification>[\s\S]*?<\/task-notification>/g;
const TASK_ID = /<task-id>\s*([^<\s]+)\s*<\/task-id>/;
const TOOL_USE_ID = /<tool-use-id>\s*([^<\s]+)\s*<\/tool-use-id>/;
const STATUS = /<status>\s*([^<\s]+)\s*<\/status>/;

/** The row status each notice status reads as; one not named here reads `error`. */
const ENDED_AS: Record<string, string> = { completed: 'done', killed: 'stopped' };

/**
 * The text of a record's content: a string whole, and for a list of blocks the `text` of each one,
 * the empty text for a block that holds none, joined by new lines. Anything else has none.
 */
export const contentTextShape = z
    .union([
        z
            .array(z.object({ text: textShape }).catch(() => ({ text: undefined })))
            .transform((blocks) => blocks.map((block) => block.text ?? '').join('\n')),
        z.string()
    ])
    .catch('');

/** The answer an Agent call's result carries: a background launch, and the agent it names. */
export const launchAnswerShape = z
    .object({
        isAsync: z.literal(true).optional().catch(undefined),
        status: textShape,
        agentId: textShape
    })
    .optional()
    .catch(undefined);
type LaunchAnswer = z.output<typeof launchAnswerShape>;

/**
 * Whether an Agent call's answer is a background launch: the call asked for one, or the answer
 * says it is one (`isAsync`, or a status of `async_launched`).
 */
export function isLaunch(acc: Acc, id: string, answer: LaunchAnswer): boolean {
    if (id in acc.background) return true;
    return answer !== undefined && (answer.isAsync === true || answer.status === 'async_launched');
}

/**
 * Take one launch answer: the agent stays running, and the agent id it names is kept, on the
 * launch and on the agent's entry.
 */
export function takeLaunch(acc: Acc, id: string, answer: LaunchAnswer, content: unknown): void {
    const named = answer?.agentId ?? '';
    acc.background[id] = named || (AGENT_ID.exec(contentTextShape.parse(content))?.[1] ?? '');
    if (Object.hasOwn(acc.agents, id)) acc.agents[id].agentId = acc.background[id];
}

/**
 * End every background subagent a record's completion notices name, by the call's tool-use id or
 * by the agent id its launch answer gave. A notice naming neither changes nothing. The launch stays
 * known, so a later notice for a resumed subagent ends its row again.
 */
export function takeNotices(acc: Acc, text: string, stamp: string | null): void {
    if (!text.includes('<task-notification>')) return;
    for (const [notice] of text.matchAll(NOTICE)) {
        const call = TOOL_USE_ID.exec(notice)?.[1] ?? '';
        const task = TASK_ID.exec(notice)?.[1] ?? '';
        const id =
            call in acc.background
                ? call
                : Object.keys(acc.background).find((key) => task && acc.background[key] === task);
        const agent = id === undefined ? undefined : acc.agents[id];
        if (agent === undefined) continue;
        const status = STATUS.exec(notice)?.[1] ?? '';
        agent.status = ENDED_AS[status] ?? 'error';
        agent.ended = stamp;
    }
}

/**
 * How much later than the notice that ended it a subagent's latest record must be stamped to read
 * as resumed: the notice follows the subagent's last record, so a record stamped within a few
 * seconds of it is that last record and no resume.
 */
const RESUMED_AFTER_MS = 5000;

/**
 * Settle, on a finished record, every background subagent: one no completion notice ended is
 * running while the latest record of its own transcript (or, without one, of the session's) is
 * stamped within IDLE_AFTER_SECONDS of `now`, done otherwise, ended at that record; one a notice
 * ended whose own transcript holds a record stamped after that notice has been resumed, and is
 * running again. `stamps` reads the latest record stamp of an agent's transcript.
 */
export function settleBackground(
    acc: Acc,
    record: SessionRecord,
    now: number,
    stamps: Stamps
): void {
    const session = acc.lastActivity === null ? NaN : Date.parse(acc.lastActivity);
    for (const [id, agentId] of Object.entries(acc.background)) {
        const agent = record.agents.find((one) => one.id === id);
        if (agent === undefined) continue;
        const own = agentId === '' ? null : stamps.of(agentFile(acc.path, acc.id, agentId));
        if (agent.status !== 'running') {
            const ended = agent.ended === null ? NaN : Date.parse(agent.ended);
            if (own !== null && own > ended + RESUMED_AFTER_MS) {
                agent.status = 'running';
                agent.ended = null;
            }
            continue;
        }
        const last = own ?? (Number.isNaN(session) ? null : session);
        if (last === null || now - last <= IDLE_AFTER_SECONDS * 1000) continue;
        agent.status = 'done';
        agent.ended = new Date(last).toISOString();
    }
}

/** The folder of a Claude session's subagent transcripts, beside the session's file. */
export function agentsFolder(sessionPath: string, sessionId: string): string {
    return join(dirname(sessionPath), sessionId, 'subagents');
}

/** The file of a Claude subagent's own transcript, in its session's `agentsFolder`. */
export function agentFile(sessionPath: string, sessionId: string, agentId: string): string {
    return join(agentsFolder(sessionPath, sessionId), `agent-${agentId}.jsonl`);
}

/**
 * On a finished Claude record, the agent id of every subagent whose own transcript is not there is
 * emptied, so the record names only a transcript the route can read and the page offers no press
 * for the others. The accumulator keeps the id, so a file written later is named by the next read.
 */
export function settleAgentFiles(acc: Acc, record: SessionRecord): void {
    if (acc.tool !== 'claude') return;
    for (const agent of record.agents) {
        if (agent.agentId === '') continue;
        if (!existsSync(agentFile(acc.path, acc.id, agent.agentId))) agent.agentId = '';
    }
}
