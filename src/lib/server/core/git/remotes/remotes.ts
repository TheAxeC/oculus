// Layer 2, server. The remotes of a root as git reads them, with what its configuration says of
// pushes (pushes.ts), held until the configuration they came from changes. state.ts asks for them
// on every read of a root, and a read with nothing changed starts no process: it compares the marks
// of the files git took the root's configuration from with the ones taken before the remotes were
// read.
//
// The files are git's own answer: the configuration files of the repository and of the worktree,
// the reader's and the system's (`git var`), every file a key of the root comes from
// (`config --list --show-origin`), and every file an `include.path` or an `includeIf` names,
// whether it is there or not, so a file that is made later is seen when it appears. The branch that
// is checked out is part of what is compared, since a condition of an `includeIf` can name it.
//
// The marks are taken before git reads the remotes, so a file written during the read has another
// mark at the next one and is read again. A read that fails or runs out of time holds nothing.
//
// What is held belongs to one server: `remotesStore` is made with the server context and handed to
// the git watcher and the mirrors watcher. A read takes its root's slot when it begins, and a root
// the watcher drops loses its slot, so a read that ends after the drop writes to a slot no reader
// has.
//
// An address stays here as git gives it. Every form that leaves is one of
// data/places/git-address.ts, which holds no user name, password or token of an http address.

import { readFileSync, statSync } from 'node:fs';
import { dirname, isAbsolute, join, resolve } from 'node:path';
import type { GitPushRemote, GitRemote } from '../../../../data/model/index.ts';
import { copied, isAddress, shown, web } from '../../../../data/places/git-address.ts';
import { noPushes, publishForced, pushConfig, pushRemoteOf, type PushConfig } from './pushes.ts';
import type { Outcome } from '../run.ts';

/** What a root's configuration says of its remotes and of its pushes. */
type Remotes = {
    remotes: GitRemote[];
    configuredPush: GitPushRemote | null;
    pushes: PushConfig;
};

/** The remotes of a root with what they were read under: the checkout, and each file's mark. */
type Held = { read: Remotes; checkout: string; marks: Map<string, string> };

/** Where the remotes of one root are held, null before a read of them succeeded. */
export type RemotesSlot = { held: Held | null };

/** The slots of one server's roots. */
export type RemotesStore = {
    /** The slot of a root, made when it has none. */
    at(root: string): RemotesSlot;
    /** Let go of a root's slot. */
    forget(root: string): void;
};

/** An empty store of held remotes, for one server. */
export function remotesStore(): RemotesStore {
    const slots = new Map<string, RemotesSlot>();
    return {
        at(root) {
            const slot = slots.get(root) ?? { held: null };
            slots.set(root, slot);
            return slot;
        },
        forget: (root) => void slots.delete(root)
    };
}

/** One read of a root, as state.ts has it when it asks for the remotes. */
type Reading = {
    /** A git command in the root, under the read's time limit. */
    git: (args: string[]) => Promise<Outcome>;
    root: string;
    /** The top folder of the repository, empty for a bare one. */
    top: string;
    /** The git folder, as an absolute path. */
    gitDir: string;
    /** The checked-out branch, empty on a detached HEAD. */
    branch: string;
    /** Whether the ref listing holds that branch, whose row then carries its push remote. */
    listed: boolean;
};

/** A key that names a file to include as git prints it: `include.path`, `includeif.<c>.path`. */
const INCLUDE = /^include(if\..*)?\.path$/s;

/** The same keys in the form git's `--get-regexp` reads. */
const INCLUDE_KEYS = '^include(if\\..*)?\\.path$';

/**
 * The remotes of a root and, where no listed branch is checked out, the push remote git is
 * configured with there: what `slot` holds while nothing they were read under changed, else read
 * now and held. Empty when git did not answer.
 */
export async function remotesOf(slot: RemotesSlot, reading: Reading): Promise<Remotes> {
    const checkout = JSON.stringify([reading.branch, reading.listed]);
    if (slot.held !== null && slot.held.checkout === checkout && standing(slot.held.marks)) {
        return slot.held.read;
    }
    slot.held = null;
    const sources = await sourcesOf(reading);
    const listing = await reading.git(['remote', '-v']);
    const push = await configuredPush(reading);
    const said = sources === null ? null : await pushConfig(reading.git, sources.keys);
    const pushes = said ?? noPushes();
    const read = {
        remotes: listing.ok ? remotesIn(listing.text, pushes, reading.branch) : [],
        configuredPush: push === undefined ? null : pushRemoteOf(push, pushes),
        pushes
    };
    if (sources !== null && said !== null && listing.ok && push !== undefined) {
        slot.held = { read, checkout, marks: sources.marks };
    }
    return read;
}

// ---------------------------------------------------------------- the files

/**
 * What tells one state of a file from another, and the empty text for a file that is not there. A
 * device has no times in its mark: git is told to read no configuration by `/dev/null`, whose times
 * move whenever any program writes to it.
 */
function markOf(file: string): string {
    const stat = statSync(file, { bigint: true, throwIfNoEntry: false });
    if (stat === undefined) return '';
    if (stat.isCharacterDevice()) return `${stat.dev}:${stat.ino}`;
    return [stat.dev, stat.ino, stat.size, stat.mtimeNs, stat.ctimeNs].join(':');
}

/** The mark of a file, with a word of its own for one that cannot be looked at. */
function mark(file: string): string {
    try {
        return markOf(file);
    } catch {
        return 'unread';
    }
}

/** Whether every file still has the mark it was given. */
function standing(marks: Map<string, string>): boolean {
    return [...marks].every(([file, held]) => mark(file) === held);
}

/** What the root's configuration comes from: the mark of each file, and the keys they hold. */
type Sources = { marks: Map<string, string>; keys: string[] };

/**
 * The marks of every file the root's configuration comes from with the keys in them, or null when
 * git did not answer. A file is marked before the listing that shows no file without a mark, so
 * what git reads after it is not older than the marks. A listing that names a new file is asked for
 * again.
 */
async function sourcesOf(reading: Reading): Promise<Sources | null> {
    const marks = new Map<string, string>();
    const take = (files: readonly string[]): boolean => {
        const fresh = files.filter((file) => !marks.has(file));
        for (const file of fresh) marks.set(file, mark(file));
        return fresh.length > 0;
    };
    const own = await ownFiles(reading);
    if (own === null) return null;
    take(own);
    for (;;) {
        const named = await namedFiles(reading);
        if (named === null) return null;
        if (!take(named.files)) return { marks, keys: named.keys };
    }
}

/**
 * The configuration files git looks at for the root, there or not: the repository's, the
 * worktree's, the reader's and the system's. A git with no system file, or that is told to read
 * none, answers with a failure, which is no file.
 */
async function ownFiles({ git, gitDir }: Reading): Promise<string[] | null> {
    const files = [join(commonDir(gitDir), 'config'), join(gitDir, 'config.worktree')];
    for (const name of ['GIT_CONFIG_GLOBAL', 'GIT_CONFIG_SYSTEM']) {
        const done = await git(['var', name]);
        if (!done.answered) return null;
        if (done.ok) files.push(...done.text.split('\n').filter((one) => one !== ''));
    }
    return files;
}

/** The git folder the worktrees of a repository share, which a linked worktree's own names. */
function commonDir(gitDir: string): string {
    try {
        return resolve(gitDir, readFileSync(join(gitDir, 'commondir'), 'utf8').trim());
    } catch {
        return gitDir;
    }
}

/**
 * The root's keys with the files they come from and the ones an include of them names, or null when
 * git did not answer. The includes are asked for only where a key of theirs is listed.
 */
async function namedFiles({
    git,
    root,
    top
}: Reading): Promise<{ files: string[]; keys: string[] } | null> {
    const listing = await git(['config', '--list', '--name-only', '--show-origin', '-z']);
    if (!listing.ok) return null;
    const rows = pairs(listing.text);
    const base = top === '' ? root : top;
    const files = rows.flatMap(([origin]) => originFile(origin, base));
    if (rows.some(([, key]) => INCLUDE.test(key))) {
        const args = ['--show-origin', '-z', '--type=path', '--get-regexp', INCLUDE_KEYS];
        const includes = await git(['config', ...args]);
        if (!includes.ok) return null;
        for (const [origin, entry] of pairs(includes.text)) {
            const path = entry.slice(entry.indexOf('\n') + 1);
            // A path that is not absolute is read against the folder of the file that names it.
            files.push(...originFile(origin, base).map((file) => resolve(dirname(file), path)));
        }
    }
    return { files: [...new Set(files)], keys: rows.map(([, key]) => key) };
}

/** The rows of a listing of `config --show-origin -z`: each origin with the entry after it. */
function pairs(output: string): [string, string][] {
    const fields = output.split('\0');
    const rows: [string, string][] = [];
    for (let at = 0; at + 1 < fields.length; at += 2) rows.push([fields[at], fields[at + 1]]);
    return rows;
}

/** The file an origin names, against the repository's top folder, or none for another origin. */
function originFile(origin: string, base: string): string[] {
    if (!origin.startsWith('file:')) return [];
    const path = origin.slice('file:'.length);
    return [isAbsolute(path) ? path : join(base, path)];
}

// ---------------------------------------------------------------- git's answers

/**
 * The push remote git is configured with where no listed branch is checked out, as git holds it,
 * the empty text for none and undefined when git did not answer: `remote.pushDefault` on a detached
 * HEAD, and on a branch with no commit the first that is set of its `pushRemote`,
 * `remote.pushDefault` and its `remote`.
 */
async function configuredPush({ git, branch, listed }: Reading): Promise<string | undefined> {
    if (listed) return '';
    const keys =
        branch === ''
            ? ['remote.pushDefault']
            : [`branch.${branch}.pushRemote`, 'remote.pushDefault', `branch.${branch}.remote`];
    for (const key of keys) {
        const done = await git(['config', '--get', '--default=', key]);
        if (!done.ok) return undefined;
        const value = done.text.replace(/\n$/, '');
        if (value !== '') return value;
    }
    return '';
}

/** An address of `remote -v`: the address, what it is for, and a partial clone's filter. */
const ADDRESS = /^(.*) \((fetch|push)\)(?: \[[^\]]*\])?$/;

/**
 * The remotes of `git remote -v`, in git's order: a line per remote with the address it fetches
 * from and a line per address it pushes to, each address as git uses it. A remote with no address
 * is a line of its name alone. The push addresses are given where they are not the fetch address
 * alone, as a reader sees them. A name that is an address is left out: git makes such a section for
 * itself when it fetches from an address with a filter, no tracking branch can be named under it,
 * and the address may hold a password.
 */
function remotesIn(output: string, pushes: PushConfig, branch: string): GitRemote[] {
    const found = new Map<string, { fetch: string; push: string[] }>();
    for (const line of output.split('\n')) {
        const tab = line.indexOf('\t');
        if (tab === -1) continue;
        const name = line.slice(0, tab);
        if (isAddress(name)) continue;
        const held = found.get(name) ?? { fetch: '', push: [] };
        found.set(name, held);
        const [, address = '', use = ''] = ADDRESS.exec(line.slice(tab + 1)) ?? [];
        if (use === 'fetch') held.fetch = address;
        if (use === 'push') held.push.push(address);
    }
    return [...found].map(([name, { fetch, push }]) => {
        const address = shown(fetch);
        const sent = [...new Set(push.map(shown))].filter((one) => one !== '');
        const same = sent.length === 1 && sent[0] === address;
        return {
            name,
            address,
            copy: copied(fetch),
            web: web(fetch),
            push: same ? [] : sent,
            publishForced: publishForced(pushes, name, branch)
        };
    });
}
