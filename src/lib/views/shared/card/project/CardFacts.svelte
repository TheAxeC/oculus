<script lang="ts">
    // Layer 3, shared view. The top row of a project card: the facts that say what the project is,
    // each a glyph and its words, in this order: the Lead badge while the project's `lead:` names
    // the user (the person marked `self: true`), the Focus lane it sits on among its own hub's
    // lanes, its form and its chips with their words and glyphs of `forms` and `chips` of its hub's
    // words, the day the paper was submitted with the days since it at a stage that carries
    // `pauses_countdown` in its hub's `stages` (state/boards/focus.ts `cardSubmitted`, its words
    // card.ts `submittedWords`), the year the paper appeared at a stage that carries both
    // `terminal` and `public` in its hub's `stages` (focus.ts `cardYear`), its deposit status and
    // its reproduced status by their rows' labels in `deposit_statuses` and `reproduced_statuses`
    // of its hub's words (a word the list lacks as itself, and no tag for no status or for a word
    // that carries `unmarked`), its compute resources, and last the name of its folder with the
    // folder glyph. The stage is the card's filled chip, drawn by ProjectCard.svelte in its
    // heading. The deposit tag and the reproduced tag carry what the deposit checks last found
    // after their words (`deposited, 3 files behind`, tones.ts `codeCheckedTag` and
    // `reproducedCheckedTag`), with the times of the comparison and of the last fetch in their
    // tips.
    //
    // The folder is the workspace folder the project is read from, else the last part of its
    // `folder:`; its tip is the whole path, the workspace folder's directory or the hub-relative
    // `folder:`, and a press opens the folder as the card's Folder action does. A project with no
    // folder draws none.
    //
    // A compute resource is a press that opens, in the current pane, the page of its entry of the
    // `resources` collection of the resource's own hub (card.ts `entryOpener`), with one tip, the
    // words of its kind and its name (`project.card.compute_tip`), which the button draws itself; a
    // resource whose entry is not found there is drawn as the other facts are, with no press. The
    // folder and the compute resources are the presses of the row, each one tab stop and each in
    // the box PressBox.svelte draws, the folder's words in the monospace face, the one fact of the
    // card that names a place on disk. A press's words longer than the row are cut with an ellipsis
    // inside its box, and its tip already holds them whole, so no line of words is added to it.
    //
    // Every other fact is wrapped in ui/menu/Tooltip.svelte with the words of its kind ("Focus
    // lane: Review", "Code: deposited"), which the pointer's rest shows. Those wrappers take no tab
    // stop, so a card gains no stops before its controls for them; a reader of the page reads each
    // fact's own words.
    //
    // A glyph named by a hub's words is drawn only where the glyph vocabulary holds it, through
    // card.ts `laneGlyph`, `wordGlyph` and `computeGlyph`, which give a stand-in otherwise, so
    // every fact carries a glyph and no name from a hub's file reaches a Glyph that would throw. A
    // form or a chip is drawn in the hue of its word (tones.ts `statusMarkTone`, the colour its
    // legend `icon` names), and the neutral tone for a word with none, except a chip whose word of
    // `chips` carries the flag `blocked`, which is drawn red, as the card's BLOCKED line is.

    import Chip from '$lib/ui/controls/Chip.svelte';
    import Tag from '$lib/ui/controls/Tag.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import Tooltip from '$lib/ui/menu/Tooltip.svelte';
    import { computeGlyph, entryOpener, laneGlyph, submittedWords, wordGlyph } from '../card';
    import { useState } from '$lib/state/client/use';
    import PressBox from './PressBox.svelte';
    import type { BoardItem } from '$lib/state/boards/board';
    import { cardSubmitted, cardYear, isBlocked, projectLane } from '$lib/state/boards/focus';
    import { rootOf } from '$lib/state/shared/page/hubs';
    import {
        checkedTip,
        chipGlyphName,
        chipLabel,
        codeCheckedTag,
        codeTag,
        reproducedCheckedTag,
        reproducedTag,
        statusMarkTone,
        vocabOf
    } from '$lib/state/shared/words/tones';
    import { t } from '$lib/state/shared/words/text';

    const client = useState();

    type Props = {
        /** The joined board item whose facts are drawn. */
        item: BoardItem;
        /** Open the project's folder, as the card's Folder action does. */
        onfolder: () => void;
        /** The moment the days since the paper was submitted are counted to. */
        now: number;
    };
    let { item, onfolder, now }: Props = $props();

    const hub = $derived(rootOf(item.project));

    /**
     * The words of the project's own hub, which say which chip blocks it and at which stages its
     * submitted day and its year are drawn.
     */
    const words = $derived(vocabOf(hub));

    /** The words of the deposit and the reproduced tags, none for a tag the card does not draw. */
    const code = $derived(codeTag(item.code, hub));
    const reproduced = $derived(reproducedTag(item.reproduced, hub));

    /** What the deposit checks last found for the project, which follows the two tags' words. */
    const check = $derived(client.deposit.checked(item.project.id));
    const codeWords = $derived(code === undefined ? undefined : codeCheckedTag(code, check));
    const reproducedWords = $derived(
        reproduced === undefined
            ? undefined
            : reproducedCheckedTag(reproduced, check, item.project.reproduced?.commit ?? '')
    );

    /** The folder's name and its whole path, or null for a project with no folder. */
    const folder = $derived.by((): { name: string; path: string } | null => {
        const own = item.project.workspaceFolder;
        if (own !== undefined) return { name: own.root, path: own.dir };
        const path = item.project.folder;
        return path === '' ? null : { name: path.split('/').at(-1) ?? path, path };
    });

    /** The Focus board lane the project sits on, among its own hub's lanes. */
    const lane = $derived(projectLane(item.project, vocabOf));

    /**
     * The words of the day the paper was submitted, with the days since, read in the words of the
     * project's own hub, or none.
     */
    const submitted = $derived.by(() => {
        const fact = cardSubmitted(item.project, words, now);
        return fact === undefined ? undefined : submittedWords(fact);
    });

    /** The year the paper appeared, read in the words of the project's own hub, or none. */
    const year = $derived(cardYear(item.project, words));

    /** Whether the word at place `at` of `item.chips` is the project's form, which comes first. */
    function isForm(at: number): boolean {
        return at === 0 && item.project.form !== undefined;
    }
</script>

{#if item.lead}
    <Tooltip text={t('project.card.lead_tip', t('roles.lead'))}>
        <Tag label={t('roles.lead')} glyph={t('roles.lead_glyph')} />
    </Tooltip>
{/if}
{#if lane}
    <Tooltip text={t('project.card.lane_tip', lane.label)}>
        <Tag label={lane.label} glyph={laneGlyph(lane.icon)} />
    </Tooltip>
{/if}
{#each item.chips as chip, at (`${String(at)}:${chip}`)}
    <Tooltip
        text={isForm(at)
            ? t('project.card.form_tip', chipLabel(chip, hub))
            : t('project.card.chip_tip', chipLabel(chip, hub))}
    >
        <Chip
            label={chipLabel(chip, hub)}
            glyph={wordGlyph(chipGlyphName(chip, hub))}
            tone={!isForm(at) && isBlocked({ chips: [chip] }, words)
                ? 'red'
                : statusMarkTone(chip, hub)}
        />
    </Tooltip>
{/each}
{#if submitted !== undefined}
    <Tooltip text={submitted.tip}>
        <Tag label={submitted.label} glyph={t('project.card.submitted_glyph')} />
    </Tooltip>
{/if}
{#if year !== undefined}
    <Tooltip text={t('project.card.year_tip', year)}>
        <Tag label={String(year)} glyph={t('project.card.year_glyph')} />
    </Tooltip>
{/if}
{#if code !== undefined && codeWords !== undefined}
    <Tooltip text={checkedTip(t('project.card.code_tip', codeWords), code, codeWords, check)}>
        <Tag label={codeWords} glyph={t('project.card.code_glyph')} />
    </Tooltip>
{/if}
{#if reproduced !== undefined && reproducedWords !== undefined}
    <Tooltip
        text={checkedTip(
            t('project.card.repro_tip', reproducedWords),
            reproduced,
            reproducedWords,
            check
        )}
    >
        <Tag label={reproducedWords} glyph={t('project.card.repro_glyph')} />
    </Tooltip>
{/if}
{#each item.compute as resource (resource.id)}
    {@const onpress = entryOpener(client, 'resources', resource.id)}
    {#if onpress === null}
        <Tooltip text={t('project.card.compute_tip', resource.label)}>
            <Tag label={resource.label} glyph={computeGlyph(resource.kind)} />
        </Tooltip>
    {:else}
        <PressBox>
            <ToolButton
                plain
                label={resource.label}
                title={t('project.card.compute_tip', resource.label)}
                onclick={onpress}
            >
                <Tag label={resource.label} glyph={computeGlyph(resource.kind)} />
            </ToolButton>
        </PressBox>
    {/if}
{/each}
{#if folder !== null}
    <PressBox mono>
        <ToolButton plain label={folder.name} title={folder.path} onclick={onfolder}>
            <Tag label={folder.name} glyph={t('project.card.folder_glyph')} />
        </ToolButton>
    </PressBox>
{/if}
