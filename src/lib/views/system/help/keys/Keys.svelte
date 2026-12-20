<script module lang="ts">
    // Layer 3, view registration. Keyboard Shortcuts is the second view of the Help page's group,
    // after the manual.
    import type { ViewRegistration } from '$lib/state/workbench/navigation/registry';

    export const registration: ViewRegistration = {
        id: 'keys',
        label: 'views.keys',
        glyph: 'views.keys_glyph',
        group: 'help',
        order: 1
    };
</script>

<script lang="ts">
    // Layer 3, view. Every key oculus binds, with what it does, as one list a search box narrows:
    // the workbench's keys with the palette's, the editor's (Monaco's own), the LaTeX tab's, the
    // debugger's, the desktop app's in the app alone, and the apps'. The rows are built from the
    // code that binds each key (rows.ts), so a key bound or freed changes the list with it. The
    // workbench's keys are resolved with the rail's chords as the workbench counts them, and the
    // editor's are read once Monaco has loaded, the list saying so until then.
    //
    // Each section has the explorer heading (ui/tree/TreeSection.svelte), its label in its own
    // letter case, staying at the top of the view while its keys scroll under it; its keys are a
    // list of two columns, the keys and what they do, and the keys' column is one width in every
    // section, the width of the longest keys of the list. A section folds by its group under
    // `folded` of the pane's state through the pane's folds (views/shared/card/pane-fold.ts); a
    // folded section's keys stay in the page, hidden until found, so the browser's find-in-page
    // reaches them; and a search leaves a folded section folded.

    import TreeSection from '$lib/ui/tree/TreeSection.svelte';
    import Pane from '$lib/ui/frame/Pane.svelte';
    import Search from '$lib/ui/controls/text/Search.svelte';
    import { t } from '$lib/state/shared/words/text';
    import { loadEditor, onMac } from '$lib/ui/controls/editor/kit/load';
    import type { EditorShortcut } from '$lib/ui/controls/editor/keys/monaco-keys';
    import {
        docPick,
        listedViews,
        railOrder,
        readChord,
        readGroups
    } from '$lib/state/workbench/navigation/catalogue';
    import { chordDocs, railPages } from '$lib/state/workbench/navigation/rail';
    import { registrationLabel, type ViewProps } from '$lib/state/workbench/navigation/registry';
    import { useState } from '$lib/state/client/use';
    import { usePaneFold } from '$lib/views/shared/card/pane-fold';
    import {
        appRows,
        editorRows,
        grouped,
        groupLabel,
        latexRows,
        workbenchRows,
        type ActionNames
    } from './rows';

    const client = useState();
    const {
        appShell,
        entities: { config },
        latex,
        registry: { views }
    } = client;

    let { instance }: ViewProps = $props();

    /** The folds of the sections, by group, kept in the pane's state. */
    const fold = usePaneFold();

    const mac = onMac();
    const app = client.desktop !== undefined;

    let search = $state('');
    /** Monaco's keys, once the editor has loaded; a failed load holds its reason. */
    let editor = $state<{ shortcuts: EditorShortcut[] } | { error: string } | null>(null);

    $effect(() => {
        let live = true;
        loadEditor().then(
            (kit) => {
                if (live) editor = { shortcuts: kit.shortcuts() };
            },
            (error: unknown) => {
                if (live)
                    editor = { error: error instanceof Error ? error.message : String(error) };
            }
        );
        return () => {
            live = false;
        };
    });

    const merged = $derived(config()?.config);
    const listed = $derived(listedViews(views()));
    const docs = $derived(chordDocs(merged));
    const order = $derived(
        railOrder(listed, readGroups(merged), readChord(merged?.direct_chord), docs)
    );
    const pages = $derived(railPages(merged));

    /** The label of a view or a document a chord opens, and of a rail page by its place. */
    const names: ActionNames = {
        view: (pick) => {
            const view = listed.find((one) => one.id === pick);
            if (view !== undefined) return registrationLabel(view);
            return docs.find((entry) => docPick(entry) === pick)?.label ?? pick;
        },
        page: (index) => pages.at(index - 1)?.label ?? null
    };

    const workbench = $derived(workbenchRows(order, names, mac, app));
    const editing = $derived(latexRows(latex.editing().chords, mac));
    const monaco = $derived(
        editor !== null && 'shortcuts' in editor ? editorRows(editor.shortcuts, mac) : []
    );
    const apps = $derived(appRows(appShell.keyRows()));
    const groups = $derived(grouped([...workbench, ...monaco, ...editing, ...apps], search));
    /**
     * The width of the keys' column, the same in every section: the characters of the longest
     * keys of a row in the keys' face, and the gap between two keys, 10rem at the least.
     */
    const keyColumn = $derived.by(() => {
        const widths = groups.flatMap((section) =>
            section.rows.map((row) => ({
                chars: row.keys.reduce((sum, key) => sum + key.length, 0),
                gaps: Math.max(0, row.keys.length - 1)
            }))
        );
        const widest = widths.reduce(
            (most, one) => (one.chars + one.gaps > most.chars + most.gaps ? one : most),
            { chars: 0, gaps: 0 }
        );
        return `max(10rem, calc(${String(widest.chars)}ch + ${String(widest.gaps * 8)}px))`;
    });
</script>

<Pane title={t('views.keys')} tinted>
    {#snippet bar()}
        <Search
            value={search}
            placeholder={t('keys.search_placeholder')}
            oninput={(value: string) => (search = value)}
            fill
        />
    {/snippet}
    <div class="view" data-instance={instance.id} style:--key-column={keyColumn}>
        {#if editor === null}
            <p class="note">{t('keys.loading')}</p>
        {:else if 'error' in editor}
            <p class="note">{t('keys.editor_failed', editor.error)}</p>
        {/if}
        {#each groups as section (section.group)}
            <TreeSection
                label={groupLabel(section.group)}
                id={`keys:${section.group}`}
                open={fold.open(section.group)}
                ontoggle={() => fold.toggle(section.group)}
                sticky
                keep
                plain
                headingCase="none"
            >
                <dl>
                    {#each section.rows as row (`${row.keys.join(' ')}:${row.meaning}`)}
                        <dt>
                            {#each row.keys as key (key)}<kbd>{key}</kbd>{/each}
                        </dt>
                        <dd>{row.meaning}</dd>
                    {/each}
                </dl>
            </TreeSection>
        {:else}
            <p class="note">{t('keys.empty', search.trim())}</p>
        {/each}
    </div>
</Pane>

<style>
    /* The view is the scroller its section headings stick in, so the headings take its own top
       padding off their `top` (ui/frame/Pane.svelte, `--pane-pad-top`) and stand at its top edge
       whole. The headings run from edge to edge, as an explorer's do. */
    .view {
        --pane-pad-top: 8px;
        display: flex;
        flex-direction: column;
        height: 100%;
        overflow: auto;
        padding: 8px 0 16px;
        box-sizing: border-box;
    }

    /* The keys stand under the heading's name, their column one width in every section, narrowed
       to half the list where the pane is narrower than it. */
    dl {
        display: grid;
        grid-template-columns: min(var(--key-column), 50%) 1fr;
        gap: 2px 16px;
        margin: 0;
        padding: 2px 16px 10px calc(var(--icon-box) * var(--text-scale, 1) + 12px);
    }

    /* The keys' face sets the width of a character, which the column's width counts in. */
    dt {
        display: flex;
        flex-wrap: wrap;
        gap: 4px 8px;
        font-family: var(--font-mono);
        font-size: var(--fs-sm);
        font-weight: 700;
    }

    dd {
        margin: 0;
        font-size: var(--fs-md);
    }

    kbd {
        color: var(--accent-txt, var(--accent));
        font-family: var(--font-mono);
        font-size: var(--fs-sm);
        font-weight: 700;
    }

    .note {
        margin: 0;
        color: var(--muted-txt, var(--muted));
    }
</style>
