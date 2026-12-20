// Layer 4, test helper. The options of one Live HPC watcher (watchHpc in
// src/lib/server/machine/hpc/poll.ts) over a cluster named `cluster`: one day of finished jobs, no
// prewarm, the home folder for logs and the words a failed poll is said in. A test hands them to
// watchHpc with its own runner, and the Recover read where it takes one. They are built anew on
// each call, so no test reads a list another test changed.

import type { watchHpc } from '../../../../src/lib/server/machine/hpc/poll.ts';

/** The watcher's options, less the runner and the Recover read a test brings. */
export function clusterOptions(): Omit<Parameters<typeof watchHpc>[1], 'runner' | 'recover'> {
    return {
        resource: 'cluster',
        name: 'cluster',
        host: 'cluster',
        failures: [],
        days: 1,
        pollMin: 20,
        quotaMin: 60,
        prewarm: false,
        logDirs: ['.'],
        words: { sshExited: 'ssh exited {0}', slurmLate: 'late', overrun: 'overrun' }
    };
}
