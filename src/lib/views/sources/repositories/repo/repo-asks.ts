// Layer 3, view helper of views/sources/repositories/Repositories.svelte. The questions the view
// asks before a write on the repository it shows: the words of a stash and of a new tag, typed in
// the view's prompt, and the confirm of a branch switch, a new branch, a new worktree, a removed
// worktree and a merge back. A yes presses through the Source Control store
// (state/sources/repositories/repositories.svelte.ts).

import type { PromptRequest } from '$lib/ui/forms/prompt';
import type {
    RepositoriesStore,
    StashMode,
    WorktreeStart
} from '$lib/state/sources/repositories/repositories.svelte';
import { plannedPath } from '$lib/state/sources/repositories/worktrees';
import { t } from '$lib/state/shared/words/text';

/** What the questions are asked through: the view's confirm, its prompt, and the store. */
export type AskDeps = {
    ask: (message: string, detail: string, act: () => void) => void;
    prompt: (request: PromptRequest | null) => void;
    repositories: RepositoriesStore;
};

/** The questions of the view, each over the repository at `root`. */
export function repoAsks(deps: AskDeps): {
    stash: (root: string, mode: StashMode) => void;
    createTag: (root: string) => void;
    switchTo: (root: string, name: string) => void;
    createBranch: (root: string, name: string) => void;
    createWorktree: (root: string, dir: string, name: string, start: WorktreeStart) => void;
    removeWorktree: (root: string, path: string, label: string) => void;
    mergeBack: (root: string, branch: string, onto: string) => void;
} {
    const { ask, prompt, repositories } = deps;
    return {
        stash(root, mode) {
            const verbs: Record<StashMode, string> = {
                tracked: t('repositories.stash_tracked'),
                untracked: t('repositories.stash_untracked'),
                staged: t('repositories.stash_staged')
            };
            prompt({
                message: verbs[mode],
                detail: t('repositories.stash_message_detail'),
                fields: [{ label: t('repositories.stash_message'), value: '' }],
                verb: t('repositories.stash_do'),
                act: ([message = '']) => {
                    prompt(null);
                    void repositories.stash(root, mode, message);
                }
            });
        },
        createTag(root) {
            prompt({
                message: t('repositories.tag_create'),
                detail: t('repositories.tag_create_detail'),
                fields: [
                    { label: t('repositories.tag_name'), value: '' },
                    { label: t('repositories.tag_message'), value: '' }
                ],
                verb: t('repositories.tag_do'),
                act: ([name = '', message = '']) => {
                    prompt(null);
                    void repositories.createTag(root, name.trim(), message);
                }
            });
        },
        switchTo(root, name) {
            ask(t('git.branch_switch_confirm', name), t('git.branch_switch_detail'), () => {
                void repositories.switchBranch(root, name);
            });
        },
        createBranch(root, name) {
            ask(t('git.branch_new_confirm', name), t('git.branch_switch_detail'), () => {
                void repositories.createBranch(root, name);
            });
        },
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
