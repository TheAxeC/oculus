// Layer 3, view state. The change lists of the repositories a Repositories tab lists, as the tab
// lists them (`stateOf`): each repository's changes under the folder the tab limits it to, read
// uncut from GET /api/git?status= (state/sources/repositories/changes/limited.ts says when and
// why) for a repository whose channel state cut a change list and that the tab shows or limits to
// a folder. Such a repository is read under its folder, and read again whenever the channel pushes
// a new state for it or the folder changes. Each read takes the next number for its repository,
// and only the newest one of that repository may write what it read, so an answer a later read
// superseded is dropped. While a read runs the tab keeps the lists and the failure the last read of
// the same folder answered (limited.ts `uncutStarted`), and a read that fails keeps those lists
// and says why (`failure`, limited.ts `uncutLanded`).

import { untrack } from 'svelte';
import { readJson } from '$lib/data/shapes/shapes';
import type { GitState } from '$lib/state/client/selectors.svelte';
import { changesUrl } from '$lib/state/sources/repositories/repositories';
import {
    changesAnswerOf,
    limitedGit,
    uncutLanded,
    uncutStarted,
    wantsUncut,
    type ChangeLists,
    type UncutHeld
} from '$lib/state/sources/repositories/changes/limited';

/** One repository the tab reads: its root, the folder it lists, and its state on the channel. */
type UncutWant = { root: string; folder: string; git: GitState };

/** What the reads follow: the tab's repositories, and the GET they make. */
type UncutDeps = {
    roots: () => readonly string[];
    /** The repository the tab shows. */
    shown: () => string;
    /** A repository's state on the channel. */
    gitFor: (root: string) => GitState | null;
    /** The folder of a repository the tab lists the changes of; empty for all of them. */
    folderOf: (root: string) => string;
    get: (url: string) => Promise<Response>;
};

export class UncutReads {
    #held: Record<string, UncutHeld> = $state({});
    readonly #deps: UncutDeps;
    /** What the newest read of each repository was over, and its number. */
    readonly #asked = new Map<string, { folder: string; git: GitState; read: number }>();
    #count = 0;

    constructor(deps: UncutDeps) {
        this.#deps = deps;
        $effect(() => {
            const wanted = deps.roots().flatMap((root) => {
                const git = deps.gitFor(root);
                return git !== null && this.#reads(root, git)
                    ? [{ root, folder: deps.folderOf(root), git }]
                    : [];
            });
            untrack(() => {
                for (const one of wanted) this.#follow(one);
            });
        });
    }

    /** A repository's git state as the tab lists it: its folder's changes, uncut once read. */
    stateOf(root: string): GitState | null {
        const git = this.#deps.gitFor(root);
        if (git === null) return null;
        const folder = this.#deps.folderOf(root);
        const held = this.#reads(root, git) ? this.#heldOf(root, folder) : null;
        return limitedGit(git, folder, held?.lists ?? null);
    }

    /** Why the newest uncut read of `root` failed, or the empty string. */
    failure(root: string): string {
        const git = this.#deps.gitFor(root);
        if (git === null || !this.#reads(root, git)) return '';
        return this.#heldOf(root, this.#deps.folderOf(root))?.failure ?? '';
    }

    /**
     * Whether the tab lists `root` from its uncut lists: a list of its channel state `git` is cut,
     * and it is the repository shown or one limited to a folder.
     */
    #reads(root: string, git: GitState): boolean {
        return wantsUncut(git) && (root === this.#deps.shown() || this.#deps.folderOf(root) !== '');
    }

    /** What the tab holds of `root`'s reads under `folder`, if it holds any. */
    #heldOf(root: string, folder: string): UncutHeld | null {
        const held = this.#held[root] as UncutHeld | undefined;
        return held?.folder === folder ? held : null;
    }

    /** Read a repository again when its state or its folder moved since its newest read. */
    #follow(want: UncutWant): void {
        const asked = this.#asked.get(want.root);
        if (asked?.folder === want.folder && asked.git === want.git) return;
        this.#count += 1;
        const mine = this.#count;
        this.#asked.set(want.root, { folder: want.folder, git: want.git, read: mine });
        const held = this.#held[want.root] as UncutHeld | undefined;
        this.#held = { ...this.#held, [want.root]: uncutStarted(held, want.folder) };
        void this.#load(want, mine);
    }

    async #load(want: UncutWant, mine: number): Promise<void> {
        let answer: { lists: ChangeLists | null; failure: string };
        try {
            const response = await this.#deps.get(changesUrl(want.root, want.folder));
            answer = changesAnswerOf(response.ok, await readJson(response));
        } catch {
            answer = changesAnswerOf(false, undefined);
        }
        if (this.#asked.get(want.root)?.read !== mine) return;
        const held = this.#held[want.root] as UncutHeld | undefined;
        this.#held = { ...this.#held, [want.root]: uncutLanded(held, want.folder, answer) };
    }
}
