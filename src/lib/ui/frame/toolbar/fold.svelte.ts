// Layer 3, primitive. What a toolbar's controls are as items of a menu, so a toolbar drawn in a
// host that has a menu of its own (the pane strip, which draws a view's icon actions in place of
// its title row) puts the controls its line has no room for into that menu, and draws no `more`
// button of its own.
//
// Each control says its item form to the toolbar it is drawn in (`foldControl`): a button the
// words, the icon and the state of a press (`FoldPress`), a menu its choices under its label
// (`FoldMenu`). The outermost Toolbar that asks for `overflow` holds the forms of every control
// drawn inside it, at any depth of wrapper components and nested toolbars (`LineForms`), and reads
// from the page which of them stand on its line and which it clipped, so the folded ones keep the
// order the controls stand in, also when a control is drawn after the first measure. A form whose
// control is not on the line (a copy a title row's popover draws, a control of a dialog drawn on
// the body) is not read, so a control drawn twice gives one item.
//
// A host provides itself to the toolbar drawn in it (`provideFoldHost`), and the toolbar hands
// the host its line (`FoldHost.attach`). The host reads the line when its menu opens. A menu marked
// as the view's own `...` (`own`) is never drawn as a button in a host: its choices are always a
// part of the host's menu.
//
// This layer imports nothing above ui/frame, so the type of a menu's choices is the caller's
// (`I`): the pane strip reads ui/menu's MenuItem, which the menus hand in.

import { getContext, setContext, untrack } from 'svelte';

/** A button as an item: its words, its icon, its state and what a press does. */
export type FoldPress = {
    kind: 'press';
    label: string;
    /** The hover words, when they say more than the label. */
    title?: string;
    glyph?: string;
    /** The address of a picture drawn in the glyph's place. */
    picture?: string;
    /** A toggle's or a radio's state: a check while true, the empty box while false. */
    checked?: boolean;
    /** The words a screen reader hears for the button's mark, drawn as a dot; none while empty. */
    mark?: string;
    active?: boolean;
    disabled?: boolean;
    turning?: boolean;
    /** What a press of the button does, handed the pick's event as the press is. */
    press: (event: MouseEvent) => void;
};

/** A menu as a run of items under its label, its own headed groups kept. */
export type FoldMenu<I> = {
    kind: 'menu';
    label: string;
    /** The view's own `...` menu, whose choices a host always lists and never draws as a button. */
    own: boolean;
    /** The menu's opener is waiting, so none of its choices can be picked. */
    disabled: boolean;
    items: I[];
    groups?: { id: string; heading: string; items: I[] }[];
    /** A pick, as the menu's own list hands it on, with the group's id for a grouped menu. */
    pick: (id: string, event: MouseEvent, group?: string) => void;
};

/** A control's item form: a press or a menu. */
type Folding<I> = FoldPress | FoldMenu<I>;

/** One control's form, read when asked, and the element that stands for it on the page. */
type Entry<I> = { form: () => Folding<I>; element: () => Element | null };

/** The context key the outermost overflow toolbar puts its line under. */
const LINE_FORMS = Symbol('line-forms');
/** The context key a host puts itself under for the toolbar drawn in it. */
const FOLD_HOST = Symbol('fold-host');
/** What a reader can press or type into: each needs an item form to be listed by a host. */
const INTERACTIVE =
    'button, input, select, textarea, a[href], [role="button"], [tabindex]:not([tabindex="-1"])';

/**
 * The forms of the controls of one toolbar line, and which of them the line clipped. `run` is the
 * line's box, `shown` how many controls it draws while some are clipped (null while all fit).
 */
export class LineForms<I = unknown> {
    readonly #run: () => HTMLElement | null;
    readonly #shown: () => number | null;
    readonly #host: FoldHost<I> | undefined;
    #entries = $state.raw<Entry<I>[]>([]);

    constructor(run: () => HTMLElement | null, shown: () => number | null, host?: FoldHost<I>) {
        this.#run = run;
        this.#shown = shown;
        this.#host = host;
    }

    /** Whether the line is drawn in a host, which lists what it clips and draws no `more`. */
    get handed(): boolean {
        return this.#host !== undefined;
    }

    /** Whether the line clips any control. */
    get clips(): boolean {
        return this.#shown() !== null;
    }

    /** Hold a control's form; the answer lets it go. */
    add(entry: Entry<I>): () => void {
        this.#entries = [...this.#entries, entry];
        return () => {
            this.#entries = this.#entries.filter((one) => one !== entry);
        };
    }

    /** The forms whose control stands on the line, in the order the line draws them. */
    #placed(): { entry: Entry<I>; element: Element }[] {
        const run = this.#run();
        if (run === null) return [];
        return this.#entries
            .flatMap((entry) => {
                const element = entry.element();
                return element !== null && run.contains(element) ? [{ entry, element }] : [];
            })
            .sort((a, b) =>
                a.element.compareDocumentPosition(b.element) & Node.DOCUMENT_POSITION_FOLLOWING
                    ? -1
                    : 1
            );
    }

    /** Whether the element stands in a control the line clipped. */
    #clipped(element: Element): boolean {
        const box = element.closest('[data-clipped]');
        return box !== null && this.#run()?.contains(box) === true;
    }

    /** The forms of the controls the line clipped, in line order, the view's own menus left out. */
    folded(): Folding<I>[] {
        return this.#placed()
            .filter(({ entry, element }) => {
                const form = entry.form();
                return !(form.kind === 'menu' && form.own) && this.#clipped(element);
            })
            .map(({ entry }) => entry.form());
    }

    /** The view's own `...` menus drawn in the line. */
    own(): FoldMenu<I>[] {
        return this.#placed().flatMap(({ entry }) => {
            const form = entry.form();
            return form.kind === 'menu' && form.own ? [form] : [];
        });
    }

    /**
     * The interactive elements of a box of the line, the box included, that no control saying its
     * item form contains: what the host could not list if the line clipped the box.
     */
    formless(box: Element): Element[] {
        const said = this.#entries.flatMap((entry) => {
            const element = entry.element();
            return element === null ? [] : [element];
        });
        const own = box.matches(INTERACTIVE) ? [box] : [];
        return [...own, ...box.querySelectorAll(INTERACTIVE)].filter(
            (one) => !said.some((element) => element.contains(one))
        );
    }

    /**
     * What a control's own list is placed against: the host's opener while the control is clipped
     * in a host, and null while it stands on the line or the line has no host.
     */
    standIn(element: Element | null): HTMLElement | null {
        if (element === null || this.#host === undefined || !this.#clipped(element)) return null;
        return this.#host.opener();
    }
}

/**
 * A host of a toolbar line: the menu the line's clipped controls and the view's own menus go to.
 * `opener` is the button of that menu, `counted` whether its width is out of the line's room
 * already, since the host draws it whatever the line clips.
 */
export class FoldHost<I = unknown> {
    readonly opener: () => HTMLElement | null;
    readonly counted: () => boolean;
    #lines = $state.raw<LineForms<I>[]>([]);

    constructor(opener: () => HTMLElement | null, counted: () => boolean) {
        this.opener = opener;
        this.counted = counted;
    }

    /** Take a toolbar's line; the answer lets it go. */
    attach(line: LineForms<I>): () => void {
        this.#lines = [...this.#lines, line];
        return () => {
            this.#lines = this.#lines.filter((one) => one !== line);
        };
    }

    /** The lines drawn in the host now, a new array whenever one comes or goes. */
    get lines(): readonly LineForms<I>[] {
        return this.#lines;
    }

    /** Whether a view's own menu is drawn in the host and offers a choice. */
    get owns(): boolean {
        return this.#lines.some((line) =>
            line
                .own()
                .some(
                    (menu) =>
                        menu.items.length > 0 ||
                        (menu.groups ?? []).some((group) => group.items.length > 0)
                )
        );
    }

    /** Whether the view's part of the host's menu holds a clipped control or an own menu. */
    get has(): boolean {
        return this.owns || this.#lines.some((line) => line.clips);
    }

    /**
     * The view's part of the host's menu as it is now, for a list built when the menu opens: the
     * clipped controls in line order, the view's own menus, and whether every line read is drawn
     * in the host at the time of a pick, so a pick of a view that is gone runs nothing.
     */
    read(): FoldRead<I> {
        const lines = this.#lines;
        return {
            folded: lines.flatMap((line) => line.folded()),
            own: lines.flatMap((line) => line.own()),
            live: () => lines.every((line) => this.#lines.includes(line))
        };
    }
}

/** What a host reads of its lines when its menu opens (`FoldHost.read`). */
export type FoldRead<I> = {
    folded: Folding<I>[];
    own: FoldMenu<I>[];
    live: () => boolean;
};

/**
 * Provide a host to the toolbar drawn inside the caller: a line held by an enclosing toolbar is
 * hidden, so the toolbar starts a line of its own. Called while the caller is initialised.
 */
export function provideFoldHost<I>(host: FoldHost<I>): void {
    setContext(FOLD_HOST, host);
    setContext(LINE_FORMS, undefined);
}

/** The host the calling toolbar is drawn in, or undefined. */
export function useFoldHost<I>(): FoldHost<I> | undefined {
    return getContext<FoldHost<I> | undefined>(FOLD_HOST);
}

/** The line the calling control is drawn in, or undefined outside an overflow toolbar. */
export function useLineForms<I>(): LineForms<I> | undefined {
    return getContext<LineForms<I> | undefined>(LINE_FORMS);
}

/** Put a line in the context of a toolbar's controls. Called while the toolbar is initialised. */
export function provideLineForms<I>(line: LineForms<I>): void {
    setContext(LINE_FORMS, line);
}

/**
 * Say a control's item form to the line it is drawn in, while it is drawn: `form` is read whenever
 * the host reads the line, `element` names the control on the page. Returns the line, or undefined
 * outside an overflow toolbar. Called while the control is initialised.
 */
export function foldControl<I>(
    form: () => Folding<I>,
    element: () => Element | null
): LineForms<I> | undefined {
    const line = useLineForms<I>();
    if (line !== undefined) $effect(() => untrack(() => line.add({ form, element })));
    return line;
}
