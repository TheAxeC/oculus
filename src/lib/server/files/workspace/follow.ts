// Layer 2, server. The open workspace as the server's objects hold it, and the polls that tell
// them it moved. Every part of the server that follows the workspace (the portfolio, the git watch,
// the language-server relay, the open-files poll, the app hosts and the apps watcher, the watch on
// the hubs' `local.yml`) asks this object for the workspace and listens to it for a change.
//
// The workspace is read when something it is read from changed and held until the next change: a
// request or a watcher that asks gets the held value and reads no disk. What it is read from is
// polled once a tick by a stat each: `workspace.json` of the state folder, the open workspace file,
// each folder of the workspace with its `project.yml` and `.oculus/project.yml` (whether it is a
// record, a hub's among them), each hub's folder with its `.oculus/config.yml`,
// `.oculus/workspaces`, `project.yml` and `.oculus/project.yml` (its settings, the files the
// switcher offers and the hubs record that makes it a hub), and each file of the recent list. Of a
// folder itself only the subfolders the walk for hubs enters count, since the walk goes through
// every folder of the workspace, and a folder whose files are written all day, as the state folder
// is when it is a folder of the workspace, would run it each time. Every read after the first runs
// where `reads` makes it, on a thread of its own in the server
// (machine/threads/workspace-reads.ts), so no request and no key typed waits for the walk. A write
// the server made itself, Make Folder a Hub... among them, calls `changed()` so the listeners hear
// of it before the write is answered, and the next tick finds no difference.
//
// A change is a difference in what the workspace serves: its file, folders (name, path and its own
// scan depth), hubs (key and folder), primary and findings.

import { readdirSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { join } from 'node:path';
import {
    entersFolder,
    HUB_FILE,
    MANIFEST,
    ROOT_FOLDER,
    WORKSPACES_FOLDER
} from '../../../data/helpers/hub-names.ts';
import {
    POLL,
    pollFile,
    signature,
    systemClock,
    type Clock,
    type FilePoll
} from '../../core/files/file-poll.ts';
import { openWorkspace, type OpenWorkspace } from './open.ts';
import { stateFileOf } from './state.ts';

/** What the parts of the server are told: the workspace now and the one before. */
type WorkspaceListener = (now: OpenWorkspace, before: OpenWorkspace) => void;

/** The server's handle on the open workspace. */
export type Workspace = {
    /** The state folder the workspace is read from. */
    stateFolder: string;
    /** The workspace in force, as the last read of it holds it. */
    open(): OpenWorkspace;
    /** Call `listener` when the workspace in force changes; the answer takes the call away. */
    subscribe(listener: WorkspaceListener): () => void;
    /**
     * Read the workspace again and tell the listeners if it differs from the last one told; settles
     * once what it read is held. A write of the workspace file or the state waits for it before it
     * answers, so the held value is never older than an answered write.
     */
    changed(): Promise<void>;
    close(): void;
};

/** What of a workspace the listeners follow. */
function shape(open: OpenWorkspace): unknown {
    return {
        file: open.file,
        folders: open.folders.map((one) => [one.name, one.dir, one.scanDepth ?? null]),
        hubs: open.hubs.map((one) => [one.name, one.dir]),
        primary: open.primary,
        findings: open.findings,
        unreadable: open.unreadable
    };
}

/**
 * What of a folder of the workspace the walk for hubs depends on: the names of the subfolders it
 * enters. A folder that cannot be listed is told by its stat, so its return is a change.
 */
function subfolders(dir: string | null): string {
    if (dir === null) return signature(dir);
    try {
        return readdirSync(dir, { withFileTypes: true })
            .filter((one) => one.isDirectory() && entersFolder(one.name))
            .map((one) => one.name)
            .sort()
            .join('/');
    } catch {
        return `unlisted:${signature(dir)}`;
    }
}

/** The folders of a workspace the walk for hubs starts at, and its hubs' folders. */
function foldersOf(open: OpenWorkspace): string[] {
    return [...open.folders, ...open.hubs].map((one) => one.dir);
}

/** The files a workspace's reading depends on, besides the state file and the open file. */
function placesOf(open: OpenWorkspace): string[] {
    const places: string[] = [];
    for (const folder of open.folders) {
        places.push(join(folder.dir, MANIFEST), join(folder.dir, ROOT_FOLDER, MANIFEST));
    }
    for (const hub of open.hubs) {
        places.push(
            join(hub.dir, HUB_FILE),
            join(hub.dir, ROOT_FOLDER, WORKSPACES_FOLDER),
            join(hub.dir, MANIFEST),
            join(hub.dir, ROOT_FOLDER, MANIFEST)
        );
    }
    places.push(...open.recent.map((one) => one.path));
    return places;
}

/** What the reads of a workspace tell the handle that asked for them. */
type ReadsTold = {
    /** A read starts now: what it is read from is compared with what it holds from here on. */
    starting: () => void;
    read: (now: OpenWorkspace) => void;
    /** A read failed, so the handle reads the workspace itself. */
    failed: () => void;
};

/** Reads of the workspace of a state folder away from the server's one thread. */
export type WorkspaceReads = (
    stateFolder: string,
    told: ReadsTold
) => {
    /** Read now, or once the read that runs has ended; settles once what it read is in force. */
    ask(): Promise<void>;
    close(): void;
};

/**
 * Hold the workspace of a state folder. `clock` drives the poll, so a test says when a tick runs.
 * The first read is made here, since the server starts from it; every later one is made by `reads`,
 * and here when none is given.
 */
export function createWorkspace(
    stateFolder: string,
    {
        clock = systemClock,
        every = POLL,
        reads
    }: { clock?: Clock; every?: number; reads?: WorkspaceReads } = {}
): Workspace {
    const listeners = new Set<WorkspaceListener>();
    let last = openWorkspace(stateFolder);
    let closed = false;
    const fixed: FilePoll[] = [];
    let placed = new Map<string, FilePoll>();

    /**
     * Poll the places `open` is read from. A place polled already keeps its poll and what that saw
     * when the read began, so a write made during the read is a change the next tick sees. Answers
     * whether a place is new, which nothing compared while the read ran.
     */
    const place = (open: OpenWorkspace): boolean => {
        const next = new Map<string, FilePoll>();
        let added = false;
        const keep = (key: string, path: string, sign: typeof signature): void => {
            if (next.has(key)) return;
            let poll = placed.get(key);
            if (poll === undefined) {
                added = true;
                poll = pollFile(path, { clock, every, sign }, moved);
                poll.reading();
            }
            next.set(key, poll);
        };
        for (const dir of foldersOf(open)) keep(`folder:${dir}`, dir, subfolders);
        for (const path of placesOf(open)) keep(`file:${path}`, path, signature);
        for (const [key, poll] of placed) if (!next.has(key)) poll.close();
        placed = next;
        return added;
    };
    const starting = (): void => {
        for (const poll of [...fixed, ...placed.values()]) poll.reading();
    };
    /** Hold what a read found and tell the listeners when it differs; whether a place is new. */
    const take = (now: OpenWorkspace): boolean => {
        const before = last;
        last = now;
        const added = place(now);
        if (isDeepStrictEqual(shape(now), shape(before))) return added;
        for (const listener of [...listeners]) listener(now, before);
        return added;
    };
    const readHere = (): void => {
        if (closed) return;
        starting();
        take(openWorkspace(stateFolder));
    };
    const away = reads?.(stateFolder, {
        starting,
        read(now) {
            if (closed) return;
            // A place first polled now may have been written while the read ran, so it is read once
            // more; that read finds no new place unless the workspace moved again.
            if (take(now)) void away?.ask();
        },
        failed: readHere
    });
    const changed = async (): Promise<void> => {
        if (closed) return;
        if (away === undefined) readHere();
        else await away.ask();
    };
    /** A place moved. Its poll says so at every tick until a read starts, and asks join. */
    function moved(): void {
        void changed();
    }
    fixed.push(
        pollFile(stateFileOf(stateFolder), { clock, every }, moved),
        pollFile(() => last.file, { clock, every }, moved)
    );
    starting();
    place(last);
    return {
        stateFolder,
        open: () => last,
        subscribe(listener) {
            listeners.add(listener);
            return () => listeners.delete(listener);
        },
        changed,
        close(): void {
            closed = true;
            away?.close();
            for (const poll of [...fixed, ...placed.values()]) poll.close();
            listeners.clear();
        }
    };
}
