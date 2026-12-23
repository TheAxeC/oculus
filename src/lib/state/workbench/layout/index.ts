// Layer 2, client state. The layout facade owns the stable public import surface while sibling
// modules keep their implementation helpers private to the folder.

export {
    LAYOUT_VERSION,
    MAIN_VIEW,
    MAX_CHILDREN,
    MIN_SIZE,
    defaultLayout,
    defaultPages,
    defaultWorkbench,
    folderName,
    folderPlace,
    hostsOf,
    pageLeaf,
    samePath
} from './model.ts';
export type {
    DockEdge,
    Edge,
    Float,
    FloatPlace,
    Focus,
    FolderItem,
    FolderRef,
    Host,
    Instance,
    Keeps,
    Layout,
    Page,
    PageLeaf,
    Pages,
    Pane,
    Split,
    ViewId,
    Workbench
} from './model.ts';
export {
    activate,
    closeInstance,
    closePane,
    equalSizes,
    expand,
    expandTo,
    fold,
    foldedCount,
    insertInstance,
    isFolded,
    leafAt,
    markDocuments,
    moveInstance,
    openInstance,
    paneAt,
    removeTab,
    resize,
    restate,
    setLocked,
    setRowHidden,
    splitLeaf,
    splitPane
} from './tree.ts';
export type { KeepRule } from './tree.ts';
export {
    DOCK_MAX,
    FLOAT_MIN,
    START_DOCK,
    START_H,
    START_W,
    writeHost
} from './open/float/pages.ts';
export type { Builds, UniqueRule } from './open/float/pages.ts';
export { WINDOW_START, createFloatOps } from './open/float/store.ts';
export { createFolderOps } from './open/float/folder-store.ts';
export type { FolderLayout, FolderOps } from './open/float/folder-store.ts';
export type { FloatOps, WindowBounds } from './open/float/store.ts';
export { mayDock } from './open/float/floated/floated.ts';
export type { Side } from './open/float/floated/floated.ts';
export { createPageList } from './open/float/floated/page-list.ts';
export type { PageList } from './open/float/floated/page-list.ts';
export { createReach } from './open/float/floated/reach.ts';
export { createFloated } from './open/float/floated/store.ts';
export type { FloatedOps } from './open/float/floated/store.ts';
export type { FloatSpec } from './open/float/pages.ts';
export { newTextFileOpener, untitledLabel } from './open/untitled/new-text-file.ts';
export { carriesOutsideFiles, outsideTaker, paneDrop } from './open/untitled/dropped.ts';
export type { DroppedThing } from './open/untitled/dropped.ts';
export {
    asPreview,
    isPreview,
    keepInstance,
    previewIn,
    retarget,
    stillPreview
} from './open/preview.ts';
export { containsPage, embeddable, refusedLeaves, settlePageLeaves, showsPage } from './nested.ts';
export type { Refusal } from './nested.ts';
export { focusedPane, maximise, restore, splitWith } from './workbench.ts';
export { checkLayout, checkPages, serialiseLayout } from './saved/saved.ts';
export type { LayoutAccess } from './access.ts';
export { createStorage } from './saved/storage.ts';
export type { LayoutStorage, TabMemory } from './saved/storage.ts';
export { createLoad } from './saved/load.ts';
export type { DocSource } from './saved/docs.ts';
export { NOWHERE, createAttention } from './open/attention.ts';
export type { Attention, Beside, Touched } from './open/attention.ts';
export { createInstances } from './tabs/instances.ts';
export type { Instances } from './tabs/instances.ts';
export { carriedIndex, leftOutTabs } from './tabs/left-out.ts';
export { createOpening } from './open/opening.ts';
export type { OpenOptions, Opening } from './open/opening.ts';
export { createShowDeck, createShowInFiles, createShowPlaced } from './open/show.ts';
export type { Dock, PlaceRule } from './open/show.ts';
export { createAway } from './open/away.ts';
export type { Away } from './open/away.ts';
export type { ShowDeck, ShowInFiles } from './open/show.ts';
export {
    activePath,
    cardCursor,
    documentState,
    editorTab,
    findInstance,
    instanceFlag,
    instanceLabel,
    instanceMap,
    instanceNumber,
    instanceText,
    isInstanceOf,
    panes,
    reconcileCardCursor,
    stateId,
    tabForFile,
    tabForKind,
    tabWithEditor,
    tabsOf,
    withCardCursor
} from './instance.ts';
export type { AppOpens, FileTabReader } from './instance.ts';
export { readsAsText } from './tabs/hand-over.ts';
export type { HandOverDeps } from './tabs/hand-over.ts';
export { recordField, recordState, stateRecord } from '../../shared/page/records.ts';
