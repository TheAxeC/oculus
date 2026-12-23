<script lang="ts">
    // Layer 3, shell. Another page drawn at one spot of a page's or a float's tree: a header naming
    // it and the one control that stops showing it there, over that page's own layout
    // (WorkbenchView), its maximised pane alone while it has one. It is the same page and never a
    // copy, so it is read out of the store by id and every pane inside it addresses it, which is
    // what makes a tab opened there open on the page itself.
    //
    // A window draws one page once. Where the page is drawn elsewhere in the window, on the page on
    // screen or in a float (the store's `drawnPages`), the leaf draws its header and under it one
    // line that says where, and a press on that line goes there. When the other place stops drawing
    // the page, the leaf draws it again.
    //
    // The header is also the leaf's own drop target. Everything below it belongs to the page shown,
    // whose panes report their own drops, so the one line at the top is where a tab or a page is
    // dropped to land beside the whole leaf in the host's tree. The edge is measured against the
    // header's own box, so its four sides are the leaf's four sides and its middle is the top.

    import RowButton from '$lib/ui/controls/RowButton.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import WorkbenchView from './WorkbenchView.svelte';
    import PageLeaf from './PageLeaf.svelte';
    import { pageNameOf } from '$lib/state/workbench/navigation/pages';
    import { edgeAt } from '$lib/state/workbench/drag.svelte';
    import { t } from '$lib/state/shared/words/text';
    import { useState } from '$lib/state/client/use';

    const {
        layout: { currentPage, drawnPages, everyPage, mayShow, pageOf, toPage, unembedPage },
        drag: { dragging, hover }
    } = useState();

    type Props = {
        /** The page shown here. */
        nested: string;
        /** Where the leaf sits in the host's tree, which is what taking it out again names. */
        path: number[];
        /** The page or float whose tree holds the leaf. */
        host: string;
        /** The palette's opener, handed to every pane of the page shown here. */
        onpalette?: (prefill: string) => void;
    };

    let { nested, path, host, onpalette }: Props = $props();

    let head: HTMLDivElement | undefined = $state();

    const page = $derived(pageOf(nested));
    const label = $derived(pageNameOf(everyPage(), nested));

    /** Where the window draws the page when it is not here, in words; empty when it is here. */
    const elsewhere = $derived.by((): string => {
        const at = drawnPages().get(nested);
        if (at === undefined || at.host === host) return '';
        return at.root === currentPage().id ? t('ui.page_leaf_screen') : t('ui.page_leaf_float');
    });

    /**
     * The pointer over the header: which edge of the leaf a drop there would take, measured on the
     * header's own box so every side of it can be reached, the middle counting as the top.
     */
    function headHover(event: PointerEvent): void {
        const carried = dragging();
        if (carried === null || head === undefined) return;
        const rect = head.getBoundingClientRect();
        if (carried.kind === 'page' && !mayShow(host, carried.id)) {
            hover(null, null, true);
            return;
        }
        const edge = edgeAt(rect, { x: event.clientX, y: event.clientY }) ?? 'top';
        hover({ kind: 'edge', path, edge, page: host }, rect);
    }

    function headLeave(): void {
        if (dragging() !== null) hover(null);
    }
</script>

{#snippet leafOf(inner: string, at: number[], of: string)}
    <PageLeaf nested={inner} path={at} host={of} {onpalette} />
{/snippet}

{#if page !== null}
    <div class="leaf" data-page-leaf={nested}>
        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <div class="head" bind:this={head} onpointermove={headHover} onpointerleave={headLeave}>
            <span class="name" data-page-leaf-label>{label}</span>
            <ToolButton
                label={t('ui.page_leaf_close')}
                glyph={t('ui.page_leaf_close_glyph')}
                compact
                bare
                onclick={() => unembedPage(path, host)}
            />
        </div>
        {#if elsewhere === ''}
            <WorkbenchView host={nested} leaf={leafOf} {onpalette} />
        {:else}
            <div class="elsewhere" data-page-leaf-elsewhere>
                <RowButton onclick={() => toPage(nested)}>
                    <span class="where">{elsewhere}</span>
                </RowButton>
            </div>
        {/if}
    </div>
{/if}

<style>
    .leaf {
        display: flex;
        flex-direction: column;
        width: 100%;
        height: 100%;
        min-width: 0;
        min-height: 0;
        border: 1px solid var(--line);
        border-radius: var(--radius);
        box-sizing: border-box;
        overflow: hidden;
    }

    /* One line over the page, so the reader can tell which page is being shown and stop showing
       it. It is a pane header's size: 22 px, the title cut with an ellipsis beside the close
       action in its 20 px box. */
    .head {
        --bare-box: var(--header-action);
        display: flex;
        align-items: center;
        gap: 8px;
        flex: 0 0 auto;
        box-sizing: border-box;
        height: calc(22px * var(--text-scale, 1));
        padding: 0 8px 0 12px;
        min-width: 0;
        border-bottom: 1px solid var(--line);
    }

    .name {
        flex: 1 1 auto;
        min-width: 3ch;
        color: var(--muted-txt, var(--muted));
        font-size: var(--fs-xs);
        font-weight: 700;
        text-transform: uppercase;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    /* Where the page is drawn, one line starting where the header's name starts, over the room the
       page would take. */
    .elsewhere {
        display: flex;
        align-items: flex-start;
        flex: 1 1 auto;
        padding: 4px 6px;
        min-width: 0;
    }

    .where {
        color: var(--muted-txt, var(--muted));
        font-size: var(--fs-sm);
    }

    /* Over a wallpaper the header and the line are read off a surface, as a folded pane's name is;
       inside a box that is that surface they paint none. */
    :global(body.wall) .head,
    :global(body.wall) .elsewhere {
        background: var(--panel-on-wall);
        backdrop-filter: blur(var(--wall-blur));
    }

    :global(body.wall [data-surface]) .head,
    :global(body.wall [data-surface]) .elsewhere {
        background: transparent;
        backdrop-filter: none;
    }
</style>
