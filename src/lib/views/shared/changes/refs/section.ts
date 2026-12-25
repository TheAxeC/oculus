// Layer 3, view support. What the Stashes, the Tags and the Remotes sections are handed by the part
// that draws them (views/shared/changes/pane/RepoSections.svelte, for the Repositories view, a
// deposit's mirror in the Deposits view and a session's repository in the Session view's Changes
// section): the repository, its state, the tree's keyboard, whether the section is open, the view's
// own confirm for a write that loses work, and the tree level of the section's head where it is not
// 1 (a session's, under its repository row); and what the Remotes section needs of a view that may
// change the remotes. Whether a section is open and its toggle are read from the ids the view holds
// closed, the same way for every section under Changes.

import type { PromptRequest } from '$lib/ui/forms/prompt';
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
    /** The tree level of the section's head, 1 when not given; its rows stand one below it. */
    level?: number;
};

/** What Add Remote takes from a view that may change the remotes of the repository it shows. */
export type RemoteEdits = {
    /** The repository's name, which the form names. */
    name: string;
    /** Open the view's form; null closes it. */
    prompt: (request: PromptRequest | null) => void;
};
