<script lang="ts">
    // Layer 3, primitive. The one confirm dialog: a message, a confirm and a cancel, on the modal
    // ground ui/frame/Modal.svelte draws as an alert dialog. It holds nothing of its own, not even
    // whether it is asked; a caller draws it while it has something to ask and stops drawing it
    // when the answer has come back.
    //
    // The decision on git writes is that every write sits behind the token and a confirm,
    // and a confirm that is a second press of the same button is one the hand learns to press
    // twice. So it is a real dialog: modal, focus on the confirm, Escape cancels, Tab stays inside
    // it. A press on the ground behind it cancels too, which is the way out for a pointer. A
    // question raised by something other than the reader (an app's write or outside address) opens
    // with the keyboard on Cancel (`focus`), so a key meant for that app never confirms it. A
    // caller may give a box of its own (`option`, VS Code's "Do not ask me again"), whose state the
    // confirm hands to `onconfirm`, further buttons (`others`) between Cancel and the confirm, each
    // handing its place in the list to `onother`, and one button before Cancel (`discard`), the
    // answer that goes ahead without what the confirm keeps, as Don't Save is in a close question
    // over unsaved text, whose confirm is Save. A caller that asks for one choice among several
    // before the confirm gives a pick (`pick`), an optional snippet drawn above the buttons, which
    // the caller fills with ui/forms/choice/Select.svelte, so the choices are the options of one
    // select; the caller fills it because ui/forms sits above this folder in the import order. With
    // `focus` set to `pick`, the keyboard starts on the first control of the pick. A confirm that
    // cannot succeed is drawn disabled (`refused`), with the caller's words for why as the detail,
    // and the keyboard then starts on Cancel unless it starts on the pick. Drawn in a tab, it stays
    // in that tab, and one left open in a tab the pane hides takes the keyboard again when its tab
    // shows; the keyboard comes back to the control it was raised from when it goes, as the ground
    // says.

    import type { Snippet } from 'svelte';
    import Modal from '../../frame/Modal.svelte';
    import { focusFirstQuietly } from '../../frame/quiet-focus';

    type Props = {
        /** What is about to happen, in the caller's own words, already translated. */
        message: string;
        /** The confirming control's words, already translated. */
        confirm: string;
        /** The cancelling control's words, already translated. */
        cancel: string;
        onconfirm: (checked: boolean) => void;
        oncancel: () => void;
        /**
         * The words of further buttons, already translated, drawn between Cancel and the confirm.
         */
        others?: readonly string[];
        /** The button of `others` that was pressed, by its place in the list. */
        onother?: (index: number) => void;
        /** The words of a button drawn before Cancel, already translated; none draws none. */
        discard?: string;
        ondiscard?: () => void;
        /** The words of a box under the message; none draws no box. */
        option?: string;
        /**
         * The words under the message: the branch, the count, everything an app sends, whatever
         * names what is being acted on. However long, they are whole: they scroll between the
         * message and the buttons, and a screen reader is given them as the dialog's description.
         */
        detail?: string;
        /** Where the dialog stands, as ui/frame/Modal.svelte takes it; `dialog` unless given. */
        level?: 'dialog' | 'tray' | 'palette' | 'sheet';
        /**
         * The control that holds the keyboard when the dialog opens: the confirm unless given,
         * Cancel, or the first control of `pick`.
         */
        focus?: 'confirm' | 'cancel' | 'pick';
        /** Draw the confirm disabled, for an answer that cannot succeed now. */
        refused?: boolean;
        /** The caller's pick, drawn above the buttons; none draws none. */
        pick?: Snippet;
    };

    let {
        message,
        confirm,
        cancel,
        onconfirm,
        oncancel,
        others = [],
        onother,
        discard = '',
        ondiscard,
        detail = '',
        option = '',
        level = 'dialog',
        focus = 'confirm',
        refused = false,
        pick
    }: Props = $props();

    /** The detail's id, which the dialog names as its description. */
    const detailId = $props.id();

    let yes: HTMLButtonElement | undefined = $state();
    let no: HTMLButtonElement | undefined = $state();
    let held: HTMLDivElement | undefined = $state();
    let checked = $state(false);

    /** Put the keyboard where `focus` asks: the pick's first control, Cancel or the confirm. */
    function opened(): void {
        if (focus === 'pick' && held !== undefined) {
            focusFirstQuietly(held);
            return;
        }
        (focus === 'cancel' || refused ? no : yes)?.focus();
    }
</script>

<Modal alert {level} onclose={oncancel} onopen={opened}>
    {#snippet children(props)}
        <div
            {...props}
            class="box"
            aria-label={message}
            aria-describedby={detail === '' ? undefined : detailId}
        >
            <p class="message">{message}</p>
            {#if detail !== ''}
                <p class="detail" id={detailId}>{detail}</p>
            {/if}
            {#if option !== ''}
                <label class="option"><input type="checkbox" bind:checked />{option}</label>
            {/if}
            {#if pick !== undefined}
                <div class="pick" bind:this={held}>
                    {@render pick()}
                </div>
            {/if}
            <div class="row">
                {#if discard !== ''}
                    <button type="button" class="discard" onclick={() => ondiscard?.()}
                        >{discard}</button
                    >
                {/if}
                <button type="button" class="cancel" bind:this={no} onclick={oncancel}
                    >{cancel}</button
                >
                {#each others as other, index (index)}
                    <button type="button" class="other" onclick={() => onother?.(index)}
                        >{other}</button
                    >
                {/each}
                <button
                    type="button"
                    class="yes"
                    bind:this={yes}
                    disabled={refused}
                    onclick={() => onconfirm(checked)}>{confirm}</button
                >
            </div>
        </div>
    {/snippet}
</Modal>

<style>
    .box {
        position: relative;
        max-width: 30rem;
        max-height: 100%;
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 14px 16px;
        border: 1px solid var(--line);
        border-radius: var(--radius-sm);
        background: var(--panel);
        color: var(--ink-txt, var(--ink));
        box-shadow: var(--shadow);
    }

    /* The box floats over a pane and holds the question, so it keeps more of its colour than the
       pane does. */
    :global(body.wall) .box {
        background: color-mix(in srgb, var(--panel) var(--wall-popover), transparent);
        backdrop-filter: blur(var(--wall-blur));
    }

    .message {
        margin: 0;
        font-size: var(--fs-md);
    }

    /* A detail of any length, such as every name a move or a delete asks about or all an app
       writes, scrolls inside the box, which the ground keeps on screen. Its spaces and lines are
       drawn as they are. */
    .detail {
        min-height: 0;
        overflow-y: auto;
        margin: 0;
        color: var(--muted-txt, var(--muted));
        font-size: var(--fs-xs);
        white-space: pre-wrap;
        overflow-wrap: anywhere;
    }

    .option {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: var(--fs-sm);
    }

    .pick {
        display: flex;
    }

    .row {
        display: flex;
        justify-content: flex-end;
        gap: 8px;
        margin-top: 4px;
    }

    .row button {
        padding: 3px 10px;
        border: 1px solid var(--line);
        border-radius: var(--radius-sm);
        background: var(--chip);
        color: var(--ink-txt, var(--ink));
        font: inherit;
        font-size: var(--fs-sm);
        cursor: pointer;
    }

    .row .yes {
        border-color: var(--accent);
        color: var(--accent-txt, var(--accent));
    }

    .row button:disabled {
        opacity: 0.5;
        cursor: default;
    }

    .row button:focus-visible {
        outline: 1px solid var(--accent);
        outline-offset: -1px;
    }
</style>
