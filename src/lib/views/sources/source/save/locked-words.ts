// Layer 3, view partial of Source.svelte. Why a file is read-only, and which window shows it: the
// line saying why, or the empty string for a file the tab may write, and whether the code window
// draws the text. A version at HEAD or in the index and a file whose bytes are not UTF-8 text
// throughout (its decoded text is not the file on disk) are drawn by the code window; a file this
// machine's mode alone locks is drawn by the editor in its read-only form, so a language server
// serves it and a mode change while the tab is open changes the editor's option and never remounts
// it. A tab over a library file a language server named is drawn the same way: the editor in its
// read-only form under a line saying what the file is. The copy of a file dropped on a pane in a
// browser tab is drawn by the editor, which the reader may type in (status/tab-shown.ts), under a
// line saying it is a copy saved nowhere, and under it, on a line of its own, the words of a copy
// that is not UTF-8 text throughout, whose Save writes the dropped file as it was dropped
// (save/untitled-save.ts).

import { isCopyDraft, type HeadStage } from '$lib/state/sessions/source/draft';
import { t } from '$lib/state/shared/words/text';

/**
 * The line a lock says, the lines drawn under it (`notes`, none but for a copy), and whether the
 * code window (and not the editor) draws the file.
 */
export type Locked = { words: string; notes: string[]; window: boolean };

/** What a tab that may write its file is under. */
const UNLOCKED: Locked = { words: '', notes: [], window: false };

/** The lock of `words`, with no line under it. */
function lock(words: string, window: boolean): Locked {
    return { words, notes: [], window };
}

export function lockedWords(
    head: HeadStage | undefined,
    draft: { readonly: boolean; notText: boolean; file?: string },
    library = false
): Locked {
    if (library) return lock(t('source.library_locked'), false);
    if (head !== undefined) {
        return lock(head === 'head' ? t('source.head_locked') : t('source.index_locked'), true);
    }
    if (isCopyDraft(draft)) {
        const notes = draft.notText ? [t('source.copy_not_text')] : [];
        return { words: t('source.dropped_copy'), notes, window: false };
    }
    if (draft.notText) return lock(t('source.not_text'), true);
    return draft.readonly ? lock(t('source.readonly'), false) : UNLOCKED;
}
