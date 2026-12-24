// Layer 2, server. The end of a session that runs for Claude's apps alone. Remote Control runs such
// a session with no terminal, and a second program on its transcript would write beside the first,
// so a resume in a terminal ends the first one here and waits until it has gone.
//
// This is the one place that signals a program the registry names. It asks the registry again at
// the request, so the program is the session's own at that moment (sessions/registry.ts checks its
// start time), and it ends no program but one of Remote Control: a session in a terminal is never
// ended.

import { registeredNow, systemProbe, type Probe } from '../../../sessions/registry.ts';

/** How long the program has to end after it was asked to. */
const END_WAIT_MS = 10_000;
/** How often the wait looks whether it has gone. */
const END_POLL_MS = 100;

/** What the end asks of the system, injected so a test answers for it. */
export type EndSystem = Probe & {
    end(pid: number): void;
    pause(milliseconds: number): Promise<void>;
};

const realSystem: EndSystem = {
    ...systemProbe,
    end: (pid) => {
        process.kill(pid, 'SIGTERM');
    },
    pause: (milliseconds) => new Promise((done) => setTimeout(done, milliseconds))
};

/**
 * End the program that runs a session for Claude's apps. `ended` when none runs any more, `live`
 * when the session's program is another one or cannot be known, and `stayed` when it did not go.
 */
export async function endRemote(
    registries: readonly string[],
    session: string,
    system: EndSystem = realSystem
): Promise<'ended' | 'live' | 'stayed'> {
    const { entry, unread } = registeredNow(registries, session, system);
    if (unread) return 'live';
    if (entry === null) return 'ended';
    const { pid, remote } = entry;
    if (!remote || pid === null) return 'live';
    try {
        system.end(pid);
    } catch {
        // It ended by itself in between, or the system refused; the wait tells which.
    }
    for (let waited = 0; system.running(pid); waited += END_POLL_MS) {
        if (waited >= END_WAIT_MS) return 'stayed';
        await system.pause(END_POLL_MS);
    }
    return 'ended';
}
