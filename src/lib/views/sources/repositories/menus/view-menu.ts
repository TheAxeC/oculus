// Layer 3, view partial of Repositories.svelte. The groups of the view's `...` menu, in VS Code's
// order: the groups the Deposits view's menu holds too (views/shared/changes/refs/stash-tag.ts
// `repoMenuGroups`: the remote group, the three stashes and the tags, and the group that reopens
// the repositories the tab closed), then the group that clones a repository of the reader's GitHub
// account. A repository the view cannot read offers the reopen and clone groups alone, and so does
// a tab that shows none.

import type { GitState } from '$lib/state/client/selectors.svelte';
import type { MenuGroup } from '$lib/ui/menu/menu-items';
import { t } from '$lib/state/shared/words/text';
import { repoMenuGroups } from '$lib/views/shared/changes/refs/stash-tag';

/**
 * The menu's groups for a tab that has closed `closed` repositories and shows `held`, the state of
 * the repository it shows, or null when that state is not one the view reads.
 */
export function viewMenu(closed: number, held: GitState | null): MenuGroup[] {
    const clone: MenuGroup = {
        id: 'clone',
        heading: t('repositories.menu_clone'),
        items: [{ id: 'clone', label: t('repositories.clone'), glyph: 'clone' }]
    };
    return [...repoMenuGroups(closed, held), clone];
}
