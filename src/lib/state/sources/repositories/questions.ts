// Layer 2, client state. The words of the questions a repository's pull, push, sync, publish and
// Push Tags ask, in every place that asks one: the commit box, the `...` menu, the Graph head, the
// row of the list and the status bar.
//
// A question names the place its push goes to, which is the upstream or, where git is configured
// to push elsewhere, the place the state gives for the push, else `<remote>/<branch>`, or an
// address (`reachOf`). A push that goes elsewhere says no counts, since the counts are against the
// upstream. A push the configuration of its remote forces says so in their place, wherever it goes.
// A sync keeps the upstream as its place, since it pulls from there.
//
// Every question that pushes ends its detail with the address the push goes to
// (`addressSentence`), as the server gives it to a reader, with no user name, password or token
// (data/places/git-address.ts). A remote with no address, and one the state does not list, has no
// such sentence.

import type { GitBranch, GitPushRemote, GitState } from '../../../data/model/index.ts';
import { plural, t } from '../../shared/words/text.ts';
import { currentBranch, upstreamOf } from './repositories.ts';

/** The question and the sentence under it that a control asks before it writes. */
export type Words = { message: string; detail: string };

/**
 * What the questions of a push read of a repository, which the status bar's record of one carries
 * as a root's whole state does.
 */
export type PushFacts = Pick<GitState, 'branch' | 'ahead' | 'behind' | 'branches' | 'remotes'>;

/** Where a push or a sync of the checked-out branch goes, as its question says it. */
type Reach = {
    /** The place in the question. */
    place: string;
    /** Whether the push goes to another place than the upstream, which the counts are against. */
    elsewhere: boolean;
    /** The sentence that stands in place of the counts, empty where the counts are said. */
    uncounted: string;
    /** The sentence on the address, empty for none. */
    sentence: string;
};

/** Where commits go, by the name a question gives it, and the addresses there. */
type Destination = { name: string; addresses: readonly string[] };

/** Where commits come from in the same way. */
type Source = { name: string; address: string };

/** Sentences on one line, the empty ones left out. */
export function sentences(...parts: string[]): string {
    return parts.filter((one) => one !== '').join(' ');
}

/**
 * The remote a push goes to with the addresses it is pushed to, or null for none, for a remote the
 * state does not list and for one with no address. An address git is configured with in the place
 * of a remote is its own name.
 */
function destination(
    { remotes }: Pick<GitState, 'remotes'>,
    remote: GitPushRemote | null
): Destination | null {
    if (remote === null) return null;
    if (remote.address) return { name: remote.name, addresses: [remote.name] };
    const held = remotes.find((one) => one.name === remote.name);
    if (held === undefined) return null;
    const addresses = held.push.length > 0 ? held.push : [held.address];
    return addresses[0] === '' ? null : { name: held.name, addresses };
}

/**
 * The one sentence on where a push goes, which every question of a push ends its detail with: the
 * address of the remote, or all of them where it pushes to several, and for a sync (`from`) that
 * pulls from another place, both places. Empty with nowhere to name.
 */
function addressSentence(to: Destination | null, from: Source | null = null): string {
    if (to === null) return '';
    const at = to.addresses.join(', ');
    if (from !== null && (from.name !== to.name || from.address !== at)) {
        return t('git.push_address_sync', from.name, from.address, to.name, at);
    }
    return plural('git.push_address', to.addresses.length, to.name, at);
}

/** Whether a push of `branch` goes to another remote or another branch than its upstream. */
function goesElsewhere(branch: GitBranch): boolean {
    if (branch.pushRemote === null) return false;
    if (branch.push !== '') return branch.push !== branch.upstream;
    return branch.pushRemote.address || branch.pushRemote.name !== branch.upstreamRemote;
}

/** The place a push of `branch` goes to where that is not its upstream. */
function pushPlace({ name, push, pushRemote }: GitBranch): string {
    if (push !== '' || pushRemote === null) return push;
    return pushRemote.address ? pushRemote.name : `${pushRemote.name}/${name}`;
}

/** The sentence of a push of `branch`: none for an address, which is the place in the question. */
function pushSentence(git: PushFacts, { pushRemote }: GitBranch): string {
    return pushRemote?.address === true ? '' : addressSentence(destination(git, pushRemote));
}

/** What a push of `branch` that goes `elsewhere` or is forced says in place of its counts. */
function uncountedSentence({ pushRemote, pushForced }: GitBranch, elsewhere: boolean): string {
    if (pushForced && pushRemote !== null) return t('git.push_forced', pushRemote.name);
    return elsewhere ? t('git.push_unforced') : '';
}

/**
 * The sentence of a sync of `branch`. Where it pulls from one branch of a remote and pushes to
 * another of the same remote, the places are the two branches. A push to an address names it once,
 * since the question names the upstream alone.
 */
function syncSentence(git: PushFacts, branch: GitBranch): string {
    const { upstream, upstreamRemote, push, pushRemote } = branch;
    const to = destination(git, pushRemote);
    const held = git.remotes.find((one) => one.name === upstreamRemote);
    if (pushRemote?.address === true) {
        if (held === undefined || held.address === '') {
            return t('git.push_address_only', pushRemote.name);
        }
        return t('git.push_address_pull', held.name, held.address, pushRemote.name);
    }
    if (to === null || held === undefined || held.address === '') return addressSentence(to);
    if (to.name === held.name && push !== '' && push !== upstream) {
        return addressSentence({ ...to, name: push }, { name: upstream, address: held.address });
    }
    return addressSentence(to, held);
}

/**
 * Where a push or a sync of the checked-out branch goes, for its question. `upstream` is the
 * upstream as the caller names it, the listing's own name when not given.
 */
export function reachOf(
    git: PushFacts,
    how: 'push' | 'sync',
    upstream: string = upstreamOf(git)
): Reach {
    const branch = currentBranch(git.branches);
    if (branch === null) return { place: upstream, elsewhere: false, uncounted: '', sentence: '' };
    const elsewhere = goesElsewhere(branch);
    const uncounted = uncountedSentence(branch, elsewhere);
    if (how === 'sync') {
        return { place: upstream, elsewhere, uncounted, sentence: syncSentence(git, branch) };
    }
    const place = elsewhere ? pushPlace(branch) : upstream;
    return { place, elsewhere, uncounted, sentence: pushSentence(git, branch) };
}

/** The Sync question: pull then push the checked-out branch against its upstream. */
export function syncWords(git: PushFacts, upstream?: string): Words {
    const { place, uncounted, sentence } = reachOf(git, 'sync', upstream);
    const counts = plural('repositories.sync_detail', git.behind, git.behind, git.ahead);
    return {
        message: t('repositories.sync_confirm', git.branch, place),
        detail: sentences(uncounted === '' ? counts : uncounted, sentence)
    };
}

/** The Pull question. */
export function pullWords(git: PushFacts): Words {
    return {
        message: t('repositories.pull_confirm', git.branch, upstreamOf(git)),
        detail: t('repositories.pull_detail')
    };
}

/** The Push question, naming `ahead` commits, the state's count unless a read gave another. */
export function pushWords(git: PushFacts, ahead: number = git.ahead, upstream?: string): Words {
    const { place, uncounted, sentence } = reachOf(git, 'push', upstream);
    const count = plural('git.push_detail', ahead, ahead);
    return {
        message: t('git.push_confirm', git.branch, place),
        detail: sentences(uncounted === '' ? count : uncounted, sentence)
    };
}

/**
 * The names of the remotes Publish Branch offers: every remote of the repository, or the one a
 * deposit's mirror is published to.
 */
export function publishRemotes(git: Pick<GitState, 'remotes' | 'publishRemote'>): string[] {
    if (git.publishRemote !== undefined) return [git.publishRemote];
    return git.remotes.map((one) => one.name);
}

/** The Publish Branch question, for one remote, whose configuration may force the push. */
export function publishWords(git: Pick<PushFacts, 'branch' | 'remotes'>, remote: string): Words {
    const to = destination(git, { name: remote, address: false });
    const forced = git.remotes.some((one) => one.name === remote && one.publishForced);
    const detail = forced
        ? sentences(t('git.push_forced', remote), t('repositories.publish_forced_detail'))
        : t('repositories.publish_detail');
    return {
        message: t('repositories.publish_confirm', git.branch, remote),
        detail: sentences(detail, addressSentence(to))
    };
}

/**
 * The remote git pushes the tags to: the one a deposit's mirror is published to, else the push
 * remote of the checked-out branch, else the one git is configured with where no listed branch is
 * checked out, else `origin`, else the only remote. Null where git picks none, and for a branch
 * that tracks a local branch, whose push stays in the repository.
 */
function tagsRemote(git: GitState): GitPushRemote | null {
    if (git.publishRemote !== undefined) return { name: git.publishRemote, address: false };
    const branch = currentBranch(git.branches);
    const configured = branch?.pushRemote ?? git.configuredPush;
    if (configured !== null) return configured;
    if (branch?.upstreamRemote === '.') return null;
    const names = git.remotes.map((one) => one.name);
    const name = names.includes('origin') ? 'origin' : names.length === 1 ? names[0] : null;
    return name === null ? null : { name, address: false };
}

/** The Push Tags question. */
export function tagsWords(git: GitState): Words {
    const remote = tagsRemote(git);
    const sentence = remote?.address === true ? '' : addressSentence(destination(git, remote));
    return {
        message:
            remote === null
                ? t('repositories.tags_push_confirm')
                : t('repositories.tags_push_to_confirm', remote.name),
        detail: sentences(t('repositories.tags_push_detail'), sentence)
    };
}
