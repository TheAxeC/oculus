// Layer 3, shell. The colon commands that run at once, with no argument and no list of their own:
// `:folder`, `:folder-add`, `:workspace-close`, `:crt`, the three dock toggles, `:float-page` and
// `:make-page`; the switch to a workspace file that a `:workspace` row and the menu's Open Recent
// make; the commands that open a list of their own instead (`opensAsMode`); and the words an
// unavailable command says. The palette's command rows (keys/rows/CommandRows.svelte), its
// workspace rows (keys/rows/WorkspaceRows.svelte) and the page's answer to the app menu's commands
// (window/menu-answer.ts) run them from here, so each effect is written once. The folder commands,
// Close Workspace and the switch answer what is left to say, which the palette says in itself and
// the menu as a notice.

import type { ClientState } from '$lib/state/client/context';
import type { DockEdge, Float } from '$lib/state/workbench/layout';
import {
    addFolderCommand,
    ARGUMENT_COMMANDS,
    folderCommand,
    workspaceCommand,
    type CommandOutcome,
    type PaletteCommand
} from '$lib/state/workbench/palette';
import { t } from '$lib/state/shared/words/text';
import { LSP_CHOICES } from '$lib/data/prose/lsp-servers';

/** The effects of the commands that run at once. */
export type ColonEffects = {
    /** `:folder`: the folder panel, and the folder chosen shown. */
    folder: () => Promise<CommandOutcome>;
    /** `:folder-add`: the folder panel, and the folders chosen made roots. */
    folderAdd: () => Promise<CommandOutcome>;
    /** `:workspace-close`: the open workspace file left. */
    workspaceClose: () => Promise<CommandOutcome>;
    /** A `:workspace` row picked, and Open Recent: the workspace file at `path` switched to. */
    openWorkspace: (path: string) => Promise<CommandOutcome>;
    /** `:crt`: the CRT overlay turned on or off. */
    crt: () => void;
    /** `:toggle-left-dock`, `:toggle-bottom-dock`, `:toggle-right-dock`: the floats of an edge. */
    dock: (edge: DockEdge) => void;
    /** `:float-page`: the page the reader is in put in a float. */
    floatPage: () => void;
    /** `:make-page`: the float the reader was in last made a page. */
    makePage: () => void;
};

/** The edge each dock toggle command hides or shows the floats of. */
const DOCK_COMMANDS: readonly (readonly [string, DockEdge])[] = [
    ['toggle-left-dock', 'left'],
    ['toggle-bottom-dock', 'bottom'],
    ['toggle-right-dock', 'right']
];

/** The edge a dock toggle command names, or null for any other command. */
export function dockEdgeOf(name: string): DockEdge | null {
    return DOCK_COMMANDS.find(([command]) => command === name)?.[1] ?? null;
}

/** The effects over a page's stores, each store read when its command runs. */
export function colonEffects(
    client: Pick<ClientState, 'explorer' | 'float' | 'fs' | 'layout' | 'ui' | 'windows'>
): ColonEffects {
    return {
        folder: () => folderCommand(client.explorer.openFolder),
        folderAdd: () => addFolderCommand(client.explorer.addFolders),
        workspaceClose: () => workspaceCommand(() => client.fs.closeWorkspace({ said: true }), ''),
        openWorkspace: (path) =>
            workspaceCommand((value) => client.fs.selectWorkspace(value, { said: true }), path),
        crt: () => client.ui.setCrt(!client.ui.crt()),
        dock: (edge) => client.layout.toggleDock(edge),
        floatPage: () => {
            const page = takenPage(client);
            if (page !== null) client.layout.floatPage(page);
        },
        makePage: () => {
            const float = client.layout.lastFloat();
            if (float !== null) client.windows.makePage(float.id);
        }
    };
}

/** What tells which page the commands act on: the stores of the pages, and the window's float. */
type PageClient = Pick<ClientState, 'float' | 'layout'>;

/**
 * The page `:float-page` takes: the one the reader is in, or null in the window of a float that is
 * no page, whatever pages the float shows, since the page on screen there is another window's.
 */
function takenPage({ float, layout }: PageClient): string | null {
    const own = layout.floats().find((one) => one.id === float);
    return own !== undefined && own.page === undefined ? null : layout.readerPage().id;
}

/**
 * What decides whether `:float-page` and `:make-page` can run: whether there is a page to float,
 * whether that page is in a float, and whether there is a float.
 */
export function floatedPages(client: PageClient): {
    page: boolean;
    floated: boolean;
    floats: boolean;
} {
    const { layout } = client;
    const page = takenPage(client);
    return {
        page: page !== null,
        floated: layout.floats().some((float) => float.id === page),
        floats: layout.lastFloat() !== null
    };
}

/** The edges a float is docked at, whose dock toggles can run. */
export function dockedEdges(floats: readonly Float[]): DockEdge[] {
    return floats.flatMap((one) => (one.place.kind === 'dock' ? [one.place.edge] : []));
}

/** The note an unavailable command's row carries: its own reason, else the palette's words. */
export function noteOf(command: PaletteCommand): string {
    return command.why ?? t('app.palette_unavailable');
}

/**
 * What a press of an unavailable command says in the palette: the folder commands, unavailable
 * while the folder panel is open, say so; the others say nothing there, their row's note being on
 * screen.
 */
export function pressRefusal(command: PaletteCommand): string | null {
    return command.name === 'folder' || command.name === 'folder-add'
        ? t('files.picker_busy')
        : null;
}

/** The commands that, chosen, open the list of their own instead of running. */
const MODE_COMMANDS: string[] = [
    ...ARGUMENT_COMMANDS,
    'language',
    'workspace',
    'workspace-save',
    'workspace-new',
    'eslint-config',
    'clone',
    'folder-remove',
    ...Object.values(LSP_CHOICES).map((one) => one.command)
];

/** Whether choosing a command types its name and a space, which opens its list. */
export function opensAsMode(name: string): boolean {
    return MODE_COMMANDS.includes(name);
}
