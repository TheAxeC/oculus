// Layer 3, shared view partial. The right-click menus of the change groups (GroupList.svelte
// beside it), which the Repositories view's Changes section and a session's Changes section both
// draw, as VS Code's git extension builds them: a changed file's by its group, and a group head's.
// Each item is one the row's or the head's own controls already offer, and a pick runs the function
// that control calls, a Discard behind the question the row's Discard control asks.
//
// A write picked from a changed file's menu acts on the paths the row's controls act on
// (`actedPaths` of picking.ts beside it): every selected row of the group when the pressed row is
// among them, the pressed row alone otherwise. Stage, Unstage and Add to .gitignore write them in
// one call, and Discard asks one question naming their count. The items that open something open
// the pressed row alone.
//
// A folder row of the tree mode offers the actions of its group over every path under it: Unstage
// in Staged, Stage, Discard and Add to .gitignore in Changes and in Untracked. A kind or a record
// row of Group by Owner offers a folder row's over its paths, less Add to .gitignore.
//
// The merge group keeps its own controls and gets no menu. Discard Changes on a new path is not a
// restore, which git has no form for: the path goes to the Trash (`trashUntracked`) behind the
// question VS Code asks, and a tracked path is restored to what is staged or committed. A new path
// is an untracked one, or one added with `add -N` (`newOnDiscard`), which Changes lists with `A`,
// or with `R` as the new path of a rename, whose old path is restored. Open File (HEAD) offers the
// version HEAD holds and Open File (Index) the version the index holds, for a changed file's Staged
// row and Changes row alike; a new path in Changes has neither. Compare with Workspace is offered
// on a linked worktree's rows and is a read. While a write is in flight on the repository its
// controls are disabled, so the menus offer no write either.
//
// Under `git.untracked_changes` mixed, Changes lists new files beside changed ones
// (state/sources/repositories/changes/untracked.ts), so a row, a selection, a folder row or a kind
// or record row of Changes can hold both kinds. Its Stage stages every path in one write, which git
// takes for both kinds. Its Discard, under every value of the setting, splits the paths by what
// git holds each as (`partedPaths`):
// changed paths alone get the restore question, new paths alone the Trash question, and both one
// question naming how many of each, whose yes reverts the changed paths and, once git took that,
// trashes the new ones. A group head's Stage All and Discard All (`stageHead`, `discardHead`) send
// one write per kind of path git holds, the second after the first answered; Discard All reads the
// lists uncut first when the channel cut a list it acts on, so its question and its Trash cover
// every new file.
//
// On a deposit's mirror (the Deposits view routes its root, and the store's `takes` says so) Take
// into Code Folder stands where Discard stands, on a row, a selection, a folder row and a group
// head alike, behind the question naming what happens to each file (`askTake`); the deposit's root
// `.gitignore`, which the deposit generates, has neither (`discarding`).
//
// The items are pure functions of the group, so which items a row offers is asserted without a DOM,
// and the words come in as `t` so every label is a catalog key. A question that counts paths is
// worded by the catalog's `plural`, which picks the form of the count. The subject of the pane a
// group head's Open Changes opens is a pure function too (`groupSubject`).

import { grouped, type MenuItem } from '$lib/ui/menu/menu-items';
import { plural } from '$lib/state/shared/words/text';
import type { GitEntry, GitState } from '$lib/state/client/selectors.svelte';
import type { DiffSubject } from '$lib/state/sources/repositories/diff/subject';
import { cutGroups } from '$lib/state/sources/repositories/repositories';
import { entryPaths, type ChangeLists } from '$lib/state/sources/repositories/changes/limited';
import { rowGroup, type UntrackedChanges } from '$lib/state/sources/repositories/changes/untracked';
import { takeWords } from '$lib/state/system/deposit-words';

type Words = (key: string, ...args: (string | number)[]) => string;

/** A group of changes a row menu is built for; the merge group has none. */
export type MenuGroupId = 'changed' | 'staged' | 'untracked';

export const CHANGE_OPEN_CHANGES = 'open-changes';
export const CHANGE_OPEN_HEAD = 'open-head';
const CHANGE_OPEN_INDEX = 'open-index';
export const CHANGE_OPEN_FILE = 'open-file';
export const CHANGE_STAGE = 'stage';
export const CHANGE_UNSTAGE = 'unstage';
export const CHANGE_DISCARD = 'discard';
export const CHANGE_IGNORE = 'ignore';
export const CHANGE_COMPARE_WORKSPACE = 'compare-workspace';
export const CHANGE_REVEAL = 'reveal';

export const GROUP_STAGE_ALL = 'stage-all';
export const GROUP_DISCARD_ALL = 'discard-all';
export const GROUP_UNSTAGE_ALL = 'unstage-all';
export const GROUP_STAGE_UNTRACKED = 'stage-untracked';
export const GROUP_DISCARD_UNTRACKED = 'discard-untracked';

/** Whether a group of the Changes section has a row menu. */
export function hasMenu(group: string): group is MenuGroupId {
    return group === 'changed' || group === 'staged' || group === 'untracked';
}

/**
 * What stands where Discard stands: Discard, Take into Code Folder on a deposit's files
 * (state/sources/repositories/repositories.svelte.ts `takes`), or nothing on a deposit's root
 * `.gitignore`, which the deposit generates and Take never writes into the code folder.
 */
export type Discarding = 'discard' | 'take' | 'none';

/** The root `.gitignore` of a deposit, which no Take writes. */
const GENERATED_IGNORE = '.gitignore';

/** What stands where Discard stands for the path `path` of a root that takes or not. */
export function discarding(takes: boolean, path: string): Discarding {
    if (!takes) return 'discard';
    return path === GENERATED_IGNORE ? 'none' : 'take';
}

/** The words of Discard or Take: a menu item's, a group head's for all, or a folder's. */
function discardLabel(discard: Discarding, t: Words, place: 'menu' | 'all' | 'folder'): string {
    if (discard === 'take') {
        if (place === 'all') return t('deposits.take_all');
        return place === 'folder' ? t('deposits.folder_take') : t('deposits.take');
    }
    if (place === 'all') return t('git.discard_all');
    return t('repositories.menu_discard');
}

/**
 * Ask before Take into Code Folder over `paths` of a deposit's group (`entries` the group as the
 * view draws it), the root `.gitignore` left out: the question names how many files it takes and
 * says per file whether the deposit's staged version replaces the code folder's or, for a file the
 * deposit does not hold (untracked, git's `?`), that it moves to the Trash
 * (state/system/deposit-words.ts `takeWords`). A yes takes them in one write.
 */
export function askTake(
    root: string,
    paths: readonly string[],
    entries: readonly GitEntry[],
    deps: { ask: Ask; take: PathsWrite }
): void {
    const byPath = new Map(entries.map((entry) => [entry.path, entry]));
    const taken = paths.filter((path) => path !== GENERATED_IGNORE);
    if (taken.length === 0) return;
    const rows = taken.map((path) => ({
        path,
        letter: byPath.get(path)?.status === '?' ? 'A' : (byPath.get(path)?.status ?? 'M')
    }));
    const words = takeWords(rows);
    deps.ask(words.message, words.detail, () => void deps.take(root, taken));
}

/**
 * A changed file's items: Open Changes (a diff, which an untracked file has none of), Open File
 * (HEAD) and Open File (Index) (the committed and the staged version, which an untracked file has
 * none of) and Open File, then Stage Changes or Unstage Changes and, outside Staged, Discard
 * Changes and Add to .gitignore, then Reveal in Explorer View, then, on a linked worktree, Compare
 * with Workspace. A new file's row in Changes (`status` git's `?`) offers an Untracked row's items,
 * and the row of a path added with `add -N` (`newOnDiscard`) offers Open Changes and no version.
 */
export function changeMenu(
    group: MenuGroupId,
    busy: boolean,
    t: Words,
    linked = false,
    status = '',
    discard: Discarding = 'discard'
): MenuItem[] {
    const item = (id: string, label: string): MenuItem => ({ id, label });
    const discards =
        discard === 'none' ? [] : [item(CHANGE_DISCARD, discardLabel(discard, t, 'menu'))];
    const writes: MenuItem[] = busy
        ? []
        : group === 'staged'
          ? [item(CHANGE_UNSTAGE, t('repositories.menu_unstage'))]
          : [
                item(CHANGE_STAGE, t('repositories.menu_stage')),
                ...discards,
                item(CHANGE_IGNORE, t('repositories.menu_ignore'))
            ];
    const untracked = rowGroup(group, status) === 'untracked';
    const versioned = !untracked && !(group === 'changed' && newStatus(status));
    return grouped([
        [
            ...(untracked ? [] : [item(CHANGE_OPEN_CHANGES, t('repositories.menu_open_changes'))]),
            ...(versioned
                ? [
                      item(CHANGE_OPEN_HEAD, t('repositories.menu_open_head')),
                      item(CHANGE_OPEN_INDEX, t('repositories.menu_open_index'))
                  ]
                : []),
            item(CHANGE_OPEN_FILE, t('repositories.open_file'))
        ],
        writes,
        [item(CHANGE_REVEAL, t('repositories.menu_reveal'))],
        linked ? [item(CHANGE_COMPARE_WORKSPACE, t('repositories.menu_compare_workspace'))] : []
    ]);
}

/**
 * A group head's items, the ones its controls offer: Stage All Changes and Discard All Changes on
 * Changes, Unstage All Changes on Staged, Stage All Untracked and Discard All Untracked Changes on
 * Untracked. A group with no path offers none, as its head draws no control then.
 */
export function groupMenu(
    group: MenuGroupId,
    count: number,
    busy: boolean,
    t: Words,
    takes = false
): MenuItem[] {
    if (busy || count === 0) return [];
    if (group === 'staged') return [{ id: GROUP_UNSTAGE_ALL, label: t('git.unstage_all') }];
    if (group === 'untracked') {
        const all = takes ? t('deposits.take_all') : t('git.discard_all_untracked');
        return [
            { id: GROUP_STAGE_UNTRACKED, label: t('git.stage_all_untracked') },
            { id: GROUP_DISCARD_UNTRACKED, label: all }
        ];
    }
    return [
        { id: GROUP_STAGE_ALL, label: t('git.stage_all') },
        { id: GROUP_DISCARD_ALL, label: discardLabel(takes ? 'take' : 'discard', t, 'all') }
    ];
}

/**
 * A folder row's items, the ones its controls offer over every path under the folder: Unstage
 * Changes in Staged, Stage Changes, Discard Changes and Add to .gitignore in Changes and in
 * Untracked. A kind or a record row of Group by Owner offers the same less Add to .gitignore
 * (`ignore` false).
 */
export function folderMenu(
    group: MenuGroupId,
    busy: boolean,
    t: Words,
    ignore = true,
    takes = false
): MenuItem[] {
    if (busy) return [];
    const item = (id: string, label: string): MenuItem => ({ id, label });
    if (group === 'staged') return [item(CHANGE_UNSTAGE, t('repositories.menu_unstage'))];
    const discard = takes ? 'take' : 'discard';
    return grouped([
        [item(CHANGE_STAGE, t('repositories.menu_stage'))],
        [
            item(CHANGE_DISCARD, discardLabel(discard, t, takes ? 'folder' : 'menu')),
            ...(ignore ? [item(CHANGE_IGNORE, t('repositories.menu_ignore'))] : [])
        ]
    ]);
}

/** The question a control asks before a write: the words, and the label of its yes button. */
type Ask = (message: string, detail: string, act: () => void, confirm?: string) => void;

/** A write over some paths of a repository, answering whether git took it. */
type PathsWrite = (root: string, paths: readonly string[]) => Promise<boolean>;

/** The calls a pick from a folder row's menu runs, and its Discard control's question. */
export type FolderDeps = {
    ask: Ask;
    stagePaths: (root: string, paths: readonly string[]) => void;
    unstagePaths: (root: string, paths: readonly string[]) => void;
    discardPaths: PathsWrite;
    trashPaths: PathsWrite;
    ignorePaths: (root: string, paths: readonly string[]) => void;
};

/**
 * The paths a row, a selection, a folder row or a kind or record row of Changes or Untracked acts
 * on, split by what git holds each as: the changed paths, which a Discard reverts, each with the
 * path a rename came from, and how many changed files they are, first the first of them; and the
 * new paths, which a Discard moves to the Trash.
 */
export type Parted = { changed: string[]; files: number; first: string; added: string[] };

/**
 * Whether a Discard moves the path of `entry`, a row of Changes or Untracked, to the Trash: an
 * untracked file (`?`), or a file the worktree adds to the index with `add -N`, which git lists in
 * Changes as `A`, or as `R` or `C` for the new path of a rename or a copy. The index entry `add -N`
 * makes holds no text, so a restore would leave the file empty.
 */
export function newOnDiscard(entry: GitEntry): boolean {
    return newStatus(entry.status);
}

/** Whether git's worktree `status` of a Changes entry names a new path (`newOnDiscard`). */
function newStatus(status: string): boolean {
    return ['?', 'A', 'R', 'C'].includes(status);
}

/**
 * Split `paths` of a group by the group's `entries` as the view shows them: a path whose entry is
 * new (`newOnDiscard`) is new, any other path changed. The path a rename came from goes with the
 * rename's own and is not a file of its own, so a write over a renamed file takes both of its
 * paths and the question counts it once: a rename in Changes, which is the move and `add -N` of
 * its new path, is its new path to the Trash and its old path restored.
 */
export function partedPaths(paths: readonly string[], entries: readonly GitEntry[]): Parted {
    const byPath = new Map(entries.map((entry) => [entry.path, entry]));
    const froms = new Set(entries.flatMap((entry) => entry.from ?? []));
    const changed = new Set<string>();
    const added: string[] = [];
    let files = 0;
    let first = '';
    for (const path of paths) {
        const entry = byPath.get(path);
        if (entry !== undefined && newOnDiscard(entry)) {
            added.push(path);
            if (entry.status === 'R' && entry.from !== undefined) {
                files += 1;
                if (first === '') first = entry.from;
                changed.add(entry.from);
            }
        } else if (entry === undefined && froms.has(path)) {
            changed.add(path);
        } else {
            files += 1;
            if (first === '') first = path;
            changed.add(path);
            if (entry?.from !== undefined) changed.add(entry.from);
        }
    }
    return { changed: [...changed], files, first, added };
}

/** Stage the paths of a row, a selection, a folder row or a kind or record row in one write. */
export function stageParted(
    root: string,
    parted: Parted,
    deps: { stagePaths: (root: string, paths: readonly string[]) => void }
): void {
    const paths = [...parted.changed, ...parted.added];
    if (paths.length > 0) deps.stagePaths(root, paths);
}

/** Revert the changed paths and, once git took that, move the new ones to the Trash. */
async function revertThenTrash(
    root: string,
    parted: Parted,
    deps: { discardPaths: PathsWrite; trash: PathsWrite }
): Promise<void> {
    if (await deps.discardPaths(root, parted.changed)) await deps.trash(root, parted.added);
}

/**
 * Ask before a Discard of a row, a selection, a folder row (`named` its folder) or a kind or record
 * row (`named` its label, `owned`), each path by what git holds it as. Changed files alone get the
 * restore question: the path for one file, the count for several, the count and the folder for a
 * folder row. New files alone get the Trash question. Both get one question naming how many of
 * each, whose yes reverts the changed paths and then, once git took that, trashes the new ones.
 */
export function askDiscardParted(
    root: string,
    parted: Parted,
    deps: { ask: Ask; discardPaths: PathsWrite; trash: PathsWrite },
    t: Words,
    named?: { folder: string; owned: boolean }
): void {
    const { files, added } = parted;
    if (files === 0) {
        const name = named === undefined || named.owned ? undefined : named.folder;
        askTrash(root, added, deps, t, name);
        return;
    }
    if (added.length > 0) {
        const changed =
            named === undefined
                ? plural('git.discard_mixed_changed', files, files)
                : plural('git.discard_mixed_changed_in', files, files, named.folder);
        const fresh = plural('git.discard_mixed_new', added.length, added.length);
        deps.ask(
            t('git.discard_mixed_confirm', changed, fresh),
            t('git.discard_mixed_detail'),
            () => void revertThenTrash(root, parted, deps)
        );
        return;
    }
    const question =
        named !== undefined
            ? plural('repositories.folder_discard_confirm', files, files, named.folder)
            : files === 1
              ? t('git.discard_confirm', parted.first)
              : plural('git.discard_all_confirm', files, files);
    const detail = named === undefined ? t('git.discard_detail') : t('git.discard_all_detail');
    deps.ask(question, detail, () => void deps.discardPaths(root, parted.changed));
}

/**
 * The group a head's Stage All or Discard All acts on, in the repository `root`: the state as the
 * view lists it before the setting joins or hides the new files (`git`, git's split), the folder of
 * a tab limited to it (empty for the whole repository), `git.untracked_changes` (`untracked`), and
 * whether `git` holds chosen paths of the repository with no folder over them (`listed`, a Session
 * tab under the `session` scope), whose writes then name those paths one by one.
 */
export type HeadTarget = {
    root: string;
    folder: string;
    git: GitState;
    group: 'changed' | 'untracked';
    untracked: UntrackedChanges | null;
    listed?: boolean;
};

/** The writes of a head's Stage All, each answering whether git took it. */
export type StageHeadDeps = {
    stageAll: (root: string, group: 'changed' | 'untracked') => Promise<boolean>;
    stageListed: (
        root: string,
        group: 'changed' | 'untracked',
        folder: string,
        paths: readonly string[]
    ) => Promise<boolean>;
    /** Stage the paths named, as one write, answering whether git took it. */
    stageNamed: (root: string, paths: readonly string[]) => Promise<boolean>;
};

/** A head's write of the paths `git` lists: by its folder, by the paths alone, or all of git's. */
function headWrite<T>(
    target: HeadTarget,
    writes: { all: () => T; folder: () => T; paths: () => T }
): T {
    if (target.listed === true) return writes.paths();
    return target.folder === '' ? writes.all() : writes.folder();
}

/**
 * Stage All of a group head: the group's kind of path, or under mixed on Changes both kinds, the
 * changed paths first and the new ones once git took those, each kind only while git holds one of
 * it, so no stage meets an empty group. A tab limited to a folder or to chosen paths stages the
 * paths it lists.
 */
export async function stageHead(target: HeadTarget, deps: StageHeadDeps): Promise<void> {
    const { root, folder, git, group, untracked } = target;
    const kinds: ('changed' | 'untracked')[] =
        group === 'untracked'
            ? ['untracked']
            : untracked === 'mixed'
              ? ['changed', 'untracked']
              : ['changed'];
    for (const kind of kinds) {
        const held = kind === 'changed' ? git.held.changes : git.held.untracked;
        if (held === 0) continue;
        const listed = entryPaths(kind === 'changed' ? git.unstaged : git.untracked);
        const took = await headWrite(target, {
            all: () => deps.stageAll(root, kind),
            folder: () => deps.stageListed(root, kind, folder, listed),
            paths: () => deps.stageNamed(root, listed)
        });
        if (!took) return;
    }
}

/** The calls of a head's Discard All: the writes, the question, the uncut read and its refusal. */
export type DiscardHeadDeps = {
    ask: Ask;
    discardAll: (root: string) => Promise<boolean>;
    discardListed: (root: string, folder: string, paths: readonly string[]) => Promise<boolean>;
    discardPaths: (root: string, paths: readonly string[]) => Promise<boolean>;
    trash: PathsWrite;
    /**
     * The repository's change lists uncut under the folder, the sentence of a failed read, or null
     * when another action holds the repository and nothing was read.
     */
    uncut: (root: string, folder: string) => Promise<ChangeLists | string | null>;
    /** Say why the uncut read failed, in place of a question. */
    fail: (sentence: string) => void;
};

/**
 * Discard All of a group head. On Changes under separate and hidden: the revert of every changed
 * path behind the question naming how many git holds. On Untracked, and on Changes under mixed:
 * the lists read uncut first when the channel cut the untracked one, so the question names and the
 * Trash takes every new path; then the restore question for changed files alone, the Trash
 * question for new files alone, or one question naming both counts, whose yes reverts and then,
 * once git took that, trashes. Under mixed the restore question says new files go to the Trash. A
 * read that failed is said (`fail`) in place of a question, and one that did not run because
 * another action held the repository asks nothing.
 */
export async function discardHead(
    target: HeadTarget,
    deps: DiscardHeadDeps,
    t: Words
): Promise<void> {
    const { root, folder, git, group, untracked } = target;
    const mixed = group === 'changed' && untracked === 'mixed';
    const revert = (lists: ChangeLists): Promise<boolean> =>
        headWrite(target, {
            all: () => deps.discardAll(root),
            folder: () => deps.discardListed(root, folder, entryPaths(lists.unstaged)),
            paths: () => deps.discardPaths(root, entryPaths(lists.unstaged))
        });
    const restore = (count: number, detail: string, lists: ChangeLists): void => {
        const question = plural('git.discard_all_confirm', count, count);
        deps.ask(question, detail, () => void revert(lists));
    };
    const acted =
        group === 'untracked' ? ['untracked'] : mixed ? ['changed', 'untracked'] : ['changed'];
    let lists: ChangeLists = git;
    if (cutGroups(git).some((cut) => acted.includes(cut))) {
        const read = await deps.uncut(root, folder);
        if (read === null) return;
        if (typeof read === 'string') {
            deps.fail(read);
            return;
        }
        lists = read;
    }
    // A file added with `add -N` is a new file here as on its row (`newOnDiscard`): the revert
    // un-adds it and keeps it, and the Trash write that follows moves it.
    const intended = group === 'untracked' ? [] : lists.unstaged.filter(newOnDiscard);
    const renamed = intended.filter((entry) => entry.status === 'R').length;
    const loose = group === 'untracked' || mixed ? entryPaths(lists.untracked) : [];
    const added = [...loose, ...intended.map((entry) => entry.path)];
    const files = group === 'untracked' ? 0 : lists.held.changes - intended.length + renamed;
    if (files === 0) {
        askTrash(root, added, deps, t);
        return;
    }
    if (added.length === 0) {
        restore(files, mixed ? t('git.discard_mixed_detail') : t('git.discard_all_detail'), lists);
        return;
    }
    const both = async (): Promise<void> => {
        if (await revert(lists)) await deps.trash(root, added);
    };
    const changed = plural('git.discard_mixed_changed', files, files);
    const fresh = plural('git.discard_mixed_new', added.length, added.length);
    deps.ask(
        t('git.discard_mixed_confirm', changed, fresh),
        t('git.discard_mixed_detail'),
        () => void both()
    );
}

/** The last segment of a repository-relative path, which is how the Trash question names it. */
function baseName(path: string): string {
    return (
        path
            .split('/')
            .filter((part) => part !== '')
            .at(-1) ?? path
    );
}

/**
 * Ask before sending untracked paths to the Trash, VS Code's question: the base name for one path,
 * or `named` (a folder's name) when the paths are what a folder holds, the count for several, the
 * restore from the Trash in the detail, and Move to Trash on the button.
 */
function askTrash(
    root: string,
    paths: readonly string[],
    deps: { ask: Ask; trash: (root: string, paths: readonly string[]) => void },
    t: Words,
    named?: string
): void {
    const name = named ?? (paths.length === 1 ? baseName(paths[0]) : undefined);
    deps.ask(
        name === undefined
            ? t('git.trash_confirm_many', paths.length)
            : t('git.trash_confirm', baseName(name)),
        name === undefined ? t('git.trash_detail_many') : t('git.trash_detail'),
        () => {
            deps.trash(root, paths);
        },
        t('git.trash_button')
    );
}

/**
 * The subject of the diff pane a group head's Open Changes opens over the staged or the changed
 * group of `root`. In the Repositories view (no `session`) it names the folder the tab lists, the
 * empty folder for the whole repository, so the pane reads the group uncut where the channel cut
 * it (views/sources/repositories/diff/diff-read.ts); a session's names no folder, and its pane
 * reads the paths the section lists, under the `session` scope those among the session's paths
 * (`listed`), the pane then one per session.
 */
export function groupSubject(
    root: string,
    group: 'staged' | 'changed',
    folder: string,
    session: string | undefined,
    listed?: string[]
): DiffSubject {
    const subject = { root, path: '', staged: group === 'staged', worktree: false, group };
    if (session === undefined) return { ...subject, folder };
    return listed === undefined ? subject : { ...subject, listed, session };
}

/** A folder row, or a kind or a record row, and the entries of the group it stands in. */
export type FolderTarget = {
    root: string;
    folder: string;
    paths: readonly string[];
    group: string;
    owned?: boolean;
    entries: readonly GitEntry[];
    /** Whether Discard is Take into Code Folder here (`discarding`). */
    takes?: boolean;
};

/**
 * Ask before a Discard of every path under a folder row, or a kind or a record row: each path by
 * what git holds it as (`askDiscardParted`). The Trash question of a folder names the folder; that
 * of a kind or a record row of Group by Owner (`owned`) names its one file or counts its files.
 */
export function askDiscardFolder(target: FolderTarget, deps: FolderDeps, t: Words): void {
    if (target.takes === true) {
        const take = { ask: deps.ask, take: deps.discardPaths };
        askTake(target.root, target.paths, target.entries, take);
        return;
    }
    askDiscardParted(
        target.root,
        partedPaths(target.paths, target.entries),
        { ask: deps.ask, discardPaths: deps.discardPaths, trash: deps.trashPaths },
        t,
        { folder: target.folder, owned: target.owned === true }
    );
}

/** Run a pick from a folder row's menu, its Stage and Discard over each path by its kind. */
export function folderPicked(pick: string, target: FolderTarget, deps: FolderDeps, t: Words): void {
    if (pick === CHANGE_STAGE) {
        stageParted(target.root, partedPaths(target.paths, target.entries), deps);
    } else if (pick === CHANGE_UNSTAGE) deps.unstagePaths(target.root, target.paths);
    else if (pick === CHANGE_IGNORE) deps.ignorePaths(target.root, target.paths);
    else if (pick === CHANGE_DISCARD) askDiscardFolder(target, deps, t);
}

/** A call that opens a version of a change row's path, by its repository, group and path. */
type RowOpen = (root: string, group: string, path: string) => void;

/** The calls a pick runs: the Source Control store's, the view's question and the Files view's. */
export type ChangeDeps = {
    ask: Ask;
    openChange: RowOpen;
    openHead: RowOpen;
    openIndex: RowOpen;
    openFile: (root: string, path: string) => void;
    stagePaths: (root: string, paths: readonly string[]) => void;
    unstagePaths: (root: string, paths: readonly string[]) => void;
    discardPaths: PathsWrite;
    trash: PathsWrite;
    ignore: (root: string, paths: readonly string[]) => void;
    compareWorkspace: (root: string, group: string, path: string) => void;
    reveal: (root: string, path: string) => void;
};

/**
 * Run a pick from a changed file's menu: `path` is the pressed row's, which the items that open
 * something open, and `acted` the paths the row's controls act on, which the writes take, Stage
 * and Discard each path by what git holds it as among the group's `entries`.
 */
export function changePicked(
    pick: string,
    row: {
        root: string;
        group: string;
        path: string;
        acted: readonly string[];
        entries: readonly GitEntry[];
        /** Whether Discard is Take into Code Folder here (`discarding`). */
        takes?: boolean;
    },
    deps: ChangeDeps,
    t: Words
): void {
    const { root, group, path, acted } = row;
    if (pick === CHANGE_OPEN_CHANGES) deps.openChange(root, group, path);
    else if (pick === CHANGE_OPEN_HEAD) deps.openHead(root, group, path);
    else if (pick === CHANGE_OPEN_INDEX) deps.openIndex(root, group, path);
    else if (pick === CHANGE_OPEN_FILE) deps.openFile(root, path);
    else if (pick === CHANGE_STAGE) stageParted(root, partedPaths(acted, row.entries), deps);
    else if (pick === CHANGE_UNSTAGE) deps.unstagePaths(root, acted);
    else if (pick === CHANGE_IGNORE) deps.ignore(root, acted);
    else if (pick === CHANGE_COMPARE_WORKSPACE) deps.compareWorkspace(root, group, path);
    else if (pick === CHANGE_DISCARD && row.takes === true) {
        askTake(root, acted, row.entries, { ask: deps.ask, take: deps.discardPaths });
    } else if (pick === CHANGE_DISCARD) {
        askDiscardParted(root, partedPaths(acted, row.entries), deps, t);
    } else if (pick === CHANGE_REVEAL) deps.reveal(root, path);
}
