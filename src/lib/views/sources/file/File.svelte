<script module lang="ts">
    // Layer 3, view registration. A file opens from the file browser and is not listed.
    import type { ViewRegistration } from '$lib/state/workbench/navigation/registry';

    export const registration: ViewRegistration = {
        id: 'file',
        label: 'views.file',
        glyph: 'views.file_glyph',
        group: '',
        order: 0,
        listed: false
    };
</script>

<script lang="ts">
    // Layer 3, view. One file under one root as its own tab, for the files an editor cannot show: a
    // picture, a PDF in the viewer, and a name with a link for anything else. An HTML file never
    // reaches here; the file browser opens it in the document view, which gives it a document of
    // its own so its relative assets resolve.
    //
    // A text file does not stay here either. The file browser opens one in the source tab, and a
    // text file that reaches this view another way (a bookmark, a saved layout from before, a deep
    // link) is handed to the source tab and this tab goes: one file is read in one place, whichever
    // way the reader arrived at it. Which files those are is the file's own first bytes, so a file
    // whose name does not say what it is reads as being read until they have arrived: a download
    // offered for a second over a file that is about to open in an editor would be a flicker saying
    // the wrong thing.
    //
    // Everything is read through api/file, the one route that serves a local file, so the
    // inside-root check is the same here as it is for a manual's stylesheet. A file dropped in a
    // browser tab, which gives the page its bytes and no path, is drawn from the object address of
    // its bytes the tab's state holds (`blob`, state/workbench/layout/open/untitled/dropped.ts).
    //
    // A PDF is drawn by Oculus's own viewer (pdf/viewer.svelte.ts, PDF.js), which is a box of the
    // workbench's tab frames (ui/tabs/tab-frames.svelte.ts, the kind `viewer`): the view draws the
    // box's slot and describes the box to the store, which the frame layer draws over the slot, so
    // a layout change never loads the PDF again and its page, zoom and scroll stay. The view mounts
    // the viewer once for each box, hands it to the store, and reads it back to drive it.
    //
    // The address carries the file's version from the fs store, so a file written under the open
    // tab, which is what a LaTeX build does to the PDF it rebuilds, is a new address and the viewer
    // loads the new bytes in place, at the page, offset and zoom it was at. A tab that is hidden
    // keeps the address it drew, and draws the new one, with the one request it makes, when it is
    // shown. A click on the page with Cmd or Ctrl held, or a double click when
    // `latex.reverse_synctex` says so, asks the LaTeX actions for the source line of that place
    // (state/sessions/latex/actions.ts), and a forward search that named this PDF is drawn once
    // the viewer holds it. A page an app's `open({ file: { root, path, page } })` asked is held in
    // the tab's record (state/sources/explorer/pdf-place.ts) and turned to once the pages are laid
    // out, in a tab just opened and in one that already showed the file.
    //
    // The tab draws no row of controls and hands none to the pane's strip: its path is the
    // breadcrumb the pane draws under the strip, and the viewer's controls (pdf/Controls.svelte),
    // the star and, for a file whose extension `open.program_ext` names an application for, Open in
    // Program stand at that bar's right end (shared/links/FileBarActions.svelte, handed up while
    // the file is served). Open in Program hands the file to that application, so a `.docx` or an
    // `.xlsx` the page draws no view of opens in the program that edits it. The server refuses what
    // the name cannot show (an execute bit, a Finder alias, a file it cannot read) when it is
    // pressed, and the button says so beside it.
    // The bookmark, Open in Browser and Open in Program items are also in the tab's right-click
    // menu (shell/panes/strip/tab-menu/tab-menu.ts), and a PDF's four ways to open are the viewer's
    // menu, the tab menu's and the Files row menu's. A file whose bytes are text is handed to the
    // source tab.
    //
    // The picture and the download line carry `data-tab-focus`, which is where the keyboard goes
    // when a double click keeps the tab (PaneBody.svelte): the arrow keys then scroll the picture.
    //
    // The place a PDF is read at is kept in two records of the ui store (state/sources/explorer/
    // pdf-place.ts), written as the viewer reports it: the tab's own record, which a reload, a
    // window, Return to Page and a restored page carry and which goes with the tab, and one list of
    // every file read, so a tab opened for a file starts where the file was last read. A
    // viewer is bound to the file it was mounted for. Its report reaches the file's entry whatever
    // happens to the tab, and the tab's record only while the layout still holds the tab, the tab
    // still shows this view and still shows that file, so a viewer torn down after its tab closed,
    // was pointed at another file or became another view writes no record for the tab. The list is
    // changed from what the storage holds when the report is made, so an entry another page wrote
    // is kept. The viewer is handed both places when it opens: the file's entry never moves a
    // viewer that holds its document, and the tab's record moves it when another page wrote a
    // place there, as a window does while the tab is in it. The tab's frame offers the viewer's
    // `flush` to the frame store, which runs before a tab is put in a window or copied there, so
    // the record that is carried is current.
    //
    // A picture the browser cannot load is the read failure: the message box with a control that
    // draws the picture again, which asks the server for the bytes once more.
    //
    // Over a wallpaper a PDF's pages are paper of their own; the download line is read off a
    // `Surface`.

    import { untrack } from 'svelte';
    import Empty from '$lib/ui/frame/Empty.svelte';
    import Pane from '$lib/ui/frame/Pane.svelte';
    import Surface from '$lib/ui/frame/Surface.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import FrameSlot from '$lib/ui/tabs/FrameSlot.svelte';
    import { drawFrame, useTabFrames, type FrameSpec } from '$lib/ui/tabs/tab-frames.svelte';
    import type { MenuItem } from '$lib/ui/menu/menu-items';
    import { handUp, useTabActions } from '$lib/ui/tabs/tab-actions.svelte';
    import { servedFile } from '$lib/views/shared/links/file-bar';
    import FileBarActions from '../../shared/links/FileBarActions.svelte';
    import { openSourceFile } from '../../shared/links/source-file';
    import PdfControls from './pdf/Controls.svelte';
    import { PdfViewer } from './pdf/viewer.svelte';
    import { humanSize } from '$lib/state/boards/board';
    import { fileBytesUrl } from '$lib/state/sources/fs.svelte';
    import {
        PDF_PLACES_ID,
        readAskedPage,
        readPdfPlaces,
        readTabPlace,
        withAskedPage,
        withPdfPlace,
        withTabPlace,
        type PdfPlace
    } from '$lib/state/sources/explorer/pdf-place';
    import { texKey } from './tex-keys';
    import { fileTabState, openInBrowserTab } from '$lib/state/workbench/navigation/pages';
    import { extensionOf, nameOf, opensInProgram, typeOfFile } from '$lib/state/sources/fs';
    import { sourceTabState } from '$lib/state/sessions/source/draft';
    import type { LatexRoot } from '$lib/state/sessions/latex/latex-state';
    import {
        instanceMap,
        instanceNumber,
        instanceText
    } from '$lib/state/workbench/layout/instance';
    import { t } from '$lib/state/shared/words/text';
    import type { ViewProps } from '$lib/state/workbench/navigation/registry';
    import { shownGate, useShown, useState } from '$lib/state/client/use';
    import { useTipIds } from '$lib/ui/menu/tip-ids';

    const client = useState();
    const {
        fs: { fileVersion, heldFileKind, readFileKind, roots },
        latex,
        latexActions,
        layout: { closeInstance, holding, instanceView, keepPreview, openView },
        selectors: { programApps },
        ui: { instanceState, setInstanceState, updateInstanceState },
        windows: { openInWindow },
        writes: { openFile }
    } = client;

    let { instance }: ViewProps = $props();

    const frames = useTabFrames();
    const tips = useTipIds();

    /** The address of the picture that failed to load, and the empty string while none has. */
    let unreadable = $state('');
    /** How many times the picture was asked for again, which makes a new element each time. */
    let attempt = $state(0);

    const root = $derived(instanceText(instance.state, 'root'));
    const path = $derived(instanceText(instance.state, 'path'));
    const label = $derived(instanceText(instance.state, 'label'));
    /** The object address of a file dropped in a browser tab, which has no root (dropped.ts). */
    const blob = $derived(instanceText(instance.state, 'blob'));

    const title = $derived(label === '' ? t('views.file') : label);
    const gate = shownGate(useShown());
    /** What the address of the file is made of: the root, the path and the version written. */
    const addressed = (): unknown[] => [root, path, blob, fileVersion(root, path)];
    /** The file's address as it stands, with the version the fs store holds for it. */
    const address = $derived(
        blob !== '' || root === '' || path === ''
            ? blob
            : fileBytesUrl(root, path, fileVersion(root, path))
    );
    /**
     * The address the picture and the frame draw, with the root and the path it was taken for. All
     * three move together to the file's address when the tab is shown and the root, the path or
     * the version moved since it was last drawn, so a hidden tab asks for nothing, a change of file
     * in a shown tab is drawn at once, and what is drawn (the kind, the name, the address) always
     * belongs to one file. A tab drawn shown starts at the file's address; one drawn hidden starts
     * with no address and draws the loading line until it is shown.
     */
    let drawn = $state(untrack(() => (gate.due(addressed()) ? taken() : undrawn())));
    const src = $derived(drawn.src);
    const type = $derived(typeOfFile(drawn.path));
    /** What the file opens as once that is known, and null while its first bytes are being read. */
    const known = $derived<{ kind: string; size?: number } | null>(
        blob !== '' && drawn.src !== ''
            ? typeOfFile(drawn.path)
            : drawn.root === '' || drawn.path === ''
              ? null
              : heldFileKind(drawn.root, drawn.path)
    );
    /**
     * Whether this view holds the file rather than reading it or handing it to the source tab: a
     * picture or a PDF, which the name says at once, or a file whose first bytes say it is no text.
     */
    const holds = $derived(src !== '' && known !== null && known.kind !== 'text');
    /** The size an undrawn type reports: what its opener knew, or what the head's read found. */
    const size = $derived(humanSize(instanceNumber(instance.state, 'size') || (known?.size ?? 0)));

    /**
     * Hand a text file on to the source tab, which is where every text file is read and written.
     * The preview mark goes with it, so a file opened by a single click stays the tab the next one
     * replaces; when the source tab took this instance's own place, there is nothing left to close.
     *
     * Everything this reads about the instance is taken before the first await. Opening the source
     * tab makes it the pane's active one, and the props of a component the pane is no longer
     * drawing are not this tab's any more, so an id read afterwards would name the tab that took
     * its place.
     */
    async function handOn(
        mine: string,
        own: boolean,
        fileRoot: string,
        filePath: string
    ): Promise<void> {
        if (fileRoot === '' || filePath === '') return;
        if (typeOfFile(filePath).kind !== 'other') return;
        const found = await readFileKind(fileRoot, filePath);
        if (found.kind !== 'text') return;
        const opened = openSourceFile(client, sourceTabState(fileRoot, filePath), {
            preview: own
        });
        if (opened !== mine) closeInstance(mine);
    }

    /** The file's address as it stands, with the root and the path (a dropped file's name). */
    function taken(): { src: string; root: string; path: string } {
        return { src: address, root, path: blob === '' ? path : label };
    }

    /** What a tab that has not drawn a file yet holds. */
    function undrawn(): { src: string; root: string; path: string } {
        return { src: '', root: '', path: '' };
    }

    $effect(() => {
        if (gate.due(addressed())) drawn = taken();
    });

    $effect(() => {
        const mine = instance.id;
        const own = instance.preview === true;
        const fileRoot = root;
        const filePath = path;
        untrack(() => void handOn(mine, own, fileRoot, filePath));
    });

    /**
     * The box the tab holds while it draws a PDF. A tab pointed at another file draws a new box,
     * so what the viewer kept of the file it drew last (its page, its zoom, the links followed) is
     * not carried over to this one.
     */
    const frame = $derived<FrameSpec | null>(
        src !== '' && type.kind === 'pdf'
            ? {
                  kind: 'viewer',
                  view: instance.view,
                  src: '',
                  title,
                  key: `${drawn.root}\n${drawn.path}`,
                  mount,
                  flush: () => viewer?.flush()
              }
            : null
    );
    drawFrame(
        frames,
        () => instance.id,
        () => frame
    );

    /** The viewer the frame layer holds for this tab, once its box is drawn. */
    const viewer = $derived(frames?.provided(instance.id) as PdfViewer | undefined);

    /** The place the tab's own record holds, or null. */
    function ownPlace(): PdfPlace | null {
        return readTabPlace(instanceMap(instanceState(instance.id)));
    }

    /**
     * The place to open a PDF at when the viewer holds no document: the tab's own record, else the
     * file's entry of the list, else none, which opens the top. The file's entry never moves a
     * viewer that holds its document, so another tab of the file does not pull this one.
     */
    function savedPlace(): PdfPlace | null {
        const own = ownPlace();
        if (own !== null) return own;
        const entry = readPdfPlaces(instanceState(PDF_PLACES_ID)).find(
            (one) => one.root === drawn.root && one.path === drawn.path
        );
        return entry?.place ?? null;
    }

    /** Keep a place the viewer of one tab and file reported, in the file's entry and the tab's. */
    function keepPlace(
        tab: string,
        view: string,
        file: { root: string; path: string },
        place: PdfPlace
    ): void {
        updateInstanceState(PDF_PLACES_ID, (held) =>
            withPdfPlace(readPdfPlaces(held), file.root, file.path, place)
        );
        if (holding(tab) === null || instanceView(tab) !== view) return;
        if (drawn.root !== file.root || drawn.path !== file.path) return;
        setInstanceState(tab, withTabPlace(instanceMap(instanceState(tab)), place));
    }

    /** Mount the viewer in the box the frame layer drew, and hand it to the tab frames. */
    function mount(node: HTMLDivElement): () => void {
        const tab = instance.id;
        const view = instance.view;
        const file = { root: drawn.root, path: drawn.path };
        const made = new PdfViewer(node, {
            jump: (page, x, y) =>
                void latexActions.inverse(drawn.root, drawn.path, page, x, y, instance.id),
            reverse: () => latex.settings()?.reverseSynctex ?? null,
            build: () => void latexActions.build(drawn.root, drawn.path),
            key: (event) =>
                texKey(event, {
                    build: () => void latexActions.build(drawn.root, drawn.path),
                    clean: () => void latexActions.clean(drawn.root, drawn.path),
                    view: () => void latexActions.viewPdf(drawn.root, drawn.path, instance.id)
                }),
            placed: (place) => (file.root === '' ? null : keepPlace(tab, view, file, place)),
            tips,
            words: {
                loading: t('file.pdf_loading'),
                missing: t('file.pdf_missing'),
                invalid: t('file.pdf_invalid'),
                failed: t('file.pdf_failed'),
                retry: t('file.retry'),
                build: t('file.pdf_build')
            }
        });
        const provided = frames?.provide(instance.id, made);
        return () => {
            provided?.();
            made.dispose();
        };
    }

    // The viewer draws the file at its address, which moves when the file is written.
    $effect(() => {
        if (viewer === undefined || src === '' || type.kind !== 'pdf') return;
        const key = `${drawn.root}\n${drawn.path}`;
        viewer.open(
            src,
            key,
            untrack(() => savedPlace()),
            untrack(() => ownPlace())
        );
    });

    // The PDF of a build is held against the LaTeX state of its root, which is what notices a
    // rebuild and moves the file's version, so a PDF drawn in a page that shows no other LaTeX
    // view (a float in a window of its own) is drawn again after a build as a tab of the main page
    // is.
    let built = $state<LatexRoot>(null);
    $effect(() => {
        built = null;
        if (viewer === undefined || type.kind !== 'pdf') return;
        let live = true;
        void latexActions.rootOfFile(drawn.root, drawn.path).then((found) => {
            if (live) built = found;
        });
        return () => {
            live = false;
        };
    });
    $effect(() => {
        if (built !== null) void latex.state({ root: built.root, path: built.path });
    });

    // A forward search that named this PDF is shown once, when the viewer holds the file.
    $effect(() => {
        const place = latexActions.revealFor(drawn.root, drawn.path);
        if (viewer === undefined || place === null) return;
        viewer.reveal(place);
        latexActions.taken(drawn.root, drawn.path);
    });

    // A page an app's `open` asked of this PDF is turned to once the viewer has laid out the pages
    // of the file and put back the place kept for it, which would otherwise undo the turn, and is
    // then taken out of the tab's record; a page past the end is the last.
    $effect(() => {
        const asked = readAskedPage(instanceMap(instanceState(instance.id)));
        if (viewer === undefined || type.kind !== 'pdf' || asked === null) return;
        if (!viewer.laidOut) return;
        viewer.goToPage(asked);
        setInstanceState(
            instance.id,
            withAskedPage(
                untrack(() => instanceState(instance.id)),
                null
            )
        );
    });

    /** The four ways to open the PDF, as the viewer's menu lists them. */
    const ways = $derived<MenuItem[]>([
        { id: 'tab', label: t('files.menu_open_tab') },
        { id: 'window', label: t('files.menu_open_window') },
        { id: 'browser', label: t('files.menu_open_browser') },
        ...(opensInProgram(drawn.path, programApps())
            ? [{ id: 'program', label: t('files.menu_open_program') }]
            : [])
    ]);

    /** A pick of the viewer's open menu. */
    function wayPicked(id: string): void {
        const file = { root: drawn.root, path: drawn.path };
        if (id === 'tab') keepPreview(openView('file', fileTabState(file)));
        else if (id === 'window') openInWindow(instance.id);
        else if (id === 'browser') openInBrowserTab(file);
        else if (id === 'program') void openFile(file.root, file.path);
    }

    /** Ask the server for the picture again, in a new element. */
    function retry(): void {
        unreadable = '';
        attempt += 1;
    }

    // The bar's actions go up to the pane while the tab is mounted and one of them applies
    // (ui/tabs/tab-actions.svelte.ts).
    handUp(
        useTabActions(),
        () => instance.id,
        barActions,
        () => servedFile(roots(), drawn.root, drawn.path, holds)
    );
</script>

<!-- The file's actions, handed up to the right end of the pane's breadcrumb bar. -->
{#snippet barActions()}
    <FileBarActions root={drawn.root} path={drawn.path} onDisk={holds}>
        {#snippet lead()}
            {#if viewer !== undefined && type.kind === 'pdf'}
                <PdfControls {viewer} {ways} open={wayPicked} />
            {/if}
        {/snippet}
    </FileBarActions>
{/snippet}

{#snippet again()}
    <ToolButton small label={t('file.retry')} onclick={retry} />
{/snippet}

<Pane {title} titled={false}>
    <div class="file" data-instance={instance.id} data-root={root} data-path={path}>
        {#if src === '' && (root === '' || path === '')}
            <Empty message={t('file.none')} glyph={t('file.none_glyph')} />
        {:else if src === ''}
            <Empty message={t('file.loading')} glyph={t('file.none_glyph')} />
        {:else if type.kind === 'image'}
            {#if unreadable === src}
                <Empty error message={t('file.unreadable', nameOf(drawn.path))} action={again} />
            {:else}
                {#key attempt}
                    <img
                        class="picture"
                        data-tab-focus
                        tabindex="-1"
                        alt={t('file.image', nameOf(drawn.path))}
                        {src}
                        onerror={() => (unreadable = src)}
                    />
                {/key}
            {/if}
        {:else if type.kind === 'pdf'}
            <FrameSlot id={instance.id} />
        {:else if known === null || known.kind === 'text'}
            <Empty message={t('file.loading')} glyph={t('file.none_glyph')} />
        {:else}
            <Surface>
                <div class="other" data-tab-focus tabindex="-1">
                    <Empty
                        message={t('file.other', extensionOf(drawn.path), size)}
                        glyph={t('file.other_glyph')}
                    />
                    <!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- the address is the api/file endpoint rather than a route id resolve() takes -->
                    <a class="download" href={src} download={nameOf(drawn.path)}
                        >{t('file.download')}</a
                    >
                </div>
            </Surface>
        {/if}
    </div>
</Pane>

<style>
    .file {
        display: flex;
        flex-direction: column;
        gap: 6px;
        width: 100%;
        height: 100%;
        min-width: 0;
        min-height: 0;
    }

    .picture {
        max-width: 100%;
        max-height: 100%;
        object-fit: contain;
        align-self: flex-start;
    }

    .other {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
    }

    .download {
        color: var(--accent-txt, var(--accent));
        font-size: var(--fs-sm);
    }
</style>
