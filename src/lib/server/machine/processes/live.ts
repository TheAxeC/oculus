// Layer 2, server. The dependencies of a Processes read on the machine itself: the process table
// from one `ps` run (ps.ts), the panes of Oculus's tmux sessions, `lsof` for the folders, and the
// machine's shells list (`/etc/shells`), read once for the reads these dependencies serve; a list
// that cannot be read names no shell.

import { readFileSync } from 'node:fs';
import { listPanes } from '../pty/panes/listing.ts';
import { lsofFolders } from './folders.ts';
import { readPrograms, readTable } from './ps.ts';
import type { ReadDeps } from './read.ts';
import { shellNames } from './table.ts';

/** The machine's list of the shells a user may log in with. */
const SHELLS_FILE = '/etc/shells';

/** The base names of the shells the machine lists, none when the list cannot be read. */
function machineShells(): ReadonlySet<string> {
    try {
        return shellNames(readFileSync(SHELLS_FILE, 'utf8'));
    } catch {
        return new Set();
    }
}

/** The live dependencies of a read; `projects` gives the absolute folder of every project. */
export function liveDeps(projects: () => string[]): ReadDeps {
    let shells: ReadonlySet<string> | null = null;
    return {
        table: (signal) => readTable(signal === undefined ? {} : { signal }),
        programs: (signal) => readPrograms(signal === undefined ? {} : { signal }),
        panes: () => listPanes(),
        folders: (pids, signal) => lsofFolders(pids, signal === undefined ? {} : { signal }),
        projects,
        shells: () => (shells ??= machineShells())
    };
}
