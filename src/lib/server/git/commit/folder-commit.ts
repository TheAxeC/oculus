// Layer 2, server. The commit of part of what is staged: the git route's `commit` action with a
// `folder` field, a path of the repository, which the commit box of a Repositories tab limited to
// that folder makes, or with a `listed` field, the paths a Session tab lists under "Only this
// session". It commits what is staged under the folder, or the listed paths that are staged, and
// nothing else; a path staged outside it stays staged and out of the commit, so the reader never
// commits a staged path the tab does not show.
//
// The commit is made from a temporary index, so it runs every hook a `git commit` runs and leaves
// the repository's own index as it was: `read-tree HEAD` fills the temporary index (`--empty` in a
// repository with no commit yet), the index entries of the paths taken are copied into it from the
// repository's index (`ls-files -s`, then `update-index --index-info`), the paths whose staged
// change is a deletion are taken out of it (`update-index --force-remove`), and `git commit` runs
// over it, with `GIT_INDEX_FILE` naming it to git and so to every hook. A post-commit hook that
// amends the commit amends it from the same temporary index, so it takes nothing else either. Each
// path's index entry is copied as it is, so a file staged in part commits its staged version, and
// a gitlink is one entry. A commit that takes no path is the commit of HEAD's tree, which git
// refuses in the words it says for a commit with nothing staged.
//
// A staged rename is taken whole when either of its two paths is taken, so the commit never holds
// half of one; the status is read with `--renames`, so the rename is one record whatever
// `status.renames` or `diff.renames` the reader's configuration sets. A commit of one folder while
// a merge or a cherry pick is in progress, and a commit of listed paths while a merge, a cherry
// pick or a rebase is, is refused before anything runs, since the commit that finishes either is
// the whole index's; a path in conflict among those taken is refused too. A listed path that is not
// inside the repository is refused, a path listed twice is taken once and a listed path that is
// not staged is left out. Every git here runs through the one call site server/git/git-write.ts
// exports for its subcommand, and the commit itself is git-write.ts's `commit`, so an amend of a
// pushed commit is refused here as there.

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

/** What a commit takes: whether a status record's path, or the path it was renamed from, is its. */
type Taken = { takes: (change: { path: string; from?: string | null }) => boolean };

/**
 * The paths a commit takes, read from the status: every staged path `taken` takes, and both paths
 * of a staged rename either of whose paths it takes. A path in conflict it takes is answered as
 * `conflicted`.
 */
async function stagedOf(
    at: GitAt,
    taken: Taken
): Promise<{ paths: Set<string>; conflicted: string } | Outcome> {
    const paths = new Set<string>();
    let conflicted = '';
    const take = ({ code, path, from }: StatusRecord): void => {
        if (!taken.takes({ path, from })) return;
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
 * staged change is a deletion. `bound` and every taken path outside it are listed, each as a
 * literal pathspec, so the read is bounded by what the commit can take rather than by the
 * repository.
 */
async function entriesOf(
    at: GitAt,
    bound: readonly string[],
    paths: Set<string>
): Promise<{ lines: string[]; gone: string[] } | Outcome> {
    const outside = [...paths].filter((path) => !bound.some((one) => changeUnder(one, { path })));
    const listed = await stagedEntries(at, [...bound, ...outside]);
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
async function partIndex(
    at: GitAt,
    bound: readonly string[],
    paths: Set<string>,
    index: string
): Promise<Outcome> {
    const head = await revParse(at, ['--verify', '--quiet', 'HEAD']);
    const filled = await readTree(at, head.ok ? ['HEAD'] : ['--empty'], index);
    if (!filled.ok || paths.size === 0) return filled;
    const entries = await entriesOf(at, bound, paths);
    if (!('lines' in entries)) return entries;
    if (entries.lines.length > 0) {
        const lines = entries.lines.map((line) => `${line}\0`).join('');
        const put = await updateIndex(at, ['--index-info'], lines, index);
        if (!put.ok) return put;
    }
    if (entries.gone.length === 0) return filled;
    return updateIndex(at, ['--force-remove', '--stdin'], nulList(entries.gone), index);
}

/** How a commit of part of the index ends: the message, the amend and the signal of the route. */
type PartCommit = {
    message: string;
    text: Record<string, string>;
    roots: string[];
    amend: boolean;
    signal?: AbortSignal;
};

/**
 * Commit the staged paths `taken` takes through a temporary index, refusing a path in conflict
 * among them with `conflict`'s words; the folder that holds that index is taken away however the
 * commit ends.
 */
async function commitPart(
    at: GitAt,
    taken: Taken,
    bound: readonly string[],
    conflict: (path: string) => string,
    part: PartCommit
): Promise<Outcome> {
    const staged = await stagedOf(at, taken);
    if (!('paths' in staged)) return staged;
    if (staged.conflicted !== '') return failed(conflict(staged.conflicted));
    const dir = mkdtempSync(join(tmpdir(), 'oculus-index-'));
    const index = join(dir, 'index');
    try {
        const made = await partIndex(at, bound, staged.paths, index);
        if (!made.ok) return made;
        const { message, text, roots, amend, signal } = part;
        return await commit(at, message, text, roots, amend, signal, index);
    } finally {
        rmSync(dir, { recursive: true, force: true });
    }
}

/**
 * Commit what is staged under `folder` alone, with the message, or amend HEAD with it when
 * `amend` is set, as `commit` of git-write.ts does for the whole index. A folder that is no path
 * inside the repository, a merge or a cherry pick in progress, and a path in conflict under the
 * folder are each refused before the temporary index is made.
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
    const taken: Taken = { takes: (change) => changeUnder(folder, change) };
    const conflict = () => words(text, 'server.git.folder_conflicted', folder);
    return commitPart(at, taken, [folder], conflict, { message, text, roots, amend, signal });
}

/**
 * Commit the listed paths that are staged, each once, with the message, or amend HEAD with them
 * alone when `amend` is set. A listed path that is no path inside the repository, a merge, a cherry
 * pick or a rebase in progress, and a listed path in conflict are each refused before the temporary
 * index is made; a list that takes no staged path commits nothing, in git's own words.
 */
export async function commitListed(
    at: GitAt,
    listed: readonly string[],
    message: string,
    text: Record<string, string>,
    roots: string[] = allowedRoots(),
    amend = false,
    signal?: AbortSignal
): Promise<Outcome> {
    if (!permitted(at.root, roots)) return failed(words(text, 'server.git.unknown_directory'));
    const outside = listed.find((path) => !pathInside(at.root, path));
    if (outside !== undefined) {
        return failed(words(text, 'server.git.path_outside_workspace', outside));
    }
    if ((await inProgress(at)) !== '') {
        return failed(words(text, 'server.git.listed_commit_in_progress'));
    }
    const wanted = new Set(listed);
    const taken: Taken = {
        takes: ({ path, from }) =>
            wanted.has(path) || (typeof from === 'string' && wanted.has(from))
    };
    const conflict = (path: string) => words(text, 'server.git.listed_conflicted', path);
    return commitPart(at, taken, [], conflict, { message, text, roots, amend, signal });
}
