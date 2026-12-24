// Layer 2, server. The end of a session Remote Control runs for Claude's apps: its own program
// alone is asked to end, and a session in a terminal, or one whose program is not known, never is.
// The system is the test's own, so no real process is signalled.

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect } from 'vitest';
import { it, scratchDir } from '../../../fixtures/scratch.ts';
import {
    endRemote,
    type EndSystem
} from '../../../../src/lib/server/machine/usage/remote/session-end.ts';

const SESSION = '26bc028c-f1f3-456c-803b-c855e401626b';
const PID = 4100;

/** A registry folder with one file, and a system in which its program runs until it is ended. */
function world(folder: string, entry: object, goes = true) {
    mkdirSync(folder, { recursive: true });
    writeFileSync(join(folder, `${PID}.json`), JSON.stringify({ pid: PID, ...entry }));
    const ended: number[] = [];
    const system: EndSystem = {
        running: (pid) => pid === PID && !(goes && ended.length > 0),
        starts: () => new Map(),
        end: (pid) => void ended.push(pid),
        pause: () => Promise.resolve()
    };
    return { ended, run: () => endRemote([folder], SESSION, system) };
}

const REMOTE = { sessionId: SESSION, entrypoint: 'sdk-cli', bridgeSessionId: 'session_1' };

describe('endRemote', () => {
    it('ends the program of a session of Remote Control, and says when it stays', async () => {
        const scratch = scratchDir('oculus-remote-end-');
        const goes = world(join(scratch, 'goes'), REMOTE);
        expect(await goes.run()).toBe('ended');
        expect(goes.ended).toEqual([PID]);
        const stays = world(join(scratch, 'stays'), REMOTE, false);
        expect(await stays.run()).toBe('stayed');
    });

    it('ends no session in a terminal, and nothing while a file does not read', async () => {
        const scratch = scratchDir('oculus-remote-end-');
        const terminal = world(join(scratch, 'terminal'), { ...REMOTE, entrypoint: 'cli' });
        expect(await terminal.run()).toBe('live');
        const unread = world(join(scratch, 'unread'), { sessionId: 7 });
        expect(await unread.run()).toBe('live');
        expect([...terminal.ended, ...unread.ended]).toEqual([]);
    });
});
