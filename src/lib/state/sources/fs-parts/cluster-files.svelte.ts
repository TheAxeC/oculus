// Layer 2, client state. Where Live HPC's Files section takes its files from: a file store and an
// explorer store over one cluster's folders, read and written through the cluster route
// (`CLUSTER_FILES_PATH`, server/machine/hpc/files/), which the section hands the explorer tree in
// place of the page's own (views/system/machine/hpc/files/). Each is the page's store with the
// calls the tree makes over a folder or an item replaced, so the Files view's reads and operations
// are the page's stores unchanged.
//
// A folder is listed when the tree first asks for it, again after an operation in it, and on
// Refresh; nothing watches the cluster. The folders asked for at once are listed in one request and
// one ssh run, those of the home tree and of every folder opened by Go to folder together. Every
// file is answered as text, so it opens in the editor, which refuses a file that is not UTF-8 text
// or caps a large one as it does a local file. Cut, Copy and Paste, a drag, New File..., New
// Folder..., Rename..., Upload... and a drop from the Mac each post one operation; Delete deletes
// for good, since a cluster has no Trash, and nothing is undone. A request that fails, or a run the
// cluster refuses, keeps every listing as it was and leaves the remote's own words on the section's
// note line (`said`), cleared by the next operation that goes through. For Open in Integrated
// Terminal the route answers the ssh line a shell of the page runs (`terminalLine`), so the
// terminal logs in on the cluster in the row's folder.

import {
    CLUSTER_FILES_PATH,
    clusterOfRoot,
    clusterRoot
} from '../../../data/helpers/files/address.ts';
import { OPS_REFUSALS, type OpsPlace } from '../../../data/file-ops.ts';
import { isMap } from '../../../data/helpers/guards.ts';
import { postWithToken, type TokenSource } from '../../shared/stores/token-post.ts';
import type { WriteAnswer } from '../../shared/stores/shapes.ts';
import { nameOf, treeKey, type FsEntry, type FsRoot, type ListingShown } from '../fs.ts';
import type { FsStore, Listing } from '../fs.svelte.ts';
import type { Clipboard, Confirm, ExplorerStore, Outcome, Placed } from '../explorer/ops.svelte.ts';

/** What the section draws from: the two stores, the note line and the calls of its controls. */
export type ClusterFiles = {
    fs: FsStore;
    explorer: ExplorerStore;
    /**
     * The ssh command line a shell of the page runs to log in on the cluster in the folder a
     * row's absolute path names: `~` and a path under it are the home tree's, any other path a
     * folder opened by Go to folder; or the remote's words for why there is none.
     */
    terminalLine: (cwd: string) => Promise<{ line: string } | { error: string }>;
    /** The remote's words for the last request that failed, or the empty string. */
    said: () => string;
    /** List every folder held again; settled once the answer is held. */
    refresh: () => Promise<void>;
    /** Whether a folder of the cluster can be read: the empty string, or the remote's words. */
    probe: (folder: string) => Promise<string>;
};

/** What the stores are made over. */
export type ClusterInput = {
    /** The cluster's key of `slurm.resource`. */
    cluster: () => string;
    /** The roots the section draws: the cluster's home and each folder opened by Go to folder. */
    roots: () => FsRoot[];
    fs: FsStore;
    explorer: ExplorerStore;
    tokens: TokenSource;
};

/**
 * One folder as the store holds it: its root and path, its entries once read, and why its last read
 * failed.
 */
type Held = {
    root: string;
    path: string;
    entries: FsEntry[] | null;
    error: string;
    loading: boolean;
};

/** What a read of a folder sets of its state. */
type Read = Omit<Held, 'root' | 'path'>;

/** One folder of a root, as a list request names it. */
type Folder = { root: string; path: string };

/** One answer of the route: its body, or why there was none. */
type Posted = { body: Record<string, unknown>; failed: string };

/** The path of a name in a folder. */
function joined(folder: string, name: string): string {
    return folder === '' ? name : `${folder}/${name}`;
}

/** The folder a path sits in, '' for a path at the top of its root. */
function parentPath(path: string): string {
    const at = path.lastIndexOf('/');
    return at < 0 ? '' : path.slice(0, at);
}

/** The entries a listing shows: a name starting with a dot only while hidden entries are shown. */
function shownEntries(entries: FsEntry[], shown?: ListingShown): FsEntry[] {
    return shown?.hidden === true ? entries : entries.filter((one) => !one.name.startsWith('.'));
}

/** One entry of a list answer, or null for anything else. */
function entryOf(value: unknown): FsEntry | null {
    if (!isMap(value)) return null;
    const { name, kind, size, mtime, link } = value;
    if (typeof name !== 'string' || (kind !== 'file' && kind !== 'dir')) return null;
    return {
        name,
        kind,
        size: typeof size === 'number' ? size : 0,
        mtime: typeof mtime === 'number' ? mtime : 0,
        ...(link === true ? { link: true as const } : {})
    };
}

/** Build the section's stores. Called while a component is initialised, since they hold state. */
export function createClusterFiles(input: ClusterInput): ClusterFiles {
    let held = $state<Partial<Record<string, Held>>>({});
    let said = $state('');
    let answered = $state(0);
    let clip = $state<Clipboard | null>(null);
    /**
     * The folders asked for and not yet sent, by tree key, sent together once the caller is done.
     */
    const pending = new Map<string, Folder>();
    /**
     * The send that will carry the folders now pending, settled once its answer is held, or null
     * while nothing waits to be sent.
     */
    let sending: Promise<void> | null = null;

    async function post(body: Record<string, unknown>): Promise<Posted> {
        try {
            const response = await postWithToken(CLUSTER_FILES_PATH, body, input.tokens);
            const read: unknown = await response.json().catch(() => null);
            if (isMap(read)) return { body: read, failed: '' };
            return { body: {}, failed: `HTTP ${String(response.status)}` };
        } catch (error) {
            return { body: {}, failed: error instanceof Error ? error.message : String(error) };
        }
    }

    /** The remote's words of an answer that did not go through, or the empty string. */
    function wordsOf(answer: Posted): string {
        if (answer.failed !== '') return answer.failed;
        if (answer.body.ok === true) return '';
        return typeof answer.body.error === 'string' ? answer.body.error : '';
    }

    /** Hold one folder's state. */
    function hold(root: string, path: string, next: Read): void {
        held = { ...held, [treeKey(root, path)]: { ...next, root, path } };
    }

    /**
     * List folders of one cluster, of any of its roots, in one request; a failed request keeps
     * what each one held.
     */
    async function readFolders(folders: Folder[]): Promise<void> {
        const first = folders.at(0);
        if (first === undefined) return;
        const answer = await post({ op: 'list', root: first.root, folders });
        const read = Array.isArray(answer.body.folders) ? answer.body.folders : null;
        const failed = answer.body.ok === true && read !== null ? '' : wordsOf(answer);
        if (failed !== '') said = failed;
        folders.forEach(({ root, path }, at) => {
            const before = held[treeKey(root, path)]?.entries ?? null;
            const folder: unknown = read?.[at];
            if (failed !== '' || !isMap(folder)) {
                hold(root, path, { entries: before, error: failed, loading: false });
            } else if (Array.isArray(folder.entries)) {
                const entries = folder.entries.flatMap((one) => entryOf(one) ?? []);
                hold(root, path, { entries, error: '', loading: false });
            } else {
                const error = typeof folder.error === 'string' ? folder.error : '';
                hold(root, path, { entries: before, error, loading: false });
            }
        });
    }

    /**
     * Send every folder asked for since the last send, one request per cluster, which holds the
     * folders of the home tree and of every folder opened by Go to folder together.
     */
    async function send(): Promise<void> {
        sending = null;
        const byCluster = new Map<string, Folder[]>();
        for (const folder of pending.values()) {
            const cluster = clusterOfRoot(folder.root)?.cluster ?? '';
            byCluster.set(cluster, [...(byCluster.get(cluster) ?? []), folder]);
        }
        pending.clear();
        await Promise.all([...byCluster.values()].map(readFolders));
    }

    /**
     * Ask for a folder's listing, sent with every other folder asked for in the same turn; settled
     * once the answer of the send that carries it is held.
     */
    function ask(root: string, path: string): Promise<void> {
        pending.set(treeKey(root, path), { root, path });
        sending ??= new Promise((done) => queueMicrotask(() => void send().then(done)));
        return sending;
    }

    /** Whether a root is one this section draws, so nothing is asked of the route for another. */
    function ours(root: string): boolean {
        return input.roots().some((one) => one.key === root);
    }

    function listing(root: string, path: string, shown?: ListingShown): Listing {
        const now = held[treeKey(root, path)];
        if (now === undefined && ours(root)) {
            queueMicrotask(() => {
                if (held[treeKey(root, path)] !== undefined) return;
                hold(root, path, { entries: null, error: '', loading: true });
                void ask(root, path);
            });
        }
        return {
            entries: shownEntries(now?.entries ?? [], shown),
            error: now?.error ?? '',
            loading: now === undefined || now.loading
        };
    }

    function heldEntries(root: string, path: string, shown?: ListingShown): FsEntry[] | null {
        const entries = held[treeKey(root, path)]?.entries ?? null;
        return entries === null ? null : shownEntries(entries, shown);
    }

    /** List a folder again, its entries kept on screen until the answer lands. */
    function relistFolder(root: string, path: string): Promise<void> {
        if (!ours(root)) return Promise.resolve();
        const before = held[treeKey(root, path)];
        if (before === undefined) return Promise.resolve();
        hold(root, path, { ...before, loading: true });
        return ask(root, path);
    }

    /** List every folder held again; settled once the answer is held. */
    async function refresh(): Promise<void> {
        said = '';
        const asked = Object.values(held).flatMap((one) =>
            one === undefined ? [] : [relistFolder(one.root, one.path)]
        );
        await Promise.all(asked);
    }

    /** What an operation came to; a failed run leaves its words on the note line. */
    function outcomeOf(answer: Posted, paths: string[]): Outcome {
        answered += 1;
        if (answer.failed === '' && answer.body.ok === true) {
            said = '';
            return { ok: true, paths };
        }
        const refusal = OPS_REFUSALS.find((one) => one === answer.body.error);
        if (refusal !== undefined) return { ok: false, error: refusal };
        said = wordsOf(answer);
        return { ok: false, error: 'network' };
    }

    /** The folders an operation touched listed again, and what it removed dropped. */
    function touched(root: string, folders: string[], gone: string[] = []): void {
        if (gone.length > 0) dropListed(root, gone);
        for (const folder of new Set(folders)) void relistFolder(root, folder);
    }

    function dropListed(root: string, paths: string[]): void {
        const kept = Object.entries(held).filter(
            ([, one]) =>
                one?.root !== root ||
                !paths.some((gone) => one.path === gone || one.path.startsWith(`${gone}/`))
        );
        held = Object.fromEntries(kept);
    }

    /**
     * Move or copy items into a folder of the same cluster, each under its own name; a name taken
     * asks whether to replace it.
     */
    async function place(
        items: OpsPlace[],
        into: OpsPlace,
        copy: boolean,
        confirm: Confirm
    ): Promise<Placed> {
        const cluster = clusterOfRoot(into.root)?.cluster;
        const done: string[] = [];
        for (const item of items) {
            if (clusterOfRoot(item.root)?.cluster !== cluster) return { ok: false, error: 'root' };
            const to = joined(into.path, nameOf(item.path));
            const body = { op: 'place', root: into.root, fromRoot: item.root, from: item.path, to };
            let outcome = outcomeOf(await post({ ...body, copy }), [to]);
            if (!outcome.ok && outcome.error === 'exists') {
                if (!(await confirm({ kind: 'replace', name: nameOf(to) }))) continue;
                outcome = outcomeOf(await post({ ...body, copy, replace: true }), [to]);
            }
            if (!copy) touched(item.root, [parentPath(item.path)], [item.path]);
            touched(into.root, [into.path]);
            if (!outcome.ok) return { ...outcome, done };
            done.push(to);
        }
        return { ok: true, paths: done };
    }

    const explorer: ExplorerStore = {
        ...input.explorer,
        clipboard: () => clip,
        copy: (items) => (clip = { mode: 'copy', items }),
        cut: (items) => (clip = { mode: 'cut', items }),
        clearClipboard: () => (clip = null),
        compareFile: () => null,
        selectForCompare: () => undefined,
        answers: () => answered,
        async paste(into, confirm) {
            const held = clip;
            if (held === null) return { ok: true, paths: [] };
            const outcome = await place(held.items, into, held.mode === 'copy', confirm);
            if (held.mode === 'cut' && outcome.ok) clip = null;
            return outcome;
        },
        drop: (items, into, copy, confirm) => place(items, into, copy, confirm),
        async trash(items) {
            for (const root of new Set(items.map((one) => one.root))) {
                const paths = items.filter((one) => one.root === root).map((one) => one.path);
                const outcome = outcomeOf(await post({ op: 'delete', root, paths }), paths);
                touched(root, paths.map(parentPath), paths);
                if (!outcome.ok) return outcome;
            }
            return { ok: true, paths: items.map((one) => one.path) };
        },
        async create(into, name, folder) {
            const path = joined(into.path, name);
            const outcome = outcomeOf(await post({ op: 'make', root: into.root, path, folder }), [
                path
            ]);
            touched(into.root, [into.path]);
            return outcome;
        },
        async rename(item, name) {
            const to = joined(parentPath(item.path), name);
            const body = { op: 'place', root: item.root, from: item.path, to };
            const outcome = outcomeOf(await post(body), [to]);
            touched(item.root, [parentPath(item.path)], [item.path]);
            return outcome;
        },
        async upload(into, name, data, confirm) {
            const path = joined(into.path, name);
            const body = { op: 'upload', root: into.root, path, data };
            let outcome = outcomeOf(await post(body), [path]);
            if (!outcome.ok && outcome.error === 'exists') {
                if (!(await confirm({ kind: 'replace', name }))) return outcome;
                outcome = outcomeOf(await post({ ...body, replace: true }), [path]);
            }
            touched(into.root, [into.path]);
            return outcome;
        },
        undoFile: (): Promise<WriteAnswer> =>
            Promise.resolve({ ok: false, changed: [], refused: [] })
    };

    /** A file of a cluster opens in the editor, which tells text from anything else itself. */
    const asText = () => Promise.resolve({ kind: 'text' as const });

    const fs: FsStore = {
        ...input.fs,
        listing,
        entries: (root, path, shown) => listing(root, path, shown).entries,
        heldEntries,
        settledEntries: (root, path, shown) =>
            held[treeKey(root, path)]?.loading === true ? null : heldEntries(root, path, shown),
        async readListing(root, path, shown) {
            if (held[treeKey(root, path)] === undefined) {
                hold(root, path, { entries: null, error: '', loading: true });
            }
            await ask(root, path);
            return listing(root, path, shown);
        },
        gone: () => false,
        ignoredFile: () => Promise.resolve(false),
        relist: () => void refresh(),
        relistFolder: (root, path) => void relistFolder(root, path),
        dropListed,
        roots: input.roots,
        readFileKind: asText,
        readHeadKind: asText,
        heldFileKind: () => ({ kind: 'text' }),
        invalidate: () => refresh()
    };

    return {
        fs,
        explorer,
        async terminalLine(cwd) {
            const home = cwd === '~' || cwd.startsWith('~/');
            const root = clusterRoot(input.cluster(), home ? '' : cwd);
            const answer = await post({ op: 'terminal', root, path: home ? cwd.slice(2) : '' });
            const line = answer.body.line;
            return answer.body.ok === true && typeof line === 'string'
                ? { line }
                : { error: wordsOf(answer) };
        },
        said: () => said,
        refresh,
        async probe(folder) {
            const root = clusterRoot(input.cluster(), folder);
            const answer = await post({ op: 'list', root, folders: [{ root, path: '' }] });
            const first: unknown = Array.isArray(answer.body.folders)
                ? answer.body.folders[0]
                : undefined;
            if (isMap(first) && Array.isArray(first.entries)) return '';
            if (isMap(first) && typeof first.error === 'string' && first.error !== '') {
                return first.error;
            }
            return wordsOf(answer);
        }
    };
}
