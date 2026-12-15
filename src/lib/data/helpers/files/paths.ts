// Layer 1, data. The `/` path rules the page reads a path by: a path's last name, a folder without
// its trailing slashes, a folder joined with a path below it, the way from one folder to a target,
// the path of a target below a folder, whether a path runs through a hidden or dependency folder,
// whether a change git lists lies under a folder of its repository, the deepest of several folders
// holding a target, and which files and folders a message of the `files` channel names. The server
// reads six of these too: `hubFolderIn` for the folder a hub's picture setting names
// (server/content/images.ts), `hasHiddenSegment` for a document of the engine folder whose path
// runs through a dot or dependency folder (server/content/docs.ts), `diskPath` for the disk file of
// a file the YAML entry answers for (server/machine/lsp/adapters/yaml/hub-keys.ts),
// `deepestHolding` for the Processes view's project of a process (server/machine/processes/read.ts)
// and the project Submit plans for (server/machine/hpc/submit.ts), `changeUnder` for the changes of
// one folder in the diff a commit of it would take (server/git/git-diffs.ts), in its change lists
// (server/git/commit/folder-changes.ts) and in its commit (server/git/commit/folder-commit.ts), and
// `foldersNamedUnder` for the deposit checks, which check a deposit again after a write in its code
// folder (server/git/deposit/compare/checks.ts). A change made here for the page's sake changes
// those answers as well.
//
// A `files` message is `{ root, folders? }`: `root` is the watched folder, and `folders`, when
// present, lists the folders of that root the writes landed in, each relative to the root and `''`
// for the root's own top. A message that names no folders concerns the whole root, and one whose
// list is empty concerns nothing. `filesNamed`, `folderNamed` and `foldersNamedUnder` are each one
// question a follower asks of one path it depends on, and they read `\` as a separator beside `/`
// and fold `.` and `..`, since the watcher's root is not normalised on its way to the page.
//
// The page holds paths as the server wrote them, always with `/`, so these are string rules over
// that separator and import nothing from node; `state/` and the views may import them beside
// data/helpers/guards.ts. A folder may arrive written with a trailing slash (a configured root) or
// without one (a repository key of the `git` channel), and both spellings name the same folder
// here, which is what lets the file browser, the source tab and the status bar agree on which root
// or repository holds a file. A file is named by the served root it lies under and its path inside
// that root (`FileName`), and two names are told to be one disk file by the roots' folders, so a
// folder listed twice, or inside another listed folder, reaches one file by two names. The folder
// holds the rules over what a file's path and name say, with text-kind.ts and opens-in-program.ts
// beside it.

/** The last non-empty segment of a path, which is what a tab or a row is labelled with. */
export function nameOf(path: string): string {
    return (
        path
            .split('/')
            .filter((part) => part !== '')
            .at(-1) ?? path
    );
}

/**
 * The path a hub-relative or absolute path comes to once its `.` and `..` segments are folded, or
 * null when it lies outside the hub. Both the hub and an absolute path are written with `/`.
 */
function underHub(hub: string, path: string): string | null {
    const root = trimSlash(hub);
    const out: string[] = [];
    for (const part of (path.startsWith('/') ? path : `${root}/${path}`).split('/')) {
        if (part === '' || part === '.') continue;
        if (part === '..') out.pop();
        else out.push(part);
    }
    const folded = `/${out.join('/')}`;
    return folded === root || folded.startsWith(`${root}/`) ? folded : null;
}

/**
 * The folder a hub's `sources.yml` key (`wallpaper_dir`, `memories_dir`) names, resolved under the
 * hub: `fallback` when the key is absent, and `fallback` with a problem when the value is no text
 * (`text`) or leaves the hub (`outside`), so a value that is wrong is said and never served.
 */
export function hubFolderIn(
    hub: string,
    value: unknown,
    fallback: string
): { dir: string; problem: 'text' | 'outside' | null } {
    const standard = underHub(hub, fallback) ?? trimSlash(hub);
    if (value === undefined) return { dir: standard, problem: null };
    if (typeof value !== 'string' || value.trim() === '') return { dir: standard, problem: 'text' };
    const dir = underHub(hub, value.trim());
    return dir === null ? { dir: standard, problem: 'outside' } : { dir, problem: null };
}

/** A folder without its trailing slashes, the root `/` kept as it is. */
export function trimSlash(dir: string): string {
    return dir.replace(/(.)\/+$/, '$1');
}

/**
 * A folder joined with a path below it by one `/`: the folder itself for an empty path, the path
 * alone for the empty folder `''` (a root's own folder, so a path relative to a root stays
 * relative), and no doubled slash when the folder is the root `/` or the path starts with one.
 */
export function joinPath(dir: string, path: string): string {
    const base = trimSlash(dir);
    const below = path.replace(/^\/+/, '');
    if (below === '') return base;
    if (base === '') return below;
    return base === '/' ? `/${below}` : `${base}/${below}`;
}

/** An absolute path with its `.` and `..` segments folded away, for a path joined from two. */
export function foldedPath(path: string): string {
    const kept: string[] = [];
    for (const part of path.split('/')) {
        if (part === '' || part === '.') continue;
        if (part === '..') kept.pop();
        else kept.push(part);
    }
    return `/${kept.join('/')}`;
}

/**
 * The path of a target below a folder: `''` for the folder itself, the path under it for anything
 * below it, and null outside it, a sibling whose name starts with the folder's name included. An
 * empty folder holds nothing.
 */
export function pathUnder(folder: string, target: string): string | null {
    const base = trimSlash(folder);
    if (base === '') return null;
    const path = trimSlash(target);
    if (path === base) return '';
    const prefix = base.endsWith('/') ? base : `${base}/`;
    return path.startsWith(prefix) ? path.slice(prefix.length) : null;
}

/**
 * Whether a change git lists lies under a folder of its repository, both written relative to the
 * repository's top: its path is the folder or below it, or, for a rename or a copy, the path it
 * came from is. The empty folder is the whole repository and holds every change. The page's
 * Changes of a tab limited to a folder and the server's commit of that folder read it alike.
 */
export function changeUnder(
    folder: string,
    change: { path: string; from?: string | null }
): boolean {
    if (trimSlash(folder) === '') return true;
    if (pathUnder(folder, change.path) !== null) return true;
    return typeof change.from === 'string' && pathUnder(folder, change.from) !== null;
}

/**
 * The item whose folder holds a target most deeply, with the target's path under that folder, or
 * null when no item's folder holds it. Of two items with one folder, the first wins.
 */
export function deepestHolding<T>(
    items: readonly T[],
    dirOf: (item: T) => string,
    target: string
): { item: T; path: string } | null {
    let best: { item: T; path: string; depth: number } | null = null;
    for (const item of items) {
        const dir = dirOf(item);
        const path = pathUnder(dir, target);
        if (path === null) continue;
        const depth = trimSlash(dir).length;
        if (best === null || depth > best.depth) best = { item, path, depth };
    }
    return best === null ? null : { item: best.item, path: best.path };
}

/**
 * Whether a repository's folder is a served root's folder or inside one, the test the server's
 * `repositoryOf` applies first. The repository is written as a real path, so each root is read as
 * its `real` folder; a root that carries none is read as its configured `dir`, and a root whose
 * `real` is empty (a folder that does not exist) holds nothing.
 */
export function underServedRoot(
    roots: readonly { dir: string; real?: string }[],
    repository: string
): boolean {
    return roots.some((root) => pathUnder(root.real ?? root.dir, repository) !== null);
}

/**
 * The path that leads from a folder to a target, both against the same base: `main.tex` from the
 * folder itself, `../main.tex` from a folder below it, `sub/a.tex` from a folder above it.
 */
export function relativePath(from: string, target: string): string {
    const down = from.split('/').filter((part) => part !== '');
    const goal = target.split('/').filter((part) => part !== '');
    let shared = 0;
    while (shared < down.length && shared < goal.length - 1 && down[shared] === goal[shared]) {
        shared += 1;
    }
    return [...down.slice(shared).map(() => '..'), ...goal.slice(shared)].join('/');
}

/**
 * Whether a `/` path has a segment named `node_modules` or starting with a dot, a folder or the
 * file's own name: the places a document is never read from by name.
 */
export function hasHiddenSegment(path: string): boolean {
    return path.split('/').some((part) => part === 'node_modules' || part.startsWith('.'));
}

/** A file named by the root it is served under and its path inside that root. */
export type FileName = { root: string; path: string };

/** A served root as the decision of one disk file needs it: its key and its folders. */
export type RootFolder = { key: string; dir: string; real?: string };

/**
 * The name of a file that lies under one of the roots: the root whose folder holds it most closely
 * and the path under that root, or null when no root holds it. A path that is not absolute is
 * already relative to the primary's folder, and names no file when the workspace has no primary. An
 * absolute path is read against both folders of a root, its resolved `real` folder and its `dir` as
 * the workspace gives it, each without a closing `/` and an empty one skipped: a file read from
 * disk is named by the resolved folder, and a finding is written by the folder as given, so a root
 * whose folder passes a symbolic link holds both. A root whose `real` is empty, a folder that does
 * not exist, holds no file by either folder. Of the folders that hold the path, the longest wins,
 * and the path under the root is the part after it.
 */
export function fileUnder(
    file: string,
    roots: readonly RootFolder[],
    primary: string | null
): FileName | null {
    if (!file.startsWith('/')) return primary === null ? null : { root: primary, path: file };
    let best: FileName | null = null;
    let depth = -1;
    for (const root of roots) {
        if (root.real === '') continue;
        for (const folder of [root.real, root.dir]) {
            const base = (folder ?? '').replace(/\/+$/, '');
            if (base === '' || !file.startsWith(`${base}/`) || base.length <= depth) continue;
            best = { root: root.key, path: file.slice(base.length + 1) };
            depth = base.length;
        }
    }
    return best;
}

/**
 * The name of the file an absolute path stands for in a record: its name under a root, or while no
 * root is read a name under no root, which `diskRelation` then answers `unread` against every other
 * name. Null for a path no root holds once the roots are read.
 */
export function fileNamed(
    file: string,
    roots: readonly RootFolder[],
    primary: string | null
): FileName | null {
    const under = fileUnder(file, roots, primary);
    if (under !== null) return under;
    return roots.length === 0 && file.startsWith('/') ? { root: '', path: file } : null;
}

/**
 * The path of a named file on disk: its root's real folder (the root's `dir` when it carries no
 * `real`) joined with its path. Null for a name whose root is not among the roots, and for a root
 * whose real folder is empty, a folder that does not exist.
 */
export function diskPath(file: FileName, roots: readonly RootFolder[]): string | null {
    const root = roots.find((one) => one.key === file.root);
    const folder = root === undefined ? '' : (root.real ?? root.dir);
    if (folder === '') return null;
    const base = folder.replace(/\/+$/, '');
    return file.path === '' ? base : `${base}/${file.path}`;
}

/**
 * Whether two names are one file on disk. Each name stands for its root's folder joined with its
 * path, so a folder listed twice under two names, or inside another listed folder, reaches one file
 * by two names. A name that stands for no path on disk (see `diskPath`) is one file with itself
 * alone. A file reached through a symbolic link inside a root is another file than its target.
 */
export function sameDiskFile(
    one: FileName,
    other: FileName,
    roots: readonly RootFolder[]
): boolean {
    const [first, second] = [diskPath(one, roots), diskPath(other, roots)];
    if (first !== null && second !== null) return first === second;
    return one.root === other.root && one.path === other.path;
}

/** How two names stand to each other on disk: one file, two files, or not yet knowable. */
export type DiskRelation = 'same' | 'other' | 'unread';

/**
 * Whether two names are one file on disk, as `sameDiskFile` decides, with a third answer for the
 * time before the roots are read: with no root listed no name reaches a folder, so two different
 * names may still be one file, and `unread` says that is not known.
 */
export function diskRelation(
    one: FileName,
    other: FileName,
    roots: readonly RootFolder[]
): DiskRelation {
    if (sameDiskFile(one, other, roots)) return 'same';
    return roots.length === 0 ? 'unread' : 'other';
}

/**
 * A path's segments with every doubled separator, `.` and `..` resolved, as a string operation: the
 * watcher's root is not normalised on the way to the page, and the server's file path is.
 */
function segments(path: string): string[] {
    const kept: string[] = [];
    for (const part of path.split(/[/\\]/)) {
        if (part === '' || part === '.') continue;
        if (part === '..') kept.pop();
        else kept.push(part);
    }
    return kept;
}

/** Whether a file lies under a root: the root itself, or a path below it. */
function holds(root: string, file: string): boolean {
    if (root === '' || file === '') return false;
    const base = segments(root);
    const inner = segments(file);
    if (inner.length < base.length) return false;
    return base.every((part, at) => inner[at] === part);
}

/** A path as its resolved segments joined, so two spellings of one folder compare equal. */
function resolved(path: string): string {
    return segments(path).join('/');
}

/** The folder one path sits in, as a path, or the empty text for a path with no folder. */
function folderOf(path: string): string {
    const parts = segments(path);
    parts.pop();
    return parts.join('/');
}

/**
 * The folders a `files` message names, as the resolved paths they are at: the message's `folders`
 * are relative to its `root`, and `''` is the root's own top. Null when the message names none,
 * which means the whole root; an empty list names nothing.
 */
function namedFolders(root: string, folders: string[] | undefined): string[] | null {
    if (folders === undefined) return null;
    return folders.map((one) => resolved(one === '' ? root : `${root}/${one}`));
}

/**
 * Whether a `files` message concerns one file: the message's root holds it, and the message names
 * the folder that holds the file or names no folders at all (the whole root).
 */
export function filesNamed(root: string, folders: string[] | undefined, file: string): boolean {
    if (!holds(root, file)) return false;
    const named = namedFolders(root, folders);
    return named === null || named.includes(folderOf(file));
}

/**
 * Whether a `files` message concerns what one folder lists: the message's root holds the folder
 * and the message names the folder itself or names no folders at all.
 */
export function folderNamed(root: string, folders: string[] | undefined, folder: string): boolean {
    if (!holds(root, folder)) return false;
    const named = namedFolders(root, folders);
    return named === null || named.includes(resolved(folder));
}

/**
 * Whether a `files` message concerns anything at or below one folder: a folder it names is that
 * folder or lies under it, or it names none and its root holds the folder or lies under it.
 */
export function foldersNamedUnder(
    root: string,
    folders: string[] | undefined,
    folder: string
): boolean {
    const named = namedFolders(root, folders);
    if (named === null) return holds(root, folder) || holds(folder, root);
    return named.some((one) => holds(folder, `/${one}`));
}
