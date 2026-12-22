<script lang="ts">
    // Layer 3, partial of shell/keys/Palette.svelte. The rows of the file mode: the files whose
    // name or path the query matches, or with nothing typed the files open in tabs. Each row names
    // the file with the letters the query matched marked, its folder as the hint, and the key of
    // its root after it when more than one root holds files. A press opens the file in the view
    // that can show it, as a kept tab that takes the keyboard. Under the rows the list says what is
    // missing from it: that the names are still being read, under the rows found so far, or why
    // they did not come (whatever is typed, below the open files when nothing is), that the matcher
    // has not answered yet, that no file matches the query, and which roots are listed in part.
    // Between keystrokes the rows of the matcher's last answer stay, and so does its no-match
    // sentence, until the newest query is answered; before the matcher has answered a query the
    // open files stay, so the first key changes the rows drawn in place, as every later key does.
    //
    // Every file the query matches is listed; the list draws a page of them at a time
    // (lists/files/PagedRows.svelte says how).

    import PaletteRow from '$lib/shell/keys/PaletteRow.svelte';
    import PagedRows from '$lib/shell/keys/lists/files/PagedRows.svelte';
    import type { FileNames } from '$lib/shell/keys/lists/files/file-names.svelte';
    import { fileValue, type FileEntry, type FileMatch } from '$lib/state/workbench/palette';
    import { t } from '$lib/state/shared/words/text';
    import { useState } from '$lib/state/client/use';

    const { paletteSource, float } = useState();

    type Props = {
        /** The rows to draw: the open files, or the matches of the query. */
        found: FileMatch[];
        /** Whether the query is empty, which lists the open files. */
        listingOpen: boolean;
        names: FileNames;
        onclose: () => void;
        /** Put the Command's selection on the row of this value. */
        onselect: (value: string) => void;
    };

    let { found, listingOpen, names, onclose, onselect }: Props = $props();

    const where = $derived(names.names());
    const list = $derived(where.phase === 'ready' ? where.matcher.summary() : null);
    /** Whether the names are still arriving. */
    const listing = $derived(where.phase === 'ready' && where.matcher.listing());
    /** Whether the files are of more than one root, which the rows then name. */
    const several = $derived(
        listingOpen ? new Set(found.map((one) => one.entry.root)).size > 1 : (list?.roots ?? 0) > 1
    );

    /** Close the palette, then open the file; the tab takes the keyboard once it is drawn. */
    function open(entry: FileEntry): void {
        onclose();
        void paletteSource.openFile(entry.root, entry.path, float ?? undefined);
    }
</script>

<PagedRows rows={found} value={(one: FileMatch) => fileValue(one.entry)} {onselect}>
    {#snippet row(one: FileMatch)}
        <PaletteRow
            row={{
                value: fileValue(one.entry),
                kind: t('app.palette.kind_file'),
                label: one.entry.path,
                parts: one.name,
                file: one.entry.name,
                hintParts: one.folder,
                trail: several ? one.entry.root : undefined,
                pick: () => open(one.entry)
            }}
        />
    {/snippet}
</PagedRows>
{#if listingOpen && found.length === 0}
    <p class="empty" data-palette-files-empty>{t('app.palette.files_open_none')}</p>
{/if}
{#if where.phase === 'refused'}
    <p class="empty" data-palette-files-refused>{where.error}</p>
{:else if listing || (!listingOpen && !names.started())}
    <p class="empty" data-palette-files-loading>{t('app.palette.files_loading')}</p>
{:else if !listingOpen && found.length === 0}
    <p class="empty" data-palette-files-empty>{t('app.palette.files_none')}</p>
{/if}
{#if list !== null && list.partial.length > 0}
    <p class="empty" data-palette-files-partial>
        {t('app.palette.files_partial', list.partial.join(', '))}
    </p>
{/if}

<style>
    .empty {
        margin: 0;
        padding: 8px;
        font-size: var(--fs-md);
        color: var(--muted-txt, var(--muted));
    }
</style>
