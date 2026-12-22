// Layer 2, server tests. The sessions watcher across a restart (root/watch/sessions.ts over its
// scan thread, machine/threads/scan-worker.ts): a watcher that loaded older sessions writes how far
// back it read into the transcript cache file, and a second watcher over the same cache file, as
// the server makes after a restart, answers those sessions in its first payload. No session leaves
// the list because of its age. The stores and the state files are made under the system temporary
// directory, with their times set from the moment the case runs, and the scans run in the real
// scan thread.
//
// What this does NOT cover: the file events and the timers of the watcher, which are turned off
// here so the scans the case asks for are the only ones.

import { utimesSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect } from 'vitest';
import type { SessionsPayload } from '../../../../src/lib/data/model/index.ts';
import { Hub } from '../../../../src/lib/server/core/channels.ts';
import { watchSessions } from '../../../../src/lib/server/root/watch/sessions.ts';
import { it, plantScratch } from '../../../fixtures/scratch.ts';
import { promptAndAnswer } from '../../sessions/transcript-fixture.ts';
import { watchOptions } from './watch-options.ts';

const HOUR = 3600e3;
const DAY = 24 * HOUR;

/** The ids the channel holds, or null before the first payload. */
function listed(hub: Hub): string[] | null {
    const payload = hub.latest('sessions')?.payload as SessionsPayload | undefined;
    return payload === undefined ? null : payload.records.map((one) => one.id);
}

/**
 * The ids of the first payload the channel holds, waited for on a subscription to the channel,
 * which is sent the channel's message as it is published.
 */
function firstListed(hub: Hub): Promise<string[]> {
    return new Promise((done) => {
        const sink = {
            send: (): Promise<void> => {
                const ids = listed(hub);
                if (ids !== null) {
                    hub.unsubscribe(sink, ['sessions']);
                    done(ids);
                }
                return Promise.resolve();
            },
            close: (): void => undefined
        };
        hub.subscribe(sink, ['sessions']);
    });
}

describe('the sessions watcher after a restart', () => {
    it('answers the older sessions the watcher before it loaded', { tags: ['slow'] }, async () => {
        const now = Date.now();
        const written: [string, number][] = [
            ['new', HOUR],
            ['old-a', 5 * DAY],
            ['old-b', 6 * DAY]
        ];
        const files = Object.fromEntries(
            written.map(([id, before]) => [
                `projects/ws/${id}.jsonl`,
                promptAndAnswer(id, now - before)
            ])
        );
        const dir = plantScratch('oculus-sessions-restart-', files);
        for (const [id, before] of written) {
            const seconds = (now - before) / 1000;
            utimesSync(join(dir, 'projects/ws', `${id}.jsonl`), seconds, seconds);
        }
        const state = plantScratch('oculus-sessions-restart-state-', {
            'sessions.json': JSON.stringify({ sessions: {} })
        });
        const options = watchOptions(dir, state);

        const before = new Hub();
        const first = watchSessions(before, options);
        try {
            expect(await firstListed(before)).toEqual(['new']);
            await first.older({});
            expect(listed(before)).toEqual(['new', 'old-a', 'old-b']);
        } finally {
            first.close();
        }

        const after = new Hub();
        const second = watchSessions(after, options);
        try {
            expect(await firstListed(after)).toEqual(['new', 'old-a', 'old-b']);
        } finally {
            second.close();
        }
    });
});
