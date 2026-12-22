<script module lang="ts">
    // Layer 3, view registration. Documents open from bookmarks and are not listed.
    import type { ViewRegistration } from '$lib/state/workbench/navigation/registry';

    export const registration: ViewRegistration = {
        id: 'document',
        label: 'views.document',
        glyph: 'views.document_glyph',
        group: '',
        order: 0,
        listed: false
    };
</script>

<script lang="ts">
    // Layer 3, view. A local HTML file under a configured root opens as a tab, from the reader's
    // bookmarks file, which the rail's Bookmarks menu lists: a project's manual, for one. A page
    // dropped in a browser tab, which gives the page its bytes and no path, is drawn from the
    // object address of its bytes the tab's state holds (`blob`,
    // state/workbench/layout/open/untitled/dropped.ts); its relative stylesheets and pictures have
    // no folder to load from, and it has no file actions.
    //
    // The document is an iframe rather than markup pulled into the page: such manuals are whole
    // documents with their own stylesheets, scripts and relative assets, and an iframe is the one
    // thing that gives them their own document to be. `allow-same-origin allow-scripts` is what
    // they need to work at all: same-origin so the browser lets their own stylesheets, images and
    // storage load from api/file, scripts so their own navigation and search run. Same-origin means
    // the frame is not walled off from this page's origin, so it could reach the page through
    // window.parent; the file it holds is the owner's own document from the owner's own disk, which
    // is the same ground api/docs renders a README on.
    //
    // The view draws the frame's slot and describes the frame to the workbench's tab frames
    // (ui/tabs/tab-frames.svelte.ts), which the frame layer draws over the slot, so a layout change
    // never loads the manual again.
    //
    // A right-click in the document opens the prose menu (views/shared/prose/prose-menu.ts), as it
    // does on rendered Markdown. The frame is a document of its own whose right-clicks never reach
    // this page, so the frame's own right-click is heard on the frame's document, each time a page
    // loads in it: what it selects and the image under the pointer are read there, and the
    // right-click is raised again on the slot at the same point, where the menu opens. With no
    // selection and no image the frame's right-click opens nothing. A key pressed with Cmd or Ctrl
    // inside the frame is raised again on the slot the same way, so the workbench's keys hear it
    // and one they take (Cmd+S among them) is kept from the browser, whose own save dialog would
    // otherwise open over the page.
    //
    // The tab draws no row of controls and hands none to the pane's strip: its path is the
    // breadcrumb the pane draws under the strip, the star and, for a file whose extension
    // `open.program_ext` maps, Open in Program stand at that bar's right end
    // (shared/links/FileBarActions.svelte), and the bookmark, Open in Browser and Open in Program
    // items are also in the tab's right-click menu (shell/panes/strip/tab-menu/tab-menu.ts).
    //
    // Over a wallpaper the frame the frame layer draws is the one surface under the document
    // (shell/frames/FrameLayer.svelte), and the empty line is read off a `Surface`.

    import ContextMenu from '$lib/ui/menu/ContextMenu.svelte';
    import type { MenuItem } from '$lib/ui/menu/menu-items';
    import { useState } from '$lib/state/client/use';
    import { proseAt, proseMenu, prosePicked } from '../../shared/prose/prose-menu';
    import Empty from '$lib/ui/frame/Empty.svelte';
    import Pane from '$lib/ui/frame/Pane.svelte';
    import FrameSlot from '$lib/ui/tabs/FrameSlot.svelte';
    import { drawFrame, useTabFrames, type FrameSpec } from '$lib/ui/tabs/tab-frames.svelte';
    import { handUp, useTabActions } from '$lib/ui/tabs/tab-actions.svelte';
    import { servedFile } from '$lib/views/shared/links/file-bar';
    import { t } from '$lib/state/shared/words/text';
    import FileBarActions from '../../shared/links/FileBarActions.svelte';
    import { fileBytesUrl } from '$lib/state/sources/fs.svelte';
    import { instanceText } from '$lib/state/workbench/layout/instance';
    import type { ViewProps } from '$lib/state/workbench/navigation/registry';

    let { instance }: ViewProps = $props();

    const {
        fs: { roots },
        layout: { openView }
    } = useState();

    const frames = useTabFrames();

    let menu: MenuItem[] = $state([]);
    let heard: { text: string; image: string | null } = { text: '', image: null };

    const root = $derived(instanceText(instance.state, 'root'));
    const path = $derived(instanceText(instance.state, 'path'));
    const label = $derived(instanceText(instance.state, 'label'));
    /** The object address of a page dropped in a browser tab, which has no root (dropped.ts). */
    const blob = $derived(instanceText(instance.state, 'blob'));

    /** The title the pane draws: the bookmark's own words, or the view's name when it has none. */
    const title = $derived(label === '' ? t('views.document') : label);
    const src = $derived(
        blob !== '' ? blob : root === '' || path === '' ? '' : fileBytesUrl(root, path)
    );
    /** Whether the page is a file a root serves, which a dropped page is not. */
    const served = $derived(blob === '' && src !== '');

    /**
     * A right-click inside the frame: read there, kept from the browser's own menu, and raised
     * again on the slot at the same point of this page, where the menu opens. A right-click the
     * browser raises for a key comes at no point, and opens at the element it was raised on.
     */
    function inFrame(event: MouseEvent): void {
        const held = frames?.frameOf(instance.id);
        const slot = frames?.slotOf(instance.id);
        if (held === undefined || slot === undefined) return;
        const view = held.contentWindow;
        heard = proseAt(event.target, view === null ? null : view.getSelection());
        const origin = window.location.origin;
        menu = proseMenu({ selection: heard.text !== '', image: heard.image, origin }, t);
        event.preventDefault();
        if (menu.length === 0) return;
        const box = slot.getBoundingClientRect();
        let x = event.clientX;
        let y = event.clientY;
        const target = event.target as { getBoundingClientRect?: () => DOMRect } | null;
        if (x === 0 && y === 0 && typeof target?.getBoundingClientRect === 'function') {
            const rect = target.getBoundingClientRect();
            x = rect.right;
            y = rect.top;
        }
        slot.dispatchEvent(
            new MouseEvent('contextmenu', {
                bubbles: true,
                cancelable: true,
                clientX: box.left + x,
                clientY: box.top + y
            })
        );
    }

    /**
     * A key with Cmd or Ctrl pressed inside the frame, raised again on the slot, where it reaches
     * the workbench's keys; a key they take is kept from the browser. A key without them is the
     * document's own (its search box, its links) and stays there.
     */
    function keyInFrame(event: KeyboardEvent): void {
        const slot = frames?.slotOf(instance.id);
        if (slot === undefined || !(event.metaKey || event.ctrlKey)) return;
        const again = new KeyboardEvent('keydown', {
            key: event.key,
            code: event.code,
            metaKey: event.metaKey,
            ctrlKey: event.ctrlKey,
            altKey: event.altKey,
            shiftKey: event.shiftKey,
            repeat: event.repeat,
            bubbles: true,
            cancelable: true
        });
        slot.dispatchEvent(again);
        if (again.defaultPrevented) event.preventDefault();
    }

    /**
     * A press on a link whose address is of another origin opens in a new tab of the browser with
     * no opener, so a manual's link to the web never replaces the page in the frame, and a link of
     * this origin stays in the frame. The target is an element of the frame's own document, so it
     * is read by its shape: `instanceof Element` is false for it.
     */
    function clickInFrame(event: MouseEvent): void {
        const target = event.target as { closest?: (selector: string) => Element | null } | null;
        const link = typeof target?.closest === 'function' ? target.closest('a[href]') : null;
        if (link === null || event.defaultPrevented) return;
        const address = new URL(
            link.getAttribute('href') ?? '',
            frames?.frameOf(instance.id)?.contentWindow?.location.href ?? window.location.href
        );
        if (address.origin === window.location.origin || !/^https?:$/.test(address.protocol))
            return;
        event.preventDefault();
        window.open(address.href, '_blank', 'noopener');
    }

    /**
     * The frame the tab holds while the file is served. Each page the frame loads is heard for its
     * right-clicks, its keys and its links by the frame layer, which hands them to these.
     */
    const frame = $derived<FrameSpec | null>(
        src === ''
            ? null
            : {
                  kind: 'document',
                  view: instance.view,
                  src,
                  title,
                  key: '',
                  hear: { contextmenu: inFrame, keydown: keyInFrame, click: clickInFrame }
              }
    );
    drawFrame(
        frames,
        () => instance.id,
        () => frame
    );

    function picked(pick: string): void {
        prosePicked(pick, heard, { openView });
    }

    // The bar's actions go up to the pane while the tab is mounted and one of them applies
    // (ui/tabs/tab-actions.svelte.ts).
    handUp(
        useTabActions(),
        () => instance.id,
        barActions,
        () => servedFile(roots(), root, path, served)
    );
</script>

<!-- The file's actions, handed up to the right end of the pane's breadcrumb bar. -->
{#snippet barActions()}
    <FileBarActions {root} {path} onDisk={served} />
{/snippet}

<Pane {title} titled={false}>
    <div class="document" data-instance={instance.id} data-root={root} data-path={path}>
        {#if src === ''}
            <Empty message={t('document.none')} glyph={t('document.none_glyph')} />
        {:else}
            <ContextMenu label={t('ui.prose_menu')} items={menu} onpick={picked}>
                <FrameSlot id={instance.id} />
            </ContextMenu>
        {/if}
    </div>
</Pane>

<style>
    .document {
        width: 100%;
        height: 100%;
        min-width: 0;
        min-height: 0;
    }
</style>
