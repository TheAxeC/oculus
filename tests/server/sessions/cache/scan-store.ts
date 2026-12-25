// Layer 4, test helper. A Claude store of its own for a case of a scan thread (`createScanner` of
// sessions/stores/changes.ts), made under the system temporary directory: the transcripts written
// in it, a session with a subagent, the ask of a scan of it, the records the thread's answers
// hold, and the scans that run between the pieces its background pass reads.

import { mkdirSync, utimesSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { setImmediate as nextMacrotask } from 'node:timers/promises';
import type { SessionRecord } from '../../../../src/lib/data/model/index.ts';
import type {
    ScanAnswer,
    ScanAsk,
    createScanner
} from '../../../../src/lib/server/sessions/stores/changes.ts';
import { plantScratch, scratchDir } from '../../../fixtures/scratch.ts';

export const HOUR = 3600e3;
export const DAY = 24 * HOUR;

/** One record of a transcript, stamped at `at`. */
function line(at: number, record: Record<string, unknown>): string {
    return `${JSON.stringify({ timestamp: new Date(at).toISOString(), ...record })}\n`;
}

/** A human prompt of session `id` saying `text`. */
export const prompt = (id: string, text: string, at: number): string =>
    line(at, {
        type: 'user',
        sessionId: id,
        cwd: '/ws/project',
        origin: { kind: 'human' },
        message: { role: 'user', content: text }
    });

/** An answer saying `text`. */
export const answer = (text: string, at: number): string =>
    line(at, {
        type: 'assistant',
        message: { role: 'assistant', content: [{ type: 'text', text }] }
    });

/** An answer `id` of model `claude-sonnet-4-5` that spent 300 tokens. */
export const spent = (id: string, at: number): string =>
    line(at, {
        type: 'assistant',
        message: {
            id,
            role: 'assistant',
            model: 'claude-sonnet-4-5',
            usage: { input_tokens: 100, output_tokens: 200 },
            content: []
        }
    });

/** Set the last write of `path` to `at`. */
export function written(path: string, at: number): void {
    utimesSync(path, at / 1000, at / 1000);
}

/** Write the transcript `text` at `path`, last written at `at`, and answer its path. */
export function put(path: string, text: string, at: number): string {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text);
    written(path, at);
    return path;
}

/** A case's store, the folder of its cache, the path of each transcript, and the ask of a scan. */
export type Held = { ask: ScanAsk; cache: string; path: (id: string, folder?: string) => string };

/** An empty Claude store and state folder, read back to its oldest file. */
export function store(): Held {
    const dir = scratchDir('oculus-scan-thread-');
    const state = plantScratch('oculus-scan-thread-state-', {
        'sessions.json': JSON.stringify({ sessions: {} })
    });
    const cache = join(state, 'transcript-cache');
    return {
        ask: {
            stores: [join(dir, 'projects')],
            codexStores: [],
            registries: [],
            cachePath: cache,
            overridesPath: join(state, 'sessions.json'),
            windowDays: 2,
            maxSessions: 40,
            reach: { claude: 0, codex: null, archived: false },
            projectFolders: [],
            roots: []
        },
        cache,
        path: (id, folder = 'ws') => join(dir, 'projects', folder, `${id}.jsonl`)
    };
}

/**
 * Write session `id` at `path`, last written at `at`, whose background Agent call started subagent
 * `a1`, and that subagent's own transcript: one answer that spent 300 tokens, stamped half an hour
 * before `at`. Answer the subagent transcript's path.
 */
export function withAgent(path: string, id: string, at: number): string {
    const call = {
        type: 'assistant',
        message: {
            role: 'assistant',
            content: [
                {
                    type: 'tool_use',
                    id: 'toolu_bg',
                    name: 'Agent',
                    input: { description: 'probe', run_in_background: true }
                }
            ]
        }
    };
    const result = {
        type: 'user',
        message: {
            role: 'user',
            content: [{ type: 'tool_result', tool_use_id: 'toolu_bg', content: 'launched' }]
        },
        toolUseResult: { isAsync: true, status: 'async_launched', agentId: 'a1' }
    };
    put(path, [prompt(id, 'start', at), line(at, call), line(at, result)].join(''), at);
    const own = join(dirname(path), id, 'subagents', 'agent-a1.jsonl');
    return put(own, spent('m1', at - HOUR / 2), at - HOUR / 2);
}

/** Each record the answers of one thread hold, by session id, as the server's half keeps them. */
export function records() {
    const held = new Map<string, SessionRecord>();
    return {
        take(answer: ScanAnswer): ScanAnswer {
            for (const record of answer.records) held.set(record.id, record);
            return answer;
        },
        /** The record of the session at `path`, undefined for one no answer held. */
        at: (path: string): SessionRecord | undefined =>
            [...held.values()].find((one) => one.path === path),
        /** Each session's id, whether it is being read, its turns and its title. */
        shown: (): [string, boolean, number, string][] =>
            [...held.values()]
                .map((one): [string, boolean, number, string] => [
                    one.id,
                    one.truncated,
                    one.turns.length,
                    one.title
                ])
                .sort((a, b) => (a[0] < b[0] ? -1 : 1))
    };
}

/**
 * Scan between the pieces the background pass reads until it has nothing left to fold, and answer
 * the ids in the order their records came whole. `between` runs after each scan that found the
 * pass with a file still to fold.
 */
export async function folded(
    scan: ReturnType<typeof createScanner>,
    ask: ScanAsk,
    ended: AbortSignal,
    held: ReturnType<typeof records>,
    between?: () => void
): Promise<string[]> {
    const whole: string[] = [];
    for (;;) {
        await nextMacrotask();
        const answered = held.take(scan(ask, ended));
        for (const [id, reading] of held.shown()) {
            if (!reading && !whole.includes(id)) whole.push(id);
        }
        if (!answered.folding) return whole;
        between?.();
    }
}
