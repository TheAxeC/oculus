<script lang="ts">
    // Layer 3, view partial. The control under the `new_entry_folders:` row of Settings, the
    // section New entries: one line per collection the hub lists, its feeds left out, and for the
    // projects one per tier ("Projects, research"), each with its name, its Folder (the workspace
    // folder, the one holding the hub first, and the path inside it, as every place is named; a
    // line oculus's defaults set shows the hub's own folder that way), in the app Choose, which
    // opens the panel of POST /api/folders/pick at the line's folder as a place row's Choose does
    // (editors/PlaceControl.svelte), a pick outside every folder of the workspace filling in
    // nothing and saying so under the line until the line's place changes, and the box "Give it a
    // folder", which says whether the Add form's box of that name starts ticked
    // (state/system/config/other-rows/entry-folder-rows.ts). A change is held by the row writer as
    // the change of the whole value and written by the scope's Save, as every other change of the
    // view is; the write checks it by the setting's own reader. The collections are named as their
    // views are on the rail. The hub is the row's, the primary's while the row names none.

    import Checkbox from '$lib/ui/forms/Checkbox.svelte';
    import Select from '$lib/ui/forms/choice/Select.svelte';
    import TextInput from '$lib/ui/forms/TextInput.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import { choosePlace } from '$lib/state/system/config/editors/place-choose';
    import { message } from '$lib/state/system/config/messages';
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
    import { said } from '$lib/views/shared/writes/said';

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
            tierLabel: (projects, tier) => t('workbench.settings_new_entry_tier', projects, tier),
            own
        });
    });

    /** The hub's own folder: the workspace folder that holds it and the path inside that folder. */
    const own = $derived.by(() => {
        const at = client.fs.hubs().find((one) => one.key === hub);
        return at === undefined ? { root: hub, path: '' } : { root: at.root, path: at.path };
    });

    /** The workspace folders a place may be in, the one holding the hub first, as their names. */
    const roots = $derived.by(() => {
        const names = client.fs.roots().map((one) => one.key);
        return [own.root, ...names.filter((name) => name !== own.root)].map((name) => ({
            id: name,
            label: name
        }));
    });

    /**
     * Hold the value with one line changed. A change of the line's place drops what its last
     * Choose said, as a place row's change does (editors/PlaceControl.svelte).
     */
    function put(line: EntryFolderRow, next: Partial<EntryFolderRow>): void {
        if (next.place !== undefined) forget(line);
        writer.put(row, withEntryFolderRow(value, { ...line, ...next }, own));
    }

    /** The workspace folder of a line's place. */
    function rootOf(line: EntryFolderRow): string {
        return line.place.root ?? own.root;
    }

    /** A line's place with the workspace folder `root`, its path kept. */
    function withRoot(line: EntryFolderRow, root: string): EntryFolderRow['place'] {
        return { root, path: line.place.path };
    }

    /** Whether the page runs in the app, where the panel opens as a sheet. */
    const app = client.desktop !== undefined;

    /** The key a line is drawn under. */
    function keyOf(line: EntryFolderRow): string {
        return `${line.collection}:${line.tier ?? ''}`;
    }

    /**
     * Why a line's last Choose filled in nothing, by the line's key, until its place changes or
     * its next Choose.
     */
    let refused = $state<Partial<Record<string, string>>>({});

    /** Drop what a line's last Choose said. */
    function forget(line: EntryFolderRow): void {
        const { [keyOf(line)]: _said, ...rest } = refused;
        refused = rest;
    }

    /** Open the panel at the line's folder; the place it picks is held as the line's place. */
    async function choose(line: EntryFolderRow): Promise<void> {
        forget(line);
        const from = { root: rootOf(line), path: line.place.path };
        const chosen = await choosePlace(client.writes.postCommand, client.fs.roots(), from);
        if (chosen === null) return;
        if ('place' in chosen) put(line, { place: chosen.place });
        else {
            const words = 'line' in chosen ? chosen.line : said(message('outsideFolders'));
            refused = { ...refused, [keyOf(line)]: words };
        }
    }
</script>

<div class="rows">
    {#each lines as line (keyOf(line))}
        <div class="line">
            <span class="name">{line.label}</span>
            <span class="folder">
                <span class="root">
                    <Select
                        value={rootOf(line)}
                        label={t('workbench.settings_new_entry_root', line.label)}
                        choices={roots}
                        onchange={(root: string) => put(line, { place: withRoot(line, root) })}
                    />
                </span>
                <span class="path">
                    <TextInput
                        value={line.place.path}
                        label={t('workbench.settings_new_entry_path', line.label)}
                        placeholder={t('workbench.settings_new_entry_path_none')}
                        oninput={(path: string) => put(line, { place: { ...line.place, path } })}
                    />
                </span>
                {#if app}
                    <ToolButton
                        label={t('settings.place_choose')}
                        title={t('settings.place_choose_tip')}
                        onclick={() => void choose(line)}
                    />
                {/if}
            </span>
            <Checkbox
                checked={line.ticked}
                label={t('entry_form.give_folder')}
                onchange={(ticked: boolean) => put(line, { ticked })}
            />
            {#if refused[keyOf(line)] !== undefined}
                <span class="refused" role="status">{refused[keyOf(line)]}</span>
            {/if}
        </div>
    {/each}
</div>

<style>
    /* One grid for every line, so the names, the places and the boxes stand in shared columns. */
    .rows {
        display: grid;
        grid-template-columns: max-content minmax(0, 1fr) auto;
        align-items: center;
        gap: 4px 8px;
        max-width: 720px;
    }

    .line {
        display: contents;
    }

    .name {
        font-size: var(--fs-sm);
    }

    .folder {
        display: flex;
        align-items: center;
        gap: 4px;
        min-width: 0;
    }

    /* The folder and the path share the place's width evenly, so neither is cut for the other. */
    .root,
    .path {
        flex: 1 1 0;
        min-width: 0;
    }

    .refused {
        grid-column: 2 / -1;
        color: var(--c-red-txt);
        font-size: var(--fs-sm);
    }
</style>
