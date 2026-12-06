// Layer 3, primitive. What the box of a view (ui/frame/Pane.svelte) reads of the pane that holds
// it, to know whether to draw its title row, and where its icon actions stand. A pane that shows
// its tab row names each of its views on a tab, so a view whose title is its tab's label, or that
// draws no title, draws no title row and hands its icon actions, Pane's `toolbar`, up to the pane,
// whose strip draws them before its own actions. A view whose title says more than its tab keeps
// its title row with its actions, and so does every view while its pane's tab row is hidden and
// every view drawn where no pane provides this (a case that renders the view alone, a float with
// no strip).
//
// A pane provides one store to the views it holds, which reads from the pane whether its tab row
// shows and the label of each of its tabs, and holds the actions each view hands up by the id of
// its tab. The shell's wrapper of one tab's view says which tab the view is drawn in
// (`provideHeadTab`). The box reads both (`useHead`) and hides the tab from what it holds, so only
// the outermost box of a tab's view takes part and a box drawn inside a view keeps its own title
// row.
//
// A view that takes a tab's place can hand up its actions before the view it replaces is torn
// down, so a view takes back only the snippet it handed up. The snippets are kept in a plain map
// that a hand-over reads and published as a copy, since a cleanup run while a view is torn down
// reads reactive state as it was before the flush it runs in.
//
// A component a snippet renders reads its context where the snippet is rendered, not where it is
// written, so a snippet drawn in the strip would read the pane's context and miss what the tab
// gives its view: the tab's copy of the client's stores, whether the tab is shown, its instance.
// The box hands up its own context with its snippet, and the strip draws the snippet inside it
// (HandedActions.svelte), so every action reads in the strip what it reads in the header.

import { getAllContexts, getContext, setContext, untrack, type Snippet } from 'svelte';

/** The context key a pane provides its store under. */
const PANE_HEADS = Symbol('pane-heads');
/** The context key the wrapper of a tab's view says the tab's id under. */
const HEAD_TAB = Symbol('head-tab');

/** One tab as the store reads it: its id and the words on it. */
type Labelled = { id: string; label: string };

/** A view's icon actions as its box hands them up: the snippet and the context the box is in. */
export type Handed = { toolbar: Snippet; contexts: ReadonlyMap<unknown, unknown> };

/** What the views of one pane read of it, and the icon actions they hand up to its strip. */
class PaneHeads {
    readonly #row: () => boolean;
    readonly #tabs: () => readonly Labelled[];
    #kept = new Map<string, Handed>();
    #published = $state.raw<ReadonlyMap<string, Handed>>(new Map());

    constructor(row: () => boolean, tabs: () => readonly Labelled[]) {
        this.#row = row;
        this.#tabs = tabs;
    }

    /** Whether the pane shows its tab row, so a tab names each of its views. */
    get row(): boolean {
        return this.#row();
    }

    /** The words on a tab of the pane, or undefined for an id the pane does not hold. */
    labelOf(id: string): string | undefined {
        return this.#tabs().find((tab) => tab.id === id)?.label;
    }

    /** The icon actions a tab's view handed up, or undefined for a tab whose view keeps them. */
    actionsOf(id: string): Handed | undefined {
        return this.#published.get(id);
    }

    /**
     * Take the icon actions the view of tab `id` hands up; the answer takes them back, unless the
     * tab's view has handed up another snippet since.
     */
    hand(id: string, handed: Handed): () => void {
        this.#kept.set(id, handed);
        this.#published = new Map(this.#kept);
        return () => {
            if (this.#kept.get(id) !== handed) return;
            this.#kept.delete(id);
            this.#published = new Map(this.#kept);
        };
    }
}

/**
 * A pane's store, put in the context of the views it holds: `row` answers whether the pane shows
 * its tab row, `tabs` its tabs with their labels. Each pane provides its own, since whether the row
 * shows is the pane's own. Called while the pane is initialised.
 */
export function providePaneHeads(row: () => boolean, tabs: () => readonly Labelled[]): PaneHeads {
    const heads = new PaneHeads(row, tabs);
    setContext(PANE_HEADS, heads);
    return heads;
}

/** Say which tab the view drawn inside is, by its id. Called while the wrapper is initialised. */
export function provideHeadTab(id: () => string): void {
    setContext(HEAD_TAB, id);
}

/** The pane's store and the tab a view's box is drawn in. */
type Head = { heads: PaneHeads; id: () => string };

/**
 * The store of the pane and the tab the calling box is drawn in, or undefined where either is not
 * provided. The tab is hidden from what the box holds, so a box inside it reads undefined. Called
 * while the box is initialised.
 */
export function useHead(): Head | undefined {
    const heads = getContext<PaneHeads | undefined>(PANE_HEADS);
    const id = getContext<(() => string) | undefined>(HEAD_TAB);
    setContext(HEAD_TAB, undefined);
    return heads === undefined || id === undefined ? undefined : { heads, id };
}

/**
 * Hand a box's icon actions, when it has any, up to its pane while `named` says the pane's tab row
 * names the view; a box with no pane hands nothing. They are handed over as the box starts, since a
 * render on the server runs no effect, and again by the effect each time it runs: the tab's id
 * reads its instance, which keeping a preview tab or walking it to another file replaces with a
 * copy under the same id, so the effect runs again after its cleanup took them back. The box's
 * context goes up with them, read once here, and one snippet goes up as one object. Called while
 * the box is initialised.
 */
export function handToolbar(
    head: Head | undefined,
    toolbar: () => Snippet | undefined,
    named: () => boolean
): void {
    if (head === undefined) return;
    const contexts: ReadonlyMap<unknown, unknown> = new Map(getAllContexts());
    let last: Handed | null = null;
    const handedOf = (actions: Snippet): Handed => {
        if (last?.toolbar !== actions) last = { toolbar: actions, contexts };
        return last;
    };
    untrack(() => {
        const actions = toolbar();
        if (actions !== undefined && named()) head.heads.hand(head.id(), handedOf(actions));
    });
    $effect(() => {
        const id = head.id();
        const actions = toolbar();
        if (actions === undefined || !named()) return;
        return untrack(() => head.heads.hand(id, handedOf(actions)));
    });
}
