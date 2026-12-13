// Layer 2, server. A deposit's mirror as a root of the git route (server/git/git-routes.ts): the
// Deposits view draws the mirror's Graph, Stashes, Tags, Branches and Worktrees with the views of
// the Repositories view, whose actions post to /api/git with the mirror's folder as the root.
//
// What may not happen there is a commit that the deposit route's scan never read: on a root under
// the mirrors folder, a mirror's own worktrees included, the git route refuses every action that
// makes a commit (Commit, Amend, Cherry Pick, Merge, Continue Rebase, Sync) and every action that
// sends one (Push, Publish, and Push Tags, which sends the commits its tags point to), whose path
// is the deposit route's Push with its manifest write (G30). Every other action on a mirror runs
// inside the deposit checks' hold on its project, so no check reads the mirror halfway through it,
// and the checks run again for the project after it; a Fetch that went through drops the failed
// fetch kept for the mirror first, as the deposit route's Fetch does (G156).
//
// Pull on a mirror merges whatever the user's `pull.rebase` says (`--no-rebase --no-edit`); a
// merge that stops on conflicts is aborted at once and refused in the catalog's words, so a mirror
// is never left mid-merge for a view that has no merge editor. A worktree of a mirror is made where
// the git route makes any worktree, `<mirror>/<git.worktrees_dir>/<name>`; before it is made, that
// folder is written into the mirror's `.git/info/exclude`, so neither its status nor a Snapshot's
// `add -A` takes it in, and the Snapshot leaves it standing (deposit-tree.ts).

import { appendFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { below, permitted } from '../../core/paths.ts';
import { words } from '../../core/words.ts';
import { abortMerge } from '../git-index.ts';
import { failed, pullIn, upstream, type GitAt, type Outcome } from '../git-write.ts';
import type { DepositChecks } from './compare/checks.ts';

/** The mirrors folder, the projects a root under it belongs to, and the deposit checks. */
export type MirrorRoutes = {
    dir: string;
    ids: (root: string) => string[];
    checks?: Pick<DepositChecks, 'exclusive' | 'checkProjects' | 'fetched'>;
};

/** The git route's actions that make or send a commit, refused on a mirror. */
const MIRROR_REFUSED = [
    'commit',
    'cherryPick',
    'merge',
    'continueRebase',
    'sync',
    'push',
    'publish',
    'pushTags'
];

/** Whether `root` lies under the mirrors folder: a mirror, or a worktree of one. */
export function onMirror(mirrors: MirrorRoutes | undefined, root: string): boolean {
    return mirrors !== undefined && below(root, mirrors.dir);
}

/** The refusal of `action` on `root`, or null when the action may run there. */
export function mirrorRefusal(
    mirrors: MirrorRoutes | undefined,
    root: string,
    action: string,
    text: Record<string, string>
): string | null {
    if (!onMirror(mirrors, root) || !MIRROR_REFUSED.includes(action)) return null;
    return words(text, 'server.git.mirror_commit');
}

/**
 * Run `work` on the mirror `root` inside the deposit checks' hold on its project, and run the
 * checks for its projects again afterwards, whatever the work answered. A Fetch that went through
 * runs them as the deposit route's Fetch does: the failed fetch kept for the mirror is dropped
 * first (`fetched`).
 */
export async function heldOnMirror(
    mirrors: MirrorRoutes,
    root: string,
    action: string,
    work: () => Promise<Outcome>
): Promise<Outcome> {
    const ids = mirrors.ids(root);
    const checks = mirrors.checks;
    if (checks === undefined || ids.length === 0) return work();
    const done = await checks.exclusive(ids[0], work);
    if (done.ok && action === 'fetch') for (const id of ids) void checks.fetched(id);
    else void checks.checkProjects(ids);
    return done;
}

/** Write `/<dir>/` into the mirror's `.git/info/exclude`, once. */
export function excludeWorktrees(root: string, dir: string): void {
    const info = join(root, '.git', 'info');
    const file = join(info, 'exclude');
    const line = `/${dir.replace(/^\/+|\/+$/g, '')}/`;
    const held = existsSync(file) ? readFileSync(file, 'utf8') : '';
    if (held.split('\n').includes(line)) return;
    mkdirSync(info, { recursive: true });
    appendFileSync(file, `${held === '' || held.endsWith('\n') ? '' : '\n'}${line}\n`, 'utf8');
}

/**
 * Pull on a mirror: a merge whatever the configuration says, and a merge that stops aborted and
 * refused, so the mirror is as it was.
 */
export async function mirrorPull(
    at: GitAt,
    text: Record<string, string>,
    roots: string[],
    signal?: AbortSignal
): Promise<Outcome> {
    if (!permitted(at.root, roots)) return failed(words(text, 'server.git.unknown_directory'));
    const up = await upstream(at);
    if (!up.ok) return failed(words(text, 'server.git.pull_no_upstream'));
    const pulled = await pullIn(at, signal, ['--no-rebase', '--no-edit']);
    if (pulled.ok) return pulled;
    const aborted = await abortMerge(at, text, roots);
    return aborted.ok ? failed(words(text, 'server.deposit.pull_conflict')) : pulled;
}
