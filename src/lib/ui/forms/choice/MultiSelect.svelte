<script lang="ts">
    // Layer 3, primitive. Several of a list of choices: the chosen ones as chips that remove
    // themselves, a box that filters the rest, and the keyboard through them. It is the control the
    // relation fields need, where the list is a registry of a hundred keys the filter narrows.
    //
    // `free` is what tells a field of names from a field of keys: with it, what is typed is a
    // choice of its own, which is how `waiting-on` takes a person the registries do not hold. It is
    // offered while nothing matches.
    //
    // `same` is the caller's rule for a field of free words offered the words in use: when two
    // words are one. With it, what is typed is offered whatever matches, first among the choices
    // and in the words of the choice it is the same as, so Enter takes it unless the arrow keys
    // moved, and a word the field holds is neither offered nor taken again (choices.ts `wordRows`).
    //
    // `extra` is one more choice the caller makes of what is typed, drawn after the matches and
    // taken with Enter when no match is at the cursor: a person picker's Add person. What it does
    // is the caller's; the box is emptied before it runs.
    //
    // A choice with a `glyph` draws it before its words, on its button and on its chip, so a field
    // whose choices have a kind (the resources of a project) shows the kind on both. A choice with
    // a `hub`, a record of a hub other than the record's own, draws that hub's key as a chip after
    // its words, on its button and on its chip, so two hubs' records of one name are told apart.
    // The choice at the cursor is drawn active only while the filter box has focus, since the
    // cursor is the keyboard's and a box nobody is typing in has no choice to take with Enter.
    //
    // The filter box carries the text boxes' editing menu (TextBoxMenu.svelte).
    //
    // Every match is drawn, in a box no taller than `--line-rows-height` on the caller, 240px when
    // the caller sets none, as LineRows.svelte's is, which scrolls past that. The keyboard goes
    // through the matches by the arrow keys in the filter box, which bring the choice at the cursor
    // into view, and Tab goes from the filter box past all of them, so a long list puts no presses
    // between two fields.

    import { tick } from 'svelte';
    import Glyph from '../../display/Glyph.svelte';
    import '../../theme/field.css';
    import TextBoxMenu from '../../controls/text/TextBoxMenu.svelte';
    import Chip from '../../controls/Chip.svelte';
    import Tag from '../../controls/Tag.svelte';
    import ToolButton from '../../controls/tool-button/ToolButton.svelte';
    import { matchesOf, wordRows } from './choices';

    type Choice = { id: string; label: string; glyph?: string; hub?: string };

    /** A choice the caller makes of the typed text: its words and what pressing it does. */
    type Extra = { label: string; run: () => void };

    type Props = {
        values: string[];
        /** The control's accessible name, already translated by the view. */
        label: string;
        choices: Choice[];
        onchange: (values: string[]) => void;
        /** The filter box's placeholder, which is also its accessible name. Already translated. */
        search: string;
        /** The tooltip on a chosen item, saying that clicking it removes it. Already translated. */
        remove: string;
        /** A name in `glyphs:` for the remove control. */
        removeGlyph: string;
        /** Take what is typed as a value of its own, for a field of free text. */
        free?: boolean;
        /** When two words are the same, for a field of free words offered the words in use. */
        same?: (left: string, right: string) => boolean;
        /** What to say when the filter matches nothing. Already translated. */
        none: string;
        /** The choice the caller makes of the typed text, or null for none. */
        extra?: (typed: string) => Extra | null;
    };

    let {
        values,
        label,
        choices,
        onchange,
        search,
        remove,
        removeGlyph,
        free = false,
        same,
        none,
        extra
    }: Props = $props();

    let typed = $state('');
    /** The row the arrow keys moved the cursor to, or null while they have not moved it. */
    let moved = $state<number | null>(null);
    /** Whether the filter box has focus. */
    let focused = $state(false);
    let box: HTMLInputElement | null = $state(null);
    /** The box the matches are drawn in. */
    let list: HTMLElement | null = $state(null);

    /** The choices drawn for what is typed, and the one the cursor starts on. */
    const listed = $derived.by((): { rows: Choice[]; start: number } => {
        if (same !== undefined) return wordRows(choices, values, typed, same);
        const left = choices.filter((choice) => !values.includes(choice.id));
        return { rows: matchesOf(left, typed), start: 0 };
    });
    const matches = $derived(listed.rows);
    /** The place of the choice at the cursor, -1 for none. */
    const at = $derived(moved ?? listed.start);
    /** The caller's choice for what is typed now. */
    const offered = $derived(extra?.(typed) ?? null);

    /** Whether the field holds a word, by the caller's rule where it gives one. */
    function holds(word: string): boolean {
        return values.some((held) => held === word || same?.(held, word) === true);
    }

    /** Scroll the least that shows the choice at the cursor, once its matches are drawn. */
    async function follow(): Promise<void> {
        await tick();
        list?.querySelector(`[data-choice="${String(at)}"]`)?.scrollIntoView({ block: 'nearest' });
    }

    function add(id: string): void {
        if (id === '' || holds(id)) return;
        typed = '';
        moved = null;
        onchange([...values, id]);
    }

    /** Run the caller's choice with the box emptied. */
    function take(choice: Extra): void {
        typed = '';
        moved = null;
        choice.run();
    }

    function drop(id: string): void {
        onchange(values.filter((held) => held !== id));
    }

    /** The words a chosen value is shown by, or the value itself when it names no choice. */
    function wordsOf(id: string): string {
        return choices.find((choice) => choice.id === id)?.label ?? id;
    }

    /** The glyph of a chosen value's choice, or undefined when it names no choice or has none. */
    function glyphOf(id: string): string | undefined {
        return choices.find((choice) => choice.id === id)?.glyph;
    }

    /** The hub of a chosen value's choice, or undefined when it names none or is of the own hub. */
    function hubOf(id: string): string | undefined {
        return choices.find((choice) => choice.id === id)?.hub;
    }

    function keys(event: KeyboardEvent): void {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            const count = matches.length;
            if (count === 0) return;
            // From no choice, down goes to the first and up to the last.
            if (event.key === 'ArrowDown') moved = (at + 1) % count;
            else moved = (Math.max(at, 0) - 1 + count) % count;
            void follow();
            return;
        }
        if (event.key === 'Enter') {
            event.preventDefault();
            const choice = at < 0 ? undefined : matches.at(at);
            if (choice !== undefined) add(choice.id);
            else if (offered !== null) take(offered);
            else if (free) add(typed.trim());
            void follow();
            return;
        }
        if (event.key === 'Escape') {
            event.preventDefault();
            typed = '';
            moved = null;
            void follow();
        }
    }

    function changed(event: Event): void {
        const field = event.currentTarget;
        if (field instanceof HTMLInputElement) {
            typed = field.value;
            moved = null;
            void follow();
        }
    }
</script>

<div class="multi" role="group" aria-label={label}>
    {#if values.length > 0}
        <div class="chosen">
            {#each values as value (value)}
                {@const kind = glyphOf(value)}
                {@const hub = hubOf(value)}
                {#if kind === undefined && hub === undefined}
                    <ToolButton
                        label={wordsOf(value)}
                        glyph={removeGlyph}
                        title={remove}
                        onclick={() => drop(value)}
                    />
                {:else}
                    <ToolButton
                        label={wordsOf(value)}
                        glyph={removeGlyph}
                        title={remove}
                        onclick={() => drop(value)}
                    >
                        {#if kind !== undefined}
                            <Glyph name={kind} />
                        {/if}
                        {wordsOf(value)}
                        {#if hub !== undefined}
                            <Chip label={hub} />
                        {/if}
                    </ToolButton>
                {/if}
            {/each}
        </div>
    {/if}
    <TextBoxMenu label={search} box={() => box}>
        <input
            class="oculus-field"
            type="search"
            value={typed}
            placeholder={search}
            aria-label={search}
            oninput={changed}
            onkeydown={keys}
            onfocusin={() => (focused = true)}
            onfocusout={() => (focused = false)}
            bind:this={box}
        />
    </TextBoxMenu>
    <div class="choices" tabindex="-1" bind:this={list}>
        {#each matches as choice, index (choice.id)}
            {#if choice.hub === undefined}
                <ToolButton
                    label={choice.label}
                    glyph={choice.glyph}
                    active={focused && index === at}
                    onclick={() => add(choice.id)}
                    title={choice.id}
                    tabindex={-1}
                    data={{ choice: String(index) }}
                />
            {:else}
                <ToolButton
                    label={choice.label}
                    active={focused && index === at}
                    onclick={() => add(choice.id)}
                    title={choice.id}
                    tabindex={-1}
                    data={{ choice: String(index) }}
                >
                    {#if choice.glyph !== undefined}
                        <Glyph name={choice.glyph} />
                    {/if}
                    {choice.label}
                    <Chip label={choice.hub} />
                </ToolButton>
            {/if}
        {/each}
        {#if offered !== null}
            <ToolButton
                label={offered.label}
                active={focused && matches.length === 0}
                onclick={() => take(offered)}
            />
        {/if}
        {#if matches.length === 0 && offered === null}
            {#if free && same === undefined && typed.trim() !== ''}
                <ToolButton
                    label={typed.trim()}
                    active={focused}
                    onclick={() => add(typed.trim())}
                />
            {:else}
                <Tag label={none} />
            {/if}
        {/if}
    </div>
</div>

<style>
    .multi {
        display: flex;
        flex-direction: column;
        gap: 4px;
        min-width: 0;
    }

    .chosen,
    .choices {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 4px;
    }

    .choices {
        max-height: var(--line-rows-height, 240px);
        overflow: auto;
    }
</style>
