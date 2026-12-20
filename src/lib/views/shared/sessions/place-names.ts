// Layer 3, shared view helper. The words the workspace picker (WorkspacePicker.svelte) lists each
// folder by, so no two places read the same, as VS Code's Open Recent tells two folders of one name
// apart by the folders above them. A hub of the open workspace is named by its key, the `id:` of
// its hubs record; any other folder by its last segment. While two places read the
// same, each of them takes one more segment of the path above it: a folder reads `research-hub/x`
// and `ordo/x`, and a hub reads its key with the folders above it after it, `hub (ordo)`. A place
// that has run out of segments reads its whole path. A folder whose last segment is a hub's key,
// and two hubs of one key, are told apart by the same rule.

import { t } from '$lib/state/shared/words/text';

/** A hub of the open workspace: its folder, absolute, and its key. */
export type HubPlace = { dir: string; name: string };

/**
 * The hubs of the open workspace, each by its folder (the folder of the workspace folder holding
 * it joined with its path there) and its key; a hub whose workspace folder is not listed is left
 * out.
 */
export function hubPlaces(
    folders: readonly { key: string; dir: string }[],
    hubs: readonly { key: string; root: string; path: string }[]
): HubPlace[] {
    return hubs.flatMap((hub) => {
        const folder = folders.find((one) => one.key === hub.root);
        if (folder === undefined) return [];
        const dir = hub.path === '' ? folder.dir : `${folder.dir}/${hub.path}`;
        return [{ dir, name: hub.key }];
    });
}

/** The words of each of `dirs`, absolute folders, by folder; `hubs` names the hubs among them. */
export function placeNames(
    dirs: readonly string[],
    hubs: readonly HubPlace[]
): Map<string, string> {
    const hubName = new Map(hubs.map((one) => [one.dir, one.name]));
    const segments = dirs.map((dir) => dir.split('/').filter((one) => one !== ''));
    // How many segments of the path above its name a hub shows, and how many of its last segments
    // a folder shows; at as many as its path has, either shows its whole path.
    const shown = dirs.map((dir) => (hubName.has(dir) ? 0 : 1));
    const most = (at: number): number => segments[at].length;
    const nameAt = (at: number): string => {
        const own = segments[at];
        const name = hubName.get(dirs[at]);
        if (name === undefined) {
            return shown[at] >= own.length ? dirs[at] : own.slice(-shown[at]).join('/');
        }
        if (shown[at] === 0) return name;
        if (shown[at] >= own.length) return dirs[at];
        return t('composer.hub_in', name, own.slice(-shown[at] - 1, -1).join('/'));
    };
    let moved = true;
    while (moved) {
        moved = false;
        const names = dirs.map((_, at) => nameAt(at));
        for (let at = 0; at < dirs.length; at += 1) {
            if (shown[at] >= most(at)) continue;
            if (names.some((name, other) => other !== at && name === names[at])) {
                shown[at] += 1;
                moved = true;
            }
        }
    }
    return new Map(dirs.map((dir, at) => [dir, nameAt(at)]));
}
