<script lang="ts">
    // Layer 3, view partial of views/boards/focus/lanes/Lanes.svelte. One card on a lane: its name
    // alone on the first line with its deadline and the move menu, then its tags, then the line
    // saying what it waits on. It draws what the lanes hand it and reads no store: the marks, the
    // facts, the deadline, the waiting line and the menu are the lanes' rules, and every press is
    // handed back. A project of a hub but the primary carries the hub's chip after its name, as the
    // Command center's rows and the Projects board's cards do. The hover of the name gives the
    // whole title and, for a project that has them, its `eli5` and its form, each on a line.
    //
    // The tags are drawn as the facts row of a project board card draws its facts
    // (views/shared/card/project/CardFacts.svelte): each a glyph and its words, wrapped in
    // ui/menu/Tooltip.svelte with the words of its kind ("Stage: Submitted", "Venue: Neural
    // Networks"). They are, in order, the status marks the lanes give (the stage and the chips each
    // in its word's hue, tones.ts `statusMarkTone`, a chip whose word carries `blocked` in red, and
    // one whose word carries `focus_icon_only` as its icon alone while the word names an icon),
    // then the facts (the day the paper was submitted with the days since it, at a stage that
    // carries `pauses_countdown`, in the words card.ts `submittedWords` gives a project board card
    // too; the year the paper appeared, at a stage that carries both `terminal` and `public`, with
    // "Year: 2025" in its tip; the user's role; the tier; the venue by its short name with its
    // whole name in the tip, its glyph dashed and its tip "Target venue: ..." at a stage before its
    // draft is written for it). The venue is a press that opens the venue's page in the current
    // pane, the press the lanes hand the card as `onvenue`, drawn in the box
    // views/shared/card/project/PressBox.svelte draws, as a project card's presses are, and its tip
    // is its button's own; a venue whose page is not found is drawn as the other facts are, with no
    // press. Every tag is drawn: the tags a line has no room for wrap onto a further line under it,
    // and the name stays alone on its own line above them.
    //
    // A card is its own markup rather than ui/frame/card/Card.svelte: it is a drag handle whose
    // first line is one row of the tree's height, which is a different thing from the titled box
    // with a meta row and a body that a board of projects draws. It carries `data-card` and
    // `data-cursor` all the same, which is what the workbench's keyboard cursor moves over, so a
    // lane card is reachable by key like every card the primitive draws, and Enter on the card
    // under the cursor presses its name, which opens the project.
    //
    // The waiting line is names and catalog words, drawn in red after the waiting glyph, whether it
    // names who the project waits on or says Blocked.

    import Chip from '$lib/ui/controls/Chip.svelte';
    import Glyph from '$lib/ui/display/Glyph.svelte';
    import Tag from '$lib/ui/controls/Tag.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import Tooltip from '$lib/ui/menu/Tooltip.svelte';
    import RootChip from '$lib/views/shared/card/RootChip.svelte';
    import PressBox from '$lib/views/shared/card/project/PressBox.svelte';
    import { submittedWords, wordGlyph } from '$lib/views/shared/card/card';
    import { fieldWords } from '$lib/ui/html/field-words';
    import Menu from '$lib/ui/menu/Menu.svelte';
    import type { MenuItem } from '$lib/ui/menu/menu-items';
    import { drawnAsIcon, isBlocked, type LaneFact, type Project } from '$lib/state/boards/focus';
    import { hasGlyph, t } from '$lib/state/shared/words/text';
    import {
        chipGlyphName,
        chipLabel,
        statusMarkTone,
        vocabOf
    } from '$lib/state/shared/words/tones';
    import { rootOf } from '$lib/state/shared/page/hubs';

    type Props = {
        project: Project;
        /**
         * The status marks the card draws, every one in order: the words the lanes work out for the
         * lane the card is on (state/boards/focus.ts `laneMarks`), each word once.
         */
        marks: string[];
        /**
         * The facts drawn after the marks: the day the paper was submitted, the year the paper
         * appeared, the user's role, the tier and the venue or target venue where each says
         * something (state/boards/focus.ts `laneFacts`).
         */
        facts: LaneFact[];
        /** The name the card draws, which the lanes work out from `focus_label_mode`. */
        label: string;
        /** Whether the instance's keyboard cursor is on this card. */
        current: boolean;
        /** The deadline badge, or null for a project with none. */
        due: { label: string; tone?: string } | null;
        /** What the card says it is waiting on, or the empty string. */
        wait: string;
        /** The move menu's choices: every lane the card may move to. */
        items: MenuItem[];
        onpick: (id: string) => void;
        onopen: () => void;
        /** Open the page of the project's venue, or null when that page is not found. */
        onvenue: (() => void) | null;
        ondragstart: (event: DragEvent) => void;
        ondragend: () => void;
    };

    let {
        project,
        marks,
        facts,
        label,
        current,
        due,
        wait,
        items,
        onpick,
        onopen,
        onvenue,
        ondragstart,
        ondragend
    }: Props = $props();

    /**
     * How wide a venue tag is drawn before its words are cut with an ellipsis, its whole name in
     * its tip, so a long venue name shortens rather than taking a line of its own; a pressed venue
     * and one with no press alike.
     */
    const CUT_WIDTH = '14em';

    /**
     * One tag of the card: its words, its glyph, its tone, the words of its tip, whether it is
     * drawn as a chip (a chip of the project) or as a tag (the stage and the facts), whether a chip
     * is its glyph alone, whether its words are cut past a bounded width (the venue, whose whole
     * name is in its tip), whether its glyph is dashed (a target venue), and what a press on it
     * does, null for a tag that has no press.
     */
    type Tagged = {
        key: string;
        label: string;
        glyph: string;
        tone: string | undefined;
        tip: string;
        chip: boolean;
        iconOnly: boolean;
        cut: boolean;
        dashed: boolean;
        press: (() => void) | null;
    };

    /** The glyph of each kind of fact. */
    const FACT_GLYPHS: Record<LaneFact['kind'], string> = {
        submitted: t('project.card.submitted_glyph'),
        year: t('project.card.year_glyph'),
        role: t('project.card.role_glyph'),
        tier: t('project.card.tier_glyph'),
        venue: t('project.card.venue_glyph'),
        target: t('project.card.target_glyph')
    };

    /** Whether a fact names a venue, the paper's or the one it aims at. */
    function isVenue(fact: LaneFact): boolean {
        return fact.kind === 'venue' || fact.kind === 'target';
    }

    /** The words a fact's tag shows: a submitted day's from card.ts, every other kind's its own. */
    function factLabel(fact: LaneFact): string {
        return fact.kind === 'submitted' ? submittedWords(fact.submitted).label : fact.label;
    }

    /**
     * The words of a fact's tip, which name its kind: "Year: 2025", "Role: Supervisor", and for a
     * submitted day those of card.ts `submittedWords`, the day and the days since it in words.
     */
    function factTip(fact: LaneFact): string {
        if (fact.kind === 'submitted') return submittedWords(fact.submitted).tip;
        if (fact.kind === 'year') return t('project.card.year_tip', fact.whole);
        if (fact.kind === 'role') return t('project.card.lead_tip', fact.whole);
        if (fact.kind === 'tier') return t('project.card.tier_tip', fact.whole);
        if (fact.kind === 'target') return t('project.card.target_tip', fact.whole);
        return t('project.card.venue_tip', fact.whole);
    }

    const hub = $derived(rootOf(project));

    /**
     * What the hover of the name says, one line each: the whole title, the project's `eli5` as the
     * words a reader sees of its Markdown, and its form, the last two where the project has them.
     */
    const hover = $derived(
        [
            project.title.replace(/\s+/g, ' ').trim(),
            fieldWords(project.eli5 ?? ''),
            project.form ? t('project.card.form_tip', chipLabel(project.form, hub)) : ''
        ]
            .filter((line) => line !== '')
            .join('\n')
    );

    /** The tags in the order drawn: the marks, then the facts. */
    const tags: Tagged[] = $derived([
        ...marks.map((word): Tagged => {
            const words = chipLabel(word, hub);
            const icon = chipGlyphName(word, hub);
            const glyph = wordGlyph(icon);
            if (word === project.stage) {
                const tip = t('project.card.stage_tip', words);
                const tone = statusMarkTone(word, hub);
                const key = `mark:${word}`;
                return {
                    key,
                    label: words,
                    glyph,
                    tone,
                    tip,
                    chip: false,
                    iconOnly: false,
                    cut: false,
                    dashed: false,
                    press: null
                };
            }
            const held = vocabOf(hub);
            return {
                key: `mark:${word}`,
                label: words,
                glyph,
                tone: isBlocked({ chips: [word] }, held) ? 'red' : statusMarkTone(word, hub),
                tip: t('project.card.chip_tip', words),
                chip: true,
                iconOnly: drawnAsIcon(word, held) && hasGlyph(icon),
                cut: false,
                dashed: false,
                press: null
            };
        }),
        ...facts.map((fact): Tagged => ({
            key: `fact:${fact.kind}`,
            label: factLabel(fact),
            glyph: FACT_GLYPHS[fact.kind],
            tone: undefined,
            tip: factTip(fact),
            chip: false,
            iconOnly: false,
            cut: isVenue(fact),
            dashed: fact.kind === 'target',
            press: isVenue(fact) ? onvenue : null
        }))
    ]);
</script>

<div
    class="card"
    role="listitem"
    data-card={project.id}
    data-cursor={current || undefined}
    draggable="true"
    {ondragstart}
    {ondragend}
>
    <div class="card-h">
        <span class="name">
            <ToolButton plain cut dataCardToggle {label} title={hover} onclick={onopen} />
        </span>
        <RootChip record={project} />
        {#if due}
            <span class="due">
                <Tag
                    label={due.label}
                    glyph={t('project.card.deadline_glyph')}
                    tone={due.tone}
                    titled
                />
            </span>
        {/if}
        <span class="move">
            <Menu label={t('focus.move_to')} {items} small placement="down" {onpick} />
        </span>
    </div>
    {#if tags.length > 0}
        <div class="tags">
            {#each tags as one (one.key)}
                {#if one.press !== null}
                    <PressBox width={one.cut ? CUT_WIDTH : undefined}>
                        <ToolButton plain cut label={one.label} title={one.tip} onclick={one.press}>
                            <Tag
                                label={one.label}
                                glyph={one.glyph}
                                dashed={one.dashed}
                                tone={one.tone}
                            />
                        </ToolButton>
                    </PressBox>
                {:else}
                    <Tooltip text={one.tip}>
                        {#if one.chip}
                            <Chip
                                label={one.label}
                                glyph={one.glyph}
                                iconOnly={one.iconOnly}
                                tone={one.tone}
                            />
                        {:else if one.cut}
                            <span class="cut" style:max-width={CUT_WIDTH}>
                                <Tag
                                    label={one.label}
                                    glyph={one.glyph}
                                    dashed={one.dashed}
                                    tone={one.tone}
                                />
                            </span>
                        {:else}
                            <Tag label={one.label} glyph={one.glyph} tone={one.tone} />
                        {/if}
                    </Tooltip>
                {/if}
            {/each}
        </div>
    {/if}
    {#if wait !== ''}
        <p class="wait">
            <Glyph name={t('project.card.waiting_glyph')} />
            {wait}
        </p>
    {/if}
</div>

<style>
    /* `--row-reveal` says whether what the card draws only under the pointer or the keyboard is
       drawn: 0 at rest and 1 while the card is hovered, holds the focus, has the keyboard cursor
       or has its move menu open, and always on a screen whose pointer does not hover. */
    .card {
        --row-reveal: 0;
        min-width: 0;
        padding: 0 8px;
        border: 1px solid var(--line);
        border-left: 3px solid var(--tone, var(--line));
        border-radius: var(--input-radius);
        background: var(--bg);
        cursor: grab;
    }

    .card:hover,
    .card:focus-within,
    .card[data-cursor],
    .card:has(:global([aria-expanded='true'])) {
        --row-reveal: 1;
    }

    @media (hover: none) {
        .card {
            --row-reveal: 1;
        }
    }

    /* The first line is one row of the tree's height and never wraps: the name takes what the
       hub chip, the deadline and the move menu leave, and is cut. The waiting line's lines are
       18 px high. */
    .card-h {
        display: flex;
        align-items: center;
        gap: 5px;
        min-height: calc(var(--tree-row) * var(--text-scale, 1));
    }

    /* The name is a plain button, inside the box below that draws its look. */
    .name {
        display: inline-flex;
        flex: 1 1 auto;
        min-width: 0;
        white-space: nowrap;
        font-size: var(--fs-md);
        font-weight: 600;
        color: var(--ink-txt, var(--ink));
    }

    .name:hover,
    .name:has(:global(:focus-visible)) {
        color: var(--accent-txt, var(--accent));
        text-decoration: underline;
    }

    .due {
        display: inline-flex;
        flex: none;
    }

    /* The tags: as many to a line as fit, the rest wrapping onto further lines. */
    .tags {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 4px 6px;
        min-width: 0;
        padding-bottom: 4px;
    }

    /* The box of a venue tag with no press, cut at CUT_WIDTH, which its style sets. */
    .cut {
        display: inline-flex;
        min-width: 0;
    }

    /* The move menu is drawn as the card around it says, and keeps the keyboard while it is not
       drawn. */
    .move {
        display: inline-flex;
        flex: none;
        opacity: var(--row-reveal);
        transition: opacity 120ms ease-out;
    }

    /* The waiting line is red with the waiting glyph before its words, whoever it waits on. */
    .wait {
        display: flex;
        align-items: center;
        gap: 4px;
        margin: 0;
        font-size: var(--fs-sm);
        line-height: calc(18px * var(--text-scale, 1));
        color: var(--c-red-txt);
    }
</style>
