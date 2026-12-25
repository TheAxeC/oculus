// Layer 4, test helper. Synthetic session records and the tree they group into, for the tests of
// the six session views and of the selectors they read; and the files of the scan's transcript
// cache, read and planted in a folder a test made, for the tests of the session scans. Nothing here
// touches ~/.claude, ~/.codex or ~/.oculus: what the server would have folded out of a transcript
// is written out by hand, so a test states exactly the case it is about and the store is handed a
// payload the same shape the socket delivers. The names of the cache's files are spelled out here
// and not taken from the code, so a test says what is on the disk.

import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type {
    Area,
    GitState,
    GroupedSession,
    SessionRecord,
    SessionsPayload,
    Terminal,
    Workspace
} from '../../src/lib/data/model/index.ts';

/**
 * The Claude session `s1` in `/w` as a scan reads it, live with the process 101 or ended, with the
 * fields the link to its terminal reads (data/model/machine/session-link.ts).
 */
export function linkedRecord(live: boolean): SessionRecord {
    return {
        id: 's1',
        path: '/store/s1.jsonl',
        tool: 'claude',
        cwd: '/w',
        live,
        pid: live ? 101 : null
    } as unknown as SessionRecord;
}

/** The name of the cache's file that says how far back the scans read. */
export const REACH_FILE = 'oculus-scan-reach.json';

/** A file of one transcript's entry in the cache, with the fields of it the tests read or plant. */
export type CachedFile = {
    version: string;
    kind: string;
    entry: {
        path: string;
        size: number;
        mtime: number;
        offset: number;
        /** A session's accumulator. */
        acc: Record<string, unknown>;
        /** What a subagent's transcript said of its latest record and of what the agent spent. */
        stamp: { mtime: number; at: number | null };
        usage: { mtime: number; offset: number; tokens: number };
    };
};

/** The name of the file of the entry of the transcript at `path`. */
export function cachedName(path: string): string {
    return `${createHash('sha256').update(path).digest('hex')}.json`;
}

/** Every entry's file in the cache's `folder`, by the transcript's path it says. */
export function cachedFiles(folder: string): Map<string, CachedFile> {
    const found = new Map<string, CachedFile>();
    for (const name of cacheNames(folder)) {
        if (!/^[0-9a-f]{64}\.json$/.test(name)) continue;
        const file = JSON.parse(readFileSync(join(folder, name), 'utf8')) as CachedFile;
        found.set(file.entry.path, file);
    }
    return found;
}

/** Rewrite the file of the entry of the transcript at `path` with what `change` makes of it. */
export function plantCached(
    folder: string,
    path: string,
    change: (file: CachedFile) => void
): void {
    const target = join(folder, cachedName(path));
    const file = JSON.parse(readFileSync(target, 'utf8')) as CachedFile;
    change(file);
    writeFileSync(target, JSON.stringify(file));
}

/** How far back the cache in `folder` says the scans read. */
export function cachedReach(folder: string): unknown {
    return JSON.parse(readFileSync(join(folder, REACH_FILE), 'utf8'));
}

/** Write `reach` as how far back the scans read, in the cache's `folder`, made when absent. */
export function plantReach(folder: string, reach: unknown): void {
    mkdirSync(folder, { recursive: true });
    writeFileSync(join(folder, REACH_FILE), JSON.stringify(reach));
}

/**
 * The inode and the last write of each file of the cache's `folder` by its name, which a write,
 * made by a rename, changes.
 */
export function cacheStamps(folder: string): Record<string, [number, number]> {
    return Object.fromEntries(
        cacheNames(folder).map((name) => {
            const { ino, mtimeMs } = statSync(join(folder, name));
            return [name, [ino, mtimeMs]];
        })
    );
}

/** The names in the cache's `folder`, none when it is not there. */
function cacheNames(folder: string): string[] {
    const there = statSync(folder, { throwIfNoEntry: false })?.isDirectory() === true;
    return there ? readdirSync(folder).sort() : [];
}

/** One session, everything at its quiet default and the case's own fields written over it. */
export function record(id: string, over: Partial<GroupedSession> = {}): GroupedSession {
    return {
        id,
        path: `/store/${id}.jsonl`,
        slug: 'store',
        tool: 'claude',
        account: null,
        cwd: '/ws',
        firstCwd: '/ws',
        branch: 'main',
        title: id,
        ownTitle: id,
        lastPrompt: '',
        firstPrompt: null,
        model: 'claude-opus-5',
        effort: null,
        permissionMode: null,
        version: null,
        entrypoint: null,
        started: null,
        lastActivity: null,
        state: 'ended',
        live: false,
        liveStatus: null,
        pid: null,
        registryName: null,
        remote: false,
        hidden: false,
        prompts: 0,
        messages: 0,
        tokens: { input: 0, output: 0, cacheRead: 0, cacheCreation: 0, thinking: 0 },
        contextTokens: 0,
        lastCacheRead: 0,
        contextWindow: null,
        cache: { ttl: null, lastCreation: null, lastRead: null, busts: 0 },
        tools: {},
        files: [],
        agents: [],
        turns: [],
        truncated: false,
        hook: null,
        workspace: '/ws',
        workspaceReal: '/ws',
        listedUnder: '/ws',
        area: '/ws',
        secondaryAreas: [],
        pinned: false,
        ...over
    };
}

/** One terminal, as the `sessions` payload carries it. `resumes` is null unless a case says so. */
export function terminal(id: string, over: Partial<Terminal> = {}): Terminal {
    return {
        id,
        name: id,
        title: '',
        icon: '',
        color: '',
        kind: 'shell',
        app: '',
        cwd: '/ws',
        command: 'zsh',
        pid: 0,
        created: '2026-09-11T08:00:00.000Z',
        attached: false,
        resumes: null,
        task: false,
        exit: null,
        job: null,
        agent: null,
        ...over
    };
}

/** One area of a workspace, holding the sessions the grouping filed under it. */
export function area(key: string, sessions: GroupedSession[], over: Partial<Area> = {}): Area {
    return {
        key,
        short: key.split('/').pop() ?? key,
        full: key,
        known: true,
        lastActivity: null,
        sessions,
        ...over
    };
}

/** One workspace, holding its areas. */
export function workspace(key: string, areas: Area[], over: Partial<Workspace> = {}): Workspace {
    return { key, name: key.split('/').pop() ?? key, lastActivity: null, areas, ...over };
}

/** The `sessions` payload: the tree, and the records flattened out of it in the tree's order. */
export function payload(workspaces: Workspace[]): SessionsPayload {
    const records = workspaces.flatMap((one) => one.areas.flatMap((each) => each.sessions));
    return { records, workspaces, terminals: [] };
}

/** One workspace's git state, clean unless the case says otherwise. */
export function git(over: Partial<GitState> = {}): GitState {
    return {
        branch: 'main',
        ahead: 0,
        behind: 0,
        detached: false,
        staged: [],
        unstaged: [],
        untracked: [],
        conflicted: [],
        sequence: '',
        mergeMessage: '',
        remotes: [],
        configuredPush: null,
        stashes: [],
        tags: [],
        log: [],
        branches: [],
        worktrees: [],
        worktreesDir: 'trees',
        ignoresWorktrees: true,
        top: '',
        inWorkspace: true,
        upstream: false,
        localCommits: 0,
        present: true,
        repository: true,
        error: null,
        ...over
    };
}
