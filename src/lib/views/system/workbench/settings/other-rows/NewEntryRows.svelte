<script lang="ts">
    // Layer 3, view partial. The control under the `new_entry_folders:` row of Settings, the
    // section New entries: one line per collection the hub lists, its feeds left out, and for the
    // projects one per tier ("Projects, research"), each with its name, its Folder (the workspace
    // folder, the hub's own first, and the path inside it, as a bookmark names a place) and the box
    // "Give it a folder", which says whether the Add form's box of that name starts ticked
    // (state/system/config/other-rows/entry-folder-rows.ts). A change is held by the row writer as
    // the change of the whole value and written by the scope's Save, as every other change of the
    // view is; the write checks it by the setting's own reader. The collections are named as their
    // views are on the rail. The hub is the row's, the primary's while the row names none.

    import Checkbox from '$lib/ui/forms/Checkbox.svelte';
    import Select from '$lib/ui/forms/choice/Select.svelte';
    import TextInput from '$lib/ui/forms/TextInput.svelte';
    import { collectionsIn, projectsKeyOf, tiersIn } from '$lib/state/shared/page/hub-lists';
    import { useState } from '$lib/state/client/use';
    import {
        entryFolderRows,
        withEntryFolderRow,
        type EntryFolderRow
    } from '$lib/state/system/config/other-rows/entry-folder-rows';
    import type { ConfigRow } from '$lib/state/system/config/rows';
    import type { RowWriter } from '$lib/state/system/config/scopes/write';
    import { registrationLabel } from '$lib/state/workbench/navigation/registry';
    import { t } from '$lib/state/shared/words/text';

    const client = useState();

    let { row, writer }: { row: ConfigRow; writer: RowWriter } = $props();

    /** The hub the row's file is of. */
    const hub = $derived(row.hub ?? client.fs.primary() ?? '');

    /** The value the lines show: the change held, else the value in force. */
    const value = $derived(writer.pending(row) ? writer.shown(row) : row.value);

    /** The name a collection's view is drawn by on the rail, its key for a view not registered. */
    function railName(key: string): string {
        const view = client.registry.viewFor(key);
        return view === undefined ? key : registrationLabel(view);
    }

    const lines = $derived.by(() => {
        const vocabs = client.selectors.hubVocabs();
        const collections = collectionsIn(vocabs, hub).map((one) => ({
            key: one.key,
            label: railName(one.key)
        }));
        return entryFolderRows(value, {
            collections,
            projects: projectsKeyOf(vocabs, hub),
            tiers: tiersIn(hub),
            tierLabel: (projects, tier) => t('workbench.settings_new_entry_tier', projects, tier)
        });
    });

    /** The workspace folders a place may be in, the hub's own first, as their names. */
    const roots = $derived.by(() => {
        const names = client.fs.roots().map((one) => one.key);
        return [hub, ...names.filter((name) => name !== hub)].map((name) => ({
            id: name,
            label: name
        }));
    });

    /** Hold the value with one line changed. */
    function put(line: EntryFolderRow, next: Partial<EntryFolderRow>): void {
        writer.put(row, withEntryFolderRow(value, { ...line, ...next }));
    }

    /** The workspace folder of a line's place, the hub's own when it names none. */
    function rootOf(line: EntryFolderRow): string {
        return line.place.root ?? hub;
    }

    /** A line's place with the workspace folder `root`, none written for the hub's own. */
    function withRoot(line: EntryFolderRow, root: string): EntryFolderRow['place'] {
        return root === hub ? { path: line.place.path } : { root, path: line.place.path };
    }
</script>

<div class="rows">
    {#each lines as line (`${line.collection}:${line.tier ?? ''}`)}
        <div class="line">
            <span class="name">{line.label}</span>
            <span class="folder">
                <Select
                    value={rootOf(line)}
                    label={t('workbench.settings_new_entry_root', line.label)}
                    choices={roots}
                    onchange={(root: string) => put(line, { place: withRoot(line, root) })}
                />
                <TextInput
                    value={line.place.path}
                    label={t('workbench.settings_new_entry_path', line.label)}
                    placeholder={t('workbench.settings_new_entry_path_none')}
                    oninput={(path: string) => put(line, { place: { ...line.place, path } })}
                />
            </span>
            <Checkbox
                checked={line.ticked}
                label={t('entry_form.give_folder')}
                onchange={(ticked: boolean) => put(line, { ticked })}
            />
        </div>
    {/each}
</div>

<style>
    .rows {
        display: flex;
        flex-direction: column;
        gap: 4px;
        max-width: 720px;
    }

    .line {
        display: grid;
        grid-template-columns: minmax(8rem, 12rem) minmax(0, 1fr) auto;
        align-items: center;
        gap: 8px;
    }

    .name {
        font-size: var(--fs-sm);
    }

    .folder {
        display: flex;
        gap: 4px;
        min-width: 0;
    }
</style>
