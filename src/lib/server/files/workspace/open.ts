// Layer 2, server. The open workspace: what `workspace.json` of the state folder names, read
// together with the workspace file it names. A workspace file is `.oculus/workspaces/<name>.yml` of
// a hub, holding `folders:` (a `name` and a `path` each), an optional `primary:` naming the key of
// one of its hubs, and an optional `settings:`, the reader's values of Oculus's options, which the
// config's merge reads (data/sources/config/merge/workspace-layer.ts):
//
//     folders:
//       - { name: research-hub, path: ~/workspace/research-hub }
//       - { name: claude, path: ~/.claude }
//     primary: main
//     settings:
//       code_theme: vscode-dark-2026
//
// The hubs are the hubs records the walk for records finds at any depth inside the workspace's
// folders (data/sources/records/manifests.ts `workspaceHubs`), each named by its key, so `primary:`
// names a hub's key and never a folder; a `primary` naming no hub's key is a finding and leaves the
// workspace with no primary. What that walk finds wrong (a hubs record with an unusable key or a
// key an earlier hub holds, a `.oculus/config.yml` with no hubs record beside it) is among the
// workspace's findings.
//
// When the state names no file, or a file that is gone, that does not parse as a map, or that does
// not lie in a hub's `.oculus/workspaces/`, the workspace is unsaved and holds the folders the
// state keeps for it (none when the state names a file that cannot be used). Nothing here throws:
// every fault is a finding or the reason a write onto the open file is refused.
//
// The answer is read at the call, from two small files, the folders' own metadata and the walk for
// hubs, so it is never older than the files: the follower (workspace/follow.ts) calls it to tell a
// change.

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { parse } from 'yaml';
import { ROOT_FOLDER, WORKSPACES_FOLDER } from '../../../data/helpers/hub-names.ts';
import { isMap } from '../../../data/helpers/guards.ts';
import { pathUnder } from '../../../data/helpers/files/paths.ts';
import { workspaceFileShape } from '../../../data/sources/config/merge/workspace-file.ts';
import { hubKeyIn } from '../../../data/sources/records/hub-list.ts';
import { workspaceHubs } from '../../../data/sources/records/manifests.ts';
import { realPath } from '../../core/paths.ts';
import {
    readFolders,
    rootsOf,
    stateEntries,
    type Root,
    type WorkspaceFinding,
    type WorkspaceFolder
} from './folders.ts';
import { readState, stateFileOf, type StateRead, type WorkspaceState } from './state.ts';

/**
 * The keys a workspace file takes, from its shape (data/sources/config/merge/workspace-file.ts).
 * The file is read by `readFile` and readFolders (folders.ts), which word their own findings.
 */
const FILE_KEYS = Object.keys(workspaceFileShape.shape);

/** A workspace file the switcher offers: where it is, its name and the key of its hub. */
type WorkspaceFileRef = { path: string; name: string; hub: string };

/** A file of the recent list, and whether it is gone. */
type RecentRef = WorkspaceFileRef & { missing: boolean };

/**
 * A hub of the open workspace: its key (`name`), its folder, and the workspace folder holding it
 * (`root`, by name) with the path inside that folder (`path`, '' at its top).
 */
export type WorkspaceHub = { name: string; dir: string; root: string; path: string };

/** The workspace in force. */
export type OpenWorkspace = {
    /** The open workspace file, or null while the workspace is unsaved. */
    file: string | null;
    /** The file's name without `.yml`, empty for the unsaved workspace. */
    name: string;
    /** The key of the hub the open file lies in, empty for the unsaved workspace. */
    hub: string;
    folders: WorkspaceFolder[];
    /** The key of the primary hub, or null with no primary. */
    primary: string | null;
    /** The folder of the primary hub, or null with no primary. */
    primaryDir: string | null;
    /** The hubs inside the folders, in the order the walk for hubs found them. */
    hubs: WorkspaceHub[];
    /** The folders as the roots the server serves. */
    roots: Root[];
    findings: WorkspaceFinding[];
    /** The file that does not read, which a write onto the open file or the state leaves alone. */
    unreadable: string | null;
    recent: RecentRef[];
    available: WorkspaceFileRef[];
    /** The state file, which the unsaved workspace and the recent list live in. */
    stateFile: string;
    /** The folder the state lives in. */
    stateFolder: string;
};

/**
 * The hub folder a path is a workspace file of, `<hub>/.oculus/workspaces/<name>.yml` of a folder
 * holding a hubs record with a usable key, or null.
 */
export function hubOfFile(file: string): string | null {
    if (!file.endsWith('.yml')) return null;
    const folder = dirname(file);
    if (basename(folder) !== WORKSPACES_FOLDER) return null;
    const oculus = dirname(folder);
    if (basename(oculus) !== ROOT_FOLDER) return null;
    const hub = dirname(oculus);
    return hubKeyIn(hub) === null ? null : hub;
}

/** Whether the file is a file that lies where a workspace file lies. */
export function usable(file: string): boolean {
    try {
        return hubOfFile(file) !== null && statSync(file).isFile();
    } catch {
        return false;
    }
}

/** The name of the workspace file `file`: its name without `.yml`. */
function nameOfFile(file: string): string {
    return basename(file, '.yml');
}

/** The hub of `hubs` whose folder is the hub folder `hub`, matched on disk, or undefined. */
export function hubAt(hub: string, hubs: readonly WorkspaceHub[]): WorkspaceHub | undefined {
    const real = realPath(hub, true) ?? hub;
    return hubs.find((one) => (realPath(one.dir, true) ?? one.dir) === real);
}

/** The key of the hub folder `hub`: its key among the hubs, else its hubs record's key. */
function hubKeyOf(hub: string, hubs: readonly WorkspaceHub[]): string {
    return hubAt(hub, hubs)?.name ?? hubKeyIn(hub) ?? '';
}

/** The workspace files of every hub, by hub in the hubs' order, then by name. */
function availableIn(hubs: readonly WorkspaceHub[]): WorkspaceFileRef[] {
    const found: WorkspaceFileRef[] = [];
    for (const hub of hubs) {
        const folder = join(hub.dir, ROOT_FOLDER, WORKSPACES_FOLDER);
        let names: string[];
        try {
            names = statSync(folder).isDirectory() ? readdirSync(folder) : [];
        } catch {
            names = [];
        }
        for (const name of names.filter((one) => one.endsWith('.yml')).sort()) {
            found.push({ path: join(folder, name), name: nameOfFile(name), hub: hub.name });
        }
    }
    return found;
}

/** The recent list as the switcher draws it. */
function recentOf(recent: readonly string[], hubs: readonly WorkspaceHub[]): RecentRef[] {
    return recent.map((path) => {
        const hub = hubOfFile(path);
        return {
            path,
            name: nameOfFile(path),
            hub: hub === null ? '' : hubKeyOf(hub, hubs),
            missing: !usable(path)
        };
    });
}

/** What reading a workspace file answers. */
type FileRead = {
    entries: unknown;
    primary: unknown;
    unreadable: string | null;
    findings: WorkspaceFinding[];
};

/** The parts of a workspace file: its entries and primary, or why it does not read. */
function readFile(file: string): FileRead {
    const none = { entries: undefined, primary: undefined };
    let text: string;
    try {
        text = readFileSync(file, 'utf8');
    } catch (error) {
        const code = (error as NodeJS.ErrnoException).code ?? 'unknown';
        return {
            ...none,
            unreadable: file,
            findings: [{ file, key: '', id: 'findings.workspace.file_unreadable', args: [code] }]
        };
    }
    let parsed: unknown;
    try {
        parsed = parse(text);
    } catch {
        return {
            ...none,
            unreadable: file,
            findings: [{ file, key: '', id: 'findings.workspace.file_unparsed', args: [] }]
        };
    }
    const record = parsed ?? {};
    if (!isMap(record)) {
        return {
            ...none,
            unreadable: file,
            findings: [{ file, key: '', id: 'findings.workspace.file_not_a_map', args: [] }]
        };
    }
    const findings: WorkspaceFinding[] = Object.keys(record)
        .filter((key) => !FILE_KEYS.includes(key))
        .map((key) => ({ file, key, id: 'findings.workspace.unknown_key', args: [key] }));
    return {
        entries: record.folders,
        primary: record.primary,
        unreadable: null,
        findings
    };
}

/** The state-held parts of an unsaved workspace's reading. */
function unsavedFrom(read: StateRead): FileRead {
    const { state } = read;
    return {
        entries: stateEntries(state.unsaved.folders),
        primary: state.unsaved.primary,
        unreadable: read.unreadable,
        findings: []
    };
}

/**
 * The primary a workspace's `primary` value names among its hubs, by key, or null with the finding
 * that names the value when it names no hub's key.
 */
function primaryOf(
    primary: unknown,
    hubs: readonly WorkspaceHub[],
    file: string
): { hub: WorkspaceHub | null; findings: WorkspaceFinding[] } {
    if (primary === undefined || primary === null) return { hub: null, findings: [] };
    const named = typeof primary === 'string' ? hubs.find((one) => one.name === primary) : null;
    if (named !== undefined && named !== null) return { hub: named, findings: [] };
    const shown = typeof primary === 'string' ? primary : JSON.stringify(primary);
    return {
        hub: null,
        findings: [
            { file, key: 'primary', id: 'findings.workspace.primary_unknown', args: [shown] }
        ]
    };
}

/**
 * Each root marked with the folders of the hubs that lie in it, by their paths inside it: every
 * hub whose folder, links followed, is the root's folder or below it, so a hub inside a folder that
 * is itself inside another folder marks both.
 */
function withHubMarks(roots: readonly Root[], hubs: readonly WorkspaceHub[]): Root[] {
    const placed = hubs.map((one) => realPath(one.dir) ?? one.dir);
    return roots.map((root) => {
        const top = realPath(root.dir) ?? root.dir;
        const paths = placed
            .map((dir) => pathUnder(top, dir))
            .filter((path): path is string => path !== null);
        return paths.length === 0 ? root : { ...root, hubs: paths };
    });
}

/**
 * The workspace in force for a state folder. Reads `workspace.json` of the folder and the file it
 * names, walks the folders for their hubs, and answers with the folders served, the hubs, the
 * primary, the findings and the switcher's lists.
 */
export function openWorkspace(stateFolder: string): OpenWorkspace {
    const stateRead = readState(stateFolder);
    const state: WorkspaceState = stateRead.state;
    const stateFile = stateFileOf(stateFolder);
    const named = state.open !== null && usable(state.open) ? state.open : null;
    const unusable = state.open !== null && named === null;
    let file: FileRead;
    if (named !== null) file = readFile(named);
    else if (unusable) file = { entries: [], primary: undefined, unreadable: null, findings: [] };
    else file = unsavedFrom(stateRead);
    const where = named ?? stateFile;
    const read = readFolders(file.entries, where);
    const walked = workspaceHubs(
        read.folders
            .filter((one) => realPath(one.dir) !== null)
            .map((one) => ({
                key: one.name,
                dir: one.dir
            }))
    );
    const hubs = walked.hubs.map((one) => ({
        name: one.key,
        dir: one.dir,
        root: one.root,
        path: one.path
    }));
    const primary = primaryOf(file.primary, hubs, where);
    const findings = [...file.findings, ...read.findings, ...primary.findings, ...walked.problems];
    if (stateRead.unreadable !== null) {
        findings.push({
            file: stateFile,
            key: '',
            id: 'findings.workspace.state_unreadable',
            args: []
        });
    }
    const hubDir = named === null ? null : hubOfFile(named);
    return {
        file: named,
        name: named === null ? '' : nameOfFile(named),
        hub: hubDir === null ? '' : hubKeyOf(hubDir, hubs),
        folders: read.folders,
        primary: primary.hub?.name ?? null,
        primaryDir: primary.hub?.dir ?? null,
        hubs,
        roots: withHubMarks(rootsOf(read.folders), hubs),
        findings,
        unreadable: file.unreadable,
        recent: recentOf(state.recent, hubs),
        available: availableIn(hubs),
        stateFile,
        stateFolder
    };
}
