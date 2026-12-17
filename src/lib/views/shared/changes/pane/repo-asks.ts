// Layer 3, view helper of views/sources/repositories/Repositories.svelte and of the Session view's
// Changes section (views/shared/sessions/sections/changes/ChangesRepository.svelte), the two
// panes whose Worktrees section writes. The questions a pane asks before a worktree write or a
// merge back on the repository it shows: the confirm of a new worktree, a removed worktree and a
// merge back. A yes presses through the Source Control store
// (state/sources/repositories/repositories.svelte.ts). The stash and tag forms and the branch
// questions are shared with the Deposits view (views/shared/changes/refs/stash-tag.ts and
// branch-asks.ts).

import type {
    RepositoriesStore,
    WorktreeStart
} from '$lib/state/sources/repositories/repositories.svelte';
import { plannedPath } from '$lib/state/sources/repositories/worktrees';
import { t } from '$lib/state/shared/words/text';

/** What the questions are asked through: the pane's confirm and the store. */
export type AskDeps = {
    ask: (message: string, detail: string, act: () => void) => void;
    repositories: RepositoriesStore;
};

/**
 * The questions of the pane, each over the repository at `root`; a new worktree goes in the folder
 * `dir`, the git state's `worktreesDir`.
 */
export function repoAsks(deps: AskDeps): {
    createWorktree: (root: string, dir: string, name: string, start: WorktreeStart) => void;
    removeWorktree: (root: string, path: string, label: string) => void;
    mergeBack: (root: string, branch: string, onto: string) => void;
} {
    const { ask, repositories } = deps;
    return {
        createWorktree(root, dir, name, start) {
            const agent = start === 'claude' ? t('sessions.kind_claude') : t('sessions.kind_codex');
            const path = plannedPath(root, name, dir);
            ask(
                t('repositories.worktree_new_confirm', name),
                start === 'shell'
                    ? t('repositories.worktree_new_detail', path)
                    : t('repositories.worktree_new_agent_detail', path, agent),
                () => {
                    void repositories.createWorktree(root, name, dir, start);
                }
            );
        },
        removeWorktree(root, path, label) {
            ask(t('repositories.remove_confirm', label), t('repositories.remove_detail'), () => {
                void repositories.removeWorktree(root, path);
            });
        },
        mergeBack(root, branch, onto) {
            ask(
                t('repositories.merge_confirm', branch, onto),
                t('repositories.merge_detail'),
                () => {
                    void repositories.merge(root, branch);
                }
            );
        }
    };
}
