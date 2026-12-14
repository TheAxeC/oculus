<script lang="ts">
    // Layer 3, primitive, drawn by ../TreeItem.svelte as what a row's line shows: the indent guides
    // of its depth (Guides.svelte), the expand arrow of a row that opens, the row's icon
    // (RowIcon.svelte), the name, the check of the row in force and the muted detail. TreeItem
    // keeps what the row does (its focus, keys, press, tooltip, drag and controls) and the boxes
    // the line sits in; this keeps what the line draws and how each state colours it, so either
    // changes without the other.
    //
    // It draws no box of its own: its outer span lays out no box (`display: contents`) and only
    // carries the row's state, so every part is a part of TreeItem's line and takes the line's 4px
    // gap after it, which the row's least width counts on. A row whose name is typed in place hands
    // the field as `field`, which is drawn where the name would be, so the field starts at the x
    // the row's name starts at.
    //
    // A leaf, a row that does not open, carries `--row-icon-inset` to its icon (RowIcon.svelte):
    // where its tree drops a leaf's arrow slot and draws the leaf's icon in the arrow column
    // (`--tree-leaf-icon-at-arrow: 1`, set by views/shared/explorer/tree/Tree.svelte), a terminal
    // palette's icon box of three characters is moved left by half of what it is wider than the
    // arrow slot, so its middle is on the middle of the folders' arrows.

    import type { Snippet } from 'svelte';
    import Glyph from '../../display/Glyph.svelte';
    import Guides from './Guides.svelte';
    import RowIcon from './RowIcon.svelte';
    import type { TreeItemProps } from '../item-props.ts';

    type Props = Pick<
        TreeItemProps,
        | 'label'
        | 'glyph'
        | 'picture'
        | 'glyphStyle'
        | 'file'
        | 'folder'
        | 'emptyIcon'
        | 'expanded'
        | 'tone'
        | 'nameStyle'
        | 'detail'
        | 'words'
    > & {
        /** How many indent guides the line draws, 0 or more. */
        depth: number;
        /** Draw the parts in the selected row's text colour. */
        selected: boolean;
        /** Draw the name bold with a check after it. */
        current: boolean;
        /** Draw the name and the detail at weight 600. */
        strong: boolean;
        /** Draw the name struck through. */
        struck: boolean;
        /** A field drawn in the name's place, for a row whose name is typed in place. */
        field?: Snippet;
    };

    let {
        label,
        glyph,
        picture,
        glyphStyle,
        file,
        folder,
        emptyIcon = false,
        expanded,
        tone,
        nameStyle,
        detail,
        words,
        depth,
        selected,
        current,
        strong,
        struck,
        field
    }: Props = $props();
</script>

<span
    class="parts"
    class:leaf={expanded === undefined}
    class:selected
    class:current
    class:strong
    class:struck
    class:muted={tone === 'muted'}
    class:warn={tone === 'warn'}
    class:error={tone === 'error'}
    class:link={tone === 'link'}
>
    <Guides {depth} />
    <span
        class={['twisty', { open: expanded === true, leaf: expanded === undefined }]}
        aria-hidden="true"
    >
        {#if expanded !== undefined}
            <Glyph name="chevron" />
        {/if}
    </span>
    <RowIcon {file} {folder} {expanded} {glyph} {glyphStyle} {picture} empty={emptyIcon} />
    {#if field !== undefined}
        {@render field()}
    {:else if words !== undefined}
        <span class="name" style={nameStyle}>{@render words()}</span>
    {:else}
        <span class="name" style={nameStyle}>{label}</span>
    {/if}
    {#if current}
        <span class="mark" aria-hidden="true">
            <Glyph name="check" />
        </span>
    {/if}
    {#if detail !== undefined}
        <span class="detail">{@render detail()}</span>
    {/if}
</span>

<style>
    .parts {
        display: contents;
    }

    /* Under a terminal palette a leaf in its tree's arrow column moves its icon box by half the
       difference of the arrow slot and the box; `--tree-leaf-icon-at-arrow` is 1 there and
       absent, so 0, everywhere else. */
    :global(body.rice) .parts.leaf {
        --row-icon-inset: calc(
            var(--tree-leaf-icon-at-arrow, 0) *
                (var(--icon-box) * var(--text-scale, 1) - var(--row-icon)) / 2
        );
    }

    .twisty {
        display: var(--tree-twisty, inline-flex);
        flex: 0 0 auto;
        justify-content: center;
        width: calc(var(--icon-box) * var(--text-scale, 1));
        color: var(--muted-txt, var(--muted));
        transition: transform 120ms ease;
    }

    .twisty.open {
        transform: rotate(90deg);
    }

    /* A tree drops a leaf's arrow slot by `--tree-leaf-twisty`, and each one by `--tree-twisty`. */
    .twisty.leaf {
        display: var(--tree-leaf-twisty, inline-flex);
    }

    .name {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        color: var(--tone-txt, currentcolor);
    }

    .current .name {
        font-weight: 700;
    }

    .strong .name,
    .strong .detail {
        font-weight: 600;
    }

    .struck .name {
        text-decoration: line-through;
    }

    .mark {
        display: inline-flex;
        color: var(--muted-txt, var(--muted));
    }

    .muted .name {
        color: var(--muted-txt, var(--muted));
    }

    .warn .name {
        color: var(--c-amber-txt, var(--muted));
    }

    .error .name {
        color: var(--c-red-txt, var(--muted));
    }

    .link .name {
        color: var(--accent-txt, var(--accent));
    }

    .link .twisty {
        display: none;
    }

    /* The words after the name take only the room the name leaves: a basis of nothing grown
       into the free width, so the name is cut only once they have none left, as VS Code's rows
       keep a file's name and cut its folder. */
    .detail {
        flex: 1 1 0;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        color: var(--muted-txt, var(--muted));
        font-size: var(--fs-sm);
    }

    /* On the accent tint every part of the line is drawn in the tint's own text colour, which the
       theme derives to read on it, where the muted colour does not. */
    .selected .twisty,
    .selected .mark,
    .selected .detail {
        color: var(--on-accent-bg, var(--ink));
    }
</style>
