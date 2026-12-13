// Layer 2, server. The changes of one repository uncut, for GET /api/git?status=<root>: the four
// change lists the `git` channel carries (staged, changes, untracked, merge), each with every path
// git lists rather than the first MAX_ENTRIES the channel keeps (server/core/git/state.ts), and
// with `folder`, a path of the repository, only the changes under that folder (a rename or a copy
// when either of its paths is). The Repositories view reads it when a list of the channel is cut,
// so its Changes, its counts and the paths its group actions send cover every change.
//
// It runs the read-only module's own two commands of the state read, unchanged: `diff --numstat
// -z` for the line counts and `status --porcelain=v1 -z --untracked-files=all --renames` read
// record by record, through server/core/git/run.ts's call sites, so the gate that says what that
// module runs holds for this read. The lists are sorted by parse.ts's `statusCollector`, the one
// the state read uses, and a record outside the folder is never handed to it.

import { changeUnder } from '../../../data/helpers/files/paths.ts';
import { permitted } from '../../core/paths.ts';
import { words } from '../../core/words.ts';
import { parseNumstat, statusCollector, type StatusLists } from '../../core/git/parse.ts';
import {
    pathInside,
    reasonOf,
    run,
    runRecords,
    TIMEOUT_MS,
    type Read
} from '../../core/git/run.ts';
import type { GitCredentials } from '../../core/git/credentials.ts';

/**
 * The change lists of `root` under `folder` (the whole repository for the empty folder), uncut.
 * A root the reads may not name, or a folder that is not a path inside the repository, is refused
 * before git runs; a status read that fails is answered with git's reason.
 */
export async function changesUnder(
    credentials: GitCredentials,
    root: string,
    folder: string,
    text: Record<string, string>,
    roots: string[]
): Promise<Read<StatusLists>> {
    if (!permitted(root, roots)) {
        return { ok: false, error: words(text, 'server.git.unknown_directory') };
    }
    if (folder !== '' && !pathInside(root, folder)) {
        return { ok: false, error: words(text, 'server.git.path_outside_workspace', folder) };
    }
    const counts = await run(credentials, root, ['diff', '--numstat', '-z'], TIMEOUT_MS);
    const lists = statusCollector(parseNumstat(counts.ok ? counts.text : ''), Infinity);
    const listing = await runRecords(
        credentials,
        root,
        ['status', '--porcelain=v1', '-z', '--untracked-files=all', '--renames'],
        TIMEOUT_MS,
        (record) => {
            if (changeUnder(folder, record)) lists.add(record);
        }
    );
    if (!listing.ok) return { ok: false, error: reasonOf(listing, text) };
    return { ok: true, value: lists.lists() };
}
