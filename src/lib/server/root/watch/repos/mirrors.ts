// Layer 2, server. The `mirrors` channel: the git state of every deposit mirror under the mirrors
// folder, keyed by the mirror's folder, read by the same reader the `git` channel's watcher uses
// (server/core/git/state.ts's `readState`), so the Deposits view draws a mirror's Graph, Stashes,
// Tags, Branches, Remotes and Worktrees with the Repositories view's own parts. No reader of the
// `git` channel sees a mirror: the mirrors folder is no root of the workspace, and this watcher
// publishes nothing else. Each state names the remote the deposit's publish and tags go to
// (`publishRemote`), so the page asks about that one whatever other remotes the mirror has.
//
// One recursive watch over the mirrors folder hears every write; an event names a mirror by its
// first segment, is filtered as the git watcher filters its own (repos/paths.ts's `relevant`: no
// `.git/objects`, no lock file, no ignored folder), and is dropped when the path last changed
// before the newest read of that mirror began, so the index a read refreshes asks for no read of
// its own. A mirror is read at most once in each throttle window. A new folder at the top of the
// mirrors folder (a mirror made) lists the mirrors again; a mirrors folder that is not there yet is
// watched once `refresh` finds it, which the deposit route and the git route call after a write.

import { existsSync, readdirSync, watch, type FSWatcher } from 'node:fs';
import { dirname, join } from 'node:path';
import type { GitState } from '../../../../data/model/index.ts';
import type { Hub } from '../../../core/channels.ts';
import { systemClock, type Clock, type Timer } from '../../../core/files/file-poll.ts';
import type { GitCredentials } from '../../../core/git/credentials.ts';
import type { RemotesStore } from '../../../core/git/remotes/remotes.ts';
import { readState } from '../../../core/git/state.ts';
import { MIRROR_REMOTE } from '../../../git/deposit/deposit-git.ts';
import { relevant, statOf } from './paths.ts';

/** Milliseconds one mirror is re-read at most once in. */
const THROTTLE = 2000;

export type MirrorsWatchOptions = {
    /** The mirrors folder, read at each listing. */
    dir: () => string;
    /** The catalog a read's sentences are worded from. */
    text: () => Record<string, string>;
    /** The hub's `git.worktrees_dir`, which the reader lists worktrees under. */
    worktreesDir: () => string;
    credentials: GitCredentials;
    /** Where each mirror's remotes are held between its reads. */
    remotes: RemotesStore;
    clock?: Clock;
    throttle?: number;
};

export type MirrorsWatcher = {
    /** Read one mirror (or the mirror a folder under it belongs to) now; settles once it landed. */
    refresh: (dir: string) => Promise<void>;
    close: () => void;
};

/** The mirrors of the folder: each folder in it that holds a `.git`. */
function mirrorsIn(dir: string): string[] {
    try {
        return readdirSync(dir, { withFileTypes: true })
            .filter((entry) => entry.isDirectory() && existsSync(join(dir, entry.name, '.git')))
            .map((entry) => join(dir, entry.name))
            .sort();
    } catch {
        return [];
    }
}

/** Watch the mirrors folder and publish the `mirrors` channel. */
export function watchMirrors(hub: Hub, options: MirrorsWatchOptions): MirrorsWatcher {
    const clock = options.clock ?? systemClock;
    const throttle = options.throttle ?? THROTTLE;
    const state: Record<string, GitState> = {};
    const timers = new Map<string, Timer>();
    const readFrom = new Map<string, number>();
    let handle: FSWatcher | null = null;
    let watched = '';
    let closed = false;
    /** Whether close ran, read again after each await. */
    const stopped = (): boolean => closed;
    let published = '';

    const publish = (): void => {
        const next = JSON.stringify(state);
        if (next === published) return;
        published = next;
        hub.publish('mirrors', { ...state });
    };

    /** Take a mirror that is gone out of the payload, and let go of its remotes. */
    const forget = (mirror: string): void => {
        options.remotes.forget(mirror);
        // eslint-disable-next-line @typescript-eslint/no-dynamic-delete -- the payload is a record keyed by folder, as the git channel's is
        delete state[mirror];
    };

    const read = async (mirror: string): Promise<void> => {
        if (closed) return;
        const began = Date.now();
        const text = options.text();
        const dir = options.worktreesDir();
        const how = { remotes: options.remotes.at(mirror) };
        const done = await readState(options.credentials, mirror, text, dir, how);
        if (stopped()) {
            options.remotes.forget(mirror);
            return;
        }
        if (done.finished && done.state.error === null) readFrom.set(mirror, began);
        if (existsSync(join(mirror, '.git'))) {
            state[mirror] = { ...done.state, publishRemote: MIRROR_REMOTE };
        } else {
            forget(mirror);
        }
        publish();
    };

    const list = async (): Promise<void> => {
        const dir = options.dir();
        const found = mirrorsIn(dir);
        for (const gone of Object.keys(state).filter((one) => !found.includes(one))) forget(gone);
        await Promise.all(found.filter((one) => !(one in state)).map(read));
        publish();
    };

    /** Whether the newest answered read of `mirror` already saw the change `path` names. */
    const seen = (mirror: string, path: string): boolean => {
        const from = readFrom.get(mirror);
        if (from === undefined) return false;
        for (let at = join(mirror, path); at.startsWith(mirror); at = dirname(at)) {
            const stat = statOf(at);
            if (stat !== undefined) return stat.ctimeMs < from;
        }
        return false;
    };

    const schedule = (mirror: string): void => {
        if (closed || timers.has(mirror)) return;
        timers.set(
            mirror,
            clock.setTimeout(() => {
                timers.delete(mirror);
                void read(mirror);
            }, throttle)
        );
    };

    const heard = (filename: string | null): void => {
        if (filename === null || filename === '') return;
        const parts = filename.split(/[/\\]/);
        const top = parts[0] ?? '';
        const mirror = join(watched, top);
        if (parts.length === 1) {
            if (!timers.has(watched)) {
                timers.set(
                    watched,
                    clock.setTimeout(() => {
                        timers.delete(watched);
                        void list();
                    }, throttle)
                );
            }
            return;
        }
        const rest = parts.slice(1).join('/');
        if (!(mirror in state) || !relevant(rest) || seen(mirror, rest)) return;
        schedule(mirror);
    };

    const open = (): void => {
        const dir = options.dir();
        if (closed || (handle !== null && watched === dir) || !existsSync(dir)) return;
        handle?.close();
        try {
            handle = watch(dir, { recursive: true }, (_event, filename) => {
                heard(typeof filename === 'string' ? filename : null);
            });
            watched = dir;
        } catch (error) {
            handle = null;
            console.error(`mirrors watch: cannot watch ${dir}: ${String(error)}`);
        }
    };

    open();
    void list();

    return {
        refresh: async (dir) => {
            open();
            const root = options.dir();
            const mirror = mirrorsIn(root).find((one) => dir === one || dir.startsWith(`${one}/`));
            if (mirror === undefined) return list();
            const timer = timers.get(mirror);
            if (timer !== undefined) clock.clearTimeout(timer);
            timers.delete(mirror);
            await read(mirror);
        },
        close: () => {
            closed = true;
            handle?.close();
            for (const timer of timers.values()) clock.clearTimeout(timer);
            timers.clear();
            for (const mirror of Object.keys(state)) options.remotes.forget(mirror);
        }
    };
}
