// Layer 2, server. The remote actions of a deposit on the Deposits view: Push, which its commit
// box's Commit and Push, Sync Changes and Publish Branch, the Graph's head and the view's `...`
// menu send; Push Tags of that menu; and Publish to GitHub, Update GitHub Details and Add
// Remote... of its row's menu; each reached only from deposit-routes.ts.
//
// Push is plain git to the mirror's `origin` on any host, as the Repositories view pushes: the
// current branch, with `-u origin <branch>` while it has no upstream (a remote just added), refused
// on a detached HEAD and on a branch with no commit. No `gh` command runs. Push Tags is
// `git push --tags origin`, refused with no remote, and writes nothing into the manifest. Publish
// to GitHub is the one action that makes the remote: `gh repo create` with the manifest's
// visibility and `--push`, then the About, refused before `gh` runs on a branch with no commit.
// Update GitHub Details sends the manifest's description, homepage and topics with `gh repo edit`,
// for a remote whose web address has the host github.com alone. Add Remote... sets `origin` on a
// mirror that has none and pushes nothing; an address that is empty or starts with `-` is refused
// before git runs, so no address is read as an option.
//
// Every push of a branch, by Push or by Publish to GitHub, writes the GitHub keys of
// `code_availability` (`status`, `url`, `date`, and `repo` where it is needed) field by field
// through the one manifest writer and no other, so the Zenodo keys stand as the Zenodo actions
// wrote them: `url` is the remote's address as a web address (`webAddress`), `date` today's, and
// `status` the one word of the hub's `deposit_statuses` whose `push` names the repository's
// visibility, written over any other word; with no such word, or two, no `status` is written.
// `repo` is written, as the mirror's name, when the url's last segment (`repoNameOf`, the name a
// manifest with no `repo` reads its mirror by) is another name, so the row reads the same mirror
// after its first push.

import { writeManifest } from '../../edit/writes.ts';
import { words } from '../../core/words.ts';
import { DEPOSIT_STATUSES } from '../../../data/shapes/project-facts.ts';
import { oneWordValued } from '../../../data/shapes/vocab-keys.ts';
import {
    NETWORK_TIMEOUT_MS,
    createArgs,
    editArgs,
    onGithub,
    push as pushBranch,
    pushTagsCmd,
    remoteCmd,
    slugOf,
    webAddress,
    type Outcome
} from './deposit-git.ts';
import {
    currentBranch,
    done,
    failed,
    ghRunner,
    holdsCommit,
    remoteUrl,
    repoNameOf,
    today,
    upstreamName,
    type Deposit,
    type DepositOptions
} from './deposit.ts';
import { isDeposit, madeDeposit } from './index/stage.ts';

/** What `rev-parse --abbrev-ref HEAD` names when no branch is checked out. */
const DETACHED = 'HEAD';

/**
 * Write the GitHub keys of the project's `code_availability` after a push to the web address
 * `url`: the status, the url, today's date and, when the url's last segment is not the mirror's
 * name, the mirror's name as `repo`, through the one manifest writer.
 */
function recordPush(deposit: Deposit, url: string, text: Record<string, string>): Outcome {
    const { into: at, id: inner } = deposit.home;
    // The status is the one word of the hub's `deposit_statuses` whose `push` is the repository's
    // visibility; with none, or two (a finding of the vocabulary), no status is written.
    const status = oneWordValued(at.config.merged, DEPOSIT_STATUSES, 'push', deposit.visibility);
    // A deposit whose manifest names no `repo` reads its mirror's name off the url, so a url whose
    // last segment names another repository would turn the row to a mirror never made.
    const renamed = repoNameOf(url) !== deposit.repo;
    const outcome = writeManifest(at.hub, at.config, inner, {
        ...(status === undefined ? {} : { 'code_availability.status': status }),
        ...(renamed ? { 'code_availability.repo': deposit.repo } : {}),
        'code_availability.url': url,
        'code_availability.date': today()
    });
    if (!outcome.found) return failed(words(text, 'server.deposit.no_project', deposit.id));
    if (outcome.refused.length > 0) return failed(words(text, 'server.deposit.manifest_refused'));
    return done(words(text, 'server.deposit.pushed', url));
}

/**
 * Push the mirror's current branch to its remote, with `-u` when the branch has no upstream, then
 * write the GitHub keys of the manifest. Refused with no remote, on a detached HEAD and on a branch
 * with no commit.
 */
export async function push(
    id: string,
    text: Record<string, string>,
    options: DepositOptions
): Promise<Outcome> {
    const deposit = madeDeposit(id, text, options);
    if (!isDeposit(deposit)) return deposit;
    const remote = await remoteUrl(deposit.at);
    if (remote === '') return failed(words(text, 'server.deposit.no_remote'));
    const branch = await currentBranch(deposit.at);
    if (branch === '' || branch === DETACHED) {
        return failed(words(text, 'server.deposit.push_detached'));
    }
    if (!(await holdsCommit(deposit.at))) {
        return failed(words(text, 'server.deposit.push_no_commit'));
    }
    const upstream = await upstreamName(deposit.at);
    const sent = await pushBranch(deposit.at, upstream === '' ? branch : null);
    if (!sent.ok) return sent;
    return recordPush(deposit, webAddress(remote), text);
}

/**
 * Push every tag of the mirror to its remote (`git push --tags origin`), refused with no remote.
 * It writes nothing into the project's manifest: the address, the date and the status are a
 * branch push's to write.
 */
export async function pushTags(
    id: string,
    text: Record<string, string>,
    options: DepositOptions
): Promise<Outcome> {
    const deposit = madeDeposit(id, text, options);
    if (!isDeposit(deposit)) return deposit;
    if ((await remoteUrl(deposit.at)) === '')
        return failed(words(text, 'server.deposit.no_remote'));
    return pushTagsCmd(deposit.at);
}

/**
 * Publish a mirror with no remote to GitHub: `gh repo create` with the manifest's visibility and
 * `--push`, then the About, then the GitHub keys of the manifest. Refused before `gh` runs on a
 * branch with no commit, which `--push` would leave a repository with nothing in it.
 */
export async function createGithub(
    id: string,
    text: Record<string, string>,
    options: DepositOptions
): Promise<Outcome> {
    const deposit = madeDeposit(id, text, options);
    if (!isDeposit(deposit)) return deposit;
    if ((await remoteUrl(deposit.at)) !== '') {
        return failed(words(text, 'server.deposit.remote_present'));
    }
    if (!(await holdsCommit(deposit.at))) {
        return failed(words(text, 'server.deposit.push_no_commit'));
    }
    const run = ghRunner(options);
    const created = await run(
        createArgs(deposit.repo, deposit.visibility, deposit.at.dir),
        NETWORK_TIMEOUT_MS
    );
    if (!created.ok) return created;
    const url = webAddress(await remoteUrl(deposit.at));
    const about = editArgs(slugOf(url), deposit.about);
    if (about.length > 0) {
        const edited = await run(about, NETWORK_TIMEOUT_MS);
        if (!edited.ok) return edited;
    }
    return recordPush(deposit, url, text);
}

/**
 * Send the manifest's description, homepage and topics to the GitHub repository the mirror's
 * remote is, refused before `gh` runs when the remote is not on github.com.
 */
export async function updateGithub(
    id: string,
    text: Record<string, string>,
    options: DepositOptions
): Promise<Outcome> {
    const deposit = madeDeposit(id, text, options);
    if (!isDeposit(deposit)) return deposit;
    const url = webAddress(await remoteUrl(deposit.at));
    if (!onGithub(url)) return failed(words(text, 'server.deposit.not_github'));
    const about = editArgs(slugOf(url), deposit.about);
    if (about.length === 0) return done(words(text, 'server.deposit.github_nothing'));
    const edited = await ghRunner(options)(about, NETWORK_TIMEOUT_MS);
    return edited.ok ? done(words(text, 'server.deposit.github_updated')) : edited;
}

/**
 * Set `origin` of a mirror that has no remote to `address`; nothing is pushed. A mirror with a
 * remote, an empty address and an address that starts with `-` are refused before git runs.
 */
export async function addRemote(
    id: string,
    address: string,
    text: Record<string, string>,
    options: DepositOptions
): Promise<Outcome> {
    const deposit = madeDeposit(id, text, options);
    if (!isDeposit(deposit)) return deposit;
    if ((await remoteUrl(deposit.at)) !== '') {
        return failed(words(text, 'server.deposit.remote_present'));
    }
    const named = address.trim();
    if (named === '') return failed(words(text, 'server.deposit.remote_empty'));
    if (named.startsWith('-')) return failed(words(text, 'server.deposit.remote_option'));
    const added = await remoteCmd(deposit.at, ['add', 'origin', named]);
    return added.ok ? done(words(text, 'server.deposit.remote_added')) : added;
}
