<script lang="ts">
    // Layer 3, shared view partial of Graph.svelte beside it. The rows of the Graph that are not a
    // commit: Incoming Changes and Outgoing Changes, Load More, and the line naming a marked commit
    // further back. Incoming Changes and Outgoing Changes stand above the first commit of their
    // side of the upstream, the dashed circle of their kind in that commit's lane, among the lanes
    // that pass there, in place of a glyph, and the number of commits of their side after the
    // words; a press opens and closes the files changed over their whole range under them, as a
    // commit's press opens its own. Load More is one row with its words centred in the link colour
    // and no glyph.
    //
    // The line of a marked commit the loaded pages do not reach (graph-rows.ts `markFurther`) says
    // the mark's word and the commit's short hash, muted, with Load Until Shown, which reads the
    // next pages until the commit's row is among them, the pages run out, or a read fails or is
    // overtaken by a newer one, and then puts the focus on that row, where its pill is drawn.

    import TreeItem from '$lib/ui/tree/TreeItem.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import type { TreeNav } from '$lib/ui/tree/tree-keys';
    import Lanes from './Lanes.svelte';
    import { marks, type CommitMark } from './pills';
    import type { LaneRow } from '$lib/state/sources/repositories/graph-lanes';
    import { t } from '$lib/state/shared/words/text';

    /** What the line of a marked commit further back reads and loads. */
    type Further = {
        mark: CommitMark;
        /**
         * The commits the loaded pages hold, read as they stand: the line unmounts once the row
         * shows, while the reading goes on.
         */
        commits: () => readonly { hash: string }[];
        /** Whether more pages are there to read, read as it stands. */
        more: () => boolean;
        /** Whether a read of a page is in flight. */
        reading: boolean;
        /** Read the next page after the loaded ones. */
        onload: () => Promise<void>;
        /** Scroll the row `id` into view and put the focus on it once it is drawn. */
        onfound: (id: string) => void;
    };

    type Props = {
        nav: TreeNav;
        kind: 'incoming' | 'outgoing' | 'more' | 'further';
        /** What the line of a marked commit further back is drawn from. */
        further?: Further;
        /** How many commits of its side an Incoming Changes or Outgoing Changes row stands for. */
        count?: number;
        /** The lanes of an Incoming Changes or Outgoing Changes row, its circle among them. */
        lane?: LaneRow;
        /** Whether the files of the row's range are open under it. */
        open?: boolean;
        /** What pressing Incoming Changes or Outgoing Changes does; without it the row is text. */
        onpress?: () => void;
        /** What pressing Load More does. */
        onmore?: () => void;
        /** The tree level of the row, one below the Graph's head: 2 when not given. */
        level?: number;
    };

    let {
        nav,
        kind,
        further,
        count,
        lane,
        open = false,
        onpress,
        onmore,
        level = 2
    }: Props = $props();

    /** Whether Load Until Shown is reading. */
    let seeking = $state(false);

    /** Read the next pages until the marked commit's row shows, then put the focus on it. */
    async function seek(of: Further): Promise<void> {
        const shown = (): string | undefined =>
            of.commits().find((one) => marks(of.mark, one.hash))?.hash;
        seeking = true;
        try {
            while (of.more() && shown() === undefined) {
                const loaded = of.commits().length;
                await of.onload();
                if (of.commits().length === loaded) break;
            }
        } finally {
            seeking = false;
        }
        const found = shown();
        if (found !== undefined) of.onfound(`commit:${found}`);
    }

    /** The one lane the circle sits in when no lanes are handed. */
    const LANE_ZERO: LaneRow = { lane: 0, width: 1, lines: [] };

    const label = $derived(
        kind === 'incoming' ? t('repositories.incoming') : t('repositories.outgoing')
    );
</script>

{#if kind === 'further'}
    {#if further !== undefined}
        {@const short = further.mark.commit.slice(0, 7)}
        <li role="none" data-graph="further">
            <TreeItem
                label={t('repositories.mark_further', further.mark.word, short)}
                id="graph:further"
                {nav}
                {level}
                depth={1}
                glyph="commit"
                tone="muted"
                title={further.mark.title}
            >
                {#snippet actions(reach: number)}
                    <ToolButton
                        label={t('repositories.mark_seek')}
                        title={t('repositories.mark_seek_title', short)}
                        glyph="fetch"
                        compact
                        tabindex={reach}
                        disabled={seeking || further?.reading === true}
                        onclick={() => {
                            if (further !== undefined) void seek(further);
                        }}
                    />
                {/snippet}
            </TreeItem>
        </li>
    {/if}
{:else if kind === 'more'}
    <li role="none" data-graph="more">
        <TreeItem
            label={t('repositories.graph_more')}
            id="graph:more"
            {nav}
            {level}
            depth={1}
            tone="link"
            onclick={onmore}
        />
    </li>
{:else}
    <li role="none" class="head" data-graph={kind}>
        <Lanes row={lane ?? LANE_ZERO} {kind} />
        <div class="item">
            <TreeItem
                {label}
                id={`graph:${kind}`}
                {nav}
                {level}
                {count}
                expanded={onpress === undefined ? undefined : open}
                onclick={onpress}
            />
        </div>
    </li>
{/if}

<style>
    /* The ring of the circle is the row's own background: the two values TreeItem gives its own
       line at rest and under the pointer (this row is never drawn selected), set here because the
       lanes sit beside the row and not inside it. Under the pointer the same background is painted
       under the lanes. The row, its lanes included, stands one level of a tree row in from the
       Graph's section head (the indent and twice the guide's gap), as a commit row does. */
    .head {
        display: flex;
        align-items: center;
        min-width: 0;
        padding-left: calc(var(--tree-indent) * var(--text-scale, 1) + 2 * var(--tree-guide-gap));
        border-radius: var(--radius-sm);
        --row-bg: var(--panel);
    }

    .head:hover {
        --row-bg: var(--chip);
        --actions-display: flex;
        background: var(--row-bg);
    }

    .item {
        flex: 1 1 auto;
        min-width: 0;
    }
</style>
