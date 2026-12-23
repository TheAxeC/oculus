<script lang="ts">
    // Layer 3, shell. One pane of a tree: the tab strip over its instances, the pane menu at the
    // right of that strip, and below it the view of every tab the pane has shown, the active one
    // drawn and the rest hidden (panes/TabView.svelte). It reaches a view only through the
    // registry, so no module in the shell names a view, and a saved arrangement naming a view this
    // release does not have still renders: the tab says so and the body is empty, which is the rule
    // state/workbench/layout/ states for a ViewId the registry does not hold. A tab of a collection
    // no hub lists is left out of the strip and the body (state/workbench/layout/tabs/left-out.ts),
    // and a pane left with no tab names the missing key in its line.
    //
    // The body under the strip is panes/PaneBody.svelte: the views of the tabs the pane has shown,
    // the pointer's report of where a drop would land, the layer that takes a double click's second
    // press, and the line of an empty pane.
    //
    // It is where closing is guarded. A tab holding text no save has taken is asked about before it
    // goes, whether the close came from the tab's own control or from Delete on it, and so is a
    // pane close over more than one tab; the question is asked of the instance id, so the pane
    // learns nothing about what any view keeps.
    //
    // It is also where a drag begins and where most drops land, a tab's and a view's carried out of
    // the catalogue alike. The strip reports a press and an insertion index; the body reports an
    // edge or a centre. Neither performs anything: the drag store holds what is hovered and the
    // pointer coming up is what performs it.
    //
    // Every item of the pane menu is an operation the pointer has another path to, which is what
    // makes the menu the keyboard path: the opener takes focus and Menu already handles arrows and
    // Escape. Its last item, Hide Tab Row or Show Tab Row, is offered while the pane draws a row or
    // a path bar. A pick runs through pane-view.ts's `panePicked`, except Close, which asks first,
    // and the float items, which go through the strip menu's picks.
    //
    // The pane's top row is strip/PaneStrip.svelte's, drawn under show_tabs and editor_actions in
    // the shape the pane reads (strip/strip-shape.ts), and out of sight over the top of the view
    // while the pane hides it. A hidden pane is one stacking context, and so is its body, so the
    // row shown over the view stands above the view's own depths, and a sash's reach over the
    // pane's edge stands above the row. Its right end is the pane's header, drawn as an editor
    // group's: the split to the right as a bare icon button, drawn while the pane shows a tab, the
    // lock mark of a locked group, and the menu as its bare more-actions opener. The one pane the
    // next view opened would land in draws its strip focused, and it is the active pane of the page
    // the reader is in, so one pane strip in the window carries the accent and that tab is where a
    // view will land. The split button is the pointer's shortcut to an item the menu already holds,
    // so it takes no stop of its own and the pane's stops stay the strip and the menu.
    //
    // A right-click on a tab opens that tab's menu (strip/tab-menu/tab-menu-state.svelte.ts), whose
    // closes go through the pane's close question (strip/close-question.svelte.ts). The pane also
    // provides the store the active tab hands its own actions to (ui/tabs/tab-actions.svelte.ts):
    // the strip draws them at the right end of the breadcrumb bar, beside the breadcrumb of that
    // tab's path. It provides as well the store its views' boxes read
    // (ui/frame/toolbar/pane-head.svelte.ts): whether the tab row shows, which it does while the
    // row is the tab strip and is not hidden, and the label of each tab, so a view its tab names
    // draws no title row and hands its icon actions to the strip, which draws them before the
    // pane's own. The pane is the size container the strip measures their room against.
    //
    // A right-click on the strip's empty area or in an empty pane's body opens VS Code's editor
    // group menu (pane-view.ts's stripMenu): Open File..., New Text File, Open View (the views by
    // rail page, strip/open-view.svelte.ts: a view a page or float holds is shown where it is held,
    // and any other view opens in this pane), the four splits of the active tab, the float items of
    // the pane menu, Lock Group, the Tab Bar and Editor Actions Position submenus (which write the
    // two settings), Close through the pane menu's own close and its question, and New Terminal.
    // With editor_actions hidden it also holds the pane menu's other items (Maximise or Restore,
    // Fold, the page choices, Hide Tab Row or Show Tab Row), and Close is always offered, so
    // nothing needs the `...` button.
    //
    // The pane measures its own width into the layout store (pane-view.ts `paneWidth`).

    import {
        floatFacts,
        foldable,
        openLabels,
        isFloatItem,
        isPaneDrop,
        isPaneItem,
        leadingTab,
        paneMenu,
        panePicked,
        paneWidth,
        stripMenu,
        shownTabPath,
        stripHovered,
        stripPicked,
        topRow
    } from '$lib/shell/panes/pane-view';
    import { createCloseQuestion } from './strip/close-question.svelte';
    import { createOpenView } from './strip/open-view.svelte';
    import { useFileProblems } from './strip/file-problems';
    import { stripTab, stripTabFacts } from './strip/strip-tab';
    import { createTabMenu } from './strip/tab-menu/tab-menu-state.svelte';
    import { caretSymbols, crumbPicked, tabCrumbs, type Crumb } from './strip/tab-crumbs';
    import { provideTabActions } from '$lib/ui/tabs/tab-actions.svelte';
    import { providePaneHeads } from '$lib/ui/frame/toolbar/pane-head.svelte';
    import CloseQuestion from '$lib/ui/controls/confirm/CloseQuestion.svelte';
    import type { MenuItem } from '$lib/ui/menu/menu-items';
    import type { Tab } from '$lib/ui/tabs/tab-strip';
    import { markAt } from '$lib/state/workbench/drag.svelte';
    import { t } from '$lib/state/shared/words/text';
    import PaneBody from './PaneBody.svelte';
    import PaneStrip from './strip/PaneStrip.svelte';
    import StripSaid from './strip/StripSaid.svelte';
    import { stripShape } from './strip/strip-shape';
    import { useStripActions } from '$lib/shell/titlebar/strip-actions.svelte';
    import { editorActions, showTabs } from '$lib/state/shared/words/appearance';
    import {
        carriedIndex,
        leftOutTabs,
        newTextFileOpener,
        panes,
        type Instance,
        type Layout,
        type WindowBounds
    } from '$lib/state/workbench/layout';
    import { useState } from '$lib/state/client/use';
    import { answersCommands, type PaneCommand } from '../keys/key-dom';
    import { windowBoundsOfPane } from './floats/window-bounds';

    const client = useState();
    const problemsOf = useFileProblems();

    const {
        layout: {
            activateInstance,
            closePane,
            currentPage,
            everyPage,
            floats,
            focused,
            keepPreview,
            layout,
            lockPane,
            mayShow,
            measurePane,
            openingInstance,
            openInPane,
            pages,
            showFolderInFiles,
            showInFiles,
            touchPane,
            unpinTab,
            windowFloat,
            windowPane
        },
        drag: { dragging, hover, start },
        fs: { roots: servedRoots, workspaces },
        documents,
        editorStatus,
        selectors: { docPlaceFor, hubVocabs },
        terminals: { newTerminalIn },
        ui: { setPaneStrip }
    } = client;

    /** The store the views of this pane hand the active tab's own actions to. */
    const tabActions = provideTabActions();
    /** The store its views' boxes read: whether the tab row shows, and the tabs' labels. */
    const heads = providePaneHeads(
        () => shape.row === 'tabs' && row === 'shown',
        () => tabs
    );

    type Props = {
        /**
         * The node SplitView handed the snippet. Only a pane is drawn; a split never reaches here.
         */
        node: Layout;
        /**
         * The page whose tree holds this pane, which is the page shown at a leaf when the pane is
         * inside one and the page on screen otherwise. Every store call the pane makes names it, so
         * a pane of a page shown inside another acts on its own page and not on the one around it.
         * The pane of a float names the float by its id here.
         */
        page?: string;
        /**
         * This pane's path in the page's tree, which is what a drop and every menu item name it by.
         */
        path?: number[];
        /** Open the palette with a prefill, as Cmd+K opens it; the strip menu's Open File... */
        onpalette?: (prefill: string) => void;
    };

    let { node, page = currentPage().id, path = [], onpalette = () => undefined }: Props = $props();

    /** The pane's tabs, the ones drawn and the collections' left out (tabs/left-out.ts). */
    const split = $derived(leftOutTabs(node.kind === 'pane' ? node.tabs : [], hubVocabs()));
    const instances = $derived<Instance[]>(split.drawn);
    const chosen = $derived(node.kind === 'pane' ? node.active : '');
    const active = $derived(
        instances.some((one) => one.id === chosen) ? chosen : (instances.at(0)?.id ?? '')
    );
    const shown = $derived(instances.find((instance) => instance.id === active));
    const maximised = $derived(focused(page) !== null);
    /** The float this pane is in, when its page is the id of one, whose items its menus offer. */
    const float = $derived(floats().find((one) => one.id === page));
    /**
     * Whether this is the pane the next view opened lands in: the one holding the instance it
     * joins.
     */
    const activePane = $derived(active !== '' && openingInstance()?.id === active);
    const lead = $derived(active !== '' && leadingTab(client.layout, client.float) === active);

    /**
     * A press or the focus inside the pane makes it the active one, as a click in an editor group
     * does in VS Code, so the palette's editor items and go-to-line answer for the tab the reader
     * is typing in and not only for the tab last chosen from a strip. A press or the focus on a tab
     * of the strip leaves the shown tab alone, since the strip activates the tab pressed, which is
     * then the tab used last.
     */
    function entered(event: Event): void {
        touchPane(page);
        const onTab = event.target instanceof Element && event.target.closest('[role="tab"]');
        if (active !== '' && !activePane && !onTab) activateInstance(active, page);
    }

    /** The roots the server serves, which a file tab's path and breadcrumb are read against. */
    const served = $derived(workspaces());
    const roots = $derived(servedRoots());

    /** The path a tab shows, written from its root's folder with the home folder as `~`. */
    const pathOf = (instance: Instance): string | null =>
        shownTabPath(instance, roots, served.home, docPlaceFor(instance));

    /** A tab per instance (strip/strip-tab.ts). */
    const facts = stripTabFacts(client, pathOf, problemsOf);
    const tabs = $derived<Tab[]>(instances.map((instance) => stripTab(instance, facts, t)));

    /**
     * The drag, and where in this pane's own tabs the tab being dragged sits, if it is one of them.
     * A view carried out of the catalogue is no tab yet, so it sits nowhere in the strip.
     */
    const held = $derived(dragging());
    const own = $derived(
        held?.kind !== 'tab' ? -1 : instances.findIndex((one) => one.id === held.id)
    );

    /**
     * The mark, when the drag is over this pane's strip (pane-view.ts `isPaneDrop`): back in the
     * indices the tabs are drawn in.
     */
    const dropIndex = $derived(
        held?.drop?.kind === 'strip' && isPaneDrop(held.drop, page, path, currentPage().id)
            ? markAt(carriedIndex(split, held.drop.index, own, false), own)
            : null
    );

    /**
     * The breadcrumb of the active tab's path, then the symbols of its file that hold its caret,
     * empty for a tab naming no file.
     */
    const crumbs = $derived.by(() => {
        if (shown === undefined) return [];
        const symbols = documents.symbolsOf(shown.id);
        const around = caretSymbols(symbols, editorStatus.statusOf(shown.id)?.caret);
        return tabCrumbs(
            shown,
            roots.map((one) => one.key),
            around,
            docPlaceFor(shown)
        );
    });

    const locked = $derived(node.kind === 'pane' && node.locked === true);
    /** The window's title bar strip, which the pane's actions go up to under some settings. */
    const windowStrip = useStripActions();
    /** The pane's top row under the two settings and its lock (strip/strip-shape.ts). */
    const shape = $derived(
        stripShape(showTabs(), editorActions(), tabs, active, locked, windowStrip !== undefined)
    );

    /** What the pane's top offers: a row or a path bar to hide or to show again, or neither. */
    const row = $derived(
        topRow(
            shape,
            crumbs.length > 0 || tabActions.of(active) !== undefined,
            node.kind === 'pane' && node.rowHidden === true
        )
    );

    const items = $derived<MenuItem[]>(
        paneMenu(
            {
                float: floatFacts(float, floats()),
                pages: pages(),
                host: page,
                mayShow: (nested) => mayShow(page, nested),
                maximised,
                foldable: foldable(layout(page), path),
                holdsTab: active !== '',
                windows: client.desktop !== undefined,
                row
            },
            t
        )
    );

    const viewOpener = createOpenView({ client, page: () => page, path: () => path });

    /** The strip's and the empty body's right-click menu. */
    const stripItems = $derived<MenuItem[]>(
        stripMenu(
            {
                holdsTab: active !== '',
                panes: panes(layout(page)).length,
                float: floatFacts(float, floats()),
                locked,
                tabBar: showTabs(),
                actions: editorActions(),
                paneItems: items,
                windows: client.desktop !== undefined,
                openView: viewOpener.item()
            },
            t
        )
    );

    const openText = newTextFileOpener(openInPane, () => openLabels(everyPage(), layout));

    function stripPick(id: string): void {
        if (viewOpener.picked(id)) return;
        if (isPaneItem(id)) {
            pick(id);
            return;
        }
        stripPicked(
            id,
            { active, path, page },
            {
                ...client.layout,
                openPalette: onpalette,
                close: () => pick('close'),
                newTerminalIn,
                makePage: client.windows.makePage,
                windowPane: (at, host) => windowPane(at, windowBounds(), host),
                windowFloat: (id) => windowFloat(id, windowBounds()),
                switchMain: () => client.desktop?.bridge.focusMain(),
                newTextFileIn: openText,
                setLocked: (at, where, locked) => lockPane(where, locked, at),
                setAppearance: setPaneStrip
            }
        );
    }

    const question = createCloseQuestion({
        client,
        instances: () => instances,
        labelOf: (id) => tabs.find((tab) => tab.id === id)?.label ?? id,
        page: () => page
    });
    const { askAndClose, closeByKey, closeTab } = question;

    /** The pane's element, whose place on the screen a new window opens at. */
    let element: HTMLElement | undefined = $state();

    /** Cmd+W and Cmd+N arrive as commands (keys/key-dom.ts); Cmd+W spares a pinned tab. */
    function paneCommand(command: PaneCommand): void {
        if (command === 'close-tab' && active !== '') void closeByKey(active);
        else if (command === 'new-text-file') openText(page, path);
    }

    /** Where a new window made from this pane, or from the float it is in, opens on the screen. */
    const windowBounds = (): WindowBounds => windowBoundsOfPane(element, float?.place);

    const tabMenu = createTabMenu({
        client,
        windowBounds,
        instances: () => instances,
        page: () => page,
        path: () => path,
        roots: () => roots,
        shown: () => active,
        stripItems: () => stripItems,
        stripPick,
        closeTab,
        askAndClose
    });

    function press(id: string, point: { x: number; y: number }): void {
        const tab = tabs.find((one) => one.id === id);
        if (tab === undefined) return;
        start(id, tab.label, point);
    }

    /** A drag over the strip, at a drawn index or off the tabs (pane-view.ts `stripHovered`). */
    function stripHover(index: number | null): void {
        const carried = dragging();
        if (carried !== null) stripHovered(carried, index, { tabs: split, own, path, page }, hover);
    }

    /**
     * Close of the pane menu. Closing a pane closes every tab in it at once, and a tab holds a
     * view's own state, so the pane takes the same question a tab's own close control takes over
     * the tabs it would take away.
     */
    function closeAll(): void {
        const ids = tabs.map((tab) => tab.id);
        void askAndClose(
            `pane:${path.join('.')}`,
            ids,
            t('ui.pane_close_confirm', tabs.length),
            () => closePane(path, page)
        );
    }

    function pick(id: string): void {
        if (isFloatItem(id)) stripPick(id);
        else if (id === 'close') closeAll();
        else panePicked(id, { active, path, page }, client.layout);
    }
</script>

<!-- The pointer press is taken on the way down, before the control under it takes the focus, so the
     page a view opens into is this pane's page from the first press. -->
<div
    class="pane"
    bind:this={element}
    {@attach answersCommands(paneCommand)}
    {@attach paneWidth(measurePane, page, path)}
    class:floated={float !== undefined && (maximised || path.length === 0)}
    class:row-hidden={row === 'hidden'}
    data-pane
    data-pane-path={path.join('.')}
    data-pane-page={page}
    onpointerdowncapture={entered}
    onfocusin={entered}
    data-pane-active={active}
    data-pane-view={shown?.view}
>
    <PaneStrip
        {tabs}
        {active}
        {shape}
        hidden={row === 'hidden'}
        menuRead={tabMenu.read}
        onmenupick={tabMenu.pick}
        carrying={own >= 0}
        canSplit={active !== ''}
        {items}
        {crumbs}
        barActions={tabActions.of(active)}
        viewActions={heads.actionsOf(active)}
        oncrumb={(crumb: Crumb) =>
            crumbPicked(crumb, {
                showFolderInFiles,
                showInFiles,
                goTo: (line, column) => editorStatus.ask(active, { kind: 'goto', line, column })
            })}
        onunpin={unpinTab}
        {dropIndex}
        focused={activePane}
        {lead}
        onselect={(id: string) => activateInstance(id, page)}
        onclose={closeTab}
        ondblclick={(id: string) => keepPreview(id)}
        onpointerdown={press}
        onhoverindex={held === null ? undefined : stripHover}
        onsplit={() => pick('split_right')}
        onunlock={() => lockPane(path, false, page)}
        onpick={pick}
    />
    {#if tabMenu.said() !== ''}
        <StripSaid words={tabMenu.said()} />
    {/if}
    <PaneBody
        {instances}
        left={split.left}
        {active}
        {page}
        {path}
        keeps={node.kind === 'pane' ? node.keeps : undefined}
        items={stripItems}
        onpick={stripPick}
        onsaid={tabMenu.tell}
    />
</div>

<CloseQuestion
    message={question.message()}
    onconfirm={question.confirmed}
    oncancel={question.cancel}
    onsave={question.saves() ? question.save : undefined}
/>

<style>
    /* The pane is the container of its width, which the room of the view's icon actions in the
       strip is measured from (strip/PaneStrip.svelte). */
    .pane {
        container-type: inline-size;
        display: flex;
        flex-direction: column;
        width: 100%;
        height: 100%;
        min-width: 0;
        min-height: 0;
        background: var(--panel);
        border: 1px solid var(--line);
        border-radius: var(--radius);
        box-sizing: border-box;
        overflow: hidden;
    }

    /* A float draws a border around its layout, so a pane that fills it draws none. */
    .pane.floated {
        border: 0;
        border-radius: 0;
    }

    /* Over a wallpaper the pane box paints nothing and keeps its border: the tab strip and the view
       inside the body each keep their own fraction of their colour, so the picture reads through
       one translucent layer rather than two and shows plainly around whatever the view draws. */
    :global(body.wall) .pane {
        background: transparent;
    }

    /* A pane whose row is hidden, and its body, are each a stacking context, so the row shown over
       the view stands above the view's own depths and below a sash's reach over the pane's edge. */
    .pane.row-hidden,
    .pane.row-hidden :global([data-pane-body]) {
        isolation: isolate;
    }
</style>
