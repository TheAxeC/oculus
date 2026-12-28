// Layer 2, server tests. The disk usage of one Live HPC watcher (watchHpc in poll.ts), over a
// runner standing in for ssh: a press of Refresh now reads it beside the poll, a poll alone does
// not, a read that fails keeps the last meters and names their time in `stale` until one answers,
// and a press while a read is under way ends with the answer of a read that began after it.

import { describe, expect, it, vi } from 'vitest';
import type { HpcPayload } from '../../../../../src/lib/data/model/index.ts';
import { watchHpc } from '../../../../../src/lib/server/machine/hpc/poll.ts';
import {
    SEC_CONNECTED,
    SEC_RC,
    SEC_SACCT,
    SEC_SACCT_RC,
    SEC_SINFO,
    SEC_SINFO_RC
} from '../../../../../src/lib/server/machine/hpc/poll/parse.ts';
import { clusterOptions } from '../watch-options.ts';

type Answer = { stdout: string; stderr: string; code: number };

const POLL: Answer = {
    stdout: `${SEC_CONNECTED}\n${SEC_RC}0\n${SEC_SACCT}\n${SEC_SACCT_RC}0\n${SEC_SINFO}\n${SEC_SINFO_RC}0\n`,
    stderr: '',
    code: 0
};
const FAILED: Answer = { stdout: '', stderr: 'no route', code: 255 };

/** The answer of the quota command for a home folder with `used` GB of 1 TB in use. */
const disk = (used: number, pct: number): Answer => ({
    stdout: `---df---\nstore:/home/user  1.0T  ${used}G  100G  ${pct}% /home/user\n`,
    stderr: '',
    code: 0
});

/** Wait until `holds`, by turns of the event loop, so a clock the test set does not move. */
async function until(holds: () => boolean): Promise<void> {
    for (let turn = 0; turn < 1000 && !holds(); turn += 1) {
        await new Promise((done) => setImmediate(done));
    }
    expect(holds()).toBe(true);
}

/** A watcher whose quota reads wait until the test answers them, in the order they began. */
function watched() {
    const reads: ((answer: Answer) => void)[] = [];
    let latest: HpcPayload | undefined;
    const watcher = watchHpc(
        { publish: (payload) => (latest = payload), latest: () => latest },
        {
            ...clusterOptions(),
            runner: (_connection, command) =>
                command.startsWith('quota')
                    ? new Promise((done) => reads.push(done))
                    : Promise.resolve(POLL)
        }
    );
    /** Answer the read numbered `at`, once it has begun. */
    const answer = async (at: number, given: Answer): Promise<void> => {
        await until(() => reads.length > at);
        reads[at](given);
    };
    return { watcher, reads, answer, shown: () => latest };
}

describe('the disk usage of Live HPC', () => {
    it('is read by Refresh now and not by a poll alone', async () => {
        const { watcher, reads, answer, shown } = watched();
        try {
            await answer(0, disk(779, 77));
            await until(() => shown()?.quota[0]?.used === '779G');
            await watcher.refresh();
            expect(reads).toHaveLength(1);
            const pressed = watcher.refreshNow();
            await answer(1, disk(597, 59));
            await pressed;
            expect(shown()?.quota).toEqual([
                { name: 'home', used: '597G', limit: '1.0T', pct: 59 }
            ]);
            expect(shown()?.stale).toBeUndefined();
        } finally {
            watcher.close();
        }
    });

    it('is named stale with the time of its last good read while a read failed', async () => {
        vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-01-01T10:00:00Z') });
        const { watcher, answer, shown } = watched();
        try {
            const first = watcher.refreshNow();
            await answer(0, FAILED);
            await until(() => shown()?.stale?.quota === null);
            await answer(1, disk(779, 77));
            await first;
            expect(shown()?.stale).toBeUndefined();

            vi.setSystemTime(new Date('2026-01-01T11:00:00Z'));
            const second = watcher.refreshNow();
            await answer(2, FAILED);
            await second;
            // A good poll afterwards keeps the mark, since it does not read the quota.
            await watcher.refresh();
            expect(shown()?.status).toBe('ok');
            expect(shown()?.quota[0]?.used).toBe('779G');
            expect(shown()?.stale).toEqual({ quota: '2026-01-01T10:00:00.000Z' });

            const third = watcher.refreshNow();
            await answer(3, disk(597, 59));
            await third;
            expect(shown()?.quota[0]?.used).toBe('597G');
            expect(shown()?.stale).toBeUndefined();
        } finally {
            watcher.close();
            vi.useRealTimers();
        }
    });

    it('ends a press made during a read with a read begun after the press', async () => {
        const { watcher, reads, answer, shown } = watched();
        try {
            const presses = [watcher.refreshNow(), watcher.refreshNow()];
            expect(reads).toHaveLength(1);
            await answer(0, disk(779, 77));
            await answer(1, disk(597, 59));
            await Promise.all(presses);
            expect(reads).toHaveLength(2);
            expect(shown()?.quota[0]?.used).toBe('597G');
        } finally {
            watcher.close();
        }
    });
});
