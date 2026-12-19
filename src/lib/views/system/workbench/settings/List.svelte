<script lang="ts">
    // Layer 3, view partial. The list of the Settings view: a group per subject heading, with one
    // line under it for each file the heading draws from, a title per section, and one item per
    // setting. A line of a file the options folder describes holds the file's subject as its title,
    // its description and Show Defaults (oculus's file of the values in force where the user sets
    // none, the defaults file or the catalog or schema file itself, in a source tab that only reads
    // it; none for the workspace's words, whose default is the whole text catalog). The machine's
    // own file has a line with its title, its description and its tag. No line opens a user's
    // file: the user's values are set in the rows, in the file of the scope on screen. The
    // Catalogs, Schemas and Texts groups list oculus's own files instead, one row per file: its
    // path, then Show File, which opens the file in a source tab that only reads it wherever oculus
    // runs, then Open file where a folder of the workspace holds oculus's `config/` folder, which
    // opens the file through that folder to edit. Show File comes first, so the control every row
    // has stands in one place on every row. A folder that is not listed says so under its group.
    // Each heading and each section carries the id the table of contents scrolls to.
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
    // Each group is the group every grouping of a view is drawn as
    // (ui/controls/heads/GroupHead.svelte), headed with its title and the count of the rows the
    // search leaves in it, and folds by its id under `folded` of the tab's state
    // (views/shared/card/pane-fold.ts). A section's title is a sub-heading
    // (ui/controls/heads/SubHead.svelte). `unfold` opens the folded group that holds a heading or a
    // row, so the view's scroll to it from the table of contents or the rail's reveal lands.
    //
    // Every row of the scope's groups is mounted, and the `hidden` attribute hides a row, section
    // or group the search leaves out (`kept`), so a keystroke changes attributes and mounts nothing
    // and clearing a search draws no row anew. Each row is told whether it is kept, so a row left
    // out draws no entry the search picks. The view's walks of its headings and the card cursor
    // read what is visible, so they pass over a hidden row.

    import { tick } from 'svelte';
    import GroupHead from '$lib/ui/controls/heads/GroupHead.svelte';
    import SubHead from '$lib/ui/controls/heads/SubHead.svelte';
    import CodeText from '$lib/ui/display/text/CodeText.svelte';
    import Tag from '$lib/ui/controls/Tag.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import { OCULUS_CONFIG_ROOT } from '$lib/state/sources/fs';
    import { openTarget } from '$lib/state/system/config/config-files';
    import { sourceTabState } from '$lib/state/sessions/source/draft';
    import { t } from '$lib/state/shared/words/text';
    import type { Group, Row } from '$lib/state/system/config/groups';
    import type { EditorWriter } from '$lib/state/system/config/editors/writer';
    import type { Lists } from '$lib/state/system/config/editors/sources';
    import type { RowWriter } from '$lib/state/system/config/scopes/write';
    import { keptIn } from '$lib/state/system/config/search';
    import { useState } from '$lib/state/client/use';
    import { usePaneFold } from '$lib/views/shared/card/pane-fold';
    import FindingLine from '$lib/views/shared/card/record/findings/FindingLine.svelte';
    import { lineKey, type SettingsFindings } from '$lib/state/system/config/view/findings';
    import Item from './Item.svelte';
    import { said } from './said';

    const {
        fs: { workspaces },
        layout: { openView }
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

    /**
     * Open the folded group whose id, a section's id or a row's id is `target`, and wait for it to
     * be drawn, so a scroll to the target lands. An open group and an id no group holds change
     * nothing.
     */
    export async function unfold(target: string): Promise<void> {
        const group = groups.find(
            (one) =>
                one.id === target ||
                one.sections.some(
                    (section) =>
                        section.id === target || section.rows.some((row) => row.id === target)
                )
        );
        if (group === undefined || fold.open(group.id)) return;
        fold.toggle(group.id);
        await tick();
    }

    /** Where a file opens in a source tab: through the workspace folder that holds it, if any. */
    const targetOf = (root: string | null, file: string | null) =>
        openTarget(root, file, workspaces());

    /** Open one file of oculus's config tree in a source tab through the folder that holds it. */
    function openFile(root: string | null, file: string | null): void {
        const target = targetOf(root, file);
        if (target !== null) openView('source', sourceTabState(target.root, target.path));
    }

    /**
     * Open a file of oculus's own `config/` folder through the read-only route over it, in a source
     * tab that cannot save it: the file a line's Show Defaults names and the file of a row's Show
     * File.
     */
    function showOculusFile(path: string): void {
        openView('source', sourceTabState(OCULUS_CONFIG_ROOT, path));
    }
</script>

<div class="groups">
    {#each groups as group (group.id)}
        <GroupHead
            data-settings-group={group.id}
            data-toc-target={group.id}
            hidden={!kept.groups.has(group.id)}
            label={group.title}
            count={kept.groups.get(group.id) ?? 0}
            open={fold.open(group.id)}
            ontoggle={() => fold.toggle(group.id)}
        >
            {#each group.lines as line (line.file)}
                <div class="file" data-file={line.file}>
                    <div class="file-head">
                        <span class="file-title">{line.title}</span>
                        {#if line.local}
                            <Tag label={t('settings.local_tag')} />
                        {/if}
                        {#if line.defaults !== null}
                            {@const defaults = line.defaults}
                            <ToolButton
                                label={t('settings.show_defaults')}
                                glyph="open_preview"
                                title={t('settings.show_defaults_tip', defaults)}
                                compact
                                onclick={() => showOculusFile(defaults)}
                            />
                        {/if}
                    </div>
                    {#if line.description !== ''}
                        <p class="about"><CodeText text={line.description} /></p>
                    {/if}
                    {#each placed.lines.get(lineKey(group.id, line.file)) ?? [] as finding (finding.id)}
                        <p class="found"><FindingLine row={finding} quiet /></p>
                    {/each}
                </div>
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
                    {#if section.title !== ''}
                        <SubHead label={section.title} />
                    {/if}
                    {#each section.rows as row (row.id)}
                        <div hidden={!kept.rows.has(row.id)}>
                            {#if row.kind === 'file'}
                                <div class="file" data-file={row.file}>
                                    <div class="file-head">
                                        <span class="file-path">{row.file}</span>
                                        <ToolButton
                                            label={t('settings.show_file')}
                                            glyph="open_preview"
                                            title={t('settings.show_file_tip', row.file)}
                                            compact
                                            onclick={() => showOculusFile(row.file)}
                                        />
                                        {#if targetOf(OCULUS_CONFIG_ROOT, row.file) !== null}
                                            <ToolButton
                                                label={t('views.open_source')}
                                                glyph="edit"
                                                title={t('views.open_source_tip', row.file)}
                                                compact
                                                onclick={() =>
                                                    openFile(OCULUS_CONFIG_ROOT, row.file)}
                                            />
                                        {/if}
                                    </div>
                                    {#if row.help !== ''}
                                        <p class="about"><CodeText text={row.help} /></p>
                                    {/if}
                                    {#each placed.rows.get(row.id) ?? [] as finding (finding.id)}
                                        <p class="found"><FindingLine row={finding} quiet /></p>
                                    {/each}
                                </div>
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
                </div>
            {/each}
        </GroupHead>
    {/each}
</div>

<style>
    .groups {
        display: flex;
        flex-direction: column;
        gap: 12px;
        padding: 8px 0 12px;
    }

    /* A section scrolled to from the table of contents stands under its group's sticky strip. */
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

    .file {
        padding: 6px 14px 8px;
    }

    .file-head {
        display: flex;
        align-items: center;
        gap: 8px;
    }

    .file-title {
        font-size: var(--fs-md);
        font-weight: 600;
    }

    .file-path {
        font-family: var(--font-mono);
        font-size: var(--fs-md);
    }

    .file .about {
        padding: 0;
    }

    /* A finding of a file's line or row, in the line's help size. */
    .found {
        margin: 0;
        font-size: var(--fs-sm);
    }

    .note {
        margin: 4px 14px 0;
        color: var(--muted-txt, var(--muted));
        font-size: var(--fs-sm);
    }
</style>
