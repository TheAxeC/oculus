// Layer 3, shell, partial of Palette.svelte. The first row of the search mode, the one Open File...
// opens, for a query that is a path: an absolute path or one under `~/` gives a row "Open <path>"
// when a file is there, which opens it in the editor, under the workspace folder that holds it or
// under the `:local` root (the terminals store's `locate`); a path with no file there, a folder
// included, gives a row saying so, which no press acts on. Whether the file is there is asked of
// the server once per path typed. Any other query gives no row and is searched by file name.

import { sourceTabState } from '$lib/state/sessions/source/draft';
import type { PaletteMatch } from '$lib/state/workbench/palette';
import { t } from '$lib/state/shared/words/text';

/** The id of the path row, the value the palette selects it by. */
const PATH_ROW = 'path:open';

/** Where the server found a path: a file under a root, or why it opens nothing. */
type Located = { root: string; path: string } | { error: string };

/** The path a query names, trimmed: absolute or under `~/`; null for any other query. */
function pathQuery(query: string): string | null {
    const path = query.trim();
    if (path.includes('\n')) return null;
    return path.startsWith('/') || path.startsWith('~/') ? path : null;
}

/** The row of a path and where the server found it: one to open, or one saying no file is there. */
function pathMatch(path: string, place: Located): PaletteMatch {
    const there = !('error' in place);
    const label = there ? t('app.palette.path_open', path) : t('app.palette.path_missing', path);
    return {
        item: {
            id: PATH_ROW,
            kind: 'file',
            label,
            title: label,
            text: path,
            view: 'source',
            ...(there ? { state: sourceTabState(place.root, place.path) } : { disabled: true })
        },
        title: [{ text: label, hit: false }]
    };
}

/**
 * What the row reads and calls: the query, whether the search mode is open, where the server finds
 * each path (null when the request failed), the selection of a row by its value, and the search's
 * own results.
 */
export type PathRowDeps = {
    query: () => string;
    active: () => boolean;
    locate: (paths: readonly string[]) => Promise<Located[] | null>;
    select: (value: string) => void;
    ranked: () => PaletteMatch[];
};

/**
 * The rows of the search mode: the path row first while the query names a path the server has
 * answered for, then the search's results; none while the mode is not open. A row that opens a
 * file is selected when it comes, since the answer comes after the query was typed.
 */
export function createPathRow(deps: PathRowDeps) {
    let answered = $state<{ path: string; place: Located } | null>(null);
    const path = $derived(deps.active() ? pathQuery(deps.query()) : null);

    // Made while Palette.svelte sets up, so the effect is the component's and goes with it.
    $effect(() => {
        const asked = path;
        if (asked === null || answered?.path === asked) return;
        void deps.locate([asked]).then((places) => {
            const place = places?.[0];
            if (place === undefined) return;
            answered = { path: asked, place };
            if (!('error' in place) && path === asked) deps.select(PATH_ROW);
        });
    });

    return {
        get matches(): PaletteMatch[] {
            if (!deps.active()) return [];
            const held = answered;
            const row = path !== null && held?.path === path ? [pathMatch(path, held.place)] : [];
            return [...row, ...deps.ranked()];
        }
    };
}
