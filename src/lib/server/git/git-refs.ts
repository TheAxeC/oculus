// Layer 2, server. Stashes, tags and worktrees, as VS Code's Source Control makes them: a stash of
// the tracked changes, of every change with the untracked files, or of what is staged, each with
// an optional message; a stash applied, popped or dropped; a tag made at HEAD or at a commit,
// annotated when it has a message, and a tag deleted; a local branch deleted by `branch -d`, or by
// `branch -D` once the page has asked; and a worktree made on a branch of its own under the root's
// worktrees folder, or taken away with its branch. Every call reaches git through the one call site
// server/git/git-write.ts exports for its subcommand.
//
// A stash is addressed by git's own name for it, `stash@{<n>}`, and nothing else is taken, so a
// request can never hand the stash command a revision or an option. A stash applied or popped over
// changes it conflicts with leaves the conflicts in the index, as git does, and the answer names
// them: the view draws them under Merge Changes, and a popped stash that conflicted is kept.
//
// The records of `status --porcelain=v1 -z` are read one by one as git writes them, through
// git-write.ts's `statusHolds`, which ends the read at the first record a stash would take.

import { existsSync } from 'node:fs';
import { basename, isAbsolute, resolve } from 'node:path';
import { permitted, realPath } from '../core/paths.ts';
import { words } from '../core/words.ts';
import { byKey } from '../../data/helpers/guards.ts';
import { isWorktreePath, validName, worktreePath } from '../../data/helpers/worktrees.ts';
import { BRANCH_NOT_MERGED } from '../../data/model/index.ts';
import { REFS_FORMAT, STASH_REF, parseBranches, type StatusRecord } from '../core/git/parse.ts';
import {
    allowedRoots,
    branch as branchIn,
    checkName,
    checkStart,
    failed,
    refFormat,
    revParse,
    statusHolds,
    stashIn,
    tagIn,
    withFile,
    worktreeIn,
    type GitAt,
    type Outcome
} from './git-write.ts';
import { stoppedOn } from './git-index.ts';

/** What a stash takes: the tracked changes, those and the untracked files, or what is staged. */
export type StashMode = 'tracked' | 'untracked' | 'staged';

const STASH_FLAGS: Record<StashMode, string[]> = {
    tracked: [],
    untracked: ['--include-untracked'],
    staged: ['--staged']
};

/**
 * Whether a status record is something the stash would take, so a stash of nothing is refused
 * with a sentence rather than git's own quiet success that made no stash.
 */
function takes({ code }: StatusRecord, mode: StashMode): boolean {
    if (mode === 'staged') return !code.startsWith(' ') && !code.startsWith('?');
    if (mode === 'tracked') return code !== '??';
    return true;
}

/** Stash the changes the mode names, with the message when one is given. */
export async function stash(
    at: GitAt,
    mode: StashMode,
    message: string,
    text: Record<string, string>,
    roots: string[] = allowedRoots()
): Promise<Outcome> {
    if (!permitted(at.root, roots)) return failed(words(text, 'server.git.unknown_directory'));
    const flags = byKey(STASH_FLAGS, mode);
    if (flags === undefined) return failed(words(text, 'server.git.not_a_way_to_stash'));
    const something = await statusHolds(at, (record) => takes(record, mode));
    if (something !== true) {
        return something === false ? failed(words(text, 'server.git.nothing_to_stash')) : something;
    }
    const body = typeof message === 'string' ? message.trim() : '';
    const done = await stashIn(at, [
        'push',
        ...flags,
        ...(body === '' ? [] : [`--message=${body}`])
    ]);
    if (!done.ok && mode === 'staged' && stagedUnknown(done.error)) {
        return failed(words(text, 'server.git.git_too_old_for_staged'));
    }
    return done;
}

/** Whether git refused `--staged` as an option it does not know, as a git before 2.35 does. */
export function stagedUnknown(error: string): boolean {
    return /unknown option [`']?staged/.test(error);
}

/** Apply, pop or drop one stash by git's own name for it. */
export async function stashAct(
    at: GitAt,
    act: 'apply' | 'pop' | 'drop',
    ref: string,
    text: Record<string, string>,
    roots: string[] = allowedRoots()
): Promise<Outcome> {
    if (!permitted(at.root, roots)) return failed(words(text, 'server.git.unknown_directory'));
    if (!['apply', 'pop', 'drop'].includes(act)) {
        return failed(words(text, 'server.git.not_a_stash_action'));
    }
    if (typeof ref !== 'string' || !STASH_REF.test(ref)) {
        return failed(words(text, 'server.git.not_a_stash'));
    }
    const done = await stashIn(at, [act, ref]);
    if (done.ok || act === 'drop') return done;
    return stoppedOn(at, done, text, act === 'pop' ? 'pop' : 'apply');
}

/** Whether a name is one git takes for a tag, judged by git over the whole ref. */
async function tagName(at: GitAt, name: string, text: Record<string, string>): Promise<string> {
    if (typeof name !== 'string' || name.trim() === '') {
        return words(text, 'server.git.tag_needs_name');
    }
    if (name.startsWith('-')) return words(text, 'server.git.not_tag_name', name);
    const judged = await refFormat(at, [`refs/tags/${name}`]);
    return judged.ok ? '' : words(text, 'server.git.not_tag_name', name);
}

/**
 * Make a tag at HEAD, or at the commit `start` names: a plain one, or an annotated one carrying
 * the message when it has one. The message goes through a file, as a commit's does.
 */
export async function createTag(
    at: GitAt,
    name: string,
    message: string,
    text: Record<string, string>,
    roots: string[] = allowedRoots(),
    start?: string
): Promise<Outcome> {
    if (!permitted(at.root, roots)) return failed(words(text, 'server.git.unknown_directory'));
    const wrong = await tagName(at, name, text);
    if (wrong !== '') return failed(wrong);
    const point: string[] = [];
    if (start !== undefined) {
        const refusal = checkStart(start, text);
        if (refusal !== '') return failed(refusal);
        point.push(start);
    }
    const body = typeof message === 'string' ? message.trim() : '';
    if (body === '') return tagIn(at, [name, ...point]);
    return withFile('oculus-tag-', body, (file) => tagIn(at, ['-a', name, '-F', file, ...point]));
}

/** Delete one tag here; a tag already pushed stays on the remote. */
export async function deleteTag(
    at: GitAt,
    name: string,
    text: Record<string, string>,
    roots: string[] = allowedRoots()
): Promise<Outcome> {
    if (!permitted(at.root, roots)) return failed(words(text, 'server.git.unknown_directory'));
    const wrong = await tagName(at, name, text);
    if (wrong !== '') return failed(wrong);
    return tagIn(at, ['-d', name]);
}

/**
 * The refusal of a branch that cannot be deleted before git is asked, or null: a name git does not
 * accept, a branch the repository lacks, and the branch checked out here.
 */
async function undeletable(
    at: GitAt,
    name: string,
    text: Record<string, string>,
    roots: string[]
): Promise<Outcome | null> {
    const wrong = await checkName(at, name, text, roots);
    if (wrong !== '') return failed(wrong);
    const listed = await branchIn(at, [REFS_FORMAT]);
    if (!listed.ok) return listed;
    const found = parseBranches(listed.output).find((one) => one.name === name);
    if (found === undefined) return failed(words(text, 'server.git.not_a_branch_here', name));
    if (found.current) return failed(words(text, 'server.git.checked_out_kept', name));
    return null;
}

/**
 * Delete a local branch with `branch -d`, which git refuses for a branch not merged into its
 * upstream, or into HEAD when it has none, and for one a worktree has checked out; git's reason is
 * the answer and the branch stays. A branch git calls not fully merged is refused with the code
 * `not-merged`, found in git's whole error stream, which the page answers with its second
 * question; the command runs with git's messages in English so that refusal is recognised whatever
 * the reader's language. The branch checked out here is refused before git is asked.
 */
export async function deleteBranch(
    at: GitAt,
    name: string,
    text: Record<string, string>,
    roots: string[] = allowedRoots()
): Promise<Outcome> {
    const refused = await undeletable(at, name, text, roots);
    if (refused !== null) return refused;
    return branchIn(at, ['-d', name], {
        env: { LC_ALL: 'C' },
        codes: { 'is not fully merged': BRANCH_NOT_MERGED }
    });
}

/**
 * Delete a local branch with `branch -D`, which git runs whether or not the branch is merged. It is
 * the one write of this module that discards commits no other branch holds, and the page sends it
 * only after the question Delete Anyway asks. The same refusals as `deleteBranch` come first.
 */
export async function deleteBranchAnyway(
    at: GitAt,
    name: string,
    text: Record<string, string>,
    roots: string[] = allowedRoots()
): Promise<Outcome> {
    const refused = await undeletable(at, name, text, roots);
    if (refused !== null) return refused;
    return branchIn(at, ['-D', name]);
}

// ---------------------------------------------------------------- worktrees

/**
 * The refusal of a worktree read or write at `path`: a repository outside the roots served, or a
 * path that is no worktree this tool made under the root's worktrees folder `dir`, the folder
 * `git.worktrees_dir` names; null when neither holds. Both sides go through realpath first, so a
 * `..` inside either is worked out and a symbolic link under the worktrees folder that points at
 * another repository resolves to where it points and is refused; a path that does not exist is
 * refused too, since there is nothing to remove or diff. The rule itself is
 * data/helpers/worktrees.ts's, which the page reads too.
 */
export function worktreeRefusal(
    at: GitAt,
    { path, dir }: { path: string; dir: string },
    text: Record<string, string>,
    roots: string[]
): Outcome | null {
    if (!permitted(at.root, roots)) return failed(words(text, 'server.git.unknown_directory'));
    const named = typeof path === 'string' && path !== '' && isAbsolute(path);
    const full = named && validName(basename(resolve(path))) ? realPath(path) : null;
    const top = realPath(at.root);
    if (full === null || top === null || !isWorktreePath(top, full, dir)) {
        return failed(words(text, 'server.git.outside_worktrees'));
    }
    return null;
}

/**
 * Make a worktree of the root on a new branch of the same name, under the root's own worktrees
 * folder `dir`. The name is one path segment and a name git accepts as a branch, and the folder
 * must not already be there: a worktree over an existing folder is a merge of two unrelated things.
 */
export async function createWorktree(
    at: GitAt,
    name: string,
    dir: string,
    text: Record<string, string>,
    roots: string[] = allowedRoots(),
    signal?: AbortSignal
): Promise<Outcome> {
    const wrong = await checkName(at, name, text, roots);
    if (wrong !== '') return failed(wrong);
    if (!validName(name)) return failed(words(text, 'server.git.worktree_name', name));
    const path = worktreePath(at.root, name, dir);
    if (existsSync(path)) return failed(words(text, 'server.git.already_something', path));
    return worktreeIn(at, ['add', '-b', name, path, 'HEAD'], signal);
}

/**
 * Take a worktree away, and the branch it was on with it. A worktree holding uncommitted work is
 * refused before anything runs: `git worktree remove` would refuse it too, and the reason is worth
 * more than git's. The branch goes by `-d`, which git refuses for a branch not merged into its
 * upstream, or into HEAD when it has none, so such a branch stays and the answer says so. `dir` is
 * the worktrees folder the path must lie in.
 */
export async function removeWorktree(
    at: GitAt,
    path: string,
    dir: string,
    text: Record<string, string>,
    roots: string[] = allowedRoots()
): Promise<Outcome> {
    const refused = worktreeRefusal(at, { path, dir }, text, roots);
    if (refused !== null) return refused;
    if (!existsSync(path)) return failed(words(text, 'server.git.no_worktree_at', path));
    // Untracked files count here, unlike the merge: `git worktree remove` would take the folder and
    // them with it, and a file git never saw is a file nobody can get back.
    const tree: GitAt = { ...at, root: path };
    const dirty = await statusHolds(tree, () => true);
    if (dirty !== false) {
        return dirty === true ? failed(words(text, 'server.git.worktree_dirty')) : dirty;
    }
    const head = await revParse(tree, ['--abbrev-ref', 'HEAD']);
    const name = head.ok ? head.output.trim() : '';
    const gone = await worktreeIn(at, ['remove', path]);
    if (!gone.ok) return gone;
    if (name === '' || name === 'HEAD') return gone;
    const dropped = await branchIn(at, ['-d', name]);
    if (dropped.ok) return { ok: true, output: `${gone.output}${dropped.output}`, error: '' };
    return {
        ok: true,
        output: `${gone.output}${words(text, 'server.git.branch_kept', name, dropped.error)}`,
        error: ''
    };
}
