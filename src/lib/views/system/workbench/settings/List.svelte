<script lang="ts">
    // Layer 3, view partial. The list of the Settings view: a group per subject heading, with one
    // box under it for each file the heading draws from, a heading per titled section, and one
    // item per setting. Each file is one box (other-rows/FileBox.svelte) at the list's left edge,
    // its title and controls on its first line and its description folded under it. The box of a
    // file the options folder describes holds the file's subject as its title and Show Defaults
    // (Oculus's file of the values in force where the user sets none, the defaults file or the
    // catalog or schema file itself, in a source tab that only reads it; none for the workspace's
    // words, whose default is the whole text catalog). The machine's own file has a box with its
    // title and its tag. No box opens a user's file: the user's values are set in the rows, in the
    // file of the scope on screen. The Catalogs, Schemas and Texts groups list Oculus's own files
    // instead, one box per file: its path, then Show File, which opens the file in a source tab
    // that only reads it wherever Oculus runs, then Open file where a folder of the workspace holds
    // Oculus's `config/` folder, which opens the file through that folder to edit. Show File comes
    // first, so the control every box has stands in one place on every box. A folder that is not
    // listed says so under its group. Each heading and each section carries the id the table of
    // contents scrolls to.
    //
    // An open finding of the scope's files is a line under the setting it is about, else under its
    // file's line or its file's row, as the Settings view placed it
    // (state/system/config/view/findings.ts), drawn by the line every finding of a place is drawn
    // by (views/shared/card/record/findings/FindingLine.svelte). Under a file's line or row it is
    // drawn as that line's help is, in its size and its muted colour, after a small warning glyph
    // in the error colour, with its place as a link that opens the file at the finding's line and
    // its mute control drawn at all times, as the line's Show Defaults and Show File are. A finding
    // of the user's file the scope reads that no row covers is the scope bar's, under the file it
    // names.
    //
    // Each group has the explorer heading (ui/tree/TreeSection.svelte), its title in its own
    // letter case and the count of the rows the search leaves in it, staying at the top of the
    // list while its rows scroll under it, and folds by its id under `folded` of the tab's state
    // (views/shared/card/pane-fold.ts). A titled section is a heading of the same kind one indent
    // in, with the count of its rows the search leaves, staying under its group's heading and
    // folding by the section's id under the same `folded`. Each heading is measured, so a section's
    // heading stands under its group's and never over the row under it. A folded body stays in the
    // page, hidden until found, so the browser's find-in-page reaches it. `unfold` opens the folded
    // group and section that hold a heading, a section or a row, so the view's scroll to it from
    // the table of contents or the rail's reveal lands, and a typed search opens the folded groups
    // and sections that hold a setting it keeps or a file whose words answer it, once for each
    // query, so a fold pressed while it stands stays.
    //
    // Every row of the scope's groups is mounted, and the `hidden` attribute hides a row, section
    // or group the search leaves out (`kept`), so a keystroke changes attributes and mounts nothing
    // and clearing a search draws no row anew. Each row is told whether it is kept, so a row left
    // out draws no entry the search picks. The view's walks of its headings and the card cursor
    // read what is visible, so they pass over a hidden row.

    import { tick, untrack } from 'svelte';
    import TreeSection from '$lib/ui/tree/TreeSection.svelte';
    import CodeText from '$lib/ui/display/text/CodeText.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import { OCULUS_CONFIG_ROOT } from '$lib/state/sources/fs';
    import { openTarget } from '$lib/state/system/config/config-files';
    import { sourceTabState } from '$lib/state/sessions/source/draft';
    import { t } from '$lib/state/shared/words/text';
    import type { Group, Row, Section } from '$lib/state/system/config/groups';
    import type { EditorWriter } from '$lib/state/system/config/editors/writer';
    import type { Lists } from '$lib/state/system/config/editors/sources';
    import type { RowWriter } from '$lib/state/system/config/scopes/write';
    import { keptIn, matchedFolds } from '$lib/state/system/config/search';
    import { settingsQuery } from '$lib/state/system/config/typed';
    import { useState } from '$lib/state/client/use';
    import { usePaneFold } from '$lib/views/shared/card/pane-fold';
    import { lineKey, type SettingsFindings } from '$lib/state/system/config/view/findings';
    import FileBox from './other-rows/FileBox.svelte';
    import Item from './Item.svelte';
    import { said } from '$lib/views/shared/writes/said';

    const {
        fs: { workspaces },
        layout: { openView },
        ui: { instanceState }
    } = useState();

    type Props = {
        /** Every group of the scope, each drawn. */
        groups: Group[];
        /** The groups with the rows the search keeps, the rest being hidden. */
        found: Group[];
        id: string;
        writer: RowWriter;
        editors: EditorWriter;
        /** The lists a row's controls draw from: the Hub scope's hub's for a row of that hub. */
        listsFor: (row: Row) => Lists;
        /** The open findings of the scope, under the row or the file line each is drawn under. */
        placed: SettingsFindings;
        /** Show the Repository scope of a folder. */
        onrepo: (root: string) => void;
    };

    let { groups, found, id, writer, editors, listsFor, placed, onrepo }: Props = $props();

    const kept = $derived(keptIn(found));

    const fold = usePaneFold();

    /** Unfold each of the folded groups and sections under `keys`. */
    function openAll(keys: readonly string[]): void {
        for (const key of keys) if (!fold.open(key)) fold.toggle(key);
    }

    /**
     * Open the folded group whose id, a section's id or a row's id is `target`, and the folded
     * section that is the target or holds it, and wait for them to be drawn, so a scroll to the
     * target lands. An open group and section and an id no group holds change nothing.
     */
    export async function unfold(target: string): Promise<void> {
        for (const group of groups) {
            const section = group.sections.find(
                (one) => one.id === target || one.rows.some((row) => row.id === target)
            );
            if (group.id !== target && section === undefined) continue;
            const titled = section !== undefined && section.title !== '';
            const keys = [group.id, ...(titled ? [section.id] : [])];
            if (keys.every((key) => fold.open(key))) return;
            openAll(keys);
            await tick();
            return;
        }
    }

    /** The words of the search standing in the tab, which a match opens its sections for. */
    const words = $derived(settingsQuery(instanceState(id)).trim());

    // A search opens the folded groups and sections that hold a setting it keeps, once for
    // each query typed, so a fold pressed while it stands is left as pressed.
    $effect(() => {
        if (words === '') return;
        untrack(() => openAll(matchedFolds(found)));
    });

    /** Where a file opens in a source tab: through the workspace folder that holds it, if any. */
    const targetOf = (root: string | null, file: string | null) =>
        openTarget(root, file, workspaces());

    /** Open one file of Oculus's config tree in a source tab through the folder that holds it. */
    function openFile(root: string | null, file: string | null): void {
        const target = targetOf(root, file);
        if (target !== null) openView('source', sourceTabState(target.root, target.path));
    }

    /**
     * Open a file of Oculus's own `config/` folder through the read-only route over it, in a source
     * tab that cannot save it: the file a line's Show Defaults names and the file of a row's Show
     * File.
     */
    function showOculusFile(path: string): void {
        openView('source', sourceTabState(OCULUS_CONFIG_ROOT, path));
    }
</script>

<div class="groups">
    {#each groups as group (group.id)}
        <div
            class="group"
            data-settings-group={group.id}
            data-toc-target={group.id}
            hidden={!kept.groups.has(group.id)}
        >
            <TreeSection
                label={group.title}
                id={`settings:${group.id}`}
                count={kept.groups.get(group.id) ?? 0}
                open={fold.open(group.id)}
                ontoggle={() => fold.toggle(group.id)}
                sticky
                keep
                plain
                headingCase="none"
            >
                <div class="rows">
                    {#each group.lines as line (line.file)}
                        <FileBox
                            {id}
                            file={line.file}
                            title={line.title}
                            path={line.file}
                            local={line.local}
                            description={line.description}
                            findings={placed.lines.get(lineKey(group.id, line.file)) ?? []}
                        >
                            {#snippet controls()}
                                {#if line.defaults !== null}
                                    {@const defaults = line.defaults}
                                    <ToolButton
                                        label={t('settings.show_defaults')}
                                        glyph="open_preview"
                                        title={t('settings.show_defaults_tip', defaults)}
                                        onclick={() => showOculusFile(defaults)}
                                    />
                                {/if}
                            {/snippet}
                        </FileBox>
                    {/each}
                    {#if group.about !== ''}
                        <p class="about"><CodeText text={group.about} /></p>
                    {/if}
                    {#if group.said !== null}
                        <p class="note">{said(group.said)}</p>
                    {/if}
                    {#each group.sections as section (section.id)}
                        <div
                            class="section"
                            data-toc-target={section.id}
                            hidden={!kept.sections.has(section.id)}
                        >
                            {#if section.title === ''}
                                <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                                {@render rows(section)}
                            {:else}
                                <div data-settings-section={section.id}>
                                    <TreeSection
                                        label={section.title}
                                        id={`settings:${section.id}`}
                                        count={kept.sections.get(section.id) ?? 0}
                                        open={fold.open(section.id)}
                                        ontoggle={() => fold.toggle(section.id)}
                                        depth={1}
                                        sticky
                                        keep
                                        plain
                                        noTopLine
                                        headingCase="none"
                                    >
                                        <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                                        {@render rows(section)}
                                    </TreeSection>
                                </div>
                            {/if}
                        </div>
                    {/each}
                </div>
            </TreeSection>
        </div>
    {/each}
</div>

<!-- The rows of one section, each hidden while the search leaves it out. -->
{#snippet rows(section: Section)}
    {#each section.rows as row (row.id)}
        <div hidden={!kept.rows.has(row.id)}>
            {#if row.kind === 'file'}
                {@const file = row.file}
                <FileBox
                    {id}
                    {file}
                    title={row.title}
                    path={file}
                    description={row.help}
                    findings={placed.rows.get(row.id) ?? []}
                >
                    {#snippet controls()}
                        <ToolButton
                            label={t('settings.show_file')}
                            glyph="open_preview"
                            title={t('settings.show_file_tip', file)}
                            onclick={() => showOculusFile(file)}
                        />
                        {#if targetOf(OCULUS_CONFIG_ROOT, file) !== null}
                            <ToolButton
                                label={t('views.open_source')}
                                glyph="edit"
                                title={t('views.open_source_tip', file)}
                                onclick={() => openFile(OCULUS_CONFIG_ROOT, file)}
                            />
                        {/if}
                    {/snippet}
                </FileBox>
            {:else}
                <Item
                    {row}
                    {id}
                    {writer}
                    {editors}
                    lists={listsFor(row)}
                    kept={kept.rows.has(row.id)}
                    findings={placed.rows.get(row.id) ?? []}
                    {onrepo}
                />
            {/if}
        </div>
    {/each}
{/snippet}

<style>
    .groups {
        display: flex;
        flex-direction: column;
        padding: 0 0 12px;
    }

    /* A group's first box stands 4px under its heading, clear of the heading's hover paint. */
    .rows {
        padding-top: 4px;
    }

    /* A section scrolled to from the table of contents stands under its group's sticky heading. */
    .section {
        scroll-margin-top: var(--group-strip, 0);
    }

    .section:not([hidden]) ~ .section {
        margin-top: 8px;
    }

    .about {
        margin: 0;
        padding: 0 14px;
        color: var(--muted-txt, var(--muted));
        font-size: var(--fs-sm);
    }

    .note {
        margin: 4px 14px 0;
        color: var(--muted-txt, var(--muted));
        font-size: var(--fs-sm);
    }
</style>
