// Layer 2, server. The git writes that cross to a remote: pull, fetch, sync, publish and the push
// of tags, as VS Code's Source Control offers them, and the two that change which remotes a
// repository has: a remote added and one removed, neither of which reaches a remote. Each reaches
// git through the one call site server/git/git-write.ts exports for its subcommand, so the writing
// module's gate still sees every subcommand at one place.
//
// Pull runs with the repository's own configuration, so a repository set to rebase on pull is
// rebased and one set to merge is merged; nothing here imposes a strategy. A pull that stops on
// conflicts leaves the merge or the rebase in progress, and the answer names the paths, which the
// view then draws under Merge Changes. No push here is given an option that forces it; the push
// refspecs and the `mirror` of a remote are git's to apply, and the page's question says where they
// force one. Publishing a branch sets its upstream on a remote the repository already has, and a
// branch that has one, or has no commit to send, is refused.

import { copied, isAddress } from '../../data/places/git-address.ts';
import { noMirrors } from '../core/git/remotes/pushes.ts';
import { permitted } from '../core/paths.ts';
import { words } from '../core/words.ts';
import {
    allowedRoots,
    failed,
    fetchIn,
    ownKeys,
    pullIn,
    pushTo,
    refFormat,
    remoteIn,
    remoteNames,
    revParse,
    upstream,
    REMOTE_EXISTS,
    type GitAt,
    type Outcome
} from './git-write.ts';
import { stoppedOn } from './git-index.ts';

/** Bring the upstream's commits into the checked-out branch, the repository's own way. */
export async function pull(
    at: GitAt,
    text: Record<string, string>,
    roots: string[] = allowedRoots(),
    signal?: AbortSignal
): Promise<Outcome> {
    if (!permitted(at.root, roots)) return failed(words(text, 'server.git.unknown_directory'));
    const up = await upstream(at);
    if (!up.ok) return failed(words(text, 'server.git.pull_no_upstream'));
    const done = await pullIn(at, signal);
    if (done.ok) return done;
    return stoppedOn(at, done, text, 'pull');
}

/** Read every remote's branches, taking away the ones the remote no longer has. */
export async function fetchAll(
    at: GitAt,
    text: Record<string, string>,
    roots: string[] = allowedRoots()
): Promise<Outcome> {
    if (!permitted(at.root, roots)) return failed(words(text, 'server.git.unknown_directory'));
    return fetchIn(at);
}

/**
 * VS Code's Sync Changes: pull, then push what the branch holds that the upstream does not. A
 * pull that stops leaves the push unmade, since what would be pushed is not settled yet.
 */
export async function sync(
    at: GitAt,
    text: Record<string, string>,
    roots: string[] = allowedRoots(),
    signal?: AbortSignal
): Promise<Outcome> {
    const pulled = await pull(at, text, roots, signal);
    if (!pulled.ok) return pulled;
    const pushed = await pushTo(at, [], { signal });
    if (!pushed.ok) return pushed;
    return { ok: true, output: `${pulled.output}${pushed.output}`, error: '' };
}

/**
 * Publish the checked-out branch: push it to a remote of the repository's own and make that its
 * upstream. A branch that already has an upstream, a branch with no commit, a detached HEAD, and a
 * remote the repository does not name are refused before anything is sent.
 */
export async function publish(
    at: GitAt,
    remote: string,
    text: Record<string, string>,
    roots: string[] = allowedRoots(),
    signal?: AbortSignal
): Promise<Outcome> {
    if (!permitted(at.root, roots)) return failed(words(text, 'server.git.unknown_directory'));
    const known = await remoteNames(at);
    if (!known.ok) return known;
    const names = known.output.split('\n').filter((one) => one.trim() !== '');
    if (typeof remote !== 'string' || !names.includes(remote)) {
        return failed(words(text, 'server.git.not_a_remote', remote));
    }
    // A branch no commit was made on, an orphan branch among them, has no HEAD to resolve: git's
    // own line names an ambiguous argument, so the refusal says what is missing instead.
    const held = await revParse(at, ['--verify', '--quiet', 'HEAD']);
    if (!held.ok) return failed(words(text, 'server.git.publish_no_commit'));
    const head = await revParse(at, ['--abbrev-ref', 'HEAD']);
    if (!head.ok) return head;
    const branch = head.output.trim();
    if (branch === '' || branch === 'HEAD') {
        return failed(words(text, 'server.git.publish_no_branch'));
    }
    const up = await upstream(at);
    if (up.ok) return failed(words(text, 'server.git.already_upstream', up.output.trim()));
    // The branch is git's own name for what is checked out, and git judges it again here, so a
    // name that reads as an option never reaches the push.
    const judged = await refFormat(at, ['--branch', branch]);
    if (!judged.ok || branch.startsWith('-')) {
        return failed(words(text, 'server.git.not_to_publish', branch));
    }
    return pushTo(at, ['--set-upstream', remote, branch], { signal });
}

/**
 * Why `name` is given to no `git remote` command, or the empty text: an empty one, and one that
 * begins with a dash, which reads as an option.
 */
function unusableName(name: string, text: Record<string, string>): string {
    if (name === '') return words(text, 'server.git.remote_needs_name');
    return name.startsWith('-') ? words(text, 'server.git.not_remote_name', copied(name)) : '';
}

/**
 * Add a remote under a name the repository has not; nothing is fetched. A name no tracking branch
 * could be named under, git's own rule for a remote's name, is refused before git writes anything.
 * No refusal repeats the address, which may hold a password, and a name that is an address stands
 * in one as Copy URL would copy it.
 */
export async function addRemote(
    at: GitAt,
    name: string,
    address: string,
    text: Record<string, string>,
    roots: string[] = allowedRoots()
): Promise<Outcome> {
    if (!permitted(at.root, roots)) return failed(words(text, 'server.git.unknown_directory'));
    const named = name.trim();
    const unusable = unusableName(named, text);
    if (unusable !== '') return failed(unusable);
    const judged = await refFormat(at, [`refs/remotes/${named}/test`]);
    if (!judged.ok) return failed(words(text, 'server.git.not_remote_name', copied(named)));
    const placed = address.trim();
    if (placed === '') return failed(words(text, 'server.git.remote_needs_address'));
    if (placed.startsWith('-')) return failed(words(text, 'server.git.remote_option'));
    const added = await remoteIn(at, ['add', '--', named, placed]);
    if (added.code !== REMOTE_EXISTS) return added;
    return failed(words(text, 'server.git.remote_present', copied(named)));
}

/**
 * Remove a remote, git's own `remote remove`: its tracking branches go, and each branch that
 * tracks one of them loses its upstream. Whatever git takes as a name is given to it, one written
 * into the configuration by hand among them. One the repository's own file does not hold, which the
 * reader's configuration or an included file may name, is refused before git runs, since git would
 * take its tracking branches and upstreams away and leave the remote.
 */
export async function removeRemote(
    at: GitAt,
    name: string,
    text: Record<string, string>,
    roots: string[] = allowedRoots()
): Promise<Outcome> {
    if (!permitted(at.root, roots)) return failed(words(text, 'server.git.unknown_directory'));
    const unusable = unusableName(name, text);
    if (unusable !== '') return failed(unusable);
    const keys = await ownKeys(at);
    if (!keys.ok) return keys;
    const section = `remote.${name}`;
    const own = keys.output.split('\0').some((key) => section === key.replace(/\.[^.]*$/, ''));
    if (!own) return failed(words(text, 'server.git.remote_not_own', copied(name)));
    return remoteIn(at, ['remove', '--', name]);
}

/**
 * Push every tag, git's own `push --tags`, to the remote git picks: the push remote it is
 * configured with for what is checked out, else the upstream's, else `origin`, else the only one.
 * The tags alone go and nothing is forced. git counts a section named by an address, which it makes
 * itself and the page does not list, as a remote, so where git then finds no destination the only
 * remote with a name is given.
 */
export async function pushTags(
    at: GitAt,
    text: Record<string, string>,
    roots: string[] = allowedRoots(),
    signal?: AbortSignal
): Promise<Outcome> {
    if (!permitted(at.root, roots)) return failed(words(text, 'server.git.unknown_directory'));
    const known = await remoteNames(at);
    if (!known.ok) return known;
    const names = known.output.split('\n').filter((one) => one !== '');
    if (names.length === 0) return failed(words(text, 'server.git.no_remote_for_tags'));
    const extra = { signal, env: noMirrors(names) };
    const sent = await pushTo(at, ['--tags'], extra);
    const named = names.filter((one) => !isAddress(one));
    if (named.length !== 1 || !sent.error.includes('No configured push destination')) return sent;
    return pushTo(at, ['--tags', '--', ...named], extra);
}
