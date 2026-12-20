// Layer 2, client state, pure. A place (data/helpers/keys/setting-place.ts) as the Settings view's
// controls hold it: a workspace folder by its name and a path inside it. A box holds a place as one
// text, the folder's name and the path after it (`lab/hubs/main/data`), which reads back whole
// since a folder's name holds no `/`; a place row, a place field of a card and each item of a list
// of places draw a pick of the folder and a path box over that text
// (views/system/workbench/editors/PlaceControl.svelte). A value written with no folder is oculus's
// own default, a path in the hub's folder: it shows as its text and is written back as it is while
// it is unchanged, and the pick shows it as the place it comes to in the scope's hub (`heldPlace`,
// and in a card `cardHeld`). A place is checked here before it is written (`placeTrouble`), against
// the folders of the workspace and the listing of the folder it names.

import { joinPath } from '../../../../data/helpers/files/paths.ts';
import {
    cleanPlacePath,
    placeForm,
    placeOfPath,
    readPlace
} from '../../../../data/helpers/keys/setting-place.ts';
import type { CatalogEntry, FieldValue, Trouble } from './fields.ts';
import type { Lists } from './sources.ts';

/** A place as a control holds it: the workspace folder's name and the path inside it. */
export type PlaceValue = { root: string; path: string };

/**
 * The place a value names as the row's pick shows it: a map of `root` and `path` as it is, a text
 * with no folder, oculus's default, as the place it comes to in the scope's hub `hub` (the
 * workspace folder holding the hub and the hub's path inside it); null for no place and for a
 * default while no hub is known.
 */
export function heldPlace(value: unknown, hub: PlaceValue | null): PlaceValue | null {
    const form = placeForm(value);
    if (form === null) return null;
    if (form.root !== undefined) return { root: form.root, path: cleanPlacePath(form.path) };
    if (hub === null) return null;
    return { root: hub.root, path: cleanPlacePath(joinPath(hub.path, form.path)) };
}

/**
 * What a text a box held as it came, oculus's default with no folder, is written as: the place it
 * comes to in the scope's hub, since a user's file names a place by its folder; the text itself
 * while no hub is known.
 */
export function placedDefault(text: string, lists: Lists): string | PlaceValue {
    return heldPlace(text, lists.places?.hub ?? null) ?? text;
}

/** The one text a box holds a place as: the folder's name, then the path. */
export function placeText(place: PlaceValue): string {
    return place.path === '' ? place.root : `${place.root}/${place.path}`;
}

/**
 * The place a box's text names: its first name the folder, the rest the path. A text that starts
 * at the disk's top or at the home folder names no folder, an empty `root` the place's check
 * refuses.
 */
export function textPlace(text: string): PlaceValue {
    const trimmed = text.trim();
    if (trimmed.startsWith('/') || trimmed.startsWith('~')) return { root: '', path: trimmed };
    const cut = trimmed.indexOf('/');
    if (cut < 0) return { root: trimmed, path: '' };
    return { root: trimmed.slice(0, cut), path: cleanPlacePath(trimmed.slice(cut + 1)) };
}

/**
 * The value a card's text of a place stands for, as a place's control reads it (`heldPlace`): none
 * for an empty text, a text whose first name is a folder of the workspace is that folder and the
 * path after it, and any other text is oculus's own default as a card shows it (`placeShown`), a
 * path in the hub's folder.
 */
export function cardHeld(text: string, lists: Lists): string | PlaceValue | null {
    if (text.trim() === '') return null;
    const place = textPlace(text);
    const folders = lists.places?.folders ?? [];
    return folders.some((one) => one.key === place.root) ? place : text;
}

/**
 * The text a place shows as in a box: a place with a folder as the folder's name and the path after
 * it, a text, the form of oculus's own defaults, as it is; null for no place.
 */
export function placeShown(held: unknown): string | null {
    const form = placeForm(held);
    if (form === null) return null;
    return form.root === undefined ? form.path : placeText({ root: form.root, path: form.path });
}

/** The last name of a path and the folder it is in. */
function splitPath(text: string): { parent: string; name: string } {
    const trimmed = text.replace(/\/+$/, '');
    const cut = trimmed.lastIndexOf('/');
    return { parent: cut < 0 ? '' : trimmed.slice(0, cut), name: trimmed.slice(cut + 1) };
}

/**
 * Why a place is not written, or null: a folder the workspace does not have (checked once the
 * workspace is read, `lists.places`), a path that is absolute or leaves its folder, and for a
 * folder or file control a path the folder does not hold as that kind, as far as the listing of
 * its parent says, unless the entry lets it be absent. While that listing loads or after it failed
 * nothing is refused, and the server's check answers. A folder's path may be empty, the workspace
 * folder itself.
 */
export function placeTrouble(
    spec: CatalogEntry,
    place: PlaceValue,
    record: Record<string, FieldValue>,
    lists: Lists
): Trouble | null {
    const folders = lists.places?.folders.map((one) => one.key);
    const { problem } = readPlace(place, '', folders);
    if (problem === 'root') return { is: 'noRoot', root: place.root };
    if (problem === 'outside') return { is: 'hubPath' };
    if (problem !== null) return { is: 'place' };
    const control = spec.control;
    if (lists.places === undefined || (control !== 'folder' && control !== 'file')) return null;
    const wantsFolder = control === 'folder';
    const missing: Trouble = wantsFolder
        ? { is: 'noFolder', path: place.path, root: place.root }
        : { is: 'noFile', path: place.path, root: place.root };
    if (place.path === '') return wantsFolder ? null : missing;
    const { parent, name } = splitPath(place.path);
    const folder = lists.places.folder(place.root, parent);
    if (folder.state !== 'ready') return null;
    const found = folder.entries.find((entry) => entry.name === name);
    if (found === undefined) {
        const allowed =
            spec.allow_missing === true ||
            (typeof spec.allow_missing === 'string' && record[spec.allow_missing] === true);
        return allowed ? null : missing;
    }
    return (found.kind === 'dir') === wantsFolder ? null : missing;
}

/**
 * The place a folder or file Choose picked names: the innermost workspace folder holding the
 * absolute path `picked`, by its path as the workspace names it or with its links resolved, and
 * the path inside it; null when no folder of the workspace holds it.
 */
export function pickedPlace(
    picked: string,
    folders: readonly { key: string; dir: string; real?: string }[]
): PlaceValue | null {
    const both = folders.flatMap((one) =>
        one.real === undefined || one.real === one.dir
            ? [{ key: one.key, dir: one.dir }]
            : [
                  { key: one.key, dir: one.dir },
                  { key: one.key, dir: one.real }
              ]
    );
    const place = placeOfPath(picked, both);
    return place?.root === undefined ? null : { root: place.root, path: place.path };
}
