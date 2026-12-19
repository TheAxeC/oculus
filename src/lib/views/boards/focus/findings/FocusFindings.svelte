<script lang="ts">
    // Layer 3, view partial of views/boards/focus/Focus.svelte. The findings section, drawn as the
    // command center is (CommandCenterView.svelte): the same box with a red left edge
    // (ui/display/ticker/TickerGroup.svelte `box`), the same heading row (FoldHead.svelte) of the
    // fold control, the glyph the status bar's findings item draws and the word "Findings", with
    // the search box at its right end where the command center puts its buttons, as high as they
    // are and bordered as they are, and the same two columns of ticker lines under captions of
    // small accent capitals. The search keeps the findings whose place, key or message holds the
    // words, case aside.
    //
    // The groups are every finding the page knows of (state/system/findings/findings.svelte.ts) in
    // the order state/system/findings/groups.ts gives, each one ticker line that folds open to its
    // findings, as the command center's "repositories with work not pushed" folds open to the
    // repositories (finding-lines.ts beside this file says the words of each line). The left column
    // holds the record groups under "Records"; the right holds the hub, Workspace, Oculus and
    // folder groups under "Hubs and folders", then the muted group; with no record group the left
    // column stays empty. A group with no finding the search leaves is not drawn. The Focus filter
    // line narrows the record groups as it narrows the lanes and leaves every other group whole.
    //
    // A press on a group's line or on its chevron opens or closes it, the fold kept in the tab's
    // state; a record's name opens the record's page, as a lane card's title does. A finding's
    // place opens the file at the finding's line (views/shared/card/record/findings/
    // open-finding.ts). A finding's mute control is its line's button, drawn while the line is
    // under the pointer or holds the focus, as the ticker draws a line's buttons; a finding with no
    // file to open keeps it drawn, as the command center's lines keep the one button they exist
    // for, since nothing else on its line takes the focus. A refused mute says why on the board's
    // line of what a write answered. A finding of a data file with no primary key offers that
    // choice under its line (KeyChoice.svelte).
    //
    // The section's fold is kept in the tab's state (state/boards/focus/tab.ts), and the search
    // under `findingsSearch` beside it. The status bar's findings item opens the section and asks
    // for it in view (`findingsReveal`), which the section does once it is drawn, opening the group
    // of its first open finding, and then clears.

    import FoldControl from '$lib/ui/controls/heads/FoldControl.svelte';
    import FoldHead from '$lib/ui/controls/heads/FoldHead.svelte';
    import Search from '$lib/ui/controls/text/Search.svelte';
    import TickerGroup, { box } from '$lib/ui/display/ticker/TickerGroup.svelte';
    import { rowWords, type TickerRow } from '$lib/ui/display/ticker/ticker-rows';
    import KeyChoice from './KeyChoice.svelte';
    import { findingLines, foldOf, type ShownGroup } from './finding-lines';
    import { openFinding } from '$lib/views/shared/card/record/findings/open-finding';
    import { postState } from '$lib/views/shared/card/feed/post-card';
    import { entryPage, entryPageState } from '$lib/state/forms/page-entry';
    import { findingSearch } from '$lib/state/system/findings/audit';
    import {
        findingGroups,
        recordShown,
        type FindingGroup,
        type RecordReader
    } from '$lib/state/system/findings/groups';
    import {
        findingsInView,
        findingsReveal,
        foldOpen,
        foldToggled,
        labelOf,
        type FoldKey,
        type Snapshot
    } from '$lib/state/boards/focus';
    import { feedEntryId } from '$lib/state/shared/page/idents';
    import { hubId } from '$lib/state/shared/page/hubs';
    import { instanceText, withInstanceKey } from '$lib/state/workbench/layout/instance';
    import { mapShape, readAs, wordShape } from '$lib/data/shapes/shapes';
    import { t } from '$lib/state/shared/words/text';
    import { useState } from '$lib/state/client/use';

    const client = useState();
    const {
        feeds: { feed },
        findings,
        fs: { roots },
        layout: { openView },
        selectors: { collectionsOfKey },
        ui: { instanceState, setInstanceState }
    } = client;

    type Props = {
        /** The tab the section is drawn in, whose state keeps the search and the reveal. */
        instance: string;
        /** The whole portfolio, and the portfolio the Focus filter line keeps. */
        whole: Snapshot | null;
        kept: Snapshot | null;
        open: boolean;
        ontoggle: () => void;
        isOpen: (key: FoldKey) => boolean;
        onfold: (key: FoldKey) => void;
        /** Open a project's page, as a lane card's title does. */
        onproject: (id: string) => void;
        /** Say on the board's line what a write answered: here, a refused mute. */
        onsaid: (text: string) => void;
    };

    let { instance, whole, kept, open, ontoggle, isOpen, onfold, onproject, onsaid }: Props =
        $props();

    /** The key of the tab's state the search is kept under. */
    const SEARCH = 'findingsSearch';

    const search = $derived(instanceText(instanceState(instance), SEARCH));

    /** The feeds whose entries a finding may be about, by the key a finding names them with. */
    const FEEDS = ['leads', 'radar', 'linkedin'] as const;

    /** The title of a feed entry by its feed and its internal id; null for no such entry. */
    function feedTitle(kind: string, id: string): string | null {
        const known = FEEDS.find((one) => one === kind);
        if (known === undefined) return null;
        const entry = (feed(known)?.entries ?? []).find((one) => feedEntryId(one) === id);
        return entry === undefined ? null : wordShape.parse(readAs(mapShape, entry)?.title);
    }

    /** The folders of the workspace that are no hub, in the workspace file's order. */
    const folders = $derived(roots().flatMap((root) => (root.hub === true ? [] : [root.key])));

    const groups = $derived.by((): FindingGroup[] => {
        if (whole === null) return [];
        const read: RecordReader = {
            whole,
            kept: kept ?? whole,
            feedTitle,
            projectLabel: labelOf
        };
        return findingGroups(findings.rows(), (about) => recordShown(about, read), folders);
    });

    /** Each group with the rows the search leaves; a group the search empties is not drawn. */
    const shown = $derived(
        groups
            .map((group): ShownGroup => ({ group, rows: findingSearch(group.rows, search) }))
            .filter((one) => one.rows.length > 0)
    );

    /** The signatures whose mute is being written, so a second press sends no second write. */
    let busy = $state<ReadonlySet<string>>(new Set());

    const lines = $derived(
        findingLines(
            shown,
            isOpen,
            busy,
            groups.some((group) => group.kind === 'muted')
        )
    );

    /**
     * The button a finding's line keeps drawn: none on a line with a link, which the keyboard
     * reaches and so draws its mute control; the mute control on a line with no link, which holds
     * nothing else the keyboard could reach it through.
     */
    function keptButton(row: TickerRow): string | undefined {
        return row.actions !== undefined && row.link === undefined ? 'mute' : undefined;
    }

    /** A press on a group's line opens or closes it. */
    function picked(id: string): void {
        const key = lines.folds.get(id);
        if (key !== undefined) onfold(key);
    }

    /** A press on a link: a record's name opens its page, a finding's place its file. */
    function linked(id: string): void {
        const group = lines.groups.get(id);
        if (group !== undefined) {
            openRecord(group);
            return;
        }
        const row = lines.findings.get(id);
        if (row !== undefined) openFinding(client, row);
    }

    /** A press on a finding's mute control writes the mute and says a refusal. */
    async function acted(id: string, action: string): Promise<void> {
        const row = lines.findings.get(id);
        if (row === undefined || action !== 'mute' || busy.has(row.signature)) return;
        busy = new Set([...busy, row.signature]);
        const failed = await findings.mute(row.signature, !row.muted);
        busy = new Set([...busy].filter((one) => one !== row.signature));
        if (failed !== '') onsaid(failed);
    }

    /** Open the page of the record a record group is about. */
    function openRecord(group: FindingGroup): void {
        const about = group.record;
        if (about === undefined) return;
        const id = hubId(about.hub, about.id);
        if (about.collection === 'projects') {
            onproject(id);
        } else if (about.collection === 'linkedin') {
            openView('post', postState(about.hub, about.id, group.label));
        } else if (about.collection === 'leads' || about.collection === 'radar') {
            openView('entry', entryPageState(about.collection, id, group.label));
        } else {
            const page = entryPage(about.collection, about.hub, about.id, collectionsOfKey);
            if (page !== null) openView(page.view, page.state);
        }
    }

    /** Hold the search, every other key of the tab's state kept. */
    function typed(value: string): void {
        setInstanceState(instance, withInstanceKey(instanceState(instance), SEARCH, value));
    }

    let section = $state<HTMLElement | null>(null);

    // The status bar's press asks for the section in view: it is scrolled to once drawn, the group
    // of the first open finding is opened, and the ask is cleared in the same write, so a later
    // redraw does not scroll again.
    $effect(() => {
        const state = instanceState(instance);
        if (!findingsReveal(state) || section === null || whole === null) return;
        section.scrollIntoView({ block: 'start' });
        const first = groups.find((group) => group.kind !== 'muted');
        const key = first === undefined ? null : foldOf(first);
        const opened = key === null || foldOpen(state, key) ? state : foldToggled(state, key);
        setInstanceState(instance, findingsInView(opened));
    });
</script>

{#snippet searchBox()}
    <span class="search">
        <Search value={search} placeholder={t('focus.findings.search')} oninput={typed} />
    </span>
{/snippet}

{#snippet folder(row: TickerRow)}
    <FoldControl
        chevron
        name={rowWords(row)}
        open={row.fold === true}
        ontoggle={() => picked(row.id)}
    />
{/snippet}

{#snippet keyChoice(key: string)}
    {@const choice = lines.choices.get(key)}
    {#if choice !== undefined}
        <KeyChoice {choice} />
    {/if}
{/snippet}

{#snippet column(label: string, glyph: string, runs: { key: string; rows: TickerRow[] }[])}
    {#if runs.length > 0}
        <TickerGroup
            {label}
            {glyph}
            {runs}
            onpick={picked}
            onlink={linked}
            onaction={acted}
            reveal
            kept={keptButton}
            {folder}
            runEnd={keyChoice}
        />
    {/if}
{/snippet}

{#snippet content()}
    <FoldHead
        glyph={t('focus.findings.heading_glyph')}
        title={t('focus.findings.heading')}
        name={t('focus.findings.heading')}
        {open}
        {ontoggle}
        end={groups.length > 0 ? searchBox : undefined}
    />
    {#if open}
        {#if groups.length === 0}
            <p class="none">{t('focus.findings.none')}</p>
        {:else if shown.length === 0}
            <p class="none">{t('focus.findings.none_match')}</p>
        {:else}
            <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
            {@render column(
                t('focus.findings.records_label'),
                t('focus.findings.records_glyph'),
                lines.records
            )}
            {#if lines.records.length === 0}
                <div class="no-records"></div>
            {/if}
            <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
            {@render column(
                t('focus.findings.places_label'),
                t('focus.findings.places_glyph'),
                lines.places
            )}
        {/if}
    {/if}
{/snippet}

<div data-focus-findings bind:this={section}>
    <!-- eslint-disable-next-line @typescript-eslint/no-unsafe-call -- svelte-check types the snippet TickerGroup.svelte's module script exports; the lint's parser does not read it -->
    {@render box('red', content)}
</div>

<style>
    /* The search box stands where the command center's buttons stand, with their height, border,
       ground and words, so the heading row reads as the command center's. */
    .search {
        display: inline-flex;
        min-width: 0;
        width: 16em;
    }

    .search :global(input) {
        background: var(--panel);
        font-size: var(--fs-sm);
    }

    /* With no record group, an empty first column, so "Hubs and folders" keeps the right one. */
    .no-records {
        height: 0;
        break-after: column;
    }

    /* A sentence in place of the columns, in a ticker line's size and the muted colour. */
    .none {
        margin: 4px 0 0;
        font-size: var(--fs-xs);
        line-height: calc(14px * var(--text-scale, 1));
        color: var(--muted-txt, var(--muted));
    }
</style>
