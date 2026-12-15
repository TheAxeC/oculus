<script lang="ts">
    // Layer 3, partial of tree/Tree.svelte. The row where a name is typed, a new file's or folder's
    // or a row's new name, drawn with the row's icon and an input in place of its name, which
    // starts where the row's name starts. A new file, whose name is not typed yet, draws its icon's
    // box empty, so the icon column stays. The input opens with the row's name selected, a file's
    // stem alone on a rename, and says what is wrong with the text as it is typed (nameMessage in
    // ../menu/row-ops.ts), after the first key. A title is any line of text, so the input of a new
    // presentation's title checks no file name and accepts the text it was opened with unchanged.
    //
    // Enter accepts a valid name, and Escape cancels it. Leaving the input for a press elsewhere on
    // the page, an iframe's included, or by Tab accepts a valid name as well, also when that press
    // starts another name (New File on the bar, Rename in another row's menu). Leaving it because
    // the window lost the focus cancels it, and so does its row leaving the tree's rows: its folder
    // closed, Collapse Folders, the file deleted, or the tree read again without it. An empty name
    // and an unchanged name cancel. A name that is refused is kept by Enter, with its message under
    // it, and is cancelled by leaving the input. A cancel sends no rename and no create. A leave is
    // decided once the press that caused it has ended, or after the current task, and after the
    // input's teardown, from whether the row is still among the tree's rows and whether the
    // document has the focus (naming/leave.svelte.ts). A right-click on the input opens its text
    // menu and leaves it open, and a read of the tree that keeps the row keeps the typed text.
    //
    // The input holds the pending name it was opened for, handed in when it is drawn, and hands it
    // with the accepted text or the cancel to the caller, whose request acts on that name and
    // leaves a later one a press started as it is (naming/box-naming.ts). The tree draws a new
    // input for each pending name, so a press that starts another name in the same folder gets its
    // own.

    import { untrack } from 'svelte';
    import TreeItem from '$lib/ui/tree/TreeItem.svelte';
    import NameField from '$lib/ui/tree/row/NameField.svelte';
    import type { TreeNav } from '$lib/ui/tree/tree-keys';
    import { ownOpenFolder } from '$lib/ui/display/icon-theme/held.svelte';
    import { rowKey, rowOpens, type TreeRow } from '$lib/state/sources/fs';
    import type { Naming } from '$lib/state/sources/explorer/naming';
    import { stemLength } from '$lib/state/sources/explorer/ops.svelte';
    import { t } from '$lib/state/shared/words/text';
    import { nameMessage } from '../menu/row-ops';
    import { createLeave } from './leave.svelte';

    type Props = {
        /** The pending name the input is drawn for. */
        pending: Naming;
        /** The row being named, which `treeRows()` marked `editing`; a new item's name is empty. */
        row: TreeRow;
        /** The tree's keys, which the row takes its place among. */
        nav: TreeNav;
        /** Whether the folder already holds a name, as the folder compares names. */
        taken: (name: string) => boolean;
        /** Whether the row of this pending name is among the tree's rows. */
        listed: (naming: Naming) => boolean;
        /** The text accepted for the pending name the input was opened for. */
        onaccept: (naming: Naming, name: string) => void;
        /** The pending name the input was opened for was cancelled. */
        oncancel: (naming: Naming) => void;
        /**
         * Whether the tree draws no arrows, where a folder draws the icon theme's folder only when
         * the theme has an open folder of its own, as the folder's row does, and the rename row of
         * an open folder draws it open.
         */
        arrowsHidden: boolean;
    };

    let { pending, row, nav, taken, listed, onaccept, oncancel, arrowsHidden }: Props = $props();

    /** The pending name the input was opened for, which stays while the input is drawn. */
    const opened = untrack(() => pending);

    /** Whether a folder draws the icon theme's folder, as tree/FileRow.svelte decides it. */
    const themed = $derived(
        row.kind === 'dir' && row.name !== '' && (!arrowsHidden || ownOpenFolder(row.name))
    );
    /**
     * Whether the row renames an open folder in a tree with no arrows, which then draws the open
     * folder as the folder's own row does, its icon being all that says the folder is open.
     */
    const openFolder = $derived(
        arrowsHidden && row.kind === 'dir' && row.editing === 'rename' && row.open
    );
    /**
     * The row's open state. While the arrows show it is the state the row it stands for draws
     * (`rowOpens`, as tree/FileRow.svelte passes it), so the row keeps that row's arrow slot and
     * icon box and its field starts where that row's name starts; a new folder is a closed one.
     * With no arrows only a renamed open folder is open.
     */
    const expanded = $derived(
        arrowsHidden ? (openFolder ? true : undefined) : rowOpens(row) ? row.open : undefined
    );

    /** The name the row has, and the empty string for a new item. */
    const value = $derived(row.name);
    /** How many characters from the start open selected: a file's stem on a rename, else all. */
    const select = $derived(
        row.editing === 'rename' && row.kind === 'file' ? stemLength(row.name) : undefined
    );
    /** Whether the text is the title of a new presentation and not a file name. */
    const title = $derived(row.editing === 'title');

    /** The text as it stands, and whether a key has been typed in the box. */
    let text = $derived(value);
    let typed = $state(false);

    const message = $derived(typed && !title ? nameMessage(text, taken, t) : null);

    const leave = createLeave({
        value: () => value,
        title: () => title,
        refused: (now) => nameMessage(now, taken, t)?.error === true,
        listed: () => listed(opened),
        focused: () => document.hasFocus(),
        onaccept: (now) => onaccept(opened, now),
        oncancel: () => oncancel(opened)
    });

    /** A context menu asked of the focused input is its own text menu, which takes the focus. */
    function menuAsked(event: MouseEvent): void {
        if (event.target !== null && event.target === document.activeElement) leave.menu();
    }
</script>

<svelte:window
    onpointerdowncapture={leave.pressed}
    onpointerupcapture={leave.released}
    onpointercancelcapture={leave.released}
    oncontextmenucapture={menuAsked}
/>

<TreeItem
    label=""
    name={t('files.name_label')}
    id={rowKey(row)}
    {nav}
    level={row.depth + 1}
    glyph={row.kind !== 'dir'
        ? undefined
        : openFolder
          ? t('files.folder_open_glyph')
          : t('files.folder_glyph')}
    file={row.kind === 'file' && row.name !== '' ? row.name : undefined}
    emptyIcon={row.kind === 'file'}
    folder={themed ? row.name : undefined}
    {expanded}
    depth={row.depth}
    selected
>
    {#snippet field()}
        <NameField
            {value}
            label={t('files.name_label')}
            {select}
            {message}
            oninput={(next: string) => {
                text = next;
                typed = true;
            }}
            onsubmit={(now: string) => {
                if (leave.submit(now)) typed = true;
            }}
            onleave={leave.left}
            oncancel={leave.cancel}
        />
    {/snippet}
</TreeItem>
