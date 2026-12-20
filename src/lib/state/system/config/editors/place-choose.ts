// Layer 2, client state. Choose of a place, in a Settings row, a card's field and a New entries
// line: the panel for one folder or one file, opened at the place shown (state/sources/explorer/
// acts/folders.ts `pickOne`), and its pick read as a place of the workspace (place.ts
// `pickedPlace`).

import { pickOne } from '../../../sources/explorer/acts/folders.ts';
import { pickedPlace, type PlaceValue } from './place.ts';

/**
 * What a Choose of a place came to: the place picked, the line of a panel that did not open, a
 * pick no folder of the workspace holds (`outside`), or null for a panel cancelled.
 */
export type PlaceChosen = { place: PlaceValue } | { line: string } | { outside: true } | null;

/**
 * The place a Choose picks among `folders`, the workspace's folders: the panel for one folder, or
 * one file (`file`), opened at the folder of the place shown (`from`, a file's own folder for a
 * file) when its workspace folder is one of them (`pickOne`), its pick read as the innermost
 * workspace folder holding it and the path inside it (`pickedPlace`).
 */
export async function choosePlace(
    post: (path: string, body: unknown) => Promise<{ body: unknown; failed: string }>,
    folders: readonly { key: string; dir: string; real?: string }[],
    from: PlaceValue,
    file = false
): Promise<PlaceChosen> {
    const folder = folders.find((one) => one.key === from.root);
    const parts = from.path.split('/').filter((one) => one !== '');
    if (file) parts.pop();
    const start = folder === undefined ? '' : [folder.dir, ...parts].join('/');
    const picked = await pickOne(post, start, file);
    if (!picked.ok) return { line: picked.line };
    if (picked.path === null) return null;
    const place = pickedPlace(picked.path, folders);
    return place === null ? { outside: true } : { place };
}
