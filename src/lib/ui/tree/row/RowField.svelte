<script lang="ts">
    // Layer 3, primitive. A text box that stays on a tree row's line, such as a box on a section's
    // heading, drawn as the box a row holds while its name is typed (NameField.svelte beside it):
    // the row's height less its inset, the line fill and the tree's font in the interface face, so
    // it sits inside the heading's band. Unlike that box it is part of the row for as long as the
    // row is drawn, so it takes no focus when it is drawn and selects nothing, and its border takes
    // the accent only while it holds the focus.
    //
    // It holds nothing of its own: the value comes in as a prop and every keystroke goes out as a
    // call. Enter outside an input method's composition and the loss of focus are each handed on
    // with the text. Each key typed in the box is kept from the tree around it, whose arrow keys
    // and type-ahead would otherwise take them. A right-click on the box opens the text boxes'
    // editing menu (TextBoxMenu.svelte), as a TextInput's does.

    import TextBoxMenu from '../../controls/text/TextBoxMenu.svelte';
    import { typedInto } from '../../controls/text/text-menu';

    type Props = {
        value: string;
        /** The box's accessible name, already translated. */
        label: string;
        placeholder?: string;
        /** The keypad a touch screen offers, for a box holding a number. */
        inputmode?: 'decimal';
        oninput: (value: string) => void;
        /** Enter was pressed in the box, with its text. */
        onenter: (value: string) => void;
        /** The box lost the focus, with its text. */
        onblur?: (value: string) => void;
    };

    let { value, label, placeholder, inputmode, oninput, onenter, onblur }: Props = $props();

    let box: HTMLInputElement | undefined = $state();

    function keys(event: KeyboardEvent): void {
        event.stopPropagation();
        if (event.key !== 'Enter' || event.isComposing) return;
        event.preventDefault();
        onenter(box?.value ?? '');
    }
</script>

<span class="row-field">
    <TextBoxMenu {label} box={() => box ?? null}>
        <input
            class="field"
            type="text"
            autocomplete="off"
            spellcheck="false"
            {value}
            {placeholder}
            {inputmode}
            aria-label={label}
            oninput={(event) => typedInto(event, oninput)}
            onkeydown={keys}
            onblur={() => onblur?.(box?.value ?? '')}
            bind:this={box}
        />
    </TextBoxMenu>
</span>

<style>
    .row-field {
        display: inline-flex;
        flex: 1 1 auto;
        min-width: 0;
    }

    .field {
        width: 100%;
        box-sizing: border-box;
        min-width: 0;
        height: calc(var(--tree-row) * var(--text-scale, 1) - 4px);
        border: 1px solid var(--line);
        border-radius: var(--radius-sm);
        background: var(--chip);
        color: var(--ink-txt, var(--ink));
        font-family: var(--font-ui);
        font-size: calc(var(--tree-font) * var(--text-scale, 1));
        font-weight: normal;
        text-transform: none;
        padding: 0 4px;
    }

    .field::placeholder {
        color: var(--muted-txt, var(--muted));
    }

    .field:focus-visible {
        outline: none;
        border-color: var(--accent);
    }
</style>
