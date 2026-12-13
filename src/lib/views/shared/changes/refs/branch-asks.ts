// Layer 3, shared view part. The questions a view asks before its Branches section (Branches.svelte
// beside it) moves the checkout of the repository `root`: switching to a branch and creating one,
// each naming the branch, and the write of the Source Control store a yes sends to the git route.
// The Repositories view and the Deposits view both hand these to their Branches section and to the
// Graph's checkout of a branch.

import type { RepositoriesStore } from '$lib/state/sources/repositories/repositories.svelte';
import { t } from '$lib/state/shared/words/text';

/** What a question about a branch needs from its view: the question it asks and the writes. */
export type BranchHost = {
    ask: (message: string, detail: string, act: () => void) => void;
    repositories: Pick<RepositoriesStore, 'switchBranch' | 'createBranch'>;
};

/** Ask before checking out the branch `name` of `root`, then switch to it. */
export function askSwitch(root: string, name: string, host: BranchHost): void {
    host.ask(t('git.branch_switch_confirm', name), t('git.branch_switch_detail'), () => {
        void host.repositories.switchBranch(root, name);
    });
}

/** Ask before creating the branch `name` at HEAD of `root` and checking it out, then do it. */
export function askNewBranch(root: string, name: string, host: BranchHost): void {
    host.ask(t('git.branch_new_confirm', name), t('git.branch_switch_detail'), () => {
        void host.repositories.createBranch(root, name);
    });
}
