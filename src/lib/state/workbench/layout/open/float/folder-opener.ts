// Layer 2, client state. The workbench: a page that belongs to one folder. This module makes the
// page's arrangement from the `workbench:` key of the merged config, gives each of its tabs the
// folder, marks the arrangement's empty pane as the page's documents pane (`Pane.documents`, where
// a view opened from the workbench lands first), names the page, opens the item the page was opened
// for in that pane, and remakes the page for Reset layout. The layout store
// (state/workbench/layout/open/float/folder-store.ts) shows an open page, makes one from its kept
// layout, or asks this module for the arrangement; it knows nothing of the views.
//
// Each tab starts limited to the folder in the state its view reads: Files is rooted at it (`top`),
// Search is under it (`under`), Problems is scoped to its root and path (`scope` and `under`),
// Repositories and the sessions list hold it as `folder` (limit.ts), LaTeX points at it in the
// folder-only shape `{ root, path }` that names the folder's first main file, and a Terminal tab's
// composer opens in it. Files and LaTeX carry no folder name, so their tabs read Files and LaTeX. A
// tab of a view that is not listed here starts as the arrangement gives it.
//
// The Deposits tab belongs to the project the page was opened for (the item is the project view):
// it starts limited to that project's deposit (`project` in its state), and the arrangement drops
// it for a page opened for no project and for a project with no deposit. Whether a project has a
// deposit is data/shapes/project-facts.ts's `hasDeposit`, the rule the Deposits view's list keeps.

import { fields } from '../../../../../data/helpers/guards.ts';
import type { Project } from '../../../../../data/model/index.ts';
import { hasDeposit } from '../../../../../data/shapes/project-facts.ts';
import { parseArrangement } from '../../../navigation/arrangement.ts';
import { defaultAgent } from '../../../../shared/words/appearance.ts';
import {
    closeInstance,
    folderName,
    markDocuments,
    restate,
    tabsOf,
    type FolderItem,
    type FolderLayout,
    type FolderRef
} from '../../index.ts';
import { stateRecord } from '../../../../shared/page/records.ts';
import type { LayoutStore } from '../../../layout.svelte.ts';
import type { FsRoot } from '../../../../sources/explorer/view/place.ts';
import { limitDir, withLimit } from '../../../../sources/explorer/view/limit.ts';
import { rootedState } from '../../../../sources/explorer/view/tab-roots.ts';
import { splitState } from '../../../../sessions/terminal/composer/composer.ts';
import { TERMINAL_VIEW } from '../../../../sessions/terminal/terminal-tabs.ts';

/** What one tab starts with: its layout state, and the state its view keeps in the ui store. */
type Start = { layout?: unknown; ui?: unknown };

/** What the workbench needs of the rest of the client. */
export type FolderPagesDeps = {
    /** The merged config, whose `workbench` key is the arrangement. */
    config: () => Record<string, unknown> | undefined;
    /** The roots this page serves, whose key a folder names. */
    roots: () => FsRoot[];
    /** The project of an id in the open portfolio, or nothing. */
    project: (id: string) => Project | undefined;
    layout: Pick<LayoutStore, 'openFolderPage' | 'resetFolderPage' | 'pages' | 'openView'>;
};

/** The workbench operations of a client. */
export type FolderPages = {
    /**
     * Show the workbench of a folder, made when none is open: named by `label` when the caller has
     * the item's name, else by the folder, and with the item opened in its documents pane when the
     * page is made new. The id of the page, or the empty text when the folder is under no served
     * root or the arrangement does not read.
     */
    open: (folder: FolderRef, opened?: { label?: string; item?: FolderItem }) => string;
    /** Make a workbench again from the arrangement; whether it was remade. */
    reset: (id: string) => boolean;
    /** Whether a workbench can be opened for a root: a served root's key. */
    served: (root: string) => boolean;
};

/** The view a page opened for a project holds in its documents pane. */
const PROJECT_VIEW = 'project';

/** The view of the deposits, whose tab a page opened for a project with a deposit keeps. */
const DEPOSITS_VIEW = 'deposits';

/** The id of the project a page was opened for, or the empty text. */
function projectIdOf(item: FolderItem | undefined): string {
    return item?.view === PROJECT_VIEW ? stateRecord(item.state) : '';
}

/** Whether a project has a deposit: its code folder, or a `repo` or `url` its manifest names. */
function depositOf(project: Project | undefined): boolean {
    return (
        project !== undefined && hasDeposit(project.codeFolder === true, project.codeAvailability)
    );
}

/**
 * What each view of the page starts with, given the folder and the project it is for; a Terminal
 * tab's composer takes the folder's absolute path, which `dir` is, or null for a root not served,
 * and the `terminal.default_agent` option, and starts empty before the page has its settings.
 */
function startOf(view: string, folder: FolderRef, project: string, dir: string | null): Start {
    const agent = defaultAgent();
    switch (view) {
        case 'files':
            return {
                layout: { root: folder.root, path: folder.path },
                ui: rootedState(undefined, folder)
            };
        case 'search':
            return { ui: { root: folder.root, under: folder.path } };
        case 'problems':
            return { ui: { scope: folder.root, under: folder.path } };
        case 'repositories':
        case 'session-list':
            return { ui: withLimit(undefined, folder) };
        case 'latex':
            return { layout: { root: folder.root, path: folder.path } };
        case DEPOSITS_VIEW:
            return { ui: { project } };
        case TERMINAL_VIEW:
            return dir === null || agent === null ? {} : { ui: splitState(dir, agent) };
        default:
            return {};
    }
}

/**
 * The arrangement given the folder and the project the page is for (the empty text for none): each
 * tab restated, the ui state each one starts with, and no Deposits tab unless `deposit` is true.
 */
function arranged(
    node: unknown,
    folder: FolderRef,
    project: string,
    deposit: boolean,
    dir: string | null
): FolderLayout | null {
    const made = parseArrangement(node);
    if (made === null) return null;
    let root = made.root;
    const states: Record<string, unknown> = {};
    for (const tab of tabsOf(root)) {
        if (tab.view === DEPOSITS_VIEW && !deposit) {
            root = closeInstance(root, tab.id);
            continue;
        }
        const start = startOf(tab.view, folder, project, dir);
        if (start.layout !== undefined) root = restate(root, tab.id, start.layout);
        if (start.ui !== undefined) states[tab.id] = start.ui;
    }
    return { workbench: { ...made, root: markDocuments(root) }, states };
}

export function createFolderPages(deps: FolderPagesDeps): FolderPages {
    const served = (root: string): boolean => deps.roots().some((one) => one.key === root);

    function make(folder: FolderRef, item?: FolderItem): FolderLayout | null {
        const project = projectIdOf(item);
        const deposit = project !== '' && depositOf(deps.project(project));
        const dir = limitDir(deps.roots(), folder);
        return arranged(fields(deps.config()).workbench, folder, project, deposit, dir);
    }

    function open(folder: FolderRef, opened: { label?: string; item?: FolderItem } = {}): string {
        if (!served(folder.root)) return '';
        const shown = deps.layout.openFolderPage({
            folder,
            label: opened.label ?? folderName(folder),
            item: opened.item,
            make: () => make(folder, opened.item)
        });
        if (shown === null) return '';
        if (shown.how === 'made' && opened.item !== undefined) {
            deps.layout.openView(opened.item.view, opened.item.state, shown.id);
        }
        return shown.id;
    }

    function reset(id: string): boolean {
        const page = deps.layout.pages().find((one) => one.id === id);
        if (page?.folder === undefined) return false;
        const layout = make(page.folder, page.item);
        if (layout === null || !deps.layout.resetFolderPage(id, layout)) return false;
        if (page.item !== undefined) deps.layout.openView(page.item.view, page.item.state, id);
        return true;
    }

    return { open, reset, served };
}
