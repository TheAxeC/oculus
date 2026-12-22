// Layer 2, server tests. The sessions watcher while the scan thread's background pass reads the
// sessions a scan left to it (root/watch/sessions.ts over machine/threads/scan-worker.ts): the
// liveness re-check that runs while the pass reads publishes what the pass read since the last
// answer, so the row of a session arrives once its read lands, before the pass ends; and a page's
// ask for older or archived sessions publishes every one of them in the answer it settles with. The
// stores and the state files are made under the system temporary directory, with their times set
// from the moment the case runs, and the scans run in the real scan thread.
//
// What this does NOT cover: the file events and the slow clock of the watcher, which are turned
// off here so the re-check is the only scan after the one at the start or the one a case asks for.

import { closeSync, mkdirSync, openSync, utimesSync, writeFileSync, writeSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, expect } from 'vitest';
import type { SessionsPayload } from '../../../../src/lib/data/model/index.ts';
import { Hub } from '../../../../src/lib/server/core/channels.ts';
import { watchSessions } from '../../../../src/lib/server/root/watch/sessions.ts';
import { it, plantScratch, scratchDir } from '../../../fixtures/scratch.ts';
import { promptAndAnswer } from '../../sessions/transcript-fixture.ts';
import { watchOptions } from './watch-options.ts';

const HOUR = 3600e3;
const DAY = 24 * HOUR;
/** The text of one answer of a long transcript: 1 MiB, of the 8 MiB the scan reads at once. */
const PADDING = 'x'.repeat(1024 * 1024);

/** Write session `id` at `path`: a prompt, `answers` answers of PADDING, last written at `at`. */
function long(path: string, id: string, answers: number, at: number): void {
    mkdirSync(dirname(path), { recursive: true });
    const stamp = new Date(at).toISOString();
    const handle = openSync(path, 'w');
    try {
        const user = { type: 'user', sessionId: id, cwd: '/ws/project', origin: { kind: 'human' } };
        const prompt = {
            ...user,
            timestamp: stamp,
            message: { role: 'user', content: `of ${id}` }
        };
        writeSync(handle, `${JSON.stringify(prompt)}\n`);
        const said = { role: 'assistant', content: [{ type: 'text', text: PADDING }] };
        const record = { type: 'assistant', timestamp: stamp, message: said };
        const answer = `${JSON.stringify(record)}\n`;
        for (let at_ = 0; at_ < answers; at_ += 1) writeSync(handle, answer);
    } finally {
        closeSync(handle);
    }
    utimesSync(path, at / 1000, at / 1000);
}

/**
 * Each list of ids the channel published, in order, from the moment the hub is subscribed, and a
 * wait for the publish of one list, its ids joined with commas, that is not published before.
 */
function published(hub: Hub): { lists: string[][]; wholeList: (ids: string) => Promise<void> } {
    const lists: string[][] = [];
    const waiting = new Map<string, () => void>();
    hub.subscribe(
        {
            send: (): Promise<void> => {
                const payload = hub.latest('sessions')?.payload as SessionsPayload | undefined;
                if (payload !== undefined) {
                    const ids = payload.records.map((one) => one.id);
                    lists.push(ids);
                    waiting.get(ids.join())?.();
                }
                return Promise.resolve();
            },
            close: (): void => undefined
        },
        ['sessions']
    );
    return { lists, wholeList: (ids) => new Promise((done) => waiting.set(ids, done)) };
}

describe('the sessions watcher while the background pass reads', () => {
    it('publishes a row the pass read before the pass ends', { tags: ['slow'] }, async () => {
        const now = Date.now();
        const dir = scratchDir('oculus-sessions-pass-');
        const path = (id: string): string => join(dir, 'projects', 'ws', `${id}.jsonl`);
        mkdirSync(dirname(path('new')), { recursive: true });
        writeFileSync(path('new'), promptAndAnswer('new', now - HOUR));
        long(path('old-a'), 'old-a', 10, now - 5 * DAY);
        long(path('old-b'), 'old-b', 60, now - 6 * DAY);
        const state = plantScratch('oculus-sessions-pass-state-', {
            'sessions.json': JSON.stringify({ sessions: {} }),
            // As a restart finds it: how far back the scans stand, and no session's entry.
            'transcript-cache.json': JSON.stringify({
                version: '',
                entries: {},
                reach: { claude: 0, codex: null, archived: false }
            })
        });
        const hub = new Hub();
        const { lists, wholeList } = published(hub);
        const watcher = watchSessions(hub, watchOptions(dir, state, 10));
        try {
            const all = ['new', 'old-a', 'old-b'];
            await wholeList(all.join());
            expect(lists.some((one) => one.join() === 'new,old-a')).toBe(true);
        } finally {
            watcher.close();
        }
    });
});

describe('the sessions watcher when a page asks for older sessions', () => {
    const settled = 'publishes every session the ask reaches in the answer the ask settles with';
    it(settled, { tags: ['slow'] }, async () => {
        const now = Date.now();
        const dir = scratchDir('oculus-sessions-older-');
        const path = (id: string): string => join(dir, 'projects', 'ws', `${id}.jsonl`);
        mkdirSync(dirname(path('new')), { recursive: true });
        for (const [id, at] of [
            ['new', now - HOUR],
            ['old', now - 5 * DAY],
            ['archived', now - 60 * DAY]
        ] as const) {
            writeFileSync(path(id), promptAndAnswer(id, at));
            utimesSync(path(id), at / 1000, at / 1000);
        }
        const state = plantScratch('oculus-sessions-older-state-', {
            'sessions.json': JSON.stringify({ sessions: { archived: { hidden: true } } })
        });
        const hub = new Hub();
        const watcher = watchSessions(hub, watchOptions(dir, state));
        const shown = (): string[] =>
            (hub.latest('sessions')?.payload as SessionsPayload).records.map((one) => one.id);
        try {
            await watcher.older({ archived: true });
            const archived = shown();
            await watcher.older({ since: now - 6 * DAY });
            expect([archived, shown()]).toEqual([
                ['new', 'archived'],
                ['new', 'old', 'archived']
            ]);
        } finally {
            watcher.close();
        }
    });
});
