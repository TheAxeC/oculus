// Layer 3, view helper of views/sources/repositories/diff/Diff.svelte. The reads a diff is made of:
// the one request of a file's, a commit's, a stash's, a worktree's or a Replace Preview's diff (the
// last a POST, answers.ts's diffRequest), a file of the Refactor Preview (read from the preview),
// or several reads joined into one answer. A group of changes is one read per path (for a pane the
// Repositories view opened, the group's paths read uncut first when the git state cut it or the tab
// is limited to a folder, whose paths under it alone it takes; a session's pane reads the paths its
// section lists, under the `session` scope the group's paths among the session's (`listed`), read
// uncut first when the git state cut it; under `git.untracked_changes` mixed the changed group's
// paths include the new files, each read named as new, so the server reads it from the disk with no
// `git diff`), and a comparison of a ref with a commit is one read of the files the two differ in
// and then one per file, each holding the file's two sides; a comparison named with a path is that
// one file's read. Reads of the same diff run a few at a time. The comparison of a save conflict is
// one read of the file as the disk holds it, which is the left side; the right side is the source
// tab's own text, which the pane puts in as the tab changes. The comparison of an app's quick diff
// is the file as the disk holds it against the original the app's source control gives, asked of
// the host with a `scm` request of `/api/app-host`. A file of a deposit's Changes is the two texts
// the deposit route answers for it, and a group of them one such read per file the group listed
// when its Open Changes was pressed. `readKeyOf` is the key a pane's read is made under, which
// tells it when to read again.

import { mapShape, readJson, readOr } from '$lib/data/shapes/shapes';
import { refusedAnswer } from '$lib/state/shared/answers/answers';
import { TEXT_LIMIT } from '$lib/state/sources/fs';
import { readCapped } from '$lib/state/sources/fs.svelte';
import { previewKey } from '$lib/state/sources/repositories/diff/replace-preview';
import type { PreviewSides } from '$lib/state/system/machine/refactor/preview.svelte';
import { refactorKey } from '$lib/state/sources/repositories/diff/refactor-subject';
import {
    commitFilesOf,
    diffAnswerOf,
    diffRequest,
    type DiffAnswer,
    type DiffRequest
} from '$lib/state/sources/repositories/answers';
import { joinAnswers, refCompareUrl } from '$lib/state/sources/repositories/diff/compare';
import { diffUrl, type DiffState } from '$lib/state/sources/repositories/diff/subject';
import { fileDiffUrl, readAll } from '$lib/state/sources/repositories/repositories';
import {
    limitedGit,
    listedGit,
    readUncut,
    wantsUncut
} from '$lib/state/sources/repositories/changes/limited';
import type { GitEntry, GitState } from '$lib/state/client/selectors.svelte';
import {
    shownChanges,
    type UntrackedChanges
} from '$lib/state/sources/repositories/changes/untracked';

/** How many files of a group's or a comparison's diff are read at once. */
const GROUP_READS = 6;

/** The two texts of a file of the pending Refactor Preview, by its identity, root and path. */
export type RefactorSides = (id: string, root: string, path: string) => PreviewSides | null;

/** What one request answered: whether the server took it, and what its body held. */
async function answer(request: DiffRequest): Promise<DiffAnswer> {
    const response = await fetch(request.url, request.init);
    return diffAnswerOf(response.ok, await readJson(response));
}

/**
 * The file of a save conflict as the disk holds it; a file that is not there is an empty side. No
 * git diff compares it with the tab's text, so it carries no git line changes and the pane draws
 * Monaco's own diff.
 */
async function diskSide(state: DiffState): Promise<DiffAnswer> {
    const response = await fetch(diffUrl(state), { cache: 'no-cache' });
    if (!response.ok && response.status !== 404) {
        return {
            ok: false,
            files: null,
            attributes: null,
            conflicted: false,
            error: refusedAnswer(response.status)
        };
    }
    const original = response.ok ? (await readCapped(response, TEXT_LIMIT)).text : '';
    const sides = {
        oldPath: state.path,
        newPath: state.path,
        head: [],
        binary: false,
        encoded: false,
        original,
        modified: ''
    };
    return { ok: true, files: [sides], attributes: null, conflicted: false, error: undefined };
}

/**
 * The file as the disk holds it against the original an app's source control gives it (the
 * control's quick diff). A control that is gone, or gives no original, is an unread side. No git
 * diff compares the two, so the file carries no git line changes and the pane draws Monaco's own.
 */
async function sourceSide(state: DiffState, token: string): Promise<DiffAnswer> {
    const { original } = state;
    const gone: DiffAnswer = {
        ok: false,
        files: null,
        attributes: null,
        conflicted: false,
        error: 'gone'
    };
    if (original === undefined) return gone;
    const response = await fetch('/api/app-host', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-oculus-token': token },
        body: JSON.stringify({
            action: 'scm',
            app: original.app,
            id: original.id,
            op: { kind: 'original', root: state.root, path: state.path }
        })
    });
    const asked = (await readJson(response)) as { ok?: unknown; value?: unknown } | undefined;
    if (!response.ok || asked?.ok !== true || typeof asked.value !== 'string') return gone;
    const now = await diskSide(state);
    const sides = {
        oldPath: state.path,
        newPath: state.path,
        head: [],
        binary: false,
        encoded: false,
        original: asked.value,
        modified: now.files?.at(0)?.original ?? ''
    };
    return { ok: true, files: [sides], attributes: null, conflicted: false, error: undefined };
}

/**
 * The file of a Refactor Preview as the preview holds it: the file as it is on the left and the
 * file with the checked edits on the right. A preview that is no longer pending has none. No git
 * diff compares the two, so the file carries no git line changes and the pane draws Monaco's own.
 */
function refactorSide(state: DiffState, sides: RefactorSides): DiffAnswer {
    const held =
        state.refactor === undefined ? null : sides(state.refactor.id, state.root, state.path);
    if (held === null) {
        return { ok: false, files: null, attributes: null, conflicted: false, error: 'gone' };
    }
    const file = {
        oldPath: state.path,
        newPath: state.path,
        head: [],
        binary: false,
        encoded: false,
        original: held.original,
        modified: held.modified
    };
    return { ok: true, files: [file], attributes: null, conflicted: false, error: undefined };
}

/** The entries of a group of the state `shown`, as the group's pane reads them. */
function groupEntries(shown: GitState, group: 'staged' | 'changed'): GitEntry[] {
    return group === 'staged' ? shown.staged : shown.unstaged;
}

/**
 * A file of a deposit's Changes, as the deposit route answers its two texts: the deposit's index
 * against the code folder's file, or its HEAD against its index. No git diff of one repository
 * compares the two, so the file carries no git line changes and the pane draws Monaco's own.
 */
async function depositSide(state: DiffState): Promise<DiffAnswer> {
    const response = await fetch(diffUrl(state), { cache: 'no-cache' });
    const body = await readJson(response);
    const held = readOr(mapShape, body, {});
    const { original, modified } = held;
    if (!response.ok || typeof original !== 'string' || typeof modified !== 'string') {
        const said = typeof held.error === 'string' ? held.error : refusedAnswer(response.status);
        return { ok: false, files: null, attributes: null, conflicted: false, error: said };
    }
    const file = {
        oldPath: state.path,
        newPath: state.path,
        head: [],
        binary: false,
        encoded: false,
        original,
        modified
    };
    return { ok: true, files: [file], attributes: null, conflicted: false, error: undefined };
}

/**
 * The entries of a group's pane: the group as the repository's state `repo` lists it, or, for a
 * pane the Repositories view opened (one that names a folder, the empty one for the whole
 * repository) whose folder is not empty or whose group the state cut, the group read uncut (GET
 * /api/git?status=, limited.ts `readUncut`) under that folder. A session's pane names no folder and
 * reads the entries the state lists. Either is the group as `git.untracked_changes` (`untracked`)
 * shows it, so under mixed the changed group's pane holds the new files too, each with git's
 * status `?`, which its read names. A failed read answers its sentence.
 */
async function groupList(
    state: DiffState,
    repo: GitState | null,
    group: 'staged' | 'changed',
    untracked: UntrackedChanges | null
): Promise<GitEntry[] | string> {
    if (repo === null) return [];
    const { folder, listed } = state;
    if (listed !== undefined) {
        const read = wantsUncut(repo) ? await readUncut(fetch, state.root, '') : null;
        if (read !== null && read.lists === null) return read.failure;
        const whole = limitedGit(repo, '', read?.lists ?? null);
        return groupEntries(shownChanges(listedGit(whole, new Set(listed)), untracked), group);
    }
    if (folder === undefined || (folder === '' && !wantsUncut(repo))) {
        return groupEntries(shownChanges(repo, untracked), group);
    }
    const read = await readUncut(fetch, state.root, folder);
    if (read.lists === null) return read.failure;
    return groupEntries(shownChanges(limitedGit(repo, folder, read.lists), untracked), group);
}

/**
 * What a diff pane shows for `state`: the one request (a Replace Preview's is a POST carrying the
 * page's write `token`), the files of a comparison, or one read per path of a group of the
 * repository `repo` as `git.untracked_changes` (`untracked`) shows it. A file of the pending
 * Refactor Preview is read from the preview (`sides`) and touches no disk.
 */
export async function readPaneDiff(
    state: DiffState,
    repo: GitState | null,
    token: string,
    sides: RefactorSides,
    untracked: UntrackedChanges | null = null
): Promise<DiffAnswer> {
    const { group, compare } = state;
    if (state.refactor !== undefined) return refactorSide(state, sides);
    const files = state.deposit?.paths;
    if (state.deposit !== undefined && files !== undefined && state.path === '') {
        const each = (path: string) => depositSide({ ...state, path });
        return joinAnswers(await readAll(files, GROUP_READS, each));
    }
    if (state.deposit !== undefined) return depositSide(state);
    if ((state.unsaved ?? '') !== '') return diskSide(state);
    if (state.original !== undefined) return sourceSide(state, token);
    const url = diffUrl(state);
    // A comparison named with a path is that one file's two sides; without one, every file.
    if (compare !== undefined && state.path !== '') return answer({ url });
    if (compare !== undefined) {
        const listing = await fetch(url);
        const listed = commitFilesOf(listing.ok, await readJson(listing));
        if (!listing.ok || listed.files === null) {
            return {
                ok: false,
                files: null,
                attributes: null,
                conflicted: false,
                error: listed.failure
            };
        }
        const files = listed.files.map((one) => one.path);
        return joinAnswers(
            await readAll(files, GROUP_READS, (path) =>
                answer({ url: refCompareUrl(state.root, compare.from, compare.to, path) })
            )
        );
    }
    if (group === undefined) return answer(diffRequest(state, token));
    const listed = await groupList(state, repo, group, untracked);
    if (typeof listed === 'string') {
        return { ok: false, files: null, attributes: null, conflicted: false, error: listed };
    }
    return joinAnswers(
        await readAll(listed, GROUP_READS, (entry) =>
            answer({
                url: fileDiffUrl(state.root, entry.path, group === 'staged', entry.status === '?')
            })
        )
    );
}

/**
 * What a diff pane's read is made under: the pane's id, its replace field when it is a Replace
 * Preview, its preview and the revision of that preview (`revision`) when it is the diff of a file
 * of the Refactor Preview, and for the comparison of a save conflict (a pane naming the source tab
 * whose text is its right side) the hash of the file on disk, so the comparison is read again when
 * the file changes, and for a file of a deposit's Changes the time its row was pressed, so each
 * press reads it again. A pane of any other kind is not read again for a change of the file.
 */
export function readKeyOf(
    held: {
        id: string;
        root: string;
        path: string;
        replace?: Parameters<typeof previewKey>[0];
        refactor?: Parameters<typeof refactorKey>[0];
        unsaved?: string | undefined;
        deposit?: { pressed: number } | undefined;
    },
    diskHash: (root: string, path: string) => string | null | undefined,
    revision: (id: string) => number = () => 0
): string {
    const disk = held.unsaved === undefined ? '' : (diskHash(held.root, held.path) ?? '');
    const moved = held.refactor === undefined ? 0 : revision(held.refactor.id);
    const pressed = held.deposit === undefined ? '' : `@${held.deposit.pressed}`;
    const read = `${previewKey(held.replace)}${refactorKey(held.refactor, moved)}${disk}`;
    return `${held.id}${read}${pressed}`;
}
