<script lang="ts">
    // Layer 3, shared view. One finding drawn as a line among the rows of the view it sits in: a
    // record's page and the Career pane (FindingsSection.svelte beside it), a setting's row and the
    // scope bar in Settings, an app's row in Apps, the top of a collection's view and a slide's
    // tile in Present. It takes its text size and its line from the place that holds it, so it
    // reads as one of that view's rows, and is one line: a small warning glyph in the error colour
    // (`glyph`, which a section that is already headed by one leaves out), the message in the ink
    // colour, or in the muted colour where the view's secondary lines are muted (`quiet`), cut
    // with an ellipsis at the line's end and whole on hover, then the place as a link in the
    // accent colour that opens the file at the finding's line (open-finding.ts), then the mute
    // control (MuteFinding.svelte) at the line's end, which a finding the page's list does not
    // hold, handed as its words alone, does not draw. A finding whose file no served root holds
    // draws its place as muted words; one with no file, or a place that names its file already
    // (`place` off), draws none. Where the view draws its rows' buttons only under the pointer or
    // the focus, the line does too (`reveal`), and on a device with no hover it draws them always.

    import Glyph from '$lib/ui/display/Glyph.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import MuteFinding from './MuteFinding.svelte';
    import { openFinding } from './open-finding';
    import { t } from '$lib/state/shared/words/text';
    import { useState } from '$lib/state/client/use';
    import type { FindingRow } from '$lib/state/system/findings/findings.svelte';

    const client = useState();

    /**
     * What the line draws of a finding: a row of the page's list, or, for a finding the list does
     * not hold, its words alone, which draw no mute control.
     */
    type LineRow = Pick<FindingRow, 'id' | 'message' | 'place' | 'file' | 'opens'> &
        Partial<Pick<FindingRow, 'signature' | 'muted'>>;

    type Props = {
        row: LineRow;
        /** Draw the warning glyph before the message. */
        glyph?: boolean;
        /** Draw the message in the muted colour, as the view's secondary lines are. */
        quiet?: boolean;
        /** Draw the mute control only while the line is under the pointer or holds the focus. */
        reveal?: boolean;
        /** Draw the finding's place after the message. */
        place?: boolean;
    };

    let { row, glyph = true, quiet = false, reveal = false, place = true }: Props = $props();

    /** The message's words, whose whole text is its hover words once it is found cut. */
    let words = $state<HTMLElement | null>(null);
    let cut = $state(false);

    /** Whether the message is cut, read as the pointer or the focus arrives. */
    function measure(): void {
        cut = words !== null && words.scrollWidth > words.clientWidth;
    }
</script>

<span
    class="line"
    class:reveal
    role="group"
    data-finding={row.id}
    onpointerenter={measure}
    onfocusin={measure}
>
    {#if glyph}
        <span class="mark"><Glyph name="warn" /></span>
    {/if}
    <span class="message" class:quiet bind:this={words} title={cut ? row.message : undefined}
        >{row.message}</span
    >
    {#if place && row.place !== ''}
        {#if row.opens === null}
            <span class="where" title={row.file}>{row.place}</span>
        {:else}
            <span class="link">
                <ToolButton
                    plain
                    cut
                    label={row.place}
                    title={t('audit.open_place_tip', row.file)}
                    onclick={() => openFinding(client, row)}
                />
            </span>
        {/if}
    {/if}
    {#if row.signature !== undefined}
        <span class="mute">
            <MuteFinding row={{ signature: row.signature, muted: row.muted === true }} />
        </span>
    {/if}
</span>

<style>
    /* One line in the size and the line of the place that holds it. */
    .line {
        display: flex;
        align-items: center;
        gap: 6px;
        min-width: 0;
    }

    /* The warning glyph, small, in the error colour. */
    .mark {
        --glyph-size: calc(12px * var(--text-scale, 1));

        display: inline-flex;
        flex: none;
        color: var(--c-red-txt);
    }

    .message {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        color: var(--ink-txt, var(--ink));
    }

    .message.quiet {
        color: var(--muted-txt, var(--muted));
    }

    /* The place keeps its words up to half the line while the message gives way first, then ends
       in an ellipsis. */
    .link,
    .where {
        display: inline-flex;
        flex: 0 0 auto;
        min-width: 0;
        max-width: 50%;
        white-space: nowrap;
    }

    .link {
        color: var(--accent-txt, var(--accent));
    }

    .link:hover,
    .link:focus-within {
        text-decoration: underline;
    }

    .where {
        overflow: hidden;
        text-overflow: ellipsis;
        color: var(--muted-txt, var(--muted));
    }

    .mute {
        display: inline-flex;
        flex: none;
        margin-left: auto;
    }

    /* The control alone is hidden at rest: a refused mute's sentence beside it stays in view. It
       stays in the Tab path, so the focus reaching it draws it. */
    .reveal .mute :global(button) {
        opacity: 0;
    }

    .reveal:hover .mute :global(button),
    .reveal:focus-within .mute :global(button) {
        opacity: 1;
    }

    @media (hover: none) {
        .reveal .mute :global(button) {
            opacity: 1;
        }
    }
</style>
