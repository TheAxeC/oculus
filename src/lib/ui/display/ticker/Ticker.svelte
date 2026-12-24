<script lang="ts">
    // Layer 3, primitive. A dense list of dated lines: a glyph, a name, and what the date says
    // about it. It knows no domain, so what a row means and what picking one does are the caller's;
    // the Focus board draws one of these per group of its ticker, and the gallery draws one with
    // sample rows so the shape is visible under every theme.
    //
    // The tail's hue is a tone name, turned into `--c-<tone>-txt` on a custom property here, so the
    // only colours in the rules below are tokens. When a row's buttons are drawn, and the hover
    // words of a cut name, are reveal.svelte.ts's. A row's button the caller marks `disabled` is
    // drawn and answers no press, with the caller's `title` as the reason. A row's `mark` is drawn
    // by the caller's `marked` snippet, since this folder imports nothing of ui/controls.
    //
    // A web address written in the name of a row that is plain text is a link
    // (ui/display/text/LinkedText.svelte); a row that is picked draws its name as its button. A
    // row's `detail` is drawn after its name in the muted colour, inside that button when it is
    // one.
    //
    // A row marked `heading` is drawn as a heading over the rows after it marked `under`: its name
    // in bold in the ink colour, with 4px above it, and each row under it set in by 1.25em, so a
    // reader sees one record with its lines under it. Both are rows of this list like any other:
    // the same glyph, tail, tone, buttons, kept button and reveal, so a heading is reached and
    // opened by the keyboard as a row is. The set-in is a margin, which the room a row measures for
    // its buttons leaves out.
    //
    // A row that has a `fold` folds the rows after it. Its fold control is the caller's `folder`
    // snippet, drawn after the row's words in a box as high as the row, and whether those rows are
    // in the list is the caller's too: this list draws the rows it is given. A row is told apart by
    // its own id (`rowKeys`), so a row that joins or leaves takes the keyboard from no other.
    //
    // A row's `lead` is drawn in bold at the start of its name, in the row's tone where it has one,
    // as a count is said in the colour of what it counts. A row's `link` is drawn after its name,
    // detail and tail, in the accent colour, a button of its own that tells the caller's `onlink`
    // the row's id, underlined under the pointer and with the focus; the link keeps its words whole
    // up to half the row while the name gives way first, then ends in an ellipsis. A link draws
    // nothing in a list whose caller listens to none.

    import type { Snippet } from 'svelte';
    import Glyph from '../Glyph.svelte';
    import LinkedText from '../text/LinkedText.svelte';
    import { createReveal, short } from './reveal.svelte';
    import { rowKeys, type TickerRow } from './ticker-rows';

    type Props = {
        rows: TickerRow[];
        /** What picking a row means. Rows are plain text when the caller wants none. */
        onpick?: (id: string) => void;
        /** What pressing one of a row's buttons means, by the row's id and the button's. */
        onaction?: (row: string, action: string) => void;
        /** Draw a row's buttons only under the pointer or the keyboard. */
        reveal?: boolean;
        /** The id of the one button a row keeps drawn, and nothing for a row that keeps none. */
        kept?: (row: TickerRow) => string | undefined;
        /** How a row's `mark` is drawn, given the mark. A row's mark is not drawn without it. */
        marked?: Snippet<[string]>;
        /** How the fold control of a row that folds is drawn, given the row; none without it. */
        folder?: Snippet<[TickerRow]>;
        /** What pressing a row's link means, by the row's id. Links are not drawn without it. */
        onlink?: (id: string) => void;
    };

    let { rows, onpick, onaction, reveal = false, kept, marked, folder, onlink }: Props = $props();

    let list: HTMLUListElement | undefined = $state();

    const keys = $derived(rowKeys(rows));

    const shown = createReveal({
        list: () => list,
        rows: () => rows,
        keys: () => keys,
        reveal: () => reveal,
        actionable: () => onaction !== undefined,
        kept: () => kept
    });

    function toneStyle(tone: string | undefined): string | undefined {
        return tone === undefined ? undefined : `--tone-txt: var(--c-${tone}-txt)`;
    }
</script>

{#snippet lead(row: TickerRow)}
    {#if row.lead !== undefined && row.lead !== ''}
        <b class="lead" class:toned={row.tone !== undefined} style={toneStyle(row.tone)}>
            {row.lead}
        </b>
    {/if}
{/snippet}

<ul
    class="ticker"
    class:reveal
    bind:this={list}
    onpointerover={reveal ? shown.over : undefined}
    onpointerdown={reveal ? shown.down : undefined}
    onclickcapture={reveal ? shown.tap : undefined}
    onpointerleave={reveal ? shown.leave : undefined}
    onfocusin={reveal ? shown.into : undefined}
    onfocusout={reveal ? shown.out : undefined}
>
    {#each rows as row, at (keys[at])}
        {@const here = shown.opened(at)}
        <li
            class:open={here !== null}
            class:heading={row.heading === true}
            class:under={row.under === true}
            title={shown.cutText(row)}
            onpointerenter={(event) => shown.measureCut(event, row)}
            onfocusin={(event) => shown.measureCut(event, row)}
        >
            {#if row.glyph !== ''}
                <Glyph name={row.glyph} />
            {/if}
            {#if row.mark !== undefined && marked !== undefined}
                {@render marked(row.mark)}
            {/if}
            {#if onpick !== undefined && row.id !== '' && row.plain !== true}
                <button
                    type="button"
                    class="name"
                    class:whole={row.whole === true}
                    data-ticker-id={row.id}
                    onclick={() => onpick(row.id)}
                >
                    <span class="words">
                        <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                        {@render lead(row)}
                        {row.label}
                        {#if row.detail !== undefined && row.detail !== ''}
                            <span class="detail">{row.detail}</span>
                        {/if}
                    </span>
                    {#if row.tail !== undefined && row.tail !== ''}
                        <span
                            class="tail"
                            class:toned={row.tone !== undefined}
                            style={toneStyle(row.tone)}
                        >
                            {row.tail}
                        </span>
                    {/if}
                </button>
            {:else}
                <span class="name plain">
                    <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                    {@render lead(row)}
                    <LinkedText text={row.label} />
                </span>
                {#if row.detail !== undefined && row.detail !== ''}
                    <span class="detail">{row.detail}</span>
                {/if}
                {#if row.tail !== undefined && row.tail !== ''}
                    <span
                        class="tail"
                        class:toned={row.tone !== undefined}
                        style={toneStyle(row.tone)}
                    >
                        {row.tail}
                    </span>
                {/if}
            {/if}
            {#if row.link !== undefined && row.link !== '' && onlink !== undefined}
                <button
                    type="button"
                    class="link"
                    title={row.linkTitle}
                    onclick={() => onlink(row.id)}
                >
                    {row.link}
                </button>
            {/if}
            {#if row.fold !== undefined && folder !== undefined}
                <span class="fold">{@render folder(row)}</span>
            {/if}
            {#if onaction !== undefined && row.actions !== undefined}
                {@const keep = kept?.(row)}
                <span class="acts">
                    {#each row.actions as action, spot (action.id)}
                        <button
                            type="button"
                            class="act"
                            class:kept={action.id === keep}
                            class:gone={short(here, spot)}
                            title={action.title}
                            disabled={action.disabled === true}
                            onclick={() => onaction(row.id, action.id)}
                        >
                            {action.label}
                        </button>
                    {/each}
                </span>
            {/if}
        </li>
    {/each}
</ul>

<style>
    .ticker {
        display: flex;
        flex-direction: column;
        gap: 2px;
        margin: 0;
        padding: 0;
        list-style: none;
    }

    li {
        display: flex;
        align-items: baseline;
        gap: 6px;
        min-width: 0;
        min-height: calc(18px * var(--text-scale, 1));
        font-size: var(--fs-xs);
        line-height: calc(14px * var(--text-scale, 1));
    }

    /* The box of a row's fold control, a square as high as the row, so the control stands on the
       line close after its words and the row keeps the height of a row without one. */
    .fold {
        --bare-box: calc(18px * var(--text-scale, 1));
        --tab-action-pad: 0px;
        --glyph-size: calc(14px * var(--text-scale, 1));

        display: flex;
        flex: 0 0 auto;
        align-self: center;
        align-items: center;
        height: var(--bare-box);
        margin-left: -4px;
    }

    .name {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font: inherit;
        font-weight: 400;
        color: var(--ink-txt, var(--ink));
    }

    /* A heading row's name is bold in the ink colour, in the row's own size and case, so it stands
       apart from a plain row and from a group's label of small accent capitals. */
    li.heading {
        margin-top: 4px;
    }

    li.heading .name {
        font-weight: 600;
    }

    /* A row under another is set in by a margin, which the row's clientWidth leaves out, so the
       room the reveal measures for its buttons is the row's own. */
    li.under {
        margin-left: 1.25em;
    }

    /* The words that date a row belong to the row's own control, so the whole line opens what the
       count names rather than only the count. */
    button.name .tail {
        font-weight: 400;
    }

    button.name {
        padding: 0;
        border: 0;
        background: none;
        text-align: left;
        cursor: pointer;
    }

    /* A row that keeps its tail whole cuts its name and detail instead. */
    button.name.whole {
        display: flex;
        gap: 0.5em;
    }

    .whole .words {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    button.name:hover,
    button.name:focus-visible {
        text-decoration: underline;
    }

    .tail {
        flex: 0 0 auto;
        color: var(--muted-txt, var(--muted));
    }

    /* The muted words after a name, such as the people a line names. */
    .detail {
        color: var(--muted-txt, var(--muted));
    }

    /* A detail beside its name, such as a file's path, breaks anywhere and gives way
       before the name, so in a narrow row a long one wraps and the name keeps its words. */
    li > .detail {
        flex-shrink: 8;
        min-width: 0;
        overflow-wrap: anywhere;
    }

    .tail.toned {
        color: var(--tone-txt);
        font-weight: 400;
    }

    /* The bold words a row opens with, in its tone where it has one. */
    .lead {
        font-weight: 600;
    }

    .lead.toned {
        color: var(--tone-txt);
    }

    /* A row's link: its words in the accent colour on one line, kept whole up to half the row while
       the name gives way first, then ending in an ellipsis; underlined under the pointer and with
       the focus. */
    .link {
        flex: 0 0 auto;
        min-width: 0;
        max-width: 50%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        padding: 0;
        border: 0;
        background: none;
        font: inherit;
        text-align: left;
        color: var(--accent-txt, var(--accent));
        cursor: pointer;
    }

    .link:hover,
    .link:focus-visible {
        text-decoration: underline;
    }

    /* The buttons of a row, in one box: what it holds is what the row is drawing. The box sits on
       the middle of the line rather than on its baseline, so a button coming onto the line leaves
       the row's height where it was and the board around it does not move. */
    .acts {
        display: flex;
        flex: 0 0 auto;
        align-self: center;
        align-items: baseline;
        gap: 6px;
    }

    /* A row's button is drawn as ToolButton.svelte's small text button, VS Code's: 11px words on a
       14px line with 6px beside, as high as the row (18px at the text scale), in the words the
       caller wrote. It is a button of this list's own and not a ToolButton, since the list reads
       its buttons by class to measure and reveal them and a ToolButton's wrapper would stand
       between. */
    .act {
        display: inline-flex;
        flex: 0 0 auto;
        align-items: center;
        box-sizing: border-box;
        height: calc(18px * var(--text-scale, 1));
        padding: 0 6px;
        border: 1px solid var(--line);
        border-radius: var(--input-radius);
        background: var(--panel);
        font: inherit;
        font-size: var(--fs-xs);
        font-weight: 400;
        line-height: calc(14px * var(--text-scale, 1));
        color: var(--muted-txt, var(--muted));
        cursor: pointer;
    }

    .reveal .act {
        opacity: 0;
        transition: opacity 120ms ease-out;
    }

    .reveal li.open .act,
    .reveal .act.kept {
        opacity: 1;
    }

    @media (hover: none) {
        .reveal .act {
            opacity: 1;
        }
    }

    @media (hover: hover) {
        /* A row draws its buttons at its own end, so they are in one place whatever the name's
           length. What the row is not drawing is not in the page at all: it takes no width, answers
           no press and holds no stop on the Tab path, a press at the end of a name reaches the
           name, and the row is the same box to the board around it open or not. */
        .reveal .acts {
            margin-left: auto;
        }

        .reveal .act:not(.kept) {
            display: none;
        }

        .reveal li.open .act {
            display: inline-flex;
        }

        /* The box reaches no further than the row whatever it holds, so nothing is drawn outside
           the row even in the frame before the row has measured its room. */
        .reveal li.open .acts {
            max-width: 100%;
            overflow: hidden;
        }

        /* A button an open row has no room for is neither drawn nor reached. */
        .reveal li.open .act.gone {
            display: none;
        }
    }

    /* A button the caller disabled is drawn dimmed whichever way its row reveals it. */
    .ticker .act:disabled,
    .reveal li.open .act:disabled {
        cursor: default;
        opacity: 0.5;
    }

    .act:not(:disabled):hover,
    .act:not(:disabled):focus-visible {
        color: var(--accent-txt, var(--accent));
        border-color: var(--accent-txt, var(--accent));
    }
</style>
