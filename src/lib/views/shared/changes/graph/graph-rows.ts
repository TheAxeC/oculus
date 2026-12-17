// Layer 3, shared view partial of Graph.svelte beside it. The rows of the Graph as the keyboard
// walks them, and which loaded commit's item draws a row: each commit of the history once, Incoming
// Changes and Outgoing Changes above the first commit of their side with the files of their range
// under them when open, a commit's files under it when it is the open one, and Load More last. The
// line naming a marked commit the loaded pages do not reach comes first (`markFurther` says when it
// is drawn), then a commit drawn above the history (the blame's commit the loaded pages do not
// reach). Also the range an entry's files are read over (`rangeFor`) and the subject the type-ahead
// reads a commit's row by (`subjectOf`).

import type { KeyRow } from '$lib/ui/tree/tree-keys';
import type { GraphSide } from '$lib/state/sources/repositories/graph-lanes';
import type { GitGraphRange } from '$lib/state/sources/repositories/repositories';
import { t } from '$lib/state/shared/words/text';
import { marks, type CommitMark } from './pills';

/**
 * Whether the line naming the marked commit is drawn: the caller knows the history holds it, the
 * loaded pages do not reach it, more pages are there to read, and the last read did not fail.
 */
export function markFurther(
    mark: CommitMark | undefined,
    commits: readonly { hash: string }[],
    more: boolean,
    failure: string
): boolean {
    if (mark?.held !== true || !more || failure !== '') return false;
    return !commits.some((one) => marks(mark, one.hash));
}

/** What the rows are read from: the graph's lists and what is open in it. */
export type GraphRowsOf = {
    commits: readonly { hash: string }[];
    /** The entries drawn above each commit, by the commit's index. */
    places: ReadonlyMap<number, readonly GraphSide[]>;
    /** The open commit, the empty string for none. */
    commit: string;
    /** The entry whose range's files are open, the empty string for none. */
    ranged: GraphSide | '';
    /** Whether the open commit is drawn above the history. */
    missing: boolean;
    /** Whether the line naming a marked commit further back than the loaded pages is drawn. */
    further: boolean;
    more: boolean;
    /** The file and folder rows drawn under the open commit or entry, by where they are drawn. */
    files: Partial<Record<string, readonly KeyRow[]>>;
};

/** The rows of the Graph, in the order they are drawn. */
export function graphRows(of: GraphRowsOf): KeyRow[] {
    const rows: KeyRow[] = [];
    /** A row that opens by a press, and the rows drawn under it while it is open. */
    const opening = (id: string, open: boolean, place: string): void => {
        rows.push({ id, parent: 'graph', open, fixed: true });
        if (open)
            for (const file of of.files[place] ?? [])
                rows.push({ ...file, parent: file.parent ?? id });
    };
    const side = (kind: GraphSide): void => opening(`graph:${kind}`, of.ranged === kind, kind);
    if (of.further) rows.push({ id: 'graph:further', parent: 'graph' });
    if (of.missing) opening(`commit:${of.commit}`, true, 'outside');
    of.commits.forEach((one, at) => {
        for (const kind of of.places.get(at) ?? []) side(kind);
        opening(`commit:${one.hash}`, one.hash === of.commit, 'log');
    });
    if (of.commits.length === 0) for (const kind of of.places.get(0) ?? []) side(kind);
    if (of.more) rows.push({ id: 'graph:more', parent: 'graph' });
    return rows;
}

/**
 * The two commits of an entry's range and the words a file of the range is named by, or null
 * while the first page named no upstream.
 */
export function rangeFor(
    range: GitGraphRange | null,
    kind: GraphSide
): { from: string; to: string; label: string } | null {
    if (range === null) return null;
    const to = kind === 'incoming' ? range.incoming : range.outgoing;
    const label = kind === 'incoming' ? t('repositories.incoming') : t('repositories.outgoing');
    return { from: range.base, to, label };
}

/** The subject of a loaded commit by its row id, for the type-ahead. */
export function subjectOf(
    commits: readonly { hash: string; subject: string }[],
    id: string
): string | undefined {
    if (!id.startsWith('commit:')) return undefined;
    const hash = id.slice('commit:'.length);
    return commits.find((one) => one.hash === hash)?.subject;
}

/** The index of the commit an entry is drawn above, or -1 when the entry is not drawn. */
function placeOf(places: ReadonlyMap<number, readonly GraphSide[]>, kind: GraphSide): number {
    for (const [at, kinds] of places) if (kinds.includes(kind)) return at;
    return -1;
}

/**
 * The index of the loaded commit whose item draws the row `id`: its own, a file of the open one,
 * or an entry drawn above it or a file of that entry's range; -1 for a row no item draws.
 */
export function itemOf(of: GraphRowsOf, id: string): number {
    for (const kind of ['incoming', 'outgoing'] as const) {
        const own = id === `graph:${kind}`;
        if (own || (of.files[kind] ?? []).some((file) => file.id === id)) {
            return placeOf(of.places, kind);
        }
    }
    const hash = id.startsWith('commit:') ? id.slice('commit:'.length) : '';
    const held = (of.files.log ?? []).some((file) => file.id === id) ? of.commit : hash;
    return held === '' ? -1 : of.commits.findIndex((one) => one.hash === held);
}

/**
 * The items kept drawn wherever the list is scrolled, so their files are read once: the open
 * commit's, and the one whose entry's range is open.
 */
export function keptItems(of: GraphRowsOf): number[] {
    const at = of.commits.findIndex((one) => one.hash === of.commit);
    const held = of.ranged === '' ? -1 : placeOf(of.places, of.ranged);
    return [at, held].filter((one, index, all) => one >= 0 && all.indexOf(one) === index);
}
