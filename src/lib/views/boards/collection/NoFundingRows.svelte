<script lang="ts">
    // Layer 3, view partial of views/boards/collection/StatusStrips.svelte. The No funding strip of
    // the Funding collection in List mode: the projects the No funding card lists, one row each in
    // the list's table (EntryList.svelte), under the list's title column, each title cut at the
    // cell's edge with its whole text in its tip and opening its project tab as the card's project
    // strip does (views/shared/links/CrossLinks.svelte).

    import RowButton from '$lib/ui/controls/RowButton.svelte';
    import Table from '$lib/ui/display/table/Table.svelte';
    import { type Column, cellText } from '$lib/ui/display/table/table-rows';
    import { TITLE_COLUMN, type Project } from '$lib/state/boards/collection';
    import { recordState } from '$lib/state/shared/page/records';
    import { t } from '$lib/state/shared/words/text';
    import { useState } from '$lib/state/client/use';

    type Props = {
        /** The projects no scheme covers that the picks of the bar's Projects section leave. */
        unfunded: Project[];
    };

    let { unfunded }: Props = $props();

    const {
        layout: { openView }
    } = useState();

    const columns: Column[] = [{ key: TITLE_COLUMN, label: t('collection.title_column') }];

    /** One row per project: its id and its title, its id where it has no title. */
    const rows = $derived(
        unfunded.map((project) => ({
            id: project.id,
            [TITLE_COLUMN]: project.title === '' ? project.id : project.title
        }))
    );
</script>

{#snippet cell(row: Record<string, unknown>, column: Column)}
    <span class="cut" title={cellText(row[column.key])}>
        <RowButton
            onclick={() =>
                openView('project', recordState(cellText(row.id), cellText(row[column.key])))}
        >
            <span class="title">{cellText(row[column.key])}</span>
        </RowButton>
    </span>
{/snippet}

<div class="list">
    <Table {columns} {rows} rowKey="id" sortable {cell} />
</div>

<style>
    /* The table's box, as the list's (EntryList.svelte): clipping, its header row told no strip
       stands above it. */
    .list {
        --group-strip: 0px;
        min-width: 0;
        overflow: hidden;
    }

    /* A title on one line, cut at the cell's edge, as the list's cells are. */
    .cut {
        display: block;
        width: 0;
        min-width: 100%;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
    }

    /* A title in the accent colour, as a list's title that opens its page. */
    .title {
        color: var(--accent-txt, var(--accent));
    }
</style>
