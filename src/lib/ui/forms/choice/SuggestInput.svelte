<script lang="ts">
    // Layer 3, primitive. A text box that offers suggestions. The value is the text, whatever it
    // is: a suggestion is a help to typing and never a limit, so a name that is only the start of a
    // suggestion (`wallhaven-83` for `wallhaven-83do1o.jpg`) is a value as it stands. It is
    // bits-ui's Combobox, so the keys, the type-ahead and where the list is placed are bits-ui's,
    // and the list is drawn on the body through bits-ui's portal with the box the menus and the
    // icon dropdown use.
    //
    // It follows ui/forms/TextInput.svelte: the text comes in as a prop and every keystroke goes
    // out as a call, with Enter and the loss of focus as the moments a form writes in. Enter hands
    // on the text typed, unless the arrow keys moved the cursor to a suggestion, which Enter then
    // takes. A press on a suggestion hands it on as the text and the value at once, and keeps the
    // focus in the box so the loss of focus does not hand the earlier text on first. The box
    // carries the text boxes' editing menu (TextBoxMenu.svelte).
    //
    // The box's own input and key handlers are given to Combobox.Input, which runs them before
    // bits-ui's and stops at a handled Enter; set on the input itself they would replace bits-ui's,
    // and the list would stay closed after Enter however much is typed. The editing menu wraps the
    // combobox, not the input alone: bits-ui takes an input as the anchor of the nearest floating
    // layer, so an input inside the menu's root anchors the menu and leaves the list unplaced.
    //
    // A caller whose list is not there yet gives `note` instead of suggestions: the list then
    // holds that sentence, already translated, and nothing to pick. A caller that refuses the text
    // hands the words as `invalid`, as ui/forms/TextInput.svelte takes them: the box carries
    // `aria-invalid`, the red border of a refused field, and the words as its title.
    //
    // A long list of suggestions draws only the ones in view and a few past them
    // (ui/frame/list/VirtualRows.svelte), and every suggestion holding the text typed is listed and
    // reachable. The keys are bits-ui's and read the drawn suggestions, so the list keeps drawn the
    // ones a key can move to: the first and the last (Home, End) and the ten on either side of the
    // highlighted one (the arrows, and Page Up and Page Down, which bits-ui moves ten at a time).

    import type { Attachment } from 'svelte/attachments';
    import { Combobox } from 'bits-ui';
    import TextBoxMenu from '../../controls/text/TextBoxMenu.svelte';
    import { typedInto } from '../../controls/text/text-menu';
    import FloatingList from '../../frame/list/FloatingList.svelte';
    import VirtualRows from '../../frame/list/VirtualRows.svelte';
    import '../../theme/field.css';

    type Props = {
        value: string;
        /** The box's accessible name, already translated by the view. */
        label: string;
        oninput: (value: string) => void;
        /** Enter was pressed in the box, or a suggestion was taken, with the text. */
        onenter?: (value: string) => void;
        /** The box lost the focus, with its text. */
        onblur?: (value: string) => void;
        /** What the box offers; the ones holding the text typed are listed. */
        suggestions: string[];
        /** A sentence listed in place of the suggestions, for a list that is loading or failed. */
        note?: string;
        placeholder?: string;
        /** Why the text is refused, already translated; marks the box and is its title. */
        invalid?: string;
    };

    let { value, label, oninput, onenter, onblur, suggestions, note, placeholder, invalid }: Props =
        $props();

    /** How near the window's edges the list may be laid out. */
    const MARGIN = 8;

    /** How many suggestions bits-ui's Page Up and Page Down move the highlight by. */
    const PAGE_KEYS = 10;

    /** This list's mark on its box, which its rows find the box they scroll in by. */
    const mark = $props.id();

    /** The suggestion highlighted, which the keys move from; null while none is. */
    let lit: string | null = $state(null);

    let open = $state(false);
    let input: HTMLInputElement | null = $state(null);

    /** The combobox's own value, which this box never keeps: a taken suggestion is handed on. */
    let taken = $state('');

    /** Whether an arrow key moved the cursor since the last keystroke of text. */
    let arrowed = false;

    const listed = $derived.by(() => {
        const needle = value.trim().toLowerCase();
        return needle === ''
            ? suggestions
            : suggestions.filter((one) => one.toLowerCase().includes(needle));
    });

    const items = $derived(listed.map((one) => ({ value: one, label: one })));

    /** The suggestions kept drawn wherever the list is scrolled, by their place in it. */
    const kept = $derived.by(() => {
        const at = lit === null ? -1 : listed.indexOf(lit);
        const near =
            at < 0 ? [] : Array.from({ length: PAGE_KEYS * 2 + 1 }, (_, k) => at - PAGE_KEYS + k);
        return [0, listed.length - 1, ...near].filter((one) => one >= 0 && one < listed.length);
    });

    function typed(event: Event): void {
        arrowed = false;
        typedInto(event, oninput);
    }

    function keyed(event: KeyboardEvent): void {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') arrowed = true;
        if (event.key !== 'Enter' || event.isComposing || arrowed) return;
        event.preventDefault();
        open = false;
        const field = event.currentTarget;
        if (field instanceof HTMLInputElement) onenter?.(field.value);
    }

    function left(event: FocusEvent): void {
        const field = event.currentTarget;
        if (field instanceof HTMLInputElement) onblur?.(field.value);
    }

    function picked(next: string): void {
        arrowed = false;
        taken = '';
        if (next === '') return;
        oninput(next);
        onenter?.(next);
    }
</script>

<TextBoxMenu {label} box={() => input}>
    <Combobox.Root
        type="single"
        bind:value={taken}
        bind:open
        {items}
        inputValue={value}
        allowDeselect={false}
        onValueChange={picked}
    >
        <Combobox.Input oninput={typed} onkeydown={keyed}>
            {#snippet child({ props })}
                <input
                    {...props}
                    class="suggest oculus-field"
                    type="text"
                    autocomplete="off"
                    aria-label={label}
                    aria-invalid={invalid === undefined ? undefined : 'true'}
                    title={invalid}
                    {placeholder}
                    onblur={left}
                    onfocus={() => (open = true)}
                    bind:this={input}
                />
            {/snippet}
        </Combobox.Input>
        {#if listed.length > 0 || note !== undefined}
            <Combobox.Portal>
                <Combobox.Content collisionPadding={MARGIN} strategy="fixed">
                    {#snippet child({ wrapperProps, props })}
                        <div {...wrapperProps}>
                            <FloatingList {label} list={props} shape="field">
                                <Combobox.Viewport>
                                    {#snippet child({ props: viewport })}
                                        <div
                                            {...viewport}
                                            class="viewport"
                                            role="presentation"
                                            data-floating-scroll={mark}
                                            onmousedown={(event) => event.preventDefault()}
                                        >
                                            {#if note !== undefined}
                                                <div class="note">{note}</div>
                                            {/if}
                                            <VirtualRows
                                                tag="div"
                                                count={listed.length}
                                                key={(at: number) => listed[at]}
                                                scroller={`[data-floating-scroll="${mark}"]`}
                                                keep={kept}
                                            >
                                                {#snippet item(
                                                    at: number,
                                                    measured: Attachment<HTMLElement>
                                                )}
                                                    {@const one = listed[at]}
                                                    <Combobox.Item
                                                        value={one}
                                                        label={one}
                                                        onHighlight={() => (lit = one)}
                                                    >
                                                        {#snippet child({ props: entry })}
                                                            <div
                                                                {...entry}
                                                                class="item"
                                                                {@attach measured}
                                                            >
                                                                <span class="name">{one}</span>
                                                            </div>
                                                        {/snippet}
                                                    </Combobox.Item>
                                                {/snippet}
                                            </VirtualRows>
                                        </div>
                                    {/snippet}
                                </Combobox.Viewport>
                            </FloatingList>
                        </div>
                    {/snippet}
                </Combobox.Content>
            </Combobox.Portal>
        {/if}
    </Combobox.Root>
</TextBoxMenu>

<style>
    /* The width of TextInput.svelte, so the two kinds of box read as one kind. */
    .suggest {
        width: 100%;
        max-width: 40em;
        box-sizing: border-box;
    }

    /* The box that scrolls, as GlyphList.svelte's: bits-ui scrolls the item the keys reach into
       view only inside its viewport. */
    .viewport {
        display: flex;
        flex-direction: column;
        min-height: 0;
    }

    .viewport[data-select-viewport] {
        scrollbar-width: thin !important;
        scrollbar-color: var(--scroll-thumb) var(--scroll-track) !important;
    }

    .note {
        padding: 4px 6px;
        color: var(--muted-txt, var(--muted));
        font-size: var(--fs-sm);
    }

    .item[data-highlighted] {
        background: var(--chip);
    }

    .item[data-selected] {
        color: var(--accent-txt, var(--accent));
    }
</style>
