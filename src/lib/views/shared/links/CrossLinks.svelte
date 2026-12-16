<script lang="ts">
    // Layer 3, shared view partial. One project strip at the foot of a record card
    // (views/shared/card/record/RecordCard.svelte, which hands it the groups): project cross-links
    // grouped by the rows of `categories:` (state/boards/structure/cross-links.ts,
    // `groupProjects`), each group headed by its row's label in the form of the group's count, in
    // its row's colour, and nesting its members under their own project stage; or grouped by one
    // stage each (the Archival card's), headed by the stage's words and glyph with its members
    // directly under it. A category's group carries no glyph, since a row names none. Each group is
    // a disclosure with its count, and each member is a button that opens its tab. A member with a
    // mark draws its glyph inside its button, before its name: the warning glyph in red for a
    // blocked project, else the waiting glyph in red, the one the project card's waiting-on tags
    // carry, for a project waiting on someone, else the parked glyph muted for a parked one
    // (cross-links.ts, `StripMark`). The button's name stays the project's name, and its tooltip is
    // that name, then each of its states on a line of its own. A folded group whose members carry a
    // mark draws, inside its disclosure button and before the count, one glyph per kind of mark its
    // members carry (`CrossGroup.marks`), in the order blocked, waiting, parked, each drawn as a
    // member's mark of that kind is, so the head is one control; the disclosure sits in a tooltip
    // (ui/menu/Tooltip.svelte) naming each marked member with its states, one per line, shown on a
    // pointer's rest and on keyboard focus. An open group draws no mark and no tooltip on its head,
    // since its members show theirs. A strip handed `oneOpen` keeps one group open at a time. A
    // strip handed a `label` draws it before its groups: a person's card draws one strip per role,
    // each headed by the role's label (`roleLinks`). The card of a project, a person or an entry of
    // a collection draws no strip on its own page: the row of count buttons under the card counts
    // those projects (views/shared/card/record/RecordCounts.svelte).

    import Tag from '$lib/ui/controls/Tag.svelte';
    import Disclosure from '$lib/ui/tree/Disclosure.svelte';
    import Glyph from '$lib/ui/display/Glyph.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import Tooltip from '$lib/ui/menu/Tooltip.svelte';
    import {
        groupKey,
        membersByStage,
        type CrossGroup,
        type StripMark
    } from '$lib/state/boards/structure/cross-links';
    import { toneOf } from '$lib/state/shared/words/tones';
    import { pluralOf, t } from '$lib/state/shared/words/text';
    import { useState } from '$lib/state/client/use';
    import { recordState } from '$lib/state/shared/page/records';

    const {
        layout: { openView }
    } = useState();

    type Props = {
        /** The groups the strip draws, in their order. */
        groups: CrossGroup[];
        /** Keep one group open at a time, opening one closing the other (the Archival card's). */
        oneOpen?: boolean;
        /** The words the strip is headed by, drawn before its groups; none draws no heading. */
        label?: string;
    };

    let { groups, oneOpen = false, label: heading }: Props = $props();
    let opened = $state(new Set<string>());

    function isOpen(key: string): boolean {
        return opened.has(key);
    }

    /** Open or close one group; with `oneOpen`, opening it closes the other group that is open. */
    function toggle(key: string): void {
        // eslint-disable-next-line svelte/prefer-svelte-reactivity -- the collection is local to the call and is read once, never mutated in place while the page holds it
        const next = new Set(oneOpen ? [] : opened);
        if (opened.has(key)) next.delete(key);
        else next.add(key);
        opened = next;
    }

    /** The group's label: its stage's words, else its row's in the form of the group's count. */
    function label(group: CrossGroup): string {
        if (group.stage !== undefined) return group.stage.label;
        const category = group.category;
        if (category === undefined) return '';
        return pluralOf(category.labels, group.count) ?? category.label;
    }

    /**
     * The hue a category's group is drawn in: its row's colour, and none for a row that names none
     * or for a stage's group, as a board draws a section's heading.
     */
    function tone(group: CrossGroup): string | undefined {
        const color = group.category?.color ?? '';
        return color === '' ? undefined : toneOf(color);
    }

    /**
     * The glyph a mark is drawn with: the warning glyph for `blocked`, the project card's waiting
     * glyph for `waiting` and the parked glyph for `parked`.
     */
    function markGlyph(mark: NonNullable<StripMark>): string {
        if (mark === 'blocked') return 'warn';
        if (mark === 'waiting') return t('project.card.waiting_glyph');
        return 'parked';
    }

    /** The tooltip of a member's button: its name, then each of its states on a line of its own. */
    function memberTip(member: CrossGroup['members'][number]): string {
        return [member.label, ...member.states].join('\n');
    }

    /**
     * Whether a group's head shows its marks and its tooltip: while it is folded and one of its
     * projects is marked.
     */
    function showsMarks(group: CrossGroup): boolean {
        return group.marks.length > 0 && !isOpen(groupKey(group));
    }

    /**
     * The tooltip of a group's head: its lines while it shows its marks, else the empty string,
     * which draws none.
     */
    function headTip(group: CrossGroup): string {
        return showsMarks(group) ? group.lines.join('\n') : '';
    }
</script>

{#snippet markOf(mark: StripMark, onHead = false)}
    {#if mark !== null}
        <span class="mark" class:head-mark={onHead} class:muted={mark === 'parked'}>
            <Glyph name={markGlyph(mark)} />
        </span>
    {/if}
{/snippet}

<div class="groups">
    {#if heading !== undefined}
        <span class="heading">{heading}</span>
    {/if}
    {#each groups as group (groupKey(group))}
        <!-- The folded head's marks, which its button draws before its count. -->
        {#snippet headMarks()}
            {#each group.marks as mark (mark)}
                <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                {@render markOf(mark, true)}
            {/each}
        {/snippet}
        <div class="group" data-project-group={groupKey(group)}>
            <span class="group-head">
                {#if group.stage !== undefined}
                    <Glyph name={group.stage.glyph} />
                {/if}
                <Tooltip text={headTip(group)}>
                    <Disclosure
                        count={group.count}
                        label={label(group)}
                        expanded={isOpen(groupKey(group))}
                        tone={tone(group)}
                        onclick={() => toggle(groupKey(group))}
                        lead={showsMarks(group) ? headMarks : undefined}
                    />
                </Tooltip>
            </span>
            {#if isOpen(groupKey(group))}
                <div class="members">
                    {#each membersByStage(group) as kind (kind.stage)}
                        <div class="kind" data-project-kind={kind.stage}>
                            {#if group.stage === undefined && kind.stage !== ''}
                                <Tag label={kind.stage} titled />
                            {/if}
                            {#each kind.members as member (member.id)}
                                <span class="member">
                                    <ToolButton
                                        small
                                        label={member.label}
                                        title={memberTip(member)}
                                        onclick={() =>
                                            openView(
                                                'project',
                                                recordState(member.id, member.label)
                                            )}
                                    >
                                        <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                                        {@render markOf(member.mark)}{member.label}
                                    </ToolButton>
                                </span>
                            {/each}
                        </div>
                    {/each}
                </div>
            {/if}
        </div>
    {/each}
</div>

<style>
    .groups,
    .group,
    .members,
    .kind,
    .group-head,
    .member {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
    }

    .groups {
        margin-top: 8px;
    }

    /* A strip's heading, the role a person's card draws it for, on the line of its groups' heads,
       in the small bold muted words a block's heading is drawn in. */
    .heading {
        display: inline-flex;
        align-items: center;
        min-height: calc(var(--tree-row) * var(--text-scale, 1));
        font-size: var(--fs-xs);
        font-weight: 700;
        color: var(--muted-txt, var(--muted));
    }

    /* A group's head and a type's line are one row of the tree's height. */
    .group-head,
    .kind {
        min-height: calc(var(--tree-row) * var(--text-scale, 1));
    }

    /* Every flex box on the path from the card to a title keeps its content's minimum width unless
       told otherwise, so each is capped here; the cut then happens at the label and nowhere
       above. */
    .group,
    .members {
        min-width: 0;
        max-width: 100%;
    }

    /* Every type of one group on its own line. */
    .kind {
        flex-basis: 100%;
        /* A flex item keeps its content's minimum width unless told otherwise, and a row that grows
           to a long title takes the label's ellipsis with it past the card's edge. */
        min-width: 0;
        overflow: hidden;
    }

    /* A long project title ends in an ellipsis inside the card rather than running past its edge;
       the control's tooltip carries the whole title. */
    .member {
        min-width: 0;
        max-width: 100%;
    }

    /* The label is a span inside a button inside the tooltip's wrapper; each box on that path is
       capped at its parent's width, since a box left to size to its text is as wide as the text. */
    .member :global(.tip),
    .member :global(.tool) {
        min-width: 0;
        max-width: 100%;
    }

    .member :global(.label) {
        min-width: 0;
        max-width: 100%;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
    }

    /* A mark's glyph in the red the project card's waiting-on tags are drawn in, or muted for a
       parked project, whatever hue the button around it is drawn in. On a project's button it opens
       the button's words, before the name, so a long name is cut at its end with the mark kept
       whole; on a folded group's head it opens the disclosure's words, before the count, one mark
       per kind, so the head is one control. */
    .mark {
        display: inline-flex;
        vertical-align: top;
        color: var(--c-red-txt);
    }

    .mark.muted {
        color: var(--muted-txt, var(--muted));
    }

    /* The room between a mark and the name it opens, as a button's glyph has from its words. Its
       16 px glyph overhangs the small button's 14 px line by 1 px above and below, as the button's
       own glyph does, so a marked project's button keeps the height of an unmarked one. */
    .member .mark {
        margin-inline-end: 4px;
        margin-block: -1px;
    }

    /* A head's mark is an item of the disclosure's row, whose 4 px gap is the room to the next
       mark and to the count. Its 16 px glyph is taller than the disclosure's 11 px line, and its
       margin gives the room back, as the disclosure's own marker does, so a marked head is as high
       as an unmarked one at every text scale. */
    .head-mark {
        margin-block: calc(-3px * var(--text-scale, 1));
    }
</style>
