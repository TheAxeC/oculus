<script lang="ts">
    // Layer 3, view partial. The control of a place, a workspace folder and a path inside it
    // (state/system/config/editors/place.ts): of a Settings row whose value is a place
    // (settings/Control.svelte), of a place field of a card (FieldControl.svelte) and of each item
    // of a list of places (InlineItems.svelte). It draws a pick of the workspace's folders, a path
    // box suggesting the entries of the folder typed so far, and in the app a Choose that opens the
    // panel of POST /api/folders/pick, for a folder or for one file as the spec's control says. A
    // pick of the panel outside every folder of the workspace fills in nothing and says so under
    // the control. A spec that takes the empty value (`empty:`) draws a None first in the pick,
    // which writes the empty value.
    //
    // The control holds the place as one text, the folder's name and the path after it, which the
    // caller reads back whole (editors/fields.ts, `commitValue`, and a card's `fromText`): a
    // keystroke in the path box hands that text on (`ontext`), Enter and the loss of focus hand it
    // to be held (`onsettle`), and a pick of a folder or a panel's pick hands it on and has it held
    // at once. A value written with no folder, oculus's own default, is shown as the place it comes
    // to in the scope's hub; a card hands its text of the place (`value`), read by `cardHeld`.

    import { offerFor } from '$lib/state/system/config/editors/offers';
    import {
        cardHeld,
        heldPlace,
        placeText,
        textPlace,
        type PlaceValue
    } from '$lib/state/system/config/editors/place';
    import type { CatalogEntry } from '$lib/state/system/config/editors/fields';
    import type { Lists } from '$lib/state/system/config/editors/sources';
    import { message } from '$lib/state/system/config/messages';
    import { choosePlace } from '$lib/state/system/config/editors/place-choose';
    import { t } from '$lib/state/shared/words/text';
    import { useState } from '$lib/state/client/use';
    import Select from '$lib/ui/forms/choice/Select.svelte';
    import SuggestInput from '$lib/ui/forms/choice/SuggestInput.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import { said } from '$lib/views/shared/writes/said';

    type Props = {
        spec: CatalogEntry;
        /** The value in force, as the file holds it. */
        held?: unknown;
        /** A card's text of the place, which stands for the value in force when given. */
        value?: string;
        /** The row's name, already translated. */
        label: string;
        lists: Lists;
        /** The text being typed, or undefined while the control shows the value. */
        text?: string | undefined;
        ontext: (next: string) => void;
        onsettle?: (next: string) => unknown;
        /** Why the writer refused the value, already worded. */
        invalid?: string | undefined;
    };

    let { spec, held, value, label, lists, text, ontext, onsettle, invalid }: Props = $props();

    const client = useState();
    const {
        writes: { postCommand }
    } = client;

    /** Whether the page runs in the app, where the panel opens as a sheet. */
    const app = client.desktop !== undefined;

    /** The place shown: the one typed, else the value in force, else none. */
    const shown = $derived.by((): PlaceValue => {
        if (text !== undefined) return textPlace(text);
        const inForce = value === undefined ? held : cardHeld(value, lists);
        return heldPlace(inForce, lists.places?.hub ?? null) ?? { root: '', path: '' };
    });

    const folders = $derived(lists.places?.folders ?? []);

    const choices = $derived(folders.map((one) => ({ id: one.key, label: one.key })));

    /** The text of a place of this folder and path; with no folder, the path alone after a `/`. */
    function joined(root: string, path: string): string {
        return root === '' ? (path === '' ? '' : `/${path}`) : placeText({ root, path });
    }

    /** The path box's suggestions: the entries of the folder typed so far, as paths inside it. */
    const offer = $derived(offerFor(spec, joined(shown.root, shown.path), lists));
    const suggestions = $derived(
        shown.root === ''
            ? []
            : offer.items
                  .filter((one) => one.startsWith(`${shown.root}/`))
                  .map((one) => one.slice(shown.root.length + 1))
    );
    const note = $derived.by(() => {
        if (offer.note === 'loading') return t('settings.list_loading');
        return offer.note === 'failed' ? t('settings.list_failed', offer.error) : undefined;
    });

    /** Why the last panel pick filled in nothing, worded, until the next change. */
    let refused = $state<string | undefined>(undefined);

    /** Hand on a whole place and have it held. */
    function put(next: string): void {
        refused = undefined;
        ontext(next);
        onsettle?.(next);
    }

    function pickFolder(root: string): void {
        put(root === '' ? '' : joined(root, shown.root === root ? shown.path : ''));
    }

    function typePath(path: string): void {
        refused = undefined;
        ontext(joined(shown.root, path));
    }

    async function choose(): Promise<void> {
        refused = undefined;
        const chosen = await choosePlace(postCommand, folders, shown, spec.control === 'file');
        if (chosen === null) return;
        if ('line' in chosen) refused = chosen.line;
        else if ('outside' in chosen) refused = said(message('outsideFolders'));
        else put(placeText(chosen.place));
    }
</script>

<div class="place" data-place-control>
    <div class="line">
        <span class="folder">
            <Select
                value={shown.root}
                label={t('settings.place_folder', label)}
                {...spec.empty === undefined ? {} : { empty: t('settings.place_none') }}
                {choices}
                onchange={pickFolder}
            />
        </span>
        <span class="path">
            <SuggestInput
                value={shown.path}
                label={t('settings.place_path', label)}
                {suggestions}
                {note}
                invalid={invalid ?? refused}
                oninput={typePath}
                onenter={(path: string) => onsettle?.(joined(shown.root, path))}
                onblur={(path: string) => onsettle?.(joined(shown.root, path))}
            />
        </span>
        {#if app}
            <ToolButton
                label={t('settings.place_choose')}
                title={t('settings.place_choose_tip')}
                onclick={() => void choose()}
            />
        {/if}
    </div>
    {#if refused !== undefined}
        <span class="refused" role="status">{refused}</span>
    {/if}
</div>

<style>
    .place {
        display: flex;
        flex-direction: column;
        gap: 4px;
    }

    .line {
        display: flex;
        align-items: center;
        gap: 6px;
    }

    .folder {
        flex: 0 0 auto;
        max-width: 40%;
    }

    .path {
        flex: 1 1 auto;
        min-width: 0;
    }

    .refused {
        color: var(--c-red-txt);
        font-size: var(--fs-sm);
    }
</style>
