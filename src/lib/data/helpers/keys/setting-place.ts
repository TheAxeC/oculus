// Layer 1, data, pure. A place a setting names: a workspace folder by its name (`root`) and a path
// inside it (`path`, '' for its top), as a bookmark names a file. Every setting that names a folder
// or a file of the workspace is a place (`portfolio_deck`, `website.folder`, `secrets_dir`, a
// collection's `file`, a folder of `audit.stage_folders` and the others the options catalog gives
// the controls `folder` and `file`), and the workspace file's `folders:` are the one list of the
// folders' paths, so no setting names a path to a folder of its own.
//
// A value a hub or the workspace file writes names its `root`. Oculus's own defaults cannot name a
// workspace folder, so they keep the form with no `root`, a text: the path inside the hub's own
// folder. A text that is no default is a hub's value written with no `root`, and is refused, as is
// a `root` naming no workspace folder and a path that is absolute or climbs out of its folder with
// `..`: the reader of the setting files a finding and reads the default in its place. These are
// string rules over `/` paths, so the server and the page read a place alike.

import { foldedPath, joinPath } from '../files/paths.ts';
import type { EntryPlace } from '../../model/index.ts';

/** A place as a setting holds it: a workspace folder and a path inside it, no `root` the hub's. */
export type SettingPlace = EntryPlace;

/**
 * What is wrong with a value as a place: not a text or a map of `root` and `path` (`shape`), a text
 * that is no default (`no_root`), a `root` naming no workspace folder (`root`), or a path that is
 * absolute or leaves its folder (`outside`).
 */
export type PlaceProblem = 'shape' | 'no_root' | 'root' | 'outside';

/** Whether a value is a map of keys. */
function isMap(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** A place's path as a setting keeps it: no leading `./`, no leading or trailing slash. */
export function cleanPlacePath(path: string): string {
    return path
        .trim()
        .replace(/^\.\//, '')
        .replace(/^\/+|\/+$/g, '');
}

/** Whether a path, as written, is absolute or climbs out of its folder with `..`. */
function leaves(path: string): boolean {
    return path.trim().startsWith('/') || path.split('/').some((one) => one.trim() === '..');
}

/**
 * A value read as a place in the form it is written: a map of a `root` (a text with something in
 * it) and a `path` (a text), and no other key, or a text, the form with no `root`; null for any
 * other value.
 */
export function placeForm(value: unknown): SettingPlace | null {
    if (typeof value === 'string') return { path: value };
    if (!isMap(value)) return null;
    const keys = Object.keys(value);
    if (!keys.every((key) => key === 'root' || key === 'path')) return null;
    const { root, path } = value;
    if (typeof root !== 'string' || root.trim() === '' || typeof path !== 'string') return null;
    return { root: root.trim(), path };
}

/**
 * The place a setting's value names, given the default it reads in its place (`fallback`, a text
 * of Oculus's defaults) and the names of the workspace's folders, with what is wrong with the value
 * when it is refused and the default is read: a value that is no place, a text other than the
 * default, a `root` no folder of `folders` holds when the folders are given, and a path that leaves
 * its folder. An absent value is the default with nothing wrong.
 */
export function readPlace(
    value: unknown,
    fallback: string,
    folders?: readonly string[]
): { place: SettingPlace; problem: PlaceProblem | null } {
    const standard = { path: cleanPlacePath(fallback) };
    if (value === undefined || value === null) return { place: standard, problem: null };
    const form = placeForm(value);
    if (form === null) return { place: standard, problem: 'shape' };
    if (form.root === undefined) {
        const same = cleanPlacePath(form.path) === standard.path;
        return same ? { place: standard, problem: null } : { place: standard, problem: 'no_root' };
    }
    if (folders !== undefined && !folders.includes(form.root)) {
        return { place: standard, problem: 'root' };
    }
    if (leaves(form.path)) return { place: standard, problem: 'outside' };
    return { place: { root: form.root, path: cleanPlacePath(form.path) }, problem: null };
}

/**
 * Where a place lies on disk: under the workspace folder its `root` names, or under the hub's
 * folder `hub` for a place with no `root`; null for a `root` naming no folder of `folders`, an
 * empty hub folder for a place with no `root`, and a path that is absolute or leaves its folder.
 * The folders' `dir` and the hub are absolute and written with `/`.
 */
export function placeDir(
    place: SettingPlace,
    hub: string,
    folders: readonly { key: string; dir: string }[]
): string | null {
    const base =
        place.root === undefined ? hub : folders.find((one) => one.key === place.root)?.dir;
    if (base === undefined || base === '' || leaves(place.path)) return null;
    return foldedPath(joinPath(base, cleanPlacePath(place.path)));
}

/** Where a hub's places are read: the hub's folder and the workspace's folders by name. */
export type PlacesIn = { hub: string; folders: readonly { key: string; dir: string }[] };

/**
 * A place a setting holds as a path against the hub's folder, `/` between its parts: a text, the
 * form Oculus's defaults write, as it stands, and a place with a `root` placed under its workspace
 * folder (`placeDir`) and written against the hub, climbing out of it with `..` where it lies
 * elsewhere. Null for a value that is no place, a place with a `root` and no `where`, and a `root`
 * the workspace's folders do not hold.
 */
export function hubRelative(value: unknown, where: PlacesIn | undefined): string | null {
    const form = placeForm(value);
    if (form === null) return null;
    if (form.root === undefined) return form.path;
    if (where === undefined) return null;
    const dir = placeDir(form, where.hub, where.folders);
    if (dir === null) return null;
    const from = foldedPath(where.hub)
        .split('/')
        .filter((part) => part !== '');
    const to = dir.split('/').filter((part) => part !== '');
    let shared = 0;
    while (shared < from.length && shared < to.length && from[shared] === to[shared]) shared += 1;
    return [...from.slice(shared).map(() => '..'), ...to.slice(shared)].join('/');
}

/**
 * The absolute folder a place setting names for the hub of `where`, the folder of its default
 * `fallback` in the hub where the value is refused (`readPlace`) or its `root` names no folder of
 * the workspace. What is wrong with a refused value is said by the merge's place findings and by
 * `placeRootFindings` (place-keys.ts), so this read says nothing of it.
 */
export function placeFolderIn(value: unknown, fallback: string, where: PlacesIn): string {
    const { place } = readPlace(
        value,
        fallback,
        where.folders.map((one) => one.key)
    );
    const standard = { path: cleanPlacePath(fallback) };
    return (
        placeDir(place, where.hub, where.folders) ??
        placeDir(standard, where.hub, []) ??
        foldedPath(where.hub)
    );
}

/**
 * A place as the file name the page opens it by, a served root and the path inside it: a place
 * with no `root` lies in the hub's own folder, which is the workspace folder `hub.root` at the path
 * `hub.path`.
 */
export function placeName(
    place: SettingPlace,
    hub: { root: string; path: string }
): { root: string; path: string } {
    const path = cleanPlacePath(place.path);
    if (place.root !== undefined) return { root: place.root, path };
    return { root: hub.root, path: [hub.path, path].filter((one) => one !== '').join('/') };
}

/**
 * The innermost folder of `folders` holding the absolute path `target`, and the path of `target`
 * inside it, as a place; null when no folder holds it. A folder Choose picks is named this way,
 * so a pick inside a workspace folder that is itself inside another names the inner one.
 */
export function placeOfPath(
    target: string,
    folders: readonly { key: string; dir: string }[]
): SettingPlace | null {
    let best: { key: string; path: string; depth: number } | null = null;
    const goal = foldedPath(target);
    for (const folder of folders) {
        const base = foldedPath(folder.dir);
        const inside = goal === base || goal.startsWith(base === '/' ? '/' : `${base}/`);
        if (!inside || (best !== null && base.length <= best.depth)) continue;
        const path = goal === base ? '' : goal.slice(base === '/' ? 1 : base.length + 1);
        best = { key: folder.key, path, depth: base.length };
    }
    return best === null ? null : { root: best.key, path: best.path };
}
