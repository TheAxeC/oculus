// Layer 3, shared view partial of CommitRow.svelte beside it. The names on one commit of the Source
// Control Graph, in the order the row draws them: the head pill first when HEAD is at the commit,
// then the local branches, the remote branches and the tags. The head pill names the checked-out
// branch, and carries the commit's short hash only while HEAD is detached; the branch it names is
// not drawn a second time among the local branches. A remote branch that is the checked-out
// branch's base, and not its upstream, is the base pill, which VS Code's graph draws in a colour of
// its own; the base that is the upstream is drawn as the remote branch it is.
//
// A caller may mark one commit with a pill of its own words (`CommitMark`), drawn after the names
// git gave the commit. The Deposits view marks the commit its project's `reproduced.commit` names,
// which a manifest may write as the first characters of the hash. A marked commit the loaded pages
// do not reach is named on a line of the graph's own (Graph.svelte).

import type { GitGraphCommit } from '$lib/state/sources/repositories/repositories';
import type { BranchFacts, CompareFacts, HeadFacts } from './graph-menu';

export type Pill = { name: string; kind: 'head' | 'local' | 'remote' | 'base' | 'tag' };

/**
 * A commit a caller marks: its hash or the first characters of it, the pill's word and tip, the
 * glyph drawn before the word, and whether the caller knows the history the graph reads holds the
 * commit (`held`), which has the graph offer to read older pages until its row shows.
 */
export type CommitMark = {
    commit: string;
    word: string;
    title: string;
    glyph?: string;
    held?: boolean;
};

/** The fewest characters of a hash that name a commit, as git's short hash has them. */
const SHORTEST = 7;

/** Whether `mark` names the commit `hash`: the whole hash, or seven or more of its first ones. */
export function marks(mark: CommitMark | undefined, hash: string): boolean {
    const named = mark?.commit.toLowerCase() ?? '';
    return named.length >= SHORTEST && hash.toLowerCase().startsWith(named);
}

/**
 * The pills of a commit, from the names git gave it, the repository's branches and the refs the
 * checked-out branch is compared with (`compare`, its upstream and its base).
 */
export function commitPills(
    commit: Pick<GitGraphCommit, 'head' | 'short' | 'refs' | 'tags'>,
    branches: BranchFacts,
    here: HeadFacts,
    compare: CompareFacts = { upstream: '', base: '' }
): Pill[] {
    const named =
        commit.head &&
        !here.detached &&
        branches.current !== '' &&
        commit.refs.includes(branches.current)
            ? branches.current
            : null;
    return [
        ...(commit.head ? [{ name: named ?? commit.short, kind: 'head' } satisfies Pill] : []),
        ...commit.refs
            .filter((name) => branches.local.includes(name) && name !== named)
            .map((name): Pill => ({ name, kind: 'local' })),
        ...commit.refs
            .filter((name) => !branches.local.includes(name))
            .map((name): Pill => ({
                name,
                kind: name === compare.base && name !== compare.upstream ? 'base' : 'remote'
            })),
        ...commit.tags.map((name): Pill => ({ name, kind: 'tag' }))
    ];
}
