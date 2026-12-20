<script lang="ts">
    // Layer 3, view partial. The control of one option of a config file or of one field of a family
    // entry, drawn from its catalog spec: a checkbox for true or false (with a third state, unset,
    // for a field a record may lack), a number box held to its range, a text box for a text or a
    // scalar (with suggestions when the spec names a source), a text area, a choice or a multi-pick
    // over the list the spec names, a glyph picker, a hue or colour picker drawing the palette, a
    // place (PlaceControl.svelte), a path box, an inline list of items (InlineItems.svelte), and a
    // word block as four multi-picks (one of these words, none of them, a word with one of these
    // flags, none with one), the words from the list the spec names and the flags from that list's
    // flags, and for a secret its password box (SecretBox.svelte), held by the record's `service`.
    // It draws the rules of state/system/config/editors/fields.ts and offers.ts.
    //
    // The partial holds nothing: the value comes in as the field's typed value and every change
    // goes out as a call. A box hands on its text at each keystroke (`ontext`) and, when the caller
    // writes as the box is left, when Enter is pressed or the box loses the focus (`onsettle`); a
    // pick, a toggle or an item list hands on the field's new value (`onpick`), undefined for a
    // field taken out of its record. A caller that refused the box's text hands its words as
    // `invalid`, and every box drawn carries `aria-invalid` and the red border while they stand. A
    // caller that asks for it (`refusesForm`, as a card's field does) has a text box refuse a text
    // that breaks its field's form as it stands, typed or held: the box is marked and titled with
    // the sentence, the sentence is drawn under it at the box's width, the control carrying the
    // class `form-refused` meanwhile, and Enter and the loss of focus are not held.
    //
    // A checkbox draws its label as the words beside it, as a Settings row's help is drawn. A
    // caller that draws the field's name beside the control itself (`named`), as a card of fields
    // does in its column of names, has the box draw no words, the label kept as its accessible
    // name.
    //
    // A `list` field whose spec sets `empty` tells a key its record lacks from a list held empty:
    // the first draws the words Not set above its Add, the second the words Empty list and a Clear
    // that takes the key out (`onpick` with undefined), so a list emptied here can go back to not
    // set. A list with an item, a list whose spec does not set `empty` and a `parked` field draw no
    // such words.
    //
    // A value outside what the control offers is shown and marked: a Tag with the words that it is
    // not in the list beside a single value, and the same words after a multi-pick's chip. While
    // the list the control draws from is still being read the held value is shown as the one item,
    // with the sentence that the list is loading; a list that could not be read says so.
    //
    // A choice whose catalog `from` is the people registry alone (the key `self` of `local.yml`)
    // offers Add person, as a person field of a form does
    // (views/shared/forms/entry/edit/FieldControl.svelte): a typed name that is the display or the
    // key of no person of the people registries is written to the primary hub's people registry
    // (state/forms/new-entry.ts, `addPerson`), and the new key is picked. Its refusal is said under
    // the control; while its write is out the choice is not offered again, and a control gone
    // before it answers, or a control of a draft discarded before it answers (`discards`), picks
    // nothing.

    import Checkbox from '$lib/ui/forms/Checkbox.svelte';
    import GlyphSelect from '$lib/ui/forms/choice/GlyphSelect.svelte';
    import HueSelect from '$lib/ui/forms/choice/select/HueSelect.svelte';
    import MultiSelect from '$lib/ui/forms/choice/MultiSelect.svelte';
    import Select from '$lib/ui/forms/choice/Select.svelte';
    import SuggestInput from '$lib/ui/forms/choice/SuggestInput.svelte';
    import NumberInput from '$lib/ui/forms/NumberInput.svelte';
    import TextArea from '$lib/ui/forms/TextArea.svelte';
    import TextInput from '$lib/ui/forms/TextInput.svelte';
    import Tag from '$lib/ui/controls/Tag.svelte';
    import { t } from '$lib/state/shared/words/text';
    import {
        BLOCK_LISTS,
        blockIn,
        controlOf,
        fromBlock,
        fromPick,
        fromWords,
        numberRefusal,
        textFormRefusal,
        textOf,
        toggleOf,
        wordsOf,
        type BlockList,
        type CatalogEntry,
        type FieldValue
    } from '$lib/state/system/config/editors/fields';
    import {
        blockPool,
        hueOf,
        isStray,
        offerFor,
        poolOf,
        suggests
    } from '$lib/state/system/config/editors/offers';
    import type { Lists } from '$lib/state/system/config/editors/sources';
    import { addPerson, personToAdd, unlessReverted } from '$lib/state/forms/new-entry';
    import { entryChoices } from '$lib/state/forms/schema';
    import type { RegistryWord } from '$lib/state/shared/page/hubs';
    import { useState } from '$lib/state/client/use';
    import { said } from '$lib/views/shared/writes/said';
    import InlineItems from './InlineItems.svelte';
    import PlaceControl from './PlaceControl.svelte';
    import SecretBox from './SecretBox.svelte';

    const {
        fs: { primary },
        selectors: { registryCollections },
        writes: { newEntry }
    } = useState();

    /** The registry of the people, which a person picker's catalog `from` names. */
    const PEOPLE: RegistryWord = 'people';

    type Props = {
        spec: CatalogEntry;
        /** The field's typed value; undefined when the record does not hold it. */
        value: FieldValue | undefined;
        /** The control's accessible name, already translated by the view. */
        label: string;
        /** The caller draws the field's name beside the control, so a checkbox draws no words. */
        named?: boolean;
        lists: Lists;
        /** The other fields of the record, which some lists and checks read. */
        record?: Record<string, FieldValue>;
        /** Whether the field may be absent from its record. */
        optional?: boolean;
        /** The text a box shows while the caller holds text not yet sent, else the value's. */
        text?: string;
        /** Each keystroke of a box. */
        ontext?: (text: string) => void;
        /** Enter in a box, and a box left, with its text. */
        onsettle?: (text: string) => void;
        /** A pick, a toggle or a new list of items. */
        onpick: (value: FieldValue | undefined) => void;
        /** How many Discards the draft this control edits has had; none for a row with no draft. */
        discards?: number;
        /**
         * Why the caller refused the box's text, already translated, while its message stands: the
         * box is marked as refused. Undefined while nothing is refused.
         */
        invalid?: string;
        /** Whether a text box refuses a text that breaks its field's form, beside the box. */
        refusesForm?: boolean;
    };

    let {
        spec,
        value,
        label,
        named = false,
        lists,
        record = {},
        optional = false,
        text,
        ontext,
        onsettle,
        onpick,
        discards = 0,
        invalid,
        refusesForm = false
    }: Props = $props();

    const control = $derived(controlOf(spec));

    /**
     * Whether the choices are the people alone, so the pick offers Add person: the spec's one
     * source is the people registry, which a catalog source names by its registry word.
     */
    const picksPeople = $derived(
        control === 'choice' &&
            Array.isArray(spec.from) &&
            spec.from.length === 1 &&
            spec.from[0] === PEOPLE
    );
    /** Whether an Add person write of this control is out. */
    let adding = $state(false);
    /** Why the last Add person wrote nobody, or the empty text. */
    let unadded = $state('');
    /** Whether the control is still drawn, which a pick after an answer asks. */
    let drawn = true;
    $effect(() => () => {
        drawn = false;
    });

    /** The Add person choice the typed text makes, or null when the control offers none. */
    function addChoice(typed: string): { label: string; run: () => void } | null {
        if (adding) return null;
        const hub = primary() ?? '';
        const name = personToAdd(typed, entryChoices(registryCollections(PEOPLE), hub));
        if (name === '') return null;
        return { label: t('editor.add_person', name), run: () => void add(name) };
    }

    /** Write the person to the primary hub's people registry, then pick their key. */
    async function add(name: string): Promise<void> {
        adding = true;
        unadded = '';
        try {
            const write = unlessReverted(
                (one) => addPerson(one, registryCollections(PEOPLE), primary(), newEntry),
                () => discards
            );
            const done = await write(name);
            if (done.said !== '') unadded = done.said;
            else if (done.key !== '' && drawn) onpick(fromPick(spec, done.key, lists));
        } finally {
            adding = false;
        }
    }

    /** The text a box shows. */
    const boxText = $derived(text ?? textOf(value));

    /** The word a single-value picker holds. */
    const held = $derived(textOf(value));

    /** The words of the choice's empty item: the spec's own, else the unset words of a field. */
    const emptyWords = $derived.by(() => {
        if (typeof spec.empty === 'string') return spec.empty;
        return spec.empty === true || optional ? t('settings.unset') : undefined;
    });

    /** Whether this list tells a key its record lacks from a list held empty, as `empty` asks. */
    const tellsEmpty = $derived(control === 'list' && spec.empty !== undefined);

    /** Whether the record holds this list with no item. */
    const heldEmpty = $derived(tellsEmpty && Array.isArray(value) && value.length === 0);

    /** The words of such a list with no item: not set for an absent key, else an empty list. */
    const emptyListNote = $derived.by(() => {
        if (heldEmpty) return t('settings.list_empty');
        return tellsEmpty && value === undefined ? t('settings.unset') : undefined;
    });

    /** The list a choice or multi draws from. */
    const pool = $derived(poolOf(spec, record, lists));

    /** Whether the held word is outside the list, null while the list is not there yet. */
    const stray = $derived(isStray(spec, held, record, lists));

    /** The sentence under a control whose list is loading or could not be read. */
    const listNote = $derived.by(() => {
        if (control !== 'choice' && control !== 'multi') return '';
        if (pool.state === 'loading') return t('settings.list_loading');
        return pool.state === 'failed' ? t('settings.list_failed', pool.error) : '';
    });

    /**
     * The choices of a choice under the words and groups their sources give them: its list, or
     * while the list is not there the held word alone.
     */
    const choices = $derived(
        (pool.state === 'ready' ? pool.items : held === '' ? [] : [held]).map((id) => ({
            id,
            label: pool.labels.get(id) ?? id,
            group: pool.groups.get(id)
        }))
    );

    /** The choices of a multi: its list, and each held word the list lacks, marked. */
    const picks = $derived.by(() => {
        const words = wordsOf(value);
        if (pool.state !== 'ready') return words.map((id) => ({ id, label: id }));
        const marked = words
            .filter((word) => !pool.items.includes(word))
            .map((id) => ({ id, label: `${id} (${t('settings.not_in_list')})` }));
        return [...pool.items.map((id) => ({ id, label: id })), ...marked];
    });

    /** What the suggestion box offers for its text. */
    const offer = $derived(offerFor(spec, boxText, lists));
    const offerNote = $derived.by(() => {
        if (offer.note === 'loading') return t('settings.list_loading');
        return offer.note === 'failed' ? t('settings.list_failed', offer.error) : undefined;
    });

    /** The words refusing a number box's text as typed, or undefined while it passes. */
    const refusedWords = $derived.by(() => {
        const refusal = numberRefusal(spec, boxText);
        return refusal === null ? undefined : said(refusal);
    });

    /** The words refusing a text box's text that breaks its field's form, while they are asked. */
    const formWords = $derived.by(() => {
        const refusal = refusesForm && control === 'text' ? textFormRefusal(spec, boxText) : null;
        return refusal === null ? undefined : said(refusal);
    });

    /** The hue a hue or colour control shows chosen: the held one, or the held text when stray. */
    const hueHeld = $derived(hueOf(spec, held, lists) ?? held);

    /**
     * The multi-picks of a word block, one per list: its words, the caption drawn above it, and its
     * choices, the pool of the list and each held word the pool lacks, marked.
     */
    const blockLists = $derived.by(() => {
        const block = blockIn(value);
        const names: Record<BlockList, string> = {
            words: t('settings.block_words'),
            not_words: t('settings.block_not_words'),
            flags: t('settings.block_flags'),
            not_flags: t('settings.block_not_flags')
        };
        return BLOCK_LISTS.map((list: BlockList) => {
            const held = block[list] ?? [];
            const listPool = blockPool(spec, list, lists);
            const ready = listPool.state === 'ready';
            const marked = held
                .filter((word) => !ready || !listPool.items.includes(word))
                .map((id) => ({ id, label: ready ? `${id} (${t('settings.not_in_list')})` : id }));
            const offered = ready ? listPool.items.map((id) => ({ id, label: id })) : [];
            const named = t('settings.block_list', label, names[list]);
            return { list, held, named, caption: names[list], choices: [...offered, ...marked] };
        });
    });

    /** A text area is left: its text is the one to settle. */
    function areaLeft(event: FocusEvent): void {
        const field = event.target;
        if (field instanceof HTMLTextAreaElement) onsettle?.(field.value);
    }
</script>

<div class="control" class:form-refused={formWords !== undefined} data-control={control}>
    {#if control === 'toggle'}
        {#if optional}
            <Checkbox
                checked={toggleOf(value)}
                {label}
                bare={named}
                unset={t('settings.unset')}
                onchange={(next: boolean) => onpick(next)}
                onunset={() => onpick(undefined)}
            />
        {:else}
            <Checkbox
                checked={toggleOf(value) === true}
                {label}
                bare={named}
                onchange={(next: boolean) => onpick(next)}
            />
        {/if}
    {:else if control === 'number'}
        <NumberInput
            value={boxText}
            {label}
            refused={refusedWords}
            {invalid}
            oninput={(next: string) => ontext?.(next)}
            onenter={onsettle}
            onblur={onsettle}
        />
    {:else if control === 'long'}
        <div class="area" role="presentation" onfocusout={areaLeft}>
            <TextArea
                value={boxText}
                {label}
                {invalid}
                oninput={(next: string) => ontext?.(next)}
                grow={{ min: 2, max: 10 }}
            />
        </div>
    {:else if control === 'choice'}
        <Select
            value={held}
            {label}
            empty={emptyWords}
            {choices}
            onchange={(next: string) => onpick(fromPick(spec, next, lists))}
            extra={picksPeople ? addChoice : undefined}
            typing={t('editor.add_person_name')}
        />
        {#if stray === true}
            <Tag label={t('settings.not_in_list')} tone="amber" />
        {/if}
    {:else if control === 'secret'}
        <SecretBox
            {label}
            stored={value === true}
            service={typeof record.service === 'string' ? record.service : ''}
        />
    {:else if control === 'glyph'}
        <GlyphSelect
            value={held}
            {label}
            empty={emptyWords ?? t('settings.unset')}
            choices={lists.glyphs}
            onchange={(next: string) => onpick(fromPick(spec, next, lists))}
        />
        {#if stray === true}
            <Tag label={t('settings.not_in_list')} tone="amber" />
        {/if}
    {:else if control === 'hue' || control === 'colour'}
        <HueSelect
            value={hueHeld}
            {label}
            empty={emptyWords}
            hues={lists.hues}
            onchange={(next: string) => onpick(fromPick(spec, next, lists))}
        />
        {#if stray === true}
            <Tag label={t('settings.not_in_list')} tone="amber" />
        {/if}
    {:else if control === 'multi'}
        <MultiSelect
            values={wordsOf(value)}
            {label}
            choices={picks}
            search={t('editor.search')}
            remove={t('editor.remove')}
            removeGlyph={t('editor.remove_glyph')}
            none={t('editor.no_choices')}
            more={(count: number) => t('editor.more_choices', count)}
            onchange={(next: string[]) => onpick(fromWords(spec, value, next))}
        />
    {:else if control === 'words'}
        <div class="items">
            {#each blockLists as one (one.list)}
                <span class="caption">{one.caption}</span>
                <MultiSelect
                    values={one.held}
                    label={one.named}
                    choices={one.choices}
                    search={t('editor.search')}
                    remove={t('editor.remove')}
                    removeGlyph={t('editor.remove_glyph')}
                    none={t('editor.no_choices')}
                    more={(count: number) => t('editor.more_choices', count)}
                    onchange={(next: string[]) => onpick(fromBlock(value, one.list, next))}
                />
            {/each}
        </div>
    {:else if control === 'folder' || control === 'file'}
        <PlaceControl
            {spec}
            value={boxText}
            {label}
            {lists}
            {text}
            ontext={(next: string) => ontext?.(next)}
            {onsettle}
            {invalid}
        />
    {:else if control === 'list' || control === 'parked'}
        <InlineItems
            items={wordsOf(value)}
            numbers={spec.items === 'number'}
            place={spec.items === 'place' ? { spec, lists } : undefined}
            {label}
            note={emptyListNote}
            onclear={heldEmpty ? () => onpick(undefined) : undefined}
            onpick={(next: string[]) => onpick(next)}
        />
    {:else if suggests(spec)}
        <SuggestInput
            value={boxText}
            {label}
            suggestions={offer.items}
            note={offerNote}
            invalid={invalid ?? formWords}
            oninput={(next: string) => ontext?.(next)}
            onenter={onsettle}
            onblur={onsettle}
        />
    {:else}
        <TextInput
            value={boxText}
            {label}
            invalid={invalid ?? formWords}
            oninput={(next: string) => ontext?.(next)}
            onenter={onsettle}
            onblur={onsettle}
        />
    {/if}
    {#if formWords !== undefined}
        <span class="refused" role="status">{formWords}</span>
    {/if}
    {#if listNote !== ''}
        <p class="note">{listNote}</p>
    {/if}
    {#if unadded !== ''}
        <p class="note">{unadded}</p>
    {/if}
</div>

<style>
    /* The control is never wider than the row it sits in, so a card's field wraps its control
       under its name rather than past the card's edge. */
    .control {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
        min-width: 0;
        max-width: 100%;
    }

    .area {
        flex: 1 1 100%;
        min-width: 0;
        max-width: 720px;
    }

    .items {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 4px;
        min-width: 0;
    }

    .caption {
        margin-top: 4px;
        color: var(--muted-txt, var(--muted));
        font-size: var(--fs-sm);
    }

    .refused {
        contain: inline-size;
        flex: 1 0 100%;
        color: var(--c-red-txt);
        font-size: var(--fs-sm);
    }

    .note {
        flex: 1 0 100%;
        margin: 0;
        color: var(--muted-txt, var(--muted));
        font-size: var(--fs-sm);
    }
</style>
