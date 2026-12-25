// Layer 3, view support. The words of the Sync control of a repository's row, its accessible name
// and its hover words: detached, the distance from the upstream, or in step with it. The row is
// RepoRow.svelte beside it, which the Repositories view's list and the Deposits view's list both
// draw.
//
// In step is said only for a branch the state gives an upstream. The row draws the Sync control
// only for such a branch, and Publish Branch, or nothing, for a branch with none, a repository
// with no commit yet among them, which has no distance to state.

import type { GitState } from '$lib/state/client/selectors.svelte';
import { t } from '$lib/state/shared/words/text';

/** What the Sync control says, its parts joined by the catalog's separator. */
export function branchState(state: GitState): string {
    const bits: string[] = [];
    if (state.detached) bits.push(t('sessions.ch_detached'));
    if (state.ahead > 0) bits.push(t('sessions.ch_ahead', state.ahead));
    if (state.behind > 0) bits.push(t('sessions.ch_behind', state.behind));
    if (bits.length === 0 && state.upstream === true) bits.push(t('sessions.ch_insync'));
    return bits.join(` ${t('sessions.meta_sep')} `);
}
