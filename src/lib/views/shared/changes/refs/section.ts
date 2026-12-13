// Layer 3, view support. What the Stashes and the Tags sections are handed by the repository part
// of the view that draws them (views/sources/repositories/repo/Repo.svelte, or
// views/boards/deposits/DepositRepo.svelte for a deposit's mirror): the repository, its state, the
// tree's keyboard, whether the section is open, and the view's own confirm for a write that loses
// work. Whether a section is open and its toggle are read from the ids the view holds closed, the
// same way for every section under Changes.

import type { TreeNav } from '$lib/ui/tree/tree-keys';
import type { GitState } from '$lib/state/client/selectors.svelte';

/**
 * Whether the section `id` is open, given the ids the view holds closed in `collapsed`, and its
 * toggle, which hands the view's `ontoggle` the section's id: the two props each section takes.
 */
export function sectionOf(
    collapsed: readonly string[],
    ontoggle: (id: string) => void,
    id: string
): { open: boolean; ontoggle: () => void } {
    return { open: !collapsed.includes(id), ontoggle: () => ontoggle(id) };
}

export type RefSectionProps = {
    root: string;
    git: GitState;
    nav: TreeNav;
    open: boolean;
    ontoggle: () => void;
    ask: (message: string, detail: string, act: () => void) => void;
};
