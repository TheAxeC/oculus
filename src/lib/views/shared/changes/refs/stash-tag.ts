// Layer 3, shared view part. The stash and tags groups of a repository's `...` menu, in VS Code's
// order, and what a pick of one does on the repository `root`: a stash asks for its message in a
// form, Create Tag asks for the tag's name and message, and Push Tags asks first. The Repositories
// view's menu (views/sources/repositories/menus/view-menu.ts) and the Deposits view's
// (views/boards/deposits/Deposits.svelte) both hold these groups, the Deposits view's without Push
// Tags, which sends commits past the deposit's Push and which the git route refuses on a mirror
// (server/git/deposit/mirror-root.ts); the writes go through the Source Control store, which posts
// them to the git route.

import type { MenuGroup } from '$lib/ui/menu/menu-items';
import type { PromptRequest } from '$lib/ui/forms/prompt';
import type {
    RepositoriesStore,
    StashMode
} from '$lib/state/sources/repositories/repositories.svelte';
import { t } from '$lib/state/shared/words/text';

/**
 * The stash group and the tags group of the menu, the tags group without Push Tags when `sends` is
 * false: on a repository that sends no commit from here, a deposit's mirror.
 */
export function stashTagGroups(sends = true): MenuGroup[] {
    const push = { id: 'push', label: t('repositories.tags_push'), glyph: 'push' };
    return [
        {
            id: 'stash',
            heading: t('repositories.menu_stash'),
            items: [
                { id: 'tracked', label: t('repositories.stash_tracked'), glyph: 'stash' },
                { id: 'untracked', label: t('repositories.stash_untracked'), glyph: 'stash' },
                { id: 'staged', label: t('repositories.stash_staged'), glyph: 'stash' }
            ]
        },
        {
            id: 'tags',
            heading: t('repositories.menu_tags'),
            items: [
                { id: 'create', label: t('repositories.tag_create'), glyph: 'tag' },
                ...(sends ? [push] : [])
            ]
        }
    ];
}

/**
 * What a pick of these groups needs from its view: the form it opens (null closes it), the question
 * it asks, and the writes it sends.
 */
export type StashTagHost = {
    prompt: (request: PromptRequest | null) => void;
    ask: (message: string, detail: string, act: () => void) => void;
    repositories: Pick<RepositoriesStore, 'stash' | 'createTag' | 'pushTags'>;
};

/**
 * Run the pick `id` of the group `group` on the repository `root`. False when the group is neither
 * the stash group nor the tags group, so the view runs the pick itself.
 */
export function pickedStashTag(
    root: string,
    id: string,
    group: string | undefined,
    host: StashTagHost
): boolean {
    if (group === 'stash') {
        host.prompt(stashForm(root, id as StashMode, host));
        return true;
    }
    if (group !== 'tags') return false;
    if (id === 'create') {
        host.prompt(tagForm(root, host));
    } else {
        host.ask(t('repositories.tags_push_confirm'), t('repositories.tags_push_detail'), () => {
            void host.repositories.pushTags(root);
        });
    }
    return true;
}

/** The form that asks a stash's message, then stashes `mode` of `root`. */
function stashForm(root: string, mode: StashMode, host: StashTagHost): PromptRequest {
    const verbs: Record<StashMode, string> = {
        tracked: t('repositories.stash_tracked'),
        untracked: t('repositories.stash_untracked'),
        staged: t('repositories.stash_staged')
    };
    return {
        message: verbs[mode],
        detail: t('repositories.stash_message_detail'),
        fields: [{ label: t('repositories.stash_message'), value: '' }],
        verb: t('repositories.stash_do'),
        act: ([message = '']) => {
            host.prompt(null);
            void host.repositories.stash(root, mode, message);
        }
    };
}

/** The form that asks a new tag's name and message, then tags HEAD of `root`. */
function tagForm(root: string, host: StashTagHost): PromptRequest {
    return {
        message: t('repositories.tag_create'),
        detail: t('repositories.tag_create_detail'),
        fields: [
            { label: t('repositories.tag_name'), value: '' },
            { label: t('repositories.tag_message'), value: '' }
        ],
        verb: t('repositories.tag_do'),
        act: ([name = '', message = '']) => {
            host.prompt(null);
            void host.repositories.createTag(root, name.trim(), message);
        }
    };
}
