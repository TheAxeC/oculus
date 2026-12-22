<script lang="ts">
    // Layer 3, view partial. The workspace file's own rows, in a section headed "Folders and
    // primary hub" first in the Workspace scope, drawn as the groups under it are: the explorer
    // heading (ui/tree/TreeSection.svelte) with its count of rows, the primary hub row and one per
    // folder, folding by its own id (`WORKSPACE_SECTION`) under `folded` of the tab's state
    // (views/shared/card/pane-fold.ts). The rows: the primary hub, picked by key among the
    // workspace's hubs, and one line per folder holding its name, its path in muted words as the
    // workspace file writes it (`~/workspace/cathedra`), and an edit control drawn on hover as a
    // setting's gear is (settings/Item.svelte). The edit control opens the folder's boxes under its
    // line: its name and its path, each typed in a box, the path also picked in the app by Choose,
    // which opens the panel of POST /api/folders/pick at the folder. Each is held as a change of
    // the Workspace scope (settings/scopes/scopes.svelte.ts) and written by its Save. The primary
    // names a hub by its key, so a renamed folder leaves it as it is, and the Save renames every
    // place naming the folder in the hubs' settings. A name that is empty, not a folder name or the
    // name of another folder is refused by the Save, naming it; a path that is not there, is a
    // file, or is another folder of the workspace is refused under its line with the reason, its
    // boxes kept open. Either way the change is kept. A box holds its text until Enter or leaving
    // it holds the change, and Escape drops the text. While a change is held the line shows it; a
    // primary, a name or a path brought back to the file's withdraws the change, held again once a
    // Save already out with it lands. A search hides the section with the `hidden` attribute, so a
    // keystroke mounts nothing and a text typed in a box is there when the search is cleared.

    import TreeSection from '$lib/ui/tree/TreeSection.svelte';
    import { usePaneFold } from '$lib/views/shared/card/pane-fold';
    import Select from '$lib/ui/forms/choice/Select.svelte';
    import TextInput from '$lib/ui/forms/TextInput.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import { t } from '$lib/state/shared/words/text';
    import { useState } from '$lib/state/client/use';
    import { pickOne } from '$lib/state/sources/explorer/acts/folders';
    import type { FsRoot } from '$lib/state/sources/explorer/view/place';
    import { PRIMARY_NAME, folderName, pathField } from '$lib/state/system/config/scopes/changes';
    import { hubsOf, type ScopeGround } from '$lib/state/system/config/scopes/scope';
    import type { Scopes } from './scopes.svelte';
    import { WORKSPACE_SECTION } from '../scope-groups.svelte';

    type Props = {
        ground: ScopeGround;
        scopes: Scopes;
        /** Whether a query stands, which leaves these rows out. */
        hidden: boolean;
    };

    let { ground, scopes, hidden }: Props = $props();

    const fold = usePaneFold();

    const client = useState();
    const {
        writes: { postCommand }
    } = client;

    /** Whether the page runs in the app, where the panel opens as a sheet. */
    const app = client.desktop !== undefined;

    /** The primary the row shows: the one held, else the file's. */
    const primary = $derived.by(() => {
        const held = scopes.heldWorkspace(PRIMARY_NAME);
        return held !== undefined && 'primary' in held ? held.primary : (ground.primary ?? '');
    });

    /** The text typed in each folder's box, by the box's held name, until it is held. */
    let typed = $state<Record<string, string>>({});

    /** Why the panel filled in nothing for a folder, by its name, until the next change. */
    let panel = $state<Partial<Record<string, string>>>({});

    /** The name a folder's box shows: the text typed, the name held, else the folder's own. */
    function nameOf(folder: string): string {
        const at = folderName(folder);
        if (Object.hasOwn(typed, at)) return typed[at];
        const held = scopes.heldWorkspace(at);
        return held !== undefined && 'name' in held ? held.name : folder;
    }

    /** The path a folder's row shows: the text typed, the path held, else the folder's own. */
    function pathOf(folder: string, own: string): string {
        const at = pathField(folder);
        if (Object.hasOwn(typed, at)) return typed[at];
        const held = scopes.heldWorkspace(at);
        return held !== undefined && 'path' in held ? held.path : own;
    }

    /** A folder's path as the workspace file writes it, its path on the disk when none was sent. */
    function writtenOf(folder: FsRoot): string {
        return folder.path ?? folder.dir;
    }

    /** The folder whose name and path boxes are drawn, or null for none. */
    let editing = $state<string | null>(null);

    function pickPrimary(hub: string): void {
        if (hub === ground.primary) scopes.withdrawWorkspace(PRIMARY_NAME);
        else scopes.stageWorkspace(PRIMARY_NAME, { primary: hub });
    }

    /** Leave off the text typed in a box. */
    function untype(at: string): void {
        const { [at]: _done, ...rest } = typed;
        typed = rest;
    }

    /** Hold the text typed for a folder as its new name, or drop the change for its own name. */
    function settleName(folder: string, name: string): void {
        const at = folderName(folder);
        untype(at);
        if (name === folder) scopes.withdrawWorkspace(at);
        else scopes.stageWorkspace(at, { folder, name });
    }

    /**
     * Hold the text typed for a folder as its new path, or drop the change for its own path, as
     * the workspace file writes it or as it lies on the disk.
     */
    function settlePath(folder: FsRoot, path: string): void {
        const at = pathField(folder.key);
        untype(at);
        const { [folder.key]: _said, ...rest } = panel;
        panel = rest;
        if (path === writtenOf(folder) || path === folder.dir) scopes.withdrawWorkspace(at);
        else scopes.stageWorkspace(at, { folder: folder.key, path });
    }

    function revert(event: KeyboardEvent, at: string): void {
        if (event.key !== 'Escape' || !Object.hasOwn(typed, at)) return;
        event.stopPropagation();
        untype(at);
    }

    /** Open the panel at the folder's path on the disk; its pick is held as the folder's path. */
    async function choose(folder: FsRoot): Promise<void> {
        const picked = await pickOne(postCommand, folder.dir);
        if (!picked.ok) panel = { ...panel, [folder.key]: picked.line };
        else if (picked.path !== null) settlePath(folder, picked.path);
    }
</script>

<div class="section" data-workspace-rows data-toc-target={WORKSPACE_SECTION} {hidden}>
    <TreeSection
        label={t('settings.workspace_section')}
        id={`settings:${WORKSPACE_SECTION}`}
        count={1 + ground.folders.length}
        open={fold.open(WORKSPACE_SECTION)}
        ontoggle={() => fold.toggle(WORKSPACE_SECTION)}
        sticky
        keep
        plain
        headingCase="none"
    >
        <div class="rows">
            <div class="row" data-setting="workspace:primary">
                <span class="title">{t('settings.workspace_primary')}</span>
                <p class="description">{t('settings.workspace_primary_help')}</p>
                <span class="box">
                    <Select
                        value={primary}
                        label={t('settings.workspace_primary')}
                        empty={t('settings.workspace_primary_none')}
                        choices={hubsOf(ground).map((hub) => ({ id: hub, label: hub }))}
                        onchange={pickPrimary}
                    />
                </span>
            </div>
            <div class="row" data-setting="workspace:folders">
                <span class="title">{t('settings.workspace_folders')}</span>
                <p class="description">{t('settings.workspace_folders_help')}</p>
                {#each ground.folders as folder (folder.key)}
                    {@const at = pathField(folder.key)}
                    {@const own = writtenOf(folder)}
                    {@const said = scopes.refusedAt(at) ?? panel[folder.key]}
                    {@const open = editing === folder.key || said !== undefined}
                    <div class="folder" data-workspace-folder={folder.key}>
                        <span class="name">{nameOf(folder.key)}</span>
                        <span class="where">{pathOf(folder.key, own)}</span>
                        <span class="edit" class:open>
                            <ToolButton
                                label={t('settings.workspace_folder_edit', folder.key)}
                                glyph="edit"
                                compact
                                pressed={open}
                                onclick={() =>
                                    (editing = editing === folder.key ? null : folder.key)}
                            />
                        </span>
                    </div>
                    {#if open}
                        <div class="boxes" data-workspace-folder-edit={folder.key}>
                            <span
                                class="name-box"
                                role="presentation"
                                onkeydown={(event) => revert(event, folderName(folder.key))}
                            >
                                <TextInput
                                    value={nameOf(folder.key)}
                                    label={t('settings.workspace_folder_name', folder.key)}
                                    oninput={(value: string) =>
                                        (typed = { ...typed, [folderName(folder.key)]: value })}
                                    onenter={(value: string) => settleName(folder.key, value)}
                                    onblur={(value: string) => {
                                        if (Object.hasOwn(typed, folderName(folder.key))) {
                                            settleName(folder.key, value);
                                        }
                                    }}
                                />
                            </span>
                            <span
                                class="path"
                                role="presentation"
                                onkeydown={(event) => revert(event, at)}
                            >
                                <TextInput
                                    value={pathOf(folder.key, own)}
                                    label={t('settings.workspace_folder_path', folder.key)}
                                    oninput={(value: string) => (typed = { ...typed, [at]: value })}
                                    onenter={(value: string) => settlePath(folder, value)}
                                    onblur={(value: string) => {
                                        if (Object.hasOwn(typed, at)) settlePath(folder, value);
                                    }}
                                />
                            </span>
                            {#if app}
                                <ToolButton
                                    label={t('settings.place_choose')}
                                    title={t('settings.workspace_folder_choose_tip')}
                                    onclick={() => void choose(folder)}
                                />
                            {/if}
                        </div>
                    {/if}
                    {#if said !== undefined}
                        <span class="refused" role="status">{said}</span>
                    {/if}
                {/each}
            </div>
        </div>
    </TreeSection>
</div>

<style>
    .section[hidden] {
        display: none;
    }

    /* The first row stands 4px under the heading, as a group's first box does (settings/List). */
    .rows {
        display: flex;
        flex-direction: column;
        padding: 4px 0 0;
    }

    .row {
        display: flex;
        flex-direction: column;
        gap: 6px;
        padding: 12px 14px 12px;
    }

    .title {
        font-size: var(--fs-md);
        font-weight: 600;
    }

    .description {
        margin: 0;
        color: var(--muted-txt, var(--muted));
        font-size: var(--fs-sm);
    }

    .box {
        width: 420px;
        max-width: 100%;
    }

    .folder {
        display: flex;
        align-items: baseline;
        gap: 8px;
        min-height: var(--tree-row);
        max-width: 100%;
    }

    .name {
        font-size: var(--fs-md);
    }

    .where {
        overflow: hidden;
        min-width: 0;
        color: var(--muted-txt, var(--muted));
        font-size: var(--fs-sm);
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .edit {
        display: inline-flex;
        align-self: center;
        opacity: 0;
    }

    .folder:hover .edit,
    .folder:focus-within .edit,
    .edit.open {
        opacity: 1;
    }

    @media (hover: none) {
        .edit {
            opacity: 1;
        }
    }

    .boxes {
        display: flex;
        align-items: center;
        gap: 6px;
        max-width: 100%;
    }

    .name-box {
        flex: 0 0 180px;
    }

    .path {
        flex: 1 1 auto;
        min-width: 0;
        max-width: 480px;
    }

    .refused {
        color: var(--c-red-txt);
        font-size: var(--fs-sm);
    }
</style>
