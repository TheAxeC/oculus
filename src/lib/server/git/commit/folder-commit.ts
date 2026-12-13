// Layer 2, server. The commit of one folder, which the commit box of a Repositories tab limited to
// that folder makes: the git route's `commit` action with a `folder` field, a path of the
// repository. It commits what is staged under the folder and nothing else; a path staged outside
// it stays staged and out of the commit, so the reader never commits a staged path the tab does
// not show.
//
// The commit is made from a temporary index, so it runs every hook a `git commit` runs and leaves
// the repository's own index as it was: `read-tree HEAD` fills the temporary index (`--empty` in a
// repository with no commit yet), the index entries of the paths staged under the folder are
// copied into it from the repository's index (`ls-files -s`, then `update-index --index-info`),
// the paths whose staged change is a deletion are taken out of it (`update-index --force-remove`),
// and `git commit` runs over it, with `GIT_INDEX_FILE` naming it to git and so to every hook. A
// post-commit hook that amends the commit amends it from the same temporary index, so it takes
// nothing from outside the folder either. Each path's index entry is copied as it is, so a file
// staged in part commits its staged version, and a gitlink is one entry.
//
// A staged rename is taken whole when either of its two paths is under the folder, so the commit
// never holds half of one; the status is read with `--renames`, so the rename is one record
// whatever `status.renames` or `diff.renames` the reader's configuration sets. A commit of one
// folder while a merge or a cherry pick is in progress is refused before anything runs, since the
// commit that finishes either is the whole index's; a path in conflict under the folder is refused
// too. Every git here runs through the one call site server/git/git-write.ts exports for its
// subcommand, and the commit itself is git-write.ts's `commit`, so an amend of a pushed commit is
// refused here as there.

import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { changeUnder } from '../../../data/helpers/files/paths.ts';
import { permitted } from '../../core/paths.ts';
import { words } from '../../core/words.ts';
import { pathInside } from '../../core/git/run.ts';
import { QUIET, UNMERGED, type StatusRecord } from '../../core/git/parse.ts';
import {
    allowedRoots,
    commit,
    failed,
    nulList,
    readTree,
    revParse,
    stagedEntries,
    statusIn,
    updateIndex,
    type GitAt,
    type Outcome
} from '../git-write.ts';
import { inProgress } from '../git-index.ts';

/**
 * The paths a commit of `folder` takes, read from the status: every path staged under the folder,
 * and both paths of a staged rename either of whose paths is under it. A path in conflict under
 * the folder is answered as `conflicted`.
 */
async function stagedUnder(
    at: GitAt,
    folder: string
): Promise<{ paths: Set<string>; conflicted: string } | Outcome> {
    const paths = new Set<string>();
    let conflicted = '';
    const take = ({ code, path, from }: StatusRecord): void => {
        if (!changeUnder(folder, { path, from })) return;
        if (UNMERGED.includes(code)) {
            conflicted = conflicted === '' ? path : conflicted;
            return;
        }
        if (QUIET.includes(code[0])) return;
        paths.add(path);
        if (code.startsWith('R') && from !== null) paths.add(from);
    };
    const read = await statusIn(at, take, { untracked: 'normal', renames: true });
    return read.ok ? { paths, conflicted } : read;
}

/**
 * The `--index-info` lines of the staged paths the repository's index holds, as `ls-files -s -z`
 * wrote them (mode, object, stage, a tab, the path), and the staged paths it does not hold, whose
 * staged change is a deletion. The folder and every taken path outside it are listed, each as a
 * literal pathspec, so the read is bounded by the folder rather than by the repository.
 */
async function entriesOf(
    at: GitAt,
    folder: string,
    paths: Set<string>
): Promise<{ lines: string[]; gone: string[] } | Outcome> {
    const outside = [...paths].filter((path) => !changeUnder(folder, { path }));
    const listed = await stagedEntries(at, [folder, ...outside]);
    if (!listed.ok) return listed;
    const held = new Map<string, string>();
    for (const line of listed.output.split('\0')) {
        const tab = line.indexOf('\t');
        if (tab < 0) continue;
        const path = line.slice(tab + 1);
        if (paths.has(path) && line.slice(0, tab).endsWith(' 0')) held.set(path, line);
    }
    const lines = [...paths].flatMap((path) => held.get(path) ?? []);
    const gone = [...paths].filter((path) => !held.has(path));
    return { lines, gone };
}

/**
 * A temporary index made from HEAD (empty with no commit yet) with the entries of `paths` as the
 * repository's index holds them, written to the file `index`, or the outcome of the git that
 * failed.
 */
async function folderIndex(
    at: GitAt,
    folder: string,
    paths: Set<string>,
    index: string
): Promise<Outcome> {
    const head = await revParse(at, ['--verify', '--quiet', 'HEAD']);
    const filled = await readTree(at, head.ok ? ['HEAD'] : ['--empty'], index);
    if (!filled.ok || paths.size === 0) return filled;
    const entries = await entriesOf(at, folder, paths);
    if (!('lines' in entries)) return entries;
    if (entries.lines.length > 0) {
        const lines = entries.lines.map((line) => `${line}\0`).join('');
        const put = await updateIndex(at, ['--index-info'], lines, index);
        if (!put.ok) return put;
    }
    if (entries.gone.length === 0) return filled;
    return updateIndex(at, ['--force-remove', '--stdin'], nulList(entries.gone), index);
}

/**
 * Commit what is staged under `folder` alone, with the message, or amend HEAD with it when
 * `amend` is set, as `commit` of git-write.ts does for the whole index. A folder that is no path
 * inside the repository, a merge or a cherry pick in progress, and a path in conflict under the
 * folder are each refused before the temporary index is made; the folder that holds that index is
 * taken away however the commit ends.
 */
export async function commitFolder(
    at: GitAt,
    folder: string,
    message: string,
    text: Record<string, string>,
    roots: string[] = allowedRoots(),
    amend = false,
    signal?: AbortSignal
): Promise<Outcome> {
    if (!permitted(at.root, roots)) return failed(words(text, 'server.git.unknown_directory'));
    if (!pathInside(at.root, folder)) {
        return failed(words(text, 'server.git.path_outside_workspace', folder));
    }
    const doing = await inProgress(at);
    if (doing === 'merge' || doing === 'cherry-pick') {
        return failed(words(text, 'server.git.folder_commit_in_progress'));
    }
    const staged = await stagedUnder(at, folder);
    if (!('paths' in staged)) return staged;
    if (staged.conflicted !== '')
        return failed(words(text, 'server.git.folder_conflicted', folder));
    const dir = mkdtempSync(join(tmpdir(), 'oculus-index-'));
    const index = join(dir, 'index');
    try {
        const made = await folderIndex(at, folder, staged.paths, index);
        if (!made.ok) return made;
        return await commit(at, message, text, roots, amend, signal, index);
    } finally {
        rmSync(dir, { recursive: true, force: true });
    }
}
