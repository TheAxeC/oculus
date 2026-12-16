<script lang="ts">
    // Layer 3, shared view. A project drawn as the record card (record/RecordCard.svelte beside
    // this folder), whose head, menu, body order and add forms every kind shares; this file hands
    // it the project's words, actions and slots. The row of facts (the Lead badge, the Focus lane,
    // the form and chips, the day the paper was submitted with the days since it to `now`, the
    // year the paper appeared, the code status, reproduced, the compute resources and the folder,
    // each with its glyph and a hover title naming its kind) is CardFacts.svelte; WAITING ON,
    // BLOCKED and the cross-links down to the venue are the labelled lines of CardLinks.svelte. The
    // domain tag of the meta row opens the domain's page in the current pane (card.ts
    // `entryOpener`), drawn in the box PressBox.svelte draws, and is drawn with no press when the
    // `domains` collection of the domain's own hub does not hold it. The stage chip, the domain and
    // the deadline give their whole words on hover, since the meta row cuts a chip or a tag longer
    // than the card: the chip in its tooltip (`project.card.stage_tip`), a press on the first line
    // of its tip, a tag with no press as its native title.
    //
    // A board draws every card closed. The card's title, its Open project page action and Enter on
    // the keyboard cursor open the project page beside the board as the preview tab of the pane it
    // lands in (state/workbench/layout/open/opening.ts, `openBeside`), so the next project opened
    // from the board takes that tab's place, and a page the reader keeps or types in stays. On the
    // project page (`page`) the card has no Open project page action, its title opens the project
    // as a tab of the page's own, and its blocks are CardDetails.svelte's two columns, the
    // subtasks, the follow-up notes and the deadline form at the foot of the right one.
    //
    // Under the pointer the card shows three icons, Ask, Open Workbench (while the hub is served)
    // and Open project page (on a board), then the "..." opener of the menu, which lists every
    // action in runs. The Add run holds Follow-up, Subtask and Deadline, each opening its form on
    // the card, on a board the form alone under its other lines. The deadline form writes the
    // manifest's `deadline:`, an emptied box taking it out. A project whose folder is a repository
    // also has its project commands, drawn below the facts by the commands bar the Repositories
    // view uses (views/shared/sessions/CommandBar.svelte). The card's ELI5 and the first sentence
    // of its next action are CardBrief.svelte's. On a board the projects it is related to are the
    // strip at its foot (views/shared/links/CrossLinks.svelte), and those the strip groups under
    // none stay on the Related line of CardLinks.svelte. On the project page the card draws no
    // strip: the row of count buttons under it counts every related project the portfolio holds
    // (views/shared/card/record/RecordCounts.svelte), and the Related line lists the rest.
    //
    // Every project is drawn by this card, whatever its tier: its folder is the one `placeOf`
    // names, a repository's own Files root for a project read from a repository. The card of a
    // project whose folder holds its code folder carries the Deposit item in its menu, which shows
    // the Deposits view limited to the project: the tab already limited to it, or a new one
    // (state/system/deposit.svelte.ts `limitedTab`, `limitState`). The team
    // is the TEAM row of tags (CardLinks.svelte) alone, and a project whose `lead:` names the
    // person marked `self: true`, the user, carries the Lead badge.
    import type { Snippet } from 'svelte';
    import Chip from '$lib/ui/controls/Chip.svelte';
    import Tag from '$lib/ui/controls/Tag.svelte';
    import Tooltip from '$lib/ui/menu/Tooltip.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import RecordCard from '../record/RecordCard.svelte';
    import CardBrief from './CardBrief.svelte';
    import { answerWords } from '../../forms/answer-words';
    import CardDetails from './CardDetails.svelte';
    import CardAddresses from './CardAddresses.svelte';
    import CardLinks from './CardLinks.svelte';
    import CardFacts from './CardFacts.svelte';
    import CardSessions from './CardSessions.svelte';
    import PressBox from './PressBox.svelte';
    import CommandBar from '../../sessions/CommandBar.svelte';
    import { deadline, deckOf, entryOpener, openWorkbench } from '../card';
    import type { RecordAction } from '../record/record-menu';
    import { placeOf, rootOf } from '$lib/state/shared/page/hubs';
    import { isStale, newestDocDate, type BoardItem } from '$lib/state/boards/board';
    import { isBlocked } from '$lib/state/boards/focus';
    import { contextText } from '$lib/state/boards/project-context';
    import { groupProjects, stripNames } from '$lib/state/boards/structure/cross-links';
    import { chipGlyphName, chipLabel, vocabOf } from '$lib/state/shared/words/tones';
    import { t } from '$lib/state/shared/words/text';
    import { useState } from '$lib/state/client/use';
    import { absoluteOf } from '$lib/state/workbench/navigation/pages';
    import { recordField, recordState } from '$lib/state/shared/page/records';
    import {
        DEPOSITS_VIEW,
        hasDeposit,
        limitState,
        limitedTab
    } from '$lib/state/system/deposit.svelte';
    import { tabsOf } from '$lib/state/workbench/layout/instance';

    const client = useState();

    const {
        clone: { cloneProject, cloning },
        entities: { portfolio },
        folders,
        layout: {
            activateInstance,
            hosts,
            openBeside,
            openView,
            showDeck,
            showFolderInFiles,
            switchPage
        },
        selection: { select },
        selectors: { configMap, gitRoots, hubDirOf },
        terminals: { showTerminal, startChat },
        ui: { instanceState, setInstanceState },
        writes: { openFolder, writeManifest }
    } = client;
    type Props = {
        /** The joined board item the card presents. */
        item: BoardItem;
        /**
         * Whether the card is the project page's: its blocks drawn in two columns, and no Open
         * project page action. A card on a board is drawn closed.
         */
        page?: boolean;
        /** Whether keyboard navigation has selected this project. */
        cursor: boolean;
        /** The title shown on the card. */
        label: string;
        /** The title used when the project opens as a tab. */
        tab: string;
        /**
         * The moment the deadline chips and the days since the paper was submitted are measured
         * from.
         */
        now: number;
        /** How many stale days make the manifest warning visible; null draws none. */
        staleLag: number | null;
        /** Show the outcome of a write or action in the board. */
        onsaid: (said: string) => void;
        /** Whether the project page's blocks list the project's documents. */
        documents?: boolean;
        /** Whether the ELI5 is drawn whole rather than cut to its clamp. */
        more?: boolean;
        /** Open or cut the ELI5; a card given none draws the ELI5 whole with no control. */
        onmore?: () => void;
    };
    let {
        item,
        page = false,
        cursor,
        label,
        tab,
        now,
        staleLag,
        onsaid,
        documents = true,
        more = false,
        onmore
    }: Props = $props();
    let copied = $state(false);
    let copyTimer: ReturnType<typeof setTimeout> | undefined;
    const snapshot = $derived(portfolio());
    const stale = $derived(isStale(item, staleLag));
    /** The words of the project's own hub, which its deadline and its BLOCKED line are read in. */
    const words = $derived(vocabOf(rootOf(item.project)));
    const due = $derived(deadline(item.project, now, t, words));
    const blocked = $derived(isBlocked(item.project, words));
    /** The projects the project is related to, grouped as the strip at the foot draws them. */
    const related = $derived(
        groupProjects(
            (item.related ?? []).flatMap((tag) => {
                const held = snapshot?.entities.projects[tag.id];
                return held === undefined ? [] : [held];
            }),
            configMap(),
            stripNames(snapshot, client.entities.reads),
            vocabOf
        )
    );
    /**
     * The related projects the Related line lists: on a board those the strip leaves out, on the
     * page, which draws no strip and counts every related project the portfolio holds in the row
     * under the card, those the portfolio does not hold.
     */
    const unlisted = $derived.by(() => {
        if (page) return (item.related ?? []).filter((tag) => !tag.held);
        const listed = new Set(related.flatMap((group) => group.members.map((one) => one.id)));
        return (item.related ?? []).filter((tag) => !listed.has(tag.id));
    });
    /** Where the project's folder is: the Files root that holds it and its path in that root. */
    const place = $derived(placeOf(item.project));
    const hub = $derived(place.root);
    /** The project's folder when the `git` channel carries it as a repository, else ''. */
    const repo = $derived.by((): string => {
        const folder = item.project.folder;
        const whole = folder.startsWith('/') ? folder : absoluteOf(hubDirOf(item.id), folder);
        return whole !== '' && gitRoots().includes(whole) ? whole : '';
    });
    /** The repository the project names that is not cloned anywhere yet: its address. */
    const toClone = $derived.by(() => {
        const block = item.project.repository;
        if (block === undefined) return null;
        const url = block.url?.trim() ?? '';
        return url !== '' && block.clones.length === 0 ? url : null;
    });
    /**
     * Where the project is cloned: the first folder of the workspace whose origin is its address.
     */
    const clonedIn = $derived(item.project.repository?.clones.at(0) ?? null);
    /** Every action of the card, unordered: record-menu.ts orders the strip and the menu's runs. */
    const actions = $derived.by((): RecordAction[] => {
        const pinned = item.project.pin === true;
        const rows: RecordAction[] = [
            {
                id: 'ask',
                label: t('project.helper.ask'),
                title: t('project.helper.ask_tip'),
                glyph: t('project.card.ask_glyph'),
                onclick: ask
            },
            {
                id: 'folder',
                label: t('project.helper.folder'),
                title: t('project.helper.folder_tip'),
                glyph: t('project.card.folder_glyph'),
                onclick: showFolder
            },
            {
                id: 'files',
                label: t('project.helper.show_in_files'),
                title: t('project.helper.show_in_files_tip'),
                glyph: t('project.card.files_glyph'),
                onclick: () => {
                    showFolderInFiles(place.path, hub);
                }
            },
            {
                id: 'edit',
                label: t('project.card.edit_manifest'),
                glyph: t('project.card.edit_glyph'),
                onclick: () => {
                    openBeside('editor', recordField(item.id));
                }
            },
            {
                id: 'pin',
                label: pinned ? t('project.card.unpin') : t('project.card.pin_to_top'),
                glyph: t('project.card.pin_glyph'),
                onclick: pin
            },
            {
                id: 'copy',
                label: copied ? t('project.card.copied') : t('project.helper.copy_context'),
                title: t('project.helper.copy_context_tip'),
                glyph: t('project.card.copy_glyph'),
                onclick: copyContext
            }
        ];
        if (hasDeposit(item.project)) {
            rows.push({
                id: 'deposit',
                label: t('project.card.deposit'),
                glyph: t('project.card.deposit_glyph'),
                onclick: showDeposit
            });
        }
        if (!page) {
            rows.push({
                id: 'page',
                label: t('project.card.open_page'),
                row: t('project.menu.page'),
                title: t('project.card.open_page_tip'),
                glyph: t('project.card.page_glyph'),
                onclick: openPage
            });
        }
        if (folders.served(hub)) {
            rows.push({
                id: 'workbench',
                label: t('project.helper.open_workbench'),
                row: t('project.menu.workbench'),
                title: t('project.helper.open_workbench_tip'),
                glyph: t('project.card.workbench_glyph'),
                onclick: () => openWorkbench(client, item, tab)
            });
        }
        const deck = deckOf(item.project);
        if (deck !== null) {
            rows.push({
                id: 'present',
                label: t('project.menu.presentation'),
                title: t('project.card.present_tip'),
                glyph: t('project.card.present_glyph'),
                onclick: () => {
                    // The project's deck is the identity of its tab: one tab per deck, activated
                    // when it is open already.
                    showDeck({ root: hub, path: deck }, '', true);
                }
            });
        }
        if (toClone !== null) {
            rows.push({
                id: 'clone',
                label: cloning(item.id) ? t('project.card.clone_running') : t('project.card.clone'),
                title: t('project.card.clone_tip', toClone),
                glyph: t('project.card.clone_glyph'),
                turning: cloning(item.id),
                disabled: cloning(item.id),
                onclick: async () => {
                    await cloneProject(item.id, label, place.dir);
                }
            });
        }
        if (clonedIn !== null) {
            rows.push({
                id: 'cloned',
                label: t('project.card.cloned_in', clonedIn.split('/').at(-1) ?? clonedIn),
                title: t('project.card.cloned_in_tip', clonedIn),
                glyph: t('project.card.clone_glyph'),
                onclick: async () => {
                    const answer = await openFolder(clonedIn);
                    if (!answer.ok) onsaid(t('project.card.folder_failed', answer.error ?? ''));
                }
            });
        }
        return rows;
    });
    /** The manifest's lines and its deadline, which the card's Add run writes. */
    const dated = $derived({
        target: { id: item.id },
        subtasks: page ? item.project.subtasks : undefined,
        followups: page ? item.project.followups : undefined,
        deadline: {
            held: item.project.deadline ?? '',
            type: 'date' as const,
            write: (value: string | null) => writeManifest(item.id, { deadline: value })
        }
    });
    /** The newest document date used in the stale warning tooltip. */
    function newestDoc(): string {
        return newestDocDate(item.project);
    }
    /** Toggle the manifest's pinned state and report the write outcome. */
    async function pin(): Promise<void> {
        onsaid(answerWords(await writeManifest(item.id, { pin: item.project.pin !== true })));
    }
    /** Open the project page beside the board, as the preview tab of the pane it lands in. */
    function openPage(): void {
        openBeside('project', recordState(item.id, tab), undefined, undefined, { preview: true });
    }
    /** The title's press: the page beside the board on a board, the project's tab on its page. */
    function openTitle(): void {
        if (page) openView('project', recordState(item.id, tab));
        else openPage();
    }
    /** Copy the project's generated context to the clipboard and expose failures. */
    async function copyContext(): Promise<void> {
        if (snapshot === null || typeof navigator === 'undefined' || !('clipboard' in navigator)) {
            onsaid(t('project.card.clipboard_blocked'));
            return;
        }
        try {
            await navigator.clipboard.writeText(contextText(item.project, snapshot));
            copied = true;
            if (copyTimer !== undefined) clearTimeout(copyTimer);
            copyTimer = setTimeout(() => (copied = false), 1300);
        } catch {
            onsaid(t('project.card.copy_failed'));
        }
    }
    /**
     * Show the Deposits view limited to the project: a Deposits tab already limited to it is
     * focused, wherever a page or a float holds it, and the page that holds it is shown; otherwise
     * a new tab limited to it opens, its own `id` making it another tab than any open one, so no
     * tab listing every deposit is narrowed.
     */
    function showDeposit(): void {
        const tabs = hosts().flatMap((host) =>
            tabsOf(host.workbench.root).map((tab) => ({
                id: tab.id,
                view: tab.view,
                host: host.id
            }))
        );
        const held = limitedTab(tabs, instanceState, item.id);
        if (held !== null) {
            switchPage(held.host);
            activateInstance(held.id, held.host);
            return;
        }
        const shown = openView(DEPOSITS_VIEW, { id: `${item.id}@${Date.now()}` });
        if (shown !== '') setInstanceState(shown, limitState(instanceState(shown), item.id));
    }

    /** Ask the host to reveal the project's folder. */
    async function showFolder(): Promise<void> {
        const answer =
            item.project.workspaceFolder === undefined
                ? await openFolder(item.project.folder, hub)
                : await openFolder(place.dir);
        if (!answer.ok) onsaid(t('project.card.folder_failed', answer.error ?? ''));
    }
    /** Start a project chat, select it and show it in the page's Terminal tab, or a new one. */
    async function ask(): Promise<void> {
        const answer = await startChat(item.id);
        if (!answer.ok) {
            onsaid(t('editor.failed', answer.error));
            return;
        }
        select(answer.id);
        showTerminal(answer.id);
    }
</script>

{#snippet meta()}
    {#if item.project.stage}
        {@const stage = chipLabel(item.project.stage, rootOf(item.project))}
        <Tooltip text={t('project.card.stage_tip', stage)}>
            <Chip
                label={stage}
                glyph={chipGlyphName(item.project.stage, rootOf(item.project))}
                tone={item.tone}
                filled
            />
        </Tooltip>
    {/if}
    {#if item.domain}
        {@const ondomain = entryOpener(client, 'domains', item.domain.id)}
        {#if ondomain === null}
            <Tag label={item.domain.label} tone={item.domain.tone} titled />
        {:else}
            <PressBox>
                <ToolButton
                    plain
                    label={item.domain.label}
                    title={t(
                        'project.card.tag_tip',
                        item.domain.label,
                        t('project.card.open_in', t('board.facet_domain'))
                    )}
                    onclick={ondomain}
                >
                    <Tag label={item.domain.label} tone={item.domain.tone} />
                </ToolButton>
            </PressBox>
        {/if}
    {/if}
    {#if due}
        <Tag label={due.label} glyph={t('project.card.deadline_glyph')} tone={due.tone} titled />
    {/if}
    {#if stale}
        <span title={t('project.card.stale_tip', newestDoc(), item.project.staleDays ?? 0)}>
            <Tag
                label={t('project.card.stale_behind', item.project.staleDays ?? 0)}
                glyph={t('board.stale_glyph')}
                tone="amber"
            />
        </span>
    {/if}
{/snippet}

{#snippet facts()}
    <div class="row">
        <CardFacts {item} {now} onfolder={showFolder} />
    </div>
    {#if repo !== ''}
        <div class="commands"><CommandBar {repo} /></div>
    {/if}
{/snippet}

{#snippet lines()}
    <CardLinks {item} waiting={item.waiting} {blocked} related={unlisted} />
    <CardSessions {item} />
{/snippet}

{#snippet text()}
    <CardBrief project={item.project} {more} {onmore} next={!page} />
{/snippet}

{#snippet blocks()}
    <CardAddresses {item} />
{/snippet}

{#snippet details(datedLines: Snippet)}
    <CardAddresses {item} />
    <CardDetails {item} {onsaid} {documents}>
        {@render datedLines()}
    </CardDetails>
{/snippet}

<RecordCard
    id={item.id}
    {cursor}
    title={label}
    tone={item.tone}
    pinned={item.project.pin === true}
    ontitle={openTitle}
    record={item.project}
    tip={label === item.project.title ? undefined : item.project.title}
    label={t('project.menu.label')}
    {actions}
    strip={['ask', 'workbench', 'page']}
    {dated}
    {onsaid}
    {meta}
    {facts}
    {lines}
    {text}
    {blocks}
    {page}
    {details}
    groups={related}
/>

<style>
    .row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
        min-height: calc(var(--tree-row) * var(--text-scale, 1));
        margin-top: 6px;
    }

    .commands {
        margin-top: 6px;
    }
</style>
