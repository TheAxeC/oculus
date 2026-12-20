<script module lang="ts">
    /**
     * A word drawn as a sample: its key, its words, its glyph and its hue. It is declared in the
     * module script so the snippets of the template can name it.
     */
    type Sample = { key: string; label: string; glyph: string; tone: string };
</script>

<script lang="ts">
    // Layer 3, view partial. The body of the Gallery section of the Status view (Status.svelte
    // beside it, which mounts it only while the section is open, so a closed section draws none of
    // its samples): every primitive with sample data, the living style sheet. It is opened under
    // each theme to see what a card, a chip, a meter and a table actually look like there, so a
    // theme is checked against the components rather than against the token list. The cards include
    // the record card every record of the portfolio is drawn by
    // (views/shared/card/record/RecordCard.svelte), with its strip, its menu with the Add run and a
    // foot of the portfolio's first projects; its actions write nothing.
    //
    // The search, the form of the chips and the fold of the Ticker's sample row that folds are
    // local, since they mean nothing once the samples have left the page. `reset` is exported, and
    // the section's Reset, which stands in its heading, calls it.
    //
    // The sample data is the config's own vocabulary: the Chips and the Tags sections draw every
    // word of `stages`, `forms` and `chips`, grouped by its list in the config's order, and the
    // table draws one row per hue those words wear. A word added to any of the three lists of
    // config/catalogs/vocab.yml appears here with nothing written in this file.
    //
    // Each of the eight sections has the explorer heading (ui/tree/TreeSection.svelte), nested one
    // level and one indent under the Gallery's heading and sticking under it while its samples
    // scroll, and folds by its key, kept under `folded` of the pane's state through the pane's
    // folds (views/shared/card/pane-fold.ts), its folded samples kept in the page, hidden until
    // found; the lists inside Chips and Tags are headed by a sub-heading
    // (ui/controls/heads/SubHead.svelte).
    //
    // The Status view draws this outside its own `Surface`. Over a wallpaper each sample card is
    // its own surface, and the bar and every other section's body are read off a `Surface`. The
    // table is drawn on none: its header row stays over its rows, under both sticky headings, as
    // the pane scrolls (`stays`), so the header row paints the panel solid, the rows carry the
    // surface themselves and nothing is drawn behind the header row.

    import Card from '$lib/ui/frame/card/Card.svelte';
    import Chip from '$lib/ui/controls/Chip.svelte';
    import Confirm from '$lib/ui/controls/confirm/Confirm.svelte';
    import Empty from '$lib/ui/frame/Empty.svelte';
    import FoldControl from '$lib/ui/controls/heads/FoldControl.svelte';
    import TreeSection from '$lib/ui/tree/TreeSection.svelte';
    import SubHead from '$lib/ui/controls/heads/SubHead.svelte';
    import Meter from '$lib/ui/display/meters/Meter.svelte';
    import Search from '$lib/ui/controls/text/Search.svelte';
    import Segment from '$lib/ui/controls/segment/Segment.svelte';
    import Surface from '$lib/ui/frame/Surface.svelte';
    import Table from '$lib/ui/display/table/Table.svelte';
    import Tag from '$lib/ui/controls/Tag.svelte';
    import { type Column, cellText } from '$lib/ui/display/table/table-rows';
    import Ticker from '$lib/ui/display/ticker/Ticker.svelte';
    import { rowWords, type TickerRow } from '$lib/ui/display/ticker/ticker-rows';
    import Toolbar from '$lib/ui/frame/toolbar/Toolbar.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import { t } from '$lib/state/shared/words/text';
    import { cardCursor } from '$lib/state/workbench/layout/instance';
    import {
        chipGlyphName,
        chipKeys,
        chipLabel,
        chipsByTone,
        chipTone,
        legendLists,
        type LegendList
    } from '$lib/state/shared/words/tones';
    import type { ViewProps } from '$lib/state/workbench/navigation/registry';
    import RecordCard from '$lib/views/shared/card/record/RecordCard.svelte';
    import {
        pageAction,
        statusAction,
        type RecordAction
    } from '$lib/views/shared/card/record/record-menu';
    import { usePaneFold } from '$lib/views/shared/card/pane-fold';
    import { portfolioProjects } from '$lib/state/boards/focus';
    import { useState } from '$lib/state/client/use';

    const {
        entities: { portfolio }
    } = useState();

    let { instance }: ViewProps = $props();
    const cursor = $derived(cardCursor(instance.state));
    /** The folds of the sections, by key, kept in the pane's state. */
    const fold = usePaneFold();
    /**
     * How every section of the Gallery is headed: one level under the Gallery's heading and one
     * indent in, sticking under it, its folded body kept in the page, and its body a box of
     * samples rather than a list of rows, its name in its own letter case.
     */
    const NESTED = {
        level: 2,
        depth: 1,
        noTopLine: true,
        sticky: true,
        keep: true,
        plain: true,
        headingCase: 'none'
    } as const;

    /** A word as the chips and the tags draw it. */
    function sample(key: string): Sample {
        return { key, label: chipLabel(key), glyph: chipGlyphName(key), tone: chipTone(key) };
    }

    /** The heading a list's group is drawn under. */
    function heading(list: LegendList): string {
        if (list === 'stages') return t('gallery.group_stages');
        if (list === 'forms') return t('gallery.group_forms');
        return t('gallery.group_chips');
    }

    /** One group per list that holds a word, in the legend's order, its words in the config's. */
    const groups = $derived(
        legendLists().map((row) => ({
            list: row.list,
            heading: heading(row.list),
            words: row.keys.map(sample)
        }))
    );

    /** Every word once, in the legend's order: the first card's chips are its first two. */
    const chips = $derived(chipKeys().map(sample));

    /** One row per hue the words wear: the hue, the first word wearing it, and how many wear it. */
    const rows = $derived(
        chipsByTone(chipKeys()).map((row) => ({
            tone: row.tone,
            chip: chipLabel(row.key),
            count: row.count
        }))
    );

    /**
     * The record card's sample actions, which do nothing: Page and Edit in File in its strip, a
     * Status submenu of the first three words with the first in force, and Delete.
     */
    const recordActions = $derived.by((): RecordAction[] => [
        pageAction(() => undefined),
        {
            id: 'edit',
            label: t('collection.edit_in_file'),
            glyph: t('collection.edit_glyph'),
            onclick: () => undefined
        },
        ...statusAction(
            chips.slice(0, 3).map((chip, at) => ({
                id: `status:${chip.key}`,
                label: chip.label,
                checked: at === 0,
                onclick: () => undefined
            }))
        ),
        {
            id: 'delete',
            label: t('entry_form.delete'),
            glyph: t('entry_form.delete_glyph'),
            onclick: () => undefined
        }
    ]);

    /** The projects the record card's foot draws: the first of the portfolio's. */
    const sampleProjects = $derived(portfolioProjects(portfolio()).slice(0, 8));

    /** The rows the Meters and the Ticker draw. */
    const leading = $derived(rows.slice(0, 3));

    const columns: Column[] = [
        { key: 'tone', label: t('gallery.col_tone') },
        { key: 'chip', label: t('gallery.col_chip') },
        { key: 'count', label: t('gallery.col_count'), numeric: true, width: '5rem' }
    ];

    const forms = [
        { id: 'outline', label: t('gallery.form_outline') },
        { id: 'filled', label: t('gallery.form_filled') },
        { id: 'both', label: t('gallery.form_both') }
    ];

    let form = $state('both');
    let query = $state('');
    let asking = $state(false);
    /** Whether the Ticker's row that folds is open. */
    let unfolded = $state(false);

    /** The Ticker's rows: one per hue, then a row that folds the first chips. */
    const tickerRows = $derived.by((): TickerRow[] => [
        ...leading.map((row) => ({
            id: row.tone,
            glyph: t('gallery.empty_glyph'),
            label: row.chip,
            tail: t('gallery.ticker_tail'),
            tone: row.tone
        })),
        {
            id: 'fold',
            glyph: t('gallery.empty_glyph'),
            label: t('gallery.group_chips'),
            fold: unfolded
        },
        ...(unfolded ? chips.slice(0, 3) : []).map((chip) => ({
            id: `under:${chip.key}`,
            glyph: chip.glyph,
            label: chip.label,
            under: true
        }))
    ]);

    const shown = $derived(
        rows.filter((row) => {
            const needle = query.trim().toLowerCase();
            if (needle === '') return true;
            return row.tone.includes(needle) || row.chip.toLowerCase().includes(needle);
        })
    );

    /** The largest count among the rows the Meters draw, which a full meter stands for. */
    const most = $derived(leading.reduce((top, row) => Math.max(top, row.count), 1));

    /** Put the search, the form of the chips and the Ticker's fold back. */
    export function reset(): void {
        form = 'both';
        query = '';
        unfolded = false;
    }
</script>

{#snippet tagRow(words: Sample[])}
    <div class="row">
        {#each words as word (word.key)}
            <Tag label={word.label} glyph={word.glyph} />
        {/each}
    </div>
{/snippet}

{#snippet chipRow(words: Sample[], filled: boolean)}
    <div class="row">
        {#each words as word (word.key)}
            <Chip label={word.label} tone={word.tone} glyph={word.glyph} {filled} />
        {/each}
    </div>
{/snippet}

{#snippet cell(row: Record<string, unknown>, column: Column)}
    {#if column.key === 'chip'}
        <Chip label={cellText(row.chip)} tone={cellText(row.tone)} />
    {:else}
        {cellText(row[column.key])}
    {/if}
{/snippet}

{#snippet folder(row: TickerRow)}
    <FoldControl
        chevron
        name={rowWords(row)}
        open={row.fold === true}
        ontoggle={() => (unfolded = !unfolded)}
    />
{/snippet}

<!-- The record card's text. -->
{#snippet text()}
    {t('gallery.card_body')}
{/snippet}

<div class="gallery">
    <Surface>
        <Toolbar label={t('gallery.filters')}>
            <Search
                fill
                value={query}
                placeholder={t('gallery.search')}
                oninput={(next: string) => (query = next)}
            />
            <Segment
                label={t('gallery.form')}
                items={forms}
                value={form}
                onchange={(id: string) => (form = id)}
            />
        </Toolbar>
    </Surface>

    <TreeSection
        {...NESTED}
        id="gallery:cards"
        label={t('gallery.cards')}
        open={fold.open('cards')}
        ontoggle={() => fold.toggle('cards')}
    >
        <div class="sample">
            <div class="cards">
                <Card id="plain" cursor={cursor === 'plain'} title={t('gallery.card_plain')}>
                    {#snippet meta()}
                        {#each chips.slice(0, 2) as chip (chip.key)}
                            <Chip label={chip.label} tone={chip.tone} glyph={chip.glyph} />
                        {/each}
                    {/snippet}
                    {t('gallery.card_body')}
                </Card>
                <Card
                    id="tone"
                    cursor={cursor === 'tone'}
                    title={t('gallery.card_tone')}
                    tone={rows[0]?.tone}
                >
                    {t('gallery.card_body')}
                    {#snippet footer()}
                        {t('gallery.card_footer')}
                    {/snippet}
                </Card>
                <Card
                    id="pinned"
                    cursor={cursor === 'pinned'}
                    title={t('gallery.card_pinned')}
                    pinned
                >
                    {t('gallery.card_body')}
                </Card>
                <RecordCard
                    id="record"
                    cursor={cursor === 'record'}
                    title={t('gallery.card_record')}
                    tone={rows[1]?.tone}
                    actions={recordActions}
                    strip={['page', 'edit']}
                    dated={{ target: { id: '' }, blocked: t('gallery.record_blocked') }}
                    {text}
                    projects={sampleProjects}
                />
            </div>
        </div>
    </TreeSection>

    <TreeSection
        {...NESTED}
        id="gallery:chips"
        label={t('gallery.chips')}
        open={fold.open('chips')}
        ontoggle={() => fold.toggle('chips')}
    >
        <div class="sample">
            <Surface>
                {#each groups as group (group.list)}
                    <div class="words">
                        <SubHead label={group.heading} />
                        {#if form !== 'filled'}
                            <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                            {@render chipRow(group.words, false)}
                        {/if}
                        {#if form !== 'outline'}
                            <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                            {@render chipRow(group.words, true)}
                        {/if}
                    </div>
                {/each}
            </Surface>
        </div>
    </TreeSection>

    <TreeSection
        {...NESTED}
        id="gallery:tags"
        label={t('gallery.tags')}
        open={fold.open('tags')}
        ontoggle={() => fold.toggle('tags')}
    >
        <div class="sample">
            <Surface>
                <!-- The same words without the capsule and without a hue, which is what everything
                     a surface lists that is not a status word is drawn as. -->
                {#each groups as group (group.list)}
                    <div class="words">
                        <SubHead label={group.heading} />
                        <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                        {@render tagRow(group.words)}
                    </div>
                {/each}
            </Surface>
        </div>
    </TreeSection>

    <TreeSection
        {...NESTED}
        id="gallery:meters"
        label={t('gallery.meters')}
        open={fold.open('meters')}
        ontoggle={() => fold.toggle('meters')}
    >
        <div class="sample">
            <Surface>
                <div class="meters">
                    {#each leading as row (row.tone)}
                        <Meter
                            value={row.count / most}
                            tone={row.tone}
                            label={t('gallery.meter', row.chip)}
                            text={String(row.count)}
                        />
                    {/each}
                </div>
            </Surface>
        </div>
    </TreeSection>

    <TreeSection
        {...NESTED}
        id="gallery:table"
        label={t('gallery.table')}
        open={fold.open('table')}
        ontoggle={() => fold.toggle('table')}
    >
        <div class="sample">
            <Table {columns} rows={shown} rowKey="tone" {cell} sortable stays />
        </div>
    </TreeSection>

    <TreeSection
        {...NESTED}
        id="gallery:confirm"
        label={t('gallery.confirm')}
        open={fold.open('confirm')}
        ontoggle={() => fold.toggle('confirm')}
    >
        <div class="sample">
            <Surface>
                <ToolButton label={t('gallery.confirm_open')} onclick={() => (asking = true)} />
                {#if asking}
                    <Confirm
                        message={t('gallery.confirm_message')}
                        detail={t('gallery.confirm_detail')}
                        confirm={t('ui.confirm_ok')}
                        cancel={t('ui.confirm_cancel')}
                        onconfirm={() => (asking = false)}
                        oncancel={() => (asking = false)}
                    />
                {/if}
            </Surface>
        </div>
    </TreeSection>

    <TreeSection
        {...NESTED}
        id="gallery:ticker"
        label={t('gallery.ticker')}
        open={fold.open('ticker')}
        ontoggle={() => fold.toggle('ticker')}
    >
        <div class="sample">
            <Surface>
                <Ticker rows={tickerRows} {folder} />
            </Surface>
        </div>
    </TreeSection>

    <TreeSection
        {...NESTED}
        id="gallery:empty"
        label={t('gallery.empty')}
        open={fold.open('empty')}
        ontoggle={() => fold.toggle('empty')}
    >
        <div class="sample">
            <Surface>
                <Empty message={t('gallery.empty_message')} glyph={t('gallery.empty_glyph')} />
            </Surface>
        </div>
    </TreeSection>
</div>

<style>
    /* Each section's samples stand under its heading's name and 12px over the next heading. */
    .gallery {
        display: flex;
        flex-direction: column;
        gap: 12px;
    }

    .sample {
        padding: 4px 8px 0
            calc(
                (var(--icon-box) + var(--tree-indent)) * var(--text-scale, 1) + 12px + 2 *
                    var(--tree-guide-gap)
            );
    }

    /* One list's words under its sub-heading, the next list 12 px below. */
    .words + .words {
        margin-top: 12px;
    }

    .cards {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr));
        gap: 10px;
    }

    .row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
        margin-bottom: 6px;
    }

    .meters {
        display: flex;
        flex-direction: column;
        gap: 8px;
        max-width: 360px;
    }
</style>
