// Layer 2, client state. The words of the status bar: what the page makes for the items whose
// stores the shell's row of the boundary table does not name (the connection to the server with the
// machine it runs on, the HPC poll, the usage accounts and their refreshers, the live sessions, the
// findings, the problems and the repository the bar follows), and the words the bar draws for the
// source tab's items, the caret, the indentation and the language, from what the source tab
// publishes. The server and the HPC item draw their glyph alone while there is nothing to say, and
// the figures the usage item draws are state/system/machine/usage/usage-bar.ts's.
//
// The unsaved tabs are counted by the shell itself from the layout and ui stores it does read. The
// repository the branch, sync and repository items follow is `repoStatus`'s, in one order: the
// repository holding the file of the tab on screen (or the folder a Files or LaTeX tab shows), else
// the repository holding the folder of the workbench on screen, else the repository last chosen in
// the repository item's picker (`chosenState` says whether the channel reports it), else the hub's.
// A file or a workbench folder in no repository decides and draws nothing. A repository is one top
// folder however many roots of the `git` channel lie in it, so a file under a subfolder of the hub
// names the hub's repository, by the folder its top names, and the picker lists it once: the
// roots git read without an error are grouped by `repositoryGroups` (`readableGroups`). "The
// repository holding a place" is `holdingRepository`: the deepest root of the channel holding the
// place, read through deepestHolding of data/helpers/files/paths.ts, the rule the source tab's
// gutter reads a repository by too, on the place's whole path built by the same file's joinPath,
// then the root that shows its repository; `repositoryOf` asks it for the file, the folder, the hub
// and the Workbenches view's rows. "A repository git read without an error" is `readableState`.
// `listedRepositories` is the picker's rule, the repositories of the workspace under a served root,
// by which `repositoryChoices` lists and `chosenState` answers 'use', so the picker lists what the
// bar can follow and a chosen repository the bar cannot follow is never answered 'use'.
//
// The language picker's entries are `languageActions`, and Configure File Association
// (`associateEnding`) writes `sources.yml`'s `languages:` as a `config-value` write recorded in
// History. Language and indent choices are kept in the tab's instance state, and the hidden set of
// items, Do Not Disturb and the repository last chosen are kept in the ui store. The bar's item ids
// and the groups of `status_groups` are read by data/sources/config/sections/status-groups.ts, and
// state/sources/repositories/questions.ts words the questions of its push, sync and publish; this
// module hands the shell both.

import { z } from 'zod';
import type {
    GitBranch,
    GitFetchFailure,
    GitPayload,
    GitRemote,
    HostInfo,
    HpcMessage,
    HpcPayload,
    SessionsPayload,
    UsagePayload
} from '../../../data/model/index.ts';
import type { FsRoot } from '../../sources/fs.ts';
import { deepestHolding, joinPath, underServedRoot } from '../../../data/helpers/files/paths.ts';
import {
    placeDir,
    placeOfPath,
    type SettingPlace
} from '../../../data/helpers/keys/setting-place.ts';
import { readAs } from '../../../data/shapes/shapes.ts';
import { extensionOf, nameOf } from '../../sources/explorer/file-type.ts';
import {
    holdsCommit,
    realRoot,
    repositoryGroups,
    repositoryLabels,
    shownFor,
    upstreamOf,
    type RepositoryGroup
} from '../../sources/repositories/repositories.ts';
import type { RunningAction } from '../../sources/repositories/repositories.svelte.ts';
import type { InstanceStates, WriteAnswer } from '../../shared/stores/shapes.ts';
import { findingsRevealed } from '../../boards/focus/tab.ts';
import {
    clustersOf,
    failed,
    failureWords,
    queueIsCurrent,
    stateTone,
    summedCounts
} from '../../system/machine/hpc/hpc.ts';
import { usageFigures, usageLines, type UsageWord } from '../../system/machine/usage/usage-bar.ts';
import { PLAIN, registered } from '../../shared/words/languages.ts';
import { plural, t } from '../../shared/words/text.ts';
import { byScore, fuzzyMatches, textParts, type TextPart } from '../../shared/words/fuzzy.ts';
import type { FolderRef } from '../layout/index.ts';
import type { Caret, Indent } from './editor-text.ts';

export {
    LEFT_ITEMS,
    STATUS_ITEMS,
    statusGroups,
    type StatusGroup,
    type StatusItem
} from '../../../data/sources/config/sections/status-groups.ts';
export {
    publishWords,
    pushWords,
    reachOf,
    syncWords
} from '../../sources/repositories/questions.ts';

/** The socket's three states, as state/client/socket.svelte.ts names them. */
export type SocketState = 'connecting' | 'open' | 'closed';

/** Why the repository the bar follows is the one it follows, in the order the rule tries them. */
export type RepoWhy = 'file' | 'workbench' | 'chosen' | 'hub';

/**
 * The repository the bar follows, as the repository, branch and sync items draw it: the root the
 * `git` channel keys it by, the name the items call it, why it is the one followed, the branch
 * checked out (the empty string on a detached head, where `head` is the commit), whether the branch
 * tracks an upstream and the upstream's name where the branch listing gave it, how far the two are
 * apart, the branches, which the picker offers and whose checked-out one says where its push goes,
 * the remotes, which a branch with no upstream can be published to and whose addresses the
 * questions name (state/sources/repositories/questions.ts `PushFacts`), whether the branch holds a
 * commit to publish (`holdsCommit`), and the last fetch of the root that failed, until a fetch, a
 * pull or a sync succeeds.
 */
export type RepoStatus = {
    root: string;
    name: string;
    why: RepoWhy;
    branch: string;
    head: string;
    tracked: boolean;
    upstream: string;
    ahead: number;
    behind: number;
    branches: GitBranch[];
    remotes: GitRemote[];
    committed: boolean;
    fetchFailure: GitFetchFailure | null;
};

/**
 * One repository the repository item's picker lists: its root on the channel, its label, and its
 * place in the workspace.
 */
export type RepoChoice = {
    root: string;
    label: string;
    /** The repository as a place of the workspace, which a pick of it writes; null for none. */
    place: SettingPlace | null;
};

/** The folders of the workspace by name, each by its real path where the answer gives one. */
function namedFolders(roots: readonly FsRoot[]): { key: string; dir: string }[] {
    return roots.map((root) => ({ key: root.key, dir: root.real ?? root.dir }));
}

/**
 * The repository a place of `status_bar.repository` names, as its absolute path under the workspace
 * folder its `root` names (`placeDir`); null for none, for a place with no root and for a root no
 * folder of the workspace holds. `roots` null, the workspace not read yet, gives null.
 */
export function chosenDir(
    place: SettingPlace | null,
    roots: readonly FsRoot[] | null
): string | null {
    if (place?.root === undefined || roots === null) return null;
    return placeDir(place, '', namedFolders(roots));
}

/**
 * What the branch and sync items ask of the page, which alone may write: check a branch out, push
 * the branch, sync it (pull, then push), publish it to a remote, and show the repository in the
 * Repositories view. A write git refuses shows the repository too, whose line says why. The page
 * also says which action that says words of its own runs on any root of a root's repository, with
 * those words, so the items show it whichever root it was started through; given `among`, only an
 * action named in it counts, so an item that shows some actions finds one running on any root.
 */
export type StatusGit = {
    running: (root: string, among?: readonly string[]) => RunningAction | null;
    switchBranch: (root: string, name: string) => Promise<void>;
    push: (root: string) => Promise<void>;
    sync: (root: string) => Promise<void>;
    publish: (root: string, remote: string) => Promise<void>;
    show: (root: string) => void;
};

/** What a bar no page has handed a writer asks for: nothing is shown and nothing is written. */
export const NO_GIT: StatusGit = {
    running: () => null,
    switchBranch: () => Promise.resolve(),
    push: () => Promise.resolve(),
    sync: () => Promise.resolve(),
    publish: () => Promise.resolve(),
    show: () => undefined
};

/**
 * The HPC item: its state in few words, which it draws after its glyph unless `alone` says the
 * glyph stands alone, the counts of those words each in the colour Live HPC gives its jobs (none in
 * the warning tone, whose colour is the whole item's), its tooltip's lines, whether it is in the
 * warning tone, and how many jobs run on the clusters whose queue is current, which a group the
 * item is in names.
 */
type HpcWords = {
    short: string;
    counts: { text: string; tone: string }[];
    alone: boolean;
    long: string;
    warning: boolean;
    running: number;
};

/**
 * The server item, the connection to the server and the machine it runs on: the connection's state
 * in one word, the empty text before the page has handed one; whether the glyph stands alone, which
 * it does while there is nothing to say; the item's hover; the state with the machine and its
 * address when they are known, as the item's row in a group's menu says it; and whether the
 * connection is down, which is when the item needs attention.
 */
type ServerWords = {
    short: string;
    alone: boolean;
    tip: string;
    row: string;
    down: boolean;
};

/** What the page hands the status bar. */
export type StatusWords = {
    server: ServerWords;
    /** The usage refreshers' state in words (`usageWords`). */
    usage: string;
    /** The figures the usage item draws after its glyph, none for its glyph alone. */
    usageFigures: UsageWord[];
    /**
     * What a usage refresher needs the reader for, that it is down or that Claude asks a question
     * in it, which the usage item says before its figures; empty for nothing.
     */
    usageNeeds: string;
    /** The usage item's hover (`usageTip`). */
    usageTip: string;
    hpc: HpcWords;
    live: number;
    /** The open findings, the findings store's `openCount`. */
    findings: number;
    /** Whether there is a finding at all, a muted one included, for Focus's section to draw. */
    anyFinding: boolean;
    /**
     * Whether `focus.sections` draws Focus's findings section, which the findings item's press
     * opens; with it off the item counts and does not open.
     */
    findingsSection: boolean;
    /** The problems the Problems view lists, by severity. */
    problems: { errors: number; warnings: number; infos: number };
    repo: RepoStatus | null;
    /** The repositories the repository item's picker lists. */
    choices: RepoChoice[];
};

/** The bar's words before the page has handed it any. */
export const NO_STATUS: StatusWords = {
    server: { short: '', alone: true, tip: '', row: '', down: false },
    usage: '',
    usageFigures: [],
    usageNeeds: '',
    usageTip: '',
    hpc: { short: '', alone: true, long: '', warning: false, counts: [], running: 0 },
    live: 0,
    findings: 0,
    anyFinding: false,
    findingsSection: false,
    problems: { errors: 0, warnings: 0, infos: 0 },
    repo: null,
    choices: []
};

/** A file one tab holds, by the root key the file routes serve it under and its path there. */
export type TabFile = { root: string; path: string };

/** The two fields of a tab's state that name its file: a root that is named, and a path in it. */
const tabFileShape = z.object({
    root: z.string().min(1),
    path: z.string()
}) satisfies z.ZodType<TabFile>;

/** The view id of the Focus board, whose findings section the findings item opens. */
const FOCUS_VIEW = 'focus';

/**
 * Open Focus at its findings section, the status bar findings item's press: its one tab where it
 * is held, else a new one, with the section unfolded and asked to scroll into view; the section
 * opens the group of its first finding as it scrolls, and with no finding at all it is not drawn
 * and the page stays where it is (views/boards/focus/findings).
 */
export function openFocusFindings(
    openView: (view: string) => string,
    ui: Pick<InstanceStates, 'instanceState' | 'setInstanceState'>
): void {
    const id = openView(FOCUS_VIEW);
    if (id === '') return;
    ui.setInstanceState(id, findingsRevealed(ui.instanceState(id)));
}

/**
 * The findings item's hover: the count sentence, then where a press goes, which is Focus alone
 * while there is no finding at all, muted ones included, since the section then draws nothing.
 * While `focus.sections` leaves the findings section out, the sentence that says so stands in its
 * place.
 */
export function findingsTip(count: number, section: boolean, any: boolean): string {
    const said = plural('statusbar.findings_count', count, count);
    if (!section) return t('statusbar.findings_off', said);
    return any ? t('statusbar.findings_tip', said) : t('statusbar.findings_none_tip', said);
}

/** The socket's state in the bar's own short words. */
function socketWords(state: SocketState): string {
    if (state === 'connecting') return t('statusbar.server_connecting');
    if (state === 'open') return t('statusbar.server_open');
    return t('statusbar.server_closed');
}

/**
 * The server item's hover: what the connection is, to which machine and at which address, and that
 * a press opens Status. `host` is null before the first config push has named the machine, and the
 * hover then says the state alone, or, once connected, that the machine is not named yet.
 */
function serverTip(state: SocketState, host: HostInfo | null): string {
    if (host === null) {
        return state === 'open'
            ? t('statusbar.server_tip_unnamed')
            : t('statusbar.server_tip', socketWords(state));
    }
    if (state === 'open') return t('statusbar.server_tip_open', host.name, host.address);
    if (state === 'closed') return t('statusbar.server_tip_closed', host.name, host.address);
    return t('statusbar.server_tip_connecting', host.name, host.address);
}

/** The server item over the socket's state and the machine the server runs on. */
function serverWords(state: SocketState, host: HostInfo | null): ServerWords {
    const short = socketWords(state);
    return {
        short,
        alone: state === 'open',
        tip: serverTip(state, host),
        row: host === null ? short : t('statusbar.server_row', short, host.name, host.address),
        down: state === 'closed'
    };
}

/**
 * The usage refreshers taken together, the logged-out ones left out, since a refresher of an
 * account no one is logged in to has nothing to refresh: down when one is down, asking while Claude
 * asks a question in one, refreshing while one runs, ok when every one ran, logged out when every
 * refresher is, and none when no account has one.
 */
function usageWords(usage: UsagePayload | null): string {
    switch (usageState(usage)) {
        case 'none':
            return t('statusbar.usage_none');
        case 'logged_out':
            return t('statusbar.usage_logged_out');
        case 'down':
            return t('statusbar.usage_down');
        case 'asking':
            return t('usage.asking');
        case 'refreshing':
            return t('statusbar.usage_refreshing');
        case 'ok':
            return t('statusbar.usage_ok');
    }
}

/** The usage refreshers taken together, by the rule `usageWords` words. */
function usageState(
    usage: UsagePayload | null
): 'none' | 'logged_out' | 'down' | 'asking' | 'refreshing' | 'ok' {
    const states = (usage?.accounts ?? []).flatMap((account) =>
        account.refresher === undefined ? [] : [account.refresher.state]
    );
    if (states.length === 0) return 'none';
    const kept = states.filter((state) => state !== 'logged_out');
    if (kept.length === 0) return 'logged_out';
    if (kept.includes('down')) return 'down';
    if (kept.includes('asking')) return 'asking';
    if (kept.includes('refreshing')) return 'refreshing';
    return 'ok';
}

/** What a usage refresher needs the reader for, by the same rule; empty for nothing. */
function usageNeeds(usage: UsagePayload | null): string {
    const state = usageState(usage);
    if (state === 'down') return t('statusbar.attention_usage', usageWords(usage));
    return state === 'asking' ? usageWords(usage) : '';
}

/**
 * The usage item's hover: a line per account with its limits (`usageLines`), then the refreshers'
 * word, the accounts whose refresher is logged out by label when there are any, and where a press
 * goes.
 */
function usageTip(usage: UsagePayload | null): string {
    const out = (usage?.accounts ?? [])
        .filter((account) => account.refresher?.state === 'logged_out')
        .map((account) => account.label);
    const word = usageWords(usage);
    const last =
        out.length === 0
            ? t('statusbar.usage_tip', word)
            : t('statusbar.usage_tip_logged_out', word, out.join(t('statusbar.usage_join')));
    return [...usageLines(usage), last].join('\n');
}

/**
 * One cluster's line of the tooltip: its name, then its queue once it is live, or its failure's
 * words: the kind and the fix of the row of `connections.failures` that told it apart, else the
 * failure's sentence. A failed poll whose queue is this poll's has its queue and its failure.
 */
function clusterLine(one: HpcPayload): string {
    if (one.status === 'starting') return t('statusbar.hpc_cluster', one.name, t('hpc.polling'));
    const queue = t('hpc.queue_summary', one.running, one.pending, one.total);
    const failed = failureWords(one);
    if (failed === null) return t('statusbar.hpc_cluster', one.name, queue);
    const why =
        one.failure === undefined
            ? failed.sentence
            : t('hpc.failure_told', one.failure.kind, one.failure.fix);
    const said = queueIsCurrent(one) ? [queue, why].join(` ${t('sessions.meta_sep')} `) : why;
    return t('statusbar.hpc_cluster', one.name, said);
}

/**
 * The Live HPC item over every cluster of `slurm.resource`: the running and the pending count, each
 * when it is not zero, summed over the clusters whose queue is current, and the tooltip one line
 * per cluster (clusterLine). While any cluster's poll failed the item is in the warning tone and
 * says the first failed cluster's failure word before the counts, so the colour has its word. With
 * nothing to say the glyph stands alone: with no job, while every cluster is polled for the first
 * time, and in a hub that names no cluster, whose sentence is the tooltip.
 */
function hpcWords(message: HpcMessage | null): HpcWords {
    const polling = t('statusbar.hpc_polling');
    const quiet = { alone: true, warning: false, counts: [], running: 0 };
    if (message === null) return { ...quiet, short: polling, long: t('hpc.polling') };
    const clusters = clustersOf(message);
    if (clusters.length === 0) {
        return { ...quiet, short: t('hpc.unconfigured'), long: message.hint ?? '' };
    }
    const long = clusters.map(clusterLine).join('\n');
    const { running, pending } = summedCounts(clusters);
    const counts = [
        {
            text: running > 0 ? t('statusbar.hpc_running', running) : '',
            tone: stateTone('RUNNING')
        },
        { text: pending > 0 ? t('statusbar.hpc_pending', pending) : '', tone: stateTone('PENDING') }
    ].filter((one) => one.text !== '');
    const said = [
        clusters.map(failureWords).find((one) => one !== null)?.word ?? '',
        ...counts.map((one) => one.text)
    ].filter((one) => one !== '');
    if (said.length === 0) {
        const read = clusters.some((one) => queueIsCurrent(one));
        return { ...quiet, short: read ? t('statusbar.hpc_idle') : polling, long };
    }
    const short = said.join(t('statusbar.hpc_join'));
    const warning = clusters.some(failed);
    return { short, alone: false, long, warning, counts: warning ? [] : counts, running };
}

/**
 * The HPC item's tooltip: the poll's long words, then where a press goes. Words that end a sentence
 * already (a failure's sentence, "polling cluster...") take no full stop of their own; the queue
 * summary and a hub's reason for naming no cluster do.
 */
export function hpcTip(long: string): string {
    return /[.?!]$/.test(long) ? t('statusbar.hpc_tip_ended', long) : t('statusbar.hpc_tip', long);
}

/** How many sessions the sessions channel holds live. */
export function liveCount(sessions: SessionsPayload | null): number {
    return (sessions?.records ?? []).filter((record) => record.live).length;
}

/** The file a tab's state names, or null for a tab that names none. */
export function tabFile(state: unknown): TabFile | null {
    return readAs(tabFileShape, state);
}

/** The last folder of a path, which is what the items call a repository. */
function folderName(dir: string): string {
    return dir.split('/').filter(Boolean).at(-1) ?? dir;
}

/**
 * The channel's state of a root when the root is a repository git read without an error, else
 * null: a root the channel does not carry, a folder that is no repository and a repository whose
 * read failed. The one rule for a readable repository.
 */
function readableState(git: GitPayload, root: string): GitPayload[string] | null {
    if (!Object.hasOwn(git, root)) return null;
    const state = git[root];
    return state.repository && state.error === null ? state : null;
}

/**
 * The repositories of the `git` channel that git read without an error, the roots of one top being
 * one repository (`repositoryGroups`): the repositories of the workspace alone, or with the ones
 * only a session names when `which` is `all`.
 */
function readableGroups(
    git: GitPayload,
    roots: readonly FsRoot[],
    which: 'listed' | 'all'
): RepositoryGroup[] {
    const readable = Object.keys(git).filter((root) => readableState(git, root) !== null);
    return repositoryGroups(
        readable,
        (root) => git[root] ?? null,
        (root) => realRoot(root, roots),
        which
    );
}

/**
 * The root of the `git` channel that shows the repository holding a place: the innermost root of
 * the channel that holds the place's path, the place's root key resolved through the served roots,
 * and of the roots of that root's repository the one that shows it (`repositoryGroups`). A diff tab
 * names the repository's folder itself in place of a key, so a root that is an absolute path is
 * read as that folder. Null for a place in no repository and for a root key that is neither a
 * served root nor a folder. `repositoryOf` asks this for the file the bar follows, the folder of a
 * workbench, a Files tab's folder, the hub and the rows of the Workbenches view.
 */
function holdingRepository(
    place: TabFile,
    roots: readonly FsRoot[],
    git: GitPayload
): string | null {
    const dir =
        roots.find((root) => root.key === place.root)?.dir ??
        (place.root.startsWith('/') ? place.root : undefined);
    if (dir === undefined) return null;
    const path = place.path.split('/').filter(Boolean).join('/');
    const target = joinPath(dir, path);
    const readable = Object.keys(git).filter((root) => readableState(git, root) !== null);
    const holding = deepestHolding(readable, (one) => one, target)?.item ?? null;
    return holding === null ? null : shownFor(readableGroups(git, roots, 'all'), holding);
}

/**
 * What the `git` channel holds of one repository, as the items draw it. Null for a root the channel
 * does not carry as a repository read without an error.
 */
function repositoryStatus(root: string, why: RepoWhy, git: GitPayload | null): RepoStatus | null {
    const state = git === null ? null : readableState(git, root);
    if (state === null) return null;
    const detached = state.detached || state.branch === 'HEAD';
    return {
        root,
        name: folderName(state.top === '' ? root : state.top),
        why,
        branch: detached ? '' : state.branch,
        head: detached ? (state.log.at(0)?.short ?? '') : '',
        tracked: state.upstream === true,
        upstream: state.upstream === true ? upstreamOf(state) : '',
        ahead: state.ahead,
        behind: state.behind,
        branches: state.branches,
        remotes: state.remotes,
        committed: holdsCommit(state),
        fetchFailure: state.fetchFailure ?? null
    };
}

/**
 * The repository holding a place, as the items draw it, or null when none holds it or the channel
 * has not been delivered.
 */
export function repositoryOf(
    place: TabFile,
    why: RepoWhy,
    roots: readonly FsRoot[],
    git: GitPayload | null
): RepoStatus | null {
    if (git === null) return null;
    const root = holdingRepository(place, roots, git);
    return root === null ? null : repositoryStatus(root, why, git);
}

/**
 * What decides which repository the bar follows, in the order they are tried: `file`, the file of
 * the tab on screen or the folder a Files or LaTeX tab shows; `folder`, the folder of the workbench
 * on screen; `chosen`, the repository last chosen in the picker, given only once the channel
 * reports it (`chosenState` answers 'use'). Each of the first two that is given decides, and a
 * place in no repository draws nothing; with none given the hub's repository is followed.
 */
export type RepoRule = {
    file: TabFile | null;
    folder: FolderRef | null;
    chosen: string | null;
};

/**
 * The words a failed fetch is said in, by the sync item and on the repository in Source Control:
 * the kind and the fix of the `connections.failures` row that told it apart, else the line ssh or
 * git wrote.
 */
export function fetchFailureWords(failure: GitFetchFailure): string {
    if (failure.kind === undefined) return t('repositories.fetch_failed', failure.line);
    if (failure.fix === undefined) return t('repositories.fetch_failed', failure.kind);
    return t('repositories.fetch_failed_kind', failure.kind, failure.fix);
}

/**
 * The repository the bar follows under a rule. A file in no repository, a root key that is neither
 * a served root nor a folder and a channel not yet delivered answer null.
 */
export function repoStatus(
    rule: RepoRule,
    roots: readonly FsRoot[],
    git: GitPayload | null,
    hubKey: string | null
): RepoStatus | null {
    if (git === null) return null;
    if (rule.file !== null) return repositoryOf(rule.file, 'file', roots, git);
    if (rule.folder !== null) return repositoryOf(rule.folder, 'workbench', roots, git);
    if (rule.chosen !== null) {
        const shown = shownFor(readableGroups(git, roots, 'listed'), rule.chosen);
        return shown === null ? null : repositoryStatus(shown, 'chosen', git);
    }
    return hubKey === null ? null : repositoryOf({ root: hubKey, path: '' }, 'hub', roots, git);
}

/**
 * The repositories the picker lists: each repository of the workspace the `git` channel reports
 * without an error, shown by its root under a served root (`repositoryGroups`). The one rule
 * `repositoryChoices` lists by and `chosenState` answers 'use' by.
 */
function listedRepositories(git: GitPayload, roots: readonly FsRoot[]): RepositoryGroup[] {
    return readableGroups(git, roots, 'listed').filter((group) =>
        underServedRoot(roots, group.shown)
    );
}

/**
 * The repositories the repository item's picker lists: each repository of the workspace the `git`
 * channel reports without an error at a served root or below one, once however many roots of the
 * channel lie in it, labelled by its top folder's name or the shortest tail of its path that tells
 * it from the others. A session's workspace and a root that is no readable repository are not
 * listed. `roots` are the current workspace's roots, which are the roots the channel and the Files
 * view serve; null while they are not read, and nothing is listed.
 */
export function repositoryChoices(
    git: GitPayload | null,
    roots: readonly FsRoot[] | null
): RepoChoice[] {
    if (git === null || roots === null) return [];
    const listed = listedRepositories(git, roots).map((group) => group.shown);
    const labels = repositoryLabels(listed, (root) => git[root] ?? null);
    const folders = namedFolders(roots);
    return listed.map((root) => ({
        root,
        label: labels[root],
        place: placeOfPath(root, folders)
    }));
}

/** What the repository last chosen comes to against the channel: see `chosenState`. */
export type ChosenState = 'none' | 'use' | 'wait' | 'drop';

/**
 * Whether the repository last chosen is followed. 'none' when nothing was chosen. 'use' when it
 * is a root of a repository the picker lists. 'wait' while the channel or the current workspace's
 * roots are not read yet (`roots` null), and while the channel carries no readable state for it:
 * the choice is kept and the hub followed until the channel reports it. 'drop' when the roots are
 * read and it lies under none of them, a workspace with no root included, so the picker does not
 * list it and the bar follows the hub as with no choice; the `status_bar.repository` option keeps
 * the choice. `roots` are the current workspace's roots, which are the roots the channel and the
 * Files view serve.
 */
export function chosenState(
    chosen: string | null,
    git: GitPayload | null,
    roots: readonly FsRoot[] | null
): ChosenState {
    if (chosen === null) return 'none';
    if (git === null || roots === null) return 'wait';
    if (!underServedRoot(roots, chosen)) return 'drop';
    return shownFor(listedRepositories(git, roots), chosen) !== null ? 'use' : 'wait';
}

/** The words the page hands the status bar at once. */
export function statusWords(
    state: SocketState,
    usage: UsagePayload | null,
    hpc: HpcMessage | null,
    sessions: SessionsPayload | null,
    held: {
        host: HostInfo | null;
        findings: number;
        anyFinding: boolean;
        findingsSection: boolean;
        problems: StatusWords['problems'];
        repo: RepoStatus | null;
        choices: RepoChoice[];
    }
): StatusWords {
    const needs = usageNeeds(usage);
    return {
        server: serverWords(state, held.host),
        usage: usageWords(usage),
        usageFigures: usageFigures(usage, needs),
        usageNeeds: needs,
        usageTip: usageTip(usage),
        hpc: hpcWords(hpc),
        live: liveCount(sessions),
        findings: held.findings,
        anyFinding: held.anyFinding,
        findingsSection: held.findingsSection,
        problems: held.problems,
        repo: held.repo,
        choices: held.choices
    };
}

/** The caret item's words: the line and the column, and how much is selected when anything is. */
export function caretWords(caret: Caret): string {
    const at = t('statusbar.caret', caret.line, caret.column);
    return caret.selected === 0 ? at : t('statusbar.caret_selected', at, caret.selected);
}

/** The indentation item's words, VS Code's two: the width of a space step, or of a tab. */
export function indentWords(indent: Indent): string {
    return indent.tabs
        ? t('statusbar.indent_tabs', indent.size)
        : t('statusbar.indent_spaces', indent.size);
}

/** A language an app adds: its id, and the name the reader reads it by. */
export type AppLanguageName = { name: string; label: string };

/**
 * A language's name as the reader reads it, by the highlighter's name for it, or the name an app
 * gave a language it added.
 */
export function languageName(name: string, apps: readonly AppLanguageName[] = []): string {
    const known = registered().includes(name) ? name : null;
    if (known !== null) return t(`statusbar.language_${known}`);
    return apps.find((one) => one.name === name)?.label ?? t('statusbar.language_plaintext');
}

/** One language the language list offers: the highlighter's name and the reader's. */
export type LanguageChoice = { name: string; label: string };

/** One language the list draws for a query: the choice and its label in matched runs. */
export type LanguageMatch = { choice: LanguageChoice; label: TextPart[] };

/**
 * Every language the highlighter paints and every language an app adds, Plain Text first and the
 * rest by the reader's name, each with its label as one unmarked run; with a query only those it
 * matches fuzzily, over the reader's name and the highlighter's, best score first and ties in that
 * same order, each label split into the runs the query matched.
 */
export function languageMatches(
    query: string,
    apps: readonly AppLanguageName[] = []
): LanguageMatch[] {
    const all = [
        ...registered().map((name) => ({ name, label: languageName(name) })),
        ...apps.filter((one) => !registered().includes(one.name))
    ].sort((left, right) =>
        left.name === PLAIN ? -1 : right.name === PLAIN ? 1 : left.label.localeCompare(right.label)
    );
    if (query.trim() === '') {
        return all.map((choice) => ({ choice, label: [{ text: choice.label, hit: false }] }));
    }
    return fuzzyMatches(query, all, [(choice) => choice.label, (choice) => choice.name])
        .sort(byScore)
        .map((found) => ({ choice: found.row, label: textParts(found.keys[0], found.row.label) }));
}

/** The ending a file association is made for, and the title of the list that picks its language. */
export type LanguageAssociation = { ending: string; title: string };

/** One entry the language picker lists above the languages, as VS Code's language mode does. */
export type LanguageAction =
    | { kind: 'auto'; label: string }
    | ({ kind: 'associate'; label: string } & LanguageAssociation)
    | { kind: 'configure'; label: string };

/**
 * The entries above the languages for a file name and the language in force: Auto Detect, the
 * file association for the ending the language map would hold the name by (its last extension, or
 * its whole name lowercased when it has none), and the language's own settings. A name that starts
 * with a dot and has no extension cannot be held by the map, which reads a leading dot as an
 * extension, and is offered no association.
 */
export function languageActions(name: string, language: string): LanguageAction[] {
    const base = nameOf(name);
    const ending = extensionOf(base) || (base.startsWith('.') ? '' : base.toLowerCase());
    const shown = extensionOf(base) === '' ? base : ending;
    const associate: LanguageAction[] =
        ending === ''
            ? []
            : [
                  {
                      kind: 'associate',
                      label: t('statusbar.palette_language_associate', shown),
                      ending,
                      title: t('statusbar.palette_language_associate_title', shown)
                  }
              ];
    return [
        { kind: 'auto', label: t('statusbar.palette_language_auto') },
        ...associate,
        {
            kind: 'configure',
            label: t('statusbar.palette_language_configure', languageName(language))
        }
    ];
}

/** A language row's hint: its name in brackets, and that it is the one in force when it is. */
export function languageHint(name: string, current: string): string {
    return name === current
        ? t('statusbar.palette_language_current', name)
        : t('statusbar.palette_language_hint', name);
}

/** The `languages` map of the merged config as the picker writes it: endings by language. */
const endingsShape = z.record(z.string(), z.array(z.string()));

/**
 * Associate an ending with a language by writing `languages`, an option of
 * config/defaults/sources.yml, through the Settings write path into the open workspace file's
 * `settings:`: the ending is taken from the language that held it and added to the chosen one,
 * which is created when the map has no entry for it. The write carries the map it was made from as
 * its base. Null, and no write, when the map is not one or the language already holds the ending.
 */
export async function associateEnding(
    write: (file: string, key: string, value: unknown, base: unknown) => Promise<WriteAnswer>,
    languages: unknown,
    ending: string,
    language: string
): Promise<WriteAnswer | null> {
    const base = readAs(endingsShape, languages);
    if (base === null) return null;
    const held = Object.hasOwn(base, language) ? base[language] : undefined;
    if (held?.includes(ending) === true) return null;
    const entries = Object.entries(base).map(([name, endings]): [string, string[]] => [
        name,
        name === language ? [...endings, ending] : endings.filter((one) => one !== ending)
    ]);
    if (held === undefined) entries.push([language, [ending]]);
    return write('sources.yml', 'languages', Object.fromEntries(entries), languages);
}

/**
 * What the language list does with the answer to its association write: nothing once its rows are
 * gone, since the palette may have been opened again for something else; close the palette when
 * the write was made or nothing needed writing; otherwise say why the write was refused.
 */
export function associationOutcome(
    answer: WriteAnswer | null,
    drawn: boolean
): { kind: 'none' } | { kind: 'close' } | { kind: 'say'; words: string } {
    if (!drawn) return { kind: 'none' };
    if (answer === null || answer.ok) return { kind: 'close' };
    const why = answer.refused.at(0)?.reason ?? answer.error ?? '';
    return { kind: 'say', words: t('statusbar.palette_language_refused', why) };
}

/** The kinds of entity the portfolio keeps as a map by id, which the Status view counts. */
export type CountedKind =
    'projects' | 'venues' | 'datasets' | 'pillars' | 'domains' | 'funding' | 'collections';

/** How many entities of one kind the portfolio holds, and none before it arrives. */
export function entityCount(
    snapshot: { entities: Record<CountedKind, Record<string, unknown>> } | null,
    kind: CountedKind
): number {
    return snapshot === null ? 0 : Object.keys(snapshot.entities[kind]).length;
}
