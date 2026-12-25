// Layer 3, view helper of views/sources/repositories/diff/DiffSection.svelte. The comment of one
// file section: whether the section takes one, which is a file's own diff opened for a session the
// sessions payload still holds, what the session is called in the box's head, and the section's
// draft (comment-draft.svelte.ts), whose box stays only on a side the layout draws, so an inline
// diff takes a comment on its modified lines alone. A send reaches the terminal the session runs
// in. The section creates one while it is made, since the draft registers effects.

import { CommentDraft } from './comment-draft.svelte';
import {
    browserCopy,
    commentTitle,
    type DiffSide,
    type SendDeps
} from '$lib/state/sources/repositories/diff/review-comment';
import type { GroupedSession } from '$lib/state/client/selectors.svelte';

/** What the section hands its comment: the file, the diff it is in, and the session's store. */
export type SectionSource = {
    file: () => { oldPath: string; newPath: string };
    staged: () => boolean;
    /** The id of the session the diff was opened for, the empty string for none. */
    session: () => string;
    /** Whether the diff is one actions may change, a file's own. */
    acting: () => boolean;
    /** Whether the layout draws one column, the modified side's. */
    inline: () => boolean;
    sessionById: (id: string) => GroupedSession | null;
    /** The Oculus terminal a session runs in, or null when it runs elsewhere. */
    terminalOfSession: (record: GroupedSession | null) => { id: string } | null;
    steer: SendDeps['steer'];
};

/** The section's comment: whether one is offered, whom it goes to, and its draft. */
export type SectionComment = {
    readonly commentable: boolean;
    readonly who: string;
    readonly draft: CommentDraft;
};

export function sectionComment(source: SectionSource): SectionComment {
    const record = $derived(source.sessionById(source.session()));
    const commentable = $derived(record !== null && source.acting());
    const who = $derived(record === null ? '' : commentTitle(record));
    const draft = new CommentDraft({
        file: source.file,
        staged: source.staged,
        who: () => who,
        allowed: (side: DiffSide) => commentable && !(source.inline() && side === 'original'),
        deps: () => ({
            terminal: () => source.terminalOfSession(source.sessionById(source.session())),
            steer: source.steer,
            copy: browserCopy()
        })
    });
    return {
        get commentable() {
            return commentable;
        },
        get who() {
            return who;
        },
        draft
    };
}
