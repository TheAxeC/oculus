<script lang="ts">
    // Layer 3, partial of shell/keys/Palette.svelte. The rows of the search mode: each result with
    // what it is in words, its title with the matched letters marked, and its hint and trail. An
    // app's command whose `enablement` fails is drawn and cannot be chosen. Every result is listed,
    // a page drawn at a time (lists/files/PagedRows.svelte), so a palette holding every task of
    // every app draws only the rows in view.

    import PaletteRow from '$lib/shell/keys/PaletteRow.svelte';
    import PagedRows from '$lib/shell/keys/lists/files/PagedRows.svelte';
    import { kindWord, type PaletteItem, type PaletteMatch } from '$lib/state/workbench/palette';
    import { t } from '$lib/state/shared/words/text';

    type Props = {
        matches: PaletteMatch[];
        onpick: (item: PaletteItem) => void;
        /** Put the Command's selection on the row of this value. */
        onselect: (value: string) => void;
    };

    let { matches, onpick, onselect }: Props = $props();
</script>

<PagedRows rows={matches} value={(found: PaletteMatch) => found.item.id} {onselect}>
    {#snippet row(found: PaletteMatch)}
        <PaletteRow
            row={{
                value: found.item.id,
                kind: kindWord(found.item.kind, t),
                label: found.item.label,
                parts: found.title,
                hint: found.item.hint,
                trail: found.item.trail,
                disabled: found.item.disabled,
                pick: () => onpick(found.item)
            }}
        />
    {/snippet}
</PagedRows>
