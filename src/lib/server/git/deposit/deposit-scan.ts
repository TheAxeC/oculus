// Layer 2, server. What the deposit's scan objects to in the files a deposit would ship: a name
// that looks like a credential, a file too big for a public repository, and a missing README, the
// document the hub's `project_docs` names inside the code folder. It is handed the files with their
// sizes and the paths the deposit holds, and runs no command: a commit of the Deposits view hands
// it the files its index stages with their sizes in the index (index/commit.ts), a Snapshot the
// tree the code folder ships (deposit.ts), and the Zenodo copy the files on its disk
// (`sizedOnDisk`).

import { statSync } from 'node:fs';
import { join } from 'node:path';
import type { DepositFinding as Finding } from '../../../data/model/index.ts';

/** Names and suffixes that look like a credential, and the size above which a file is flagged. */
const SECRET_HINTS = ['.secrets', '.env', '.netrc', 'id_rsa', 'credentials'];
const SECRET_SUFFIXES = ['.pem', '.key'];
const BIG_FILE_MB = 25;

/** One file the scan reads: its path and its size in bytes. */
export type Sized = { path: string; bytes: number };

/**
 * Anything of `files` that looks like a credential or is too big to belong in a public repository,
 * and the README `readme` (a path against the code folder) when `held`, the paths the deposit
 * holds, lacks it; null asks for none.
 */
export function scan(
    files: readonly Sized[],
    held: readonly string[],
    readme: string | null
): Finding[] {
    const found: Finding[] = [];
    for (const { path, bytes } of files) {
        const low = path.toLowerCase();
        if (SECRET_HINTS.some((hint) => low.includes(hint)) || SECRET_SUFFIXES.some(endsIn(low))) {
            found.push({ kind: 'secret', path, mb: 0 });
        }
        const mb = bytes / 1e6;
        if (mb > BIG_FILE_MB) found.push({ kind: 'large', path, mb: Math.round(mb) });
    }
    if (readme !== null && !held.includes(readme)) {
        found.push({ kind: 'readme', path: readme, mb: 0 });
    }
    return found;
}

/** The files `paths` of the folder `dir`, each with its size on the disk, 0 for one not there. */
export function sizedOnDisk(dir: string, paths: readonly string[]): Sized[] {
    return paths.map((path) => ({ path, bytes: sizeOf(join(dir, path)) }));
}

function endsIn(low: string): (suffix: string) => boolean {
    return (suffix) => low.endsWith(suffix);
}

function sizeOf(file: string): number {
    try {
        return statSync(file).size;
    } catch {
        return 0;
    }
}
