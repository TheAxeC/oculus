// Layer 3, shared view part. The groups of a repository view's `...` menu, in VS Code's order, and
// what a pick of one does on the repository `root`: the remote group's Fetch at once and Pull,
// Push, Sync and Publish Branch behind their questions (state/sources/repositories/questions.ts),
// Push at 0 commits ahead of the upstream it goes to reading the count again first (`askPush`,
// which the Graph section's Push runs too); a stash asks for its message in a form, Create Tag
// asks for the tag's name and message, and Push Tags asks first, naming the remote. The
// Repositories view's menu (views/sources/repositories/menus/view-menu.ts, which adds Clone) and
// the Deposits view's (views/boards/deposits/Deposits.svelte) hold these groups; the writes go
// through the Source Control store, which posts them to the git route, and on a deposit's mirror
// sends Push, Sync, Publish Branch and Push Tags through the deposit route
// (state/system/deposit.svelte.ts `depositRoute`).

import type { MenuGroup, MenuItem } from '$lib/ui/menu/menu-items';
import type { PromptRequest } from '$lib/ui/forms/prompt';
import type { GitState } from '$lib/state/client/selectors.svelte';
import type {
    RepositoriesStore,
    StashMode
} from '$lib/state/sources/repositories/repositories.svelte';
import {
    publishRemotes,
    publishWords,
    pullWords,
    pushWords,
    reachOf,
    syncWords,
    tagsWords,
    type Words
} from '$lib/state/sources/repositories/questions';
import { canPublish, upstreamOf } from '$lib/state/sources/repositories/repositories';
import { readGraphPage } from '$lib/state/sources/repositories/answers';
import { t } from '$lib/state/shared/words/text';

/**
 * The groups of a repository view's `...` menu but Clone, in VS Code's order: the remote group
 * (Pull, Push, Fetch and Sync where the repository has an upstream, and Publish Branch once per
 * remote when the branch has none), the three stashes and the tags, then the group that reopens
 * the repositories the tab closed (`closed` of them). A repository the view cannot read (`held`
 * null) offers the reopen group alone.
 */
export function repoMenuGroups(closed: number, held: GitState | null): MenuGroup[] {
    const reopen: MenuGroup[] =
        closed === 0
            ? []
            : [
                  {
                      id: 'closed',
                      heading: t('repositories.menu_closed'),
                      items: [
                          {
                              id: 'reopen',
                              label: t('repositories.reopen_closed'),
                              glyph: 'repositories'
                          }
                      ]
                  }
              ];
    if (held === null) return reopen;
    const upstream = upstreamOf(held);
    const remotes: MenuItem[] = [
        { id: 'pull', label: t('repositories.pull'), glyph: 'pull' },
        { id: 'push', label: t('git.push'), glyph: 'push' },
        { id: 'fetch', label: t('repositories.fetch'), glyph: 'fetch' },
        { id: 'sync', label: t('repositories.sync'), glyph: 'sync' }
    ].filter((item) => item.id === 'fetch' || upstream !== '');
    // Publish Branch names its remote, one choice per remote the branch can be published to.
    if (canPublish(held)) {
        for (const name of publishRemotes(held)) {
            remotes.push({
                id: `publish:${name}`,
                label: t('repositories.publish_to', name),
                glyph: 'publish'
            });
        }
    }
    return [
        { id: 'remote', heading: t('repositories.menu_remote'), items: remotes },
        ...stashTagGroups(),
        ...reopen
    ];
}

/**
 * Run a pick of the remote group on the repository `root`, whose state is `git`: Fetch at once,
 * Pull, Push, Sync and Publish Branch behind the question each asks. False for another pick.
 */
export function pickedRemote(
    root: string,
    id: string,
    git: GitState,
    host: Pick<StashTagHost, 'ask'> & {
        repositories: Pick<RepositoriesStore, 'fetch' | 'pull' | 'sync' | 'publish'> & PushHost;
    }
): boolean {
    const question = (words: Words, act: () => void): void => {
        host.ask(words.message, words.detail, act);
    };
    const { repositories } = host;
    if (id === 'fetch') void repositories.fetch(root);
    else if (id === 'pull') question(pullWords(git), () => void repositories.pull(root));
    else if (id === 'push') void askPush(root, git, host);
    else if (id === 'sync') question(syncWords(git), () => void repositories.sync(root));
    else if (id.startsWith('publish:')) {
        const remote = id.slice('publish:'.length);
        question(publishWords(git, remote), () => void repositories.publish(root, remote));
    } else return false;
    return true;
}

/**
 * What Push needs of the Source Control store: the write, a read held as a write, the server's read
 * of the root again, a sentence.
 */
type PushHost = Pick<RepositoriesStore, 'push' | 'holding' | 'reread' | 'say'>;

/**
 * The commits the checked-out branch of `root` holds that its upstream lacks, read again from the
 * first page of the graph (the read the Graph section draws Outgoing Changes from), a list cut at
 * the graph's most entries; or the sentence the read failed with.
 */
async function aheadNow(
    root: string,
    signal: AbortSignal
): Promise<{ count: number } | { failure: string }> {
    const read = await readGraphPage(root, 0, signal);
    return read.page === null ? { failure: read.failure } : { count: read.page.outgoing.length };
}

/**
 * Push the checked-out branch of `root`, whose state is `git`, behind its question. A count of 0
 * commits ahead is read again first, with the root held as a write holds it, since a commit made
 * outside Oculus reaches the state only at its next read: none read, no question is asked, no
 * write is sent and the view says there is nothing to push where it says a write's answer; some,
 * the server reads the root's state again inside the same hold, so the counts the views draw agree
 * with the question, and the question names the count read. A count of 1 or more is asked at once,
 * and so is a push that goes to another place than the upstream, of which the count says nothing.
 * A read that failed is said in the same place; one another action or a Cancel ended says nothing.
 */
export async function askPush(
    root: string,
    git: GitState,
    host: Pick<StashTagHost, 'ask'> & { repositories: PushHost }
): Promise<void> {
    const { repositories } = host;
    const question = (ahead: number): void => {
        const words = pushWords(git, ahead);
        host.ask(words.message, words.detail, () => void repositories.push(root));
    };
    if (git.ahead > 0 || reachOf(git, 'push').elsewhere) {
        question(git.ahead);
        return;
    }
    const read = await repositories.holding(root, async (signal) => {
        const ahead = await aheadNow(root, signal);
        if ('count' in ahead && ahead.count > 0) await repositories.reread(root);
        return ahead;
    });
    if (read === null) return;
    if ('failure' in read) repositories.say(root, read.failure);
    else if (read.count > 0) question(read.count);
    else repositories.say(root, t('git.push_nothing', git.branch, upstreamOf(git)));
}

/** The stash group and the tags group of the menu. */
function stashTagGroups(): MenuGroup[] {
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
            items: [{ id: 'create', label: t('repositories.tag_create'), glyph: 'tag' }, push]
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
 * Run the pick `id` of the group `group` on the repository `root`, whose state is `git`. False when
 * the group is neither the stash group nor the tags group, so the view runs the pick itself.
 */
export function pickedStashTag(
    root: string,
    id: string,
    group: string | undefined,
    git: GitState,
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
        const { message, detail } = tagsWords(git);
        host.ask(message, detail, () => void host.repositories.pushTags(root));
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
