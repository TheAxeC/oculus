// Layer 2, server. When the deposit check (code-tree.ts) and the reproduction check
// (reproduction.ts) run, over which projects, what is kept of them, and the mark of each row of the
// Deposits view read in the same run.
//
// A project is checked when its hub's `audit.deposit_freshness` is on (content/audit/setting.ts),
// its tier is none `research_audit.skip_tiers` names, its `code_availability.status` is a word of
// `deposit_statuses` carrying `shipped` and its mirror exists; the reproduction check runs besides
// when its `reproduced.status` carries `dated`. Any other project has no result, so it reads as not
// checked and draws as it would with no checks.
//
// The mark (`DepositMark`) is read for every row whose mirror is made, a row being a project whose
// folder holds its code folder, whatever its status, tier or hub switch: the number of files its
// Changes would list (index/stage.ts `changeCount`), the number of its commits not pushed
// (`ahead`), and the first tag that applies, in the order of `DepositTag`. Never fetched is a
// mirror never fetched, as below, which counts no commit not pushed, since what its remote holds is
// not known; changes not committed is a count above 0, the code folder's tree or the index
// differing from HEAD; commits not pushed is a HEAD with commits that `origin/main` lacks, or
// commits and no remote, a remote with no `main` reading so, their number `ahead`; reproduction
// behind is a reproduction verdict of `REPRODUCTION_FINDINGS`, read where the reproduction check
// ran.
//
// The checks run when the first portfolio is published, which is the server's start; for the
// projects whose deposit fields changed, when a later portfolio is published; for one project,
// after its Create Deposit, Fetch, Stage, Unstage, Commit, Push, Publish to GitHub, Add Remote...,
// Take or Set as Reproduced Commit through the deposit route and after any action of the git route
// on its mirror (mirror-root.ts); for the projects whose code folder a file changed in, once the
// writes have paused, with no fetch; and for every project after the automatic fetch and on Fetch
// All, both of which fetch every made mirror with a remote first, whatever its project's coverage.
// They never run inside the audit's rebuild: each run ends by writing the results file
// (results.ts), publishing the results and the marks on the `deposits` channel and asking for the
// audit to be built again over them. The marks are kept in memory only, since every run reads them
// again.
//
// A write is heard on the `files` channel, which the git watcher publishes for every workspace root
// a write lands in (root/watch/git.ts), matched as the page's Changes group of a deposit matches it
// (data/helpers/files/paths.ts `foldersNamedUnder`), so the row's count follows the same writes as
// that group, and no second watch of the code folders is opened. A message reaches a project when
// it names a folder at or under the code folder of a row whose mirror is made and that
// `hasDeposit` holds for, the rows a run reads a mark for, or names no folder and its root holds
// that code folder, as after a window of many folders or a git action on the root, which can
// change a code folder too. The code folders are the ones the last run read, so a message reads no
// manifest, and before the first run none is held. The projects a message reaches wait together:
// the run is asked `QUIET_MS` after the last message that reached a code folder, or `MOST_WAIT_MS`
// after the first, whichever comes first, so a burst of writes gives one run and writes that go on
// give one run per most wait and one after they stop.
//
// One run at a time: a run waits for the one before it, and Fetch All pressed while a run of
// every project is in flight or waiting joins that run. A fetch or a check of a mirror holds that
// mirror (`exclusive`), which the deposit route holds too while its git runs, so no two fetches of
// one mirror and no route write over a fetch run at once. A fetch is unattended, as the automatic
// fetch of the workspace's repositories is, with the server's git credentials; a fetch another git
// of this machine holds the mirror's lock against is tried again, and one still held reads as a
// busy mirror, never as a fetch that failed.
//
// A mirror never fetched is a mirror with a remote that has neither `.git/FETCH_HEAD` nor a
// remote-tracking ref of `origin` (`readRemote`), one rule for the deposit check and the row's tag,
// read once per mirror in a run and handed to both (`remoteFacts`), so a fresh clone counts as
// fetched and is compared with the `origin/main` it holds, and a mirror with no remote is compared
// too, which with no `origin/main` is a comparison that failed. A check keeps the time of
// `.git/FETCH_HEAD` as `fetched`, none for a mirror that holds none. A mirror never fetched, a
// fetch that failed or was held off, a code folder that is not there and a comparison that failed
// (a git command, or a read of the code folder that threw) each read as not checked, never as up to
// date, and a comparison that failed ends the check of its project only, never the run. A failed or
// held-off fetch is kept until a fetch of the mirror goes through: the checks' own fetch, or a
// Fetch through the deposit route (`fetched`).

import { statSync } from 'node:fs';
import { join } from 'node:path';
import {
    REPRODUCTION_FINDINGS,
    type DepositCheck,
    type DepositMark,
    type FilesPayload,
    type Snapshot,
    type Unchecked
} from '../../../../data/model/index.ts';
import { foldersNamedUnder } from '../../../../data/helpers/files/paths.ts';
import { isMap } from '../../../../data/helpers/guards.ts';
import { rootOf } from '../../../../data/helpers/hub-names.ts';
import {
    DEPOSIT_STATUSES,
    REPRODUCED_STATUSES,
    hasDeposit
} from '../../../../data/shapes/project-facts.ts';
import { wordsWith } from '../../../../data/shapes/vocab-keys.ts';
import { auditRules, isPersonal, type AuditRules } from '../../../content/audit/rules.ts';
import { hubAuditSetting } from '../../../content/audit/setting.ts';
import type { Hub } from '../../../core/channels.ts';
import { systemClock, type Clock, type Timer } from '../../../core/files/file-poll.ts';
import { unattendedSsh } from '../../../core/git/reads/reads.ts';
import {
    depositFor,
    depositHubs,
    everyDeposit,
    made,
    remoteUrl,
    type Deposit,
    type DepositOptions
} from '../deposit.ts';
import {
    configValue,
    countCommits,
    defaultChecksFile,
    fetchCmd,
    remoteCmd,
    revParse,
    type Outcome,
    type Where
} from '../deposit-git.ts';
import { changeCount } from '../index/stage.ts';
import { depositFreshness } from './code-tree.ts';
import { REMOTE_MAIN } from './deposit-compare.ts';
import { commitOf, reproductionFreshness, writtenVerdict } from './reproduction.ts';
import { readResults, writeResults } from './results.ts';

/** The channel the results are published on. */
const DEPOSITS_CHANNEL = 'deposits';

/** How many times a fetch another git holds the mirror's lock against is tried. */
const LOCK_TRIES = 3;

/** Milliseconds between two tries of a fetch against a held lock. */
const LOCK_WAIT_MS = 1000;

/**
 * Milliseconds of quiet after the last `files` message that reached a code folder before its
 * projects are checked: longer than the git watcher's window of two seconds (root/watch/git.ts
 * `THROTTLE`), so writes that go on send a message inside the quiet and keep it open.
 */
const QUIET_MS = 3000;

/**
 * The most milliseconds a project waits for its check after the first message that reached its
 * code folder, so a copy that writes for minutes is checked while it runs.
 */
const MOST_WAIT_MS = 10_000;

/** What git says when another git holds a lock of the mirror. */
const LOCKED = /cannot lock ref|\.lock'?: File exists/;

export type DepositChecksOptions = {
    hub: Hub;
    /** What the deposits are read with: the hubs, the mirrors folder, the git credentials. */
    deposit: () => DepositOptions;
    /** The results file; `defaultChecksFile` when absent. */
    file?: string;
    /** Build the audit again, over the results held now. */
    reaudit: () => void;
    /** The current time in milliseconds; `Date.now` when absent. */
    now?: () => number;
    /** Milliseconds between two tries of a fetch against a held lock. */
    lockWait?: number;
    /** The timer pair the waits after a write run on; `systemClock` when absent. */
    clock?: Clock;
    /** Milliseconds of quiet after a write before its check; `QUIET_MS` when absent. */
    quiet?: number;
    /** The most milliseconds a write waits for its check; `MOST_WAIT_MS` when absent. */
    mostWait?: number;
    /** Where a line of the module's own is said; standard error when absent. */
    log?: (line: string) => void;
};

export type DepositChecks = {
    /** The checks of every checked project, by project id. */
    results: () => Record<string, DepositCheck>;
    /** The mark of every row whose mirror is made, by project id. */
    marks: () => Record<string, DepositMark>;
    /**
     * Run both checks for every project and read every row's mark, after a fetch of every made
     * mirror with a remote when `fetch` is set. A call while such a run is in flight or waiting
     * answers that run.
     */
    checkAll: (fetch: boolean) => Promise<void>;
    /** Run both checks and read the mark for the projects `ids`, with no fetch. */
    checkProjects: (ids: readonly string[]) => Promise<void>;
    /**
     * The mirror of the project `id` was fetched through the deposit route: the failed or held-off
     * fetch kept for it is dropped and both checks run again for it.
     */
    fetched: (id: string) => Promise<void>;
    /** Run `work` while the mirror of the project `id` is held, so no check fetches or reads it. */
    exclusive: <T>(id: string, work: () => Promise<T>) => Promise<T>;
    close: () => void;
};

/** A project the checks cover: its deposit, and whether its run is dated. */
type Covered = { deposit: Deposit; dated: boolean };

/** A failed or held-off fetch, kept for the mirror's project until a fetch goes through. */
type FetchFailure = Unchecked;

function reason(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
}

/** A manifest field as text, the empty text for anything else. */
function textOf(value: unknown): string {
    return typeof value === 'string' ? value : '';
}

/** The time of the mirror's last fetch, the time of `.git/FETCH_HEAD`, or none when never. */
function lastFetch(mirror: string): string | undefined {
    try {
        return statSync(join(mirror, '.git', 'FETCH_HEAD')).mtime.toISOString();
    } catch {
        return undefined;
    }
}

/**
 * Whether the mirror has read its remote: a `.git/FETCH_HEAD`, or a remote-tracking ref of
 * `origin`, which a clone and a push with `-u` both leave.
 */
async function readRemote(at: Where): Promise<boolean> {
    if (lastFetch(at.dir) !== undefined) return true;
    const refs = await revParse(at, ['--remotes=origin']);
    return refs.ok && refs.output.trim() !== '';
}

/** Whether a mirror has a remote, and whether it is a mirror with one that never read it. */
type RemoteFacts = { remote: boolean; never: boolean };

/** The remote facts of the mirror at `at`, `readRemote` run only for a mirror with a remote. */
async function remoteFacts(at: Where): Promise<RemoteFacts> {
    const remote = (await remoteUrl(at)) !== '';
    return { remote, never: remote && !(await readRemote(at)) };
}

/**
 * How many commits the mirror holds that its remote's `main` lacks: every commit of `HEAD` with no
 * remote or with a remote with no `main`, else the commits of `HEAD` `origin/main` lacks. A mirror
 * with no commit holds none, and a count that cannot be read counts none.
 */
async function unpushedCount(at: Where, remote: boolean): Promise<number> {
    if (!(await revParse(at, ['--verify', '--quiet', 'HEAD'])).ok) return 0;
    const based = remote && (await revParse(at, ['--verify', '--quiet', REMOTE_MAIN])).ok;
    const counted = await countCommits(at, based ? `${REMOTE_MAIN}..HEAD` : 'HEAD');
    const count = counted.ok ? Number.parseInt(counted.output.trim(), 10) : 0;
    return Number.isFinite(count) ? count : 0;
}

/**
 * What one project's deposit fields are, by the published portfolio: a change of any of them, or
 * of its hub's switch, checks the project again.
 */
function fieldsOf(snapshot: Snapshot, switches: Map<string, boolean>): Map<string, string> {
    const fields = new Map<string, string>();
    for (const project of Object.values(snapshot.entities.projects)) {
        const code = project.codeAvailability;
        const run = project.reproduced;
        fields.set(
            project.id,
            JSON.stringify([
                code?.status,
                code?.repo,
                code?.url,
                run?.status,
                run?.commit,
                project.folder,
                project.codeFolder,
                project.places?.codeDir,
                project.workspaceFolder?.dir,
                switches.get(rootOf(project))
            ])
        );
    }
    return fields;
}

export function watchDepositChecks(options: DepositChecksOptions): DepositChecks {
    const { hub } = options;
    const file = options.file ?? defaultChecksFile();
    const now = options.now ?? Date.now;
    const log = options.log ?? ((line: string) => console.error(line));
    const lockWait = options.lockWait ?? LOCK_WAIT_MS;
    const clock = options.clock ?? systemClock;
    const quiet = options.quiet ?? QUIET_MS;
    const mostWait = options.mostWait ?? MOST_WAIT_MS;
    let held = readResults(file);
    let marks: Record<string, DepositMark> = {};
    /** The failed fetches, by project id, the ones the file kept among them. */
    const failures = new Map<string, FetchFailure>();
    for (const [id, check] of Object.entries(held)) {
        if (check.deposit.state === 'unchecked' && check.deposit.reason === 'fetch_failed') {
            failures.set(id, check.deposit);
        }
    }
    let closed = false;
    let running = 0;
    let tail: Promise<void> = Promise.resolve();
    let pending: { fetch: boolean; done: Promise<void> } | null = null;
    const locks = new Map<string, Promise<void>>();
    let fields: Map<string, string> | null = null;
    /** The code folder of each row the last run read a mark for, by project id. */
    let codeFolders = new Map<string, string>();
    /** The projects a write in their code folder waits to have checked. */
    const waiting = new Set<string>();
    /** The quiet after the last message that reached a code folder, and the most wait. */
    let quietTimer: Timer | null = null;
    let mostTimer: Timer | null = null;

    function publish(): void {
        if (closed) return;
        hub.publish(DEPOSITS_CHANNEL, { checks: held, marks, running: running > 0 });
    }

    /** The mirror `key` held for `work`, after whatever held it before. */
    async function holding<T>(key: string, work: () => Promise<T>): Promise<T> {
        const before = locks.get(key) ?? Promise.resolve();
        let release = (): void => undefined;
        const mine = new Promise<void>((done) => {
            release = done;
        });
        const chained = before.then(() => mine);
        locks.set(key, chained);
        await before;
        try {
            return await work();
        } finally {
            release();
            if (locks.get(key) === chained) locks.delete(key);
        }
    }

    /** One run after the one before it; a run that throws is said and ends there. */
    function serial(work: () => Promise<void>): Promise<void> {
        const done = tail.then(async () => {
            if (closed) return;
            running++;
            publish();
            try {
                await work();
            } catch (error) {
                log(`deposit checks: ${reason(error)}`);
            } finally {
                running--;
                publish();
            }
        });
        tail = done;
        return done;
    }

    /** Whether each hub's switch is on, by hub key, each hub's settings file read once. */
    function switches(): Map<string, boolean> {
        return new Map(
            depositHubs(options.deposit()).map(({ key, hub: folder, merged }) => [
                key,
                hubAuditSetting(folder, merged).depositFreshness
            ])
        );
    }

    /**
     * The projects of `deposits` the checks cover, by project id: none of a hub whose switch is
     * off, and none of a tier `research_audit.skip_tiers` names, which the audit holds to none of
     * the checks its `audit:` setting names (content/audit/rules.ts `isPersonal`).
     */
    function covered(deposits: readonly Deposit[]): Map<string, Covered> {
        const on = switches();
        const rules = new Map<string, AuditRules>();
        const found = new Map<string, Covered>();
        for (const one of deposits) {
            const { primary: name, config } = one.home.into;
            if (on.get(name) === false) continue;
            const hubRules = rules.get(name) ?? auditRules(config.merged);
            rules.set(name, hubRules);
            if (isPersonal({ tier: textOf(one.manifest.tier) }, hubRules)) continue;
            const code = one.manifest.code_availability;
            const status = textOf(isMap(code) ? code.status : undefined);
            if (!wordsWith(config.merged, DEPOSIT_STATUSES, 'shipped').includes(status)) continue;
            if (!made(one.at)) continue;
            const run = one.manifest.reproduced;
            const word = textOf(isMap(run) ? run.status : undefined);
            found.set(one.id, {
                deposit: one,
                dated: wordsWith(config.merged, REPRODUCED_STATUSES, 'dated').includes(word)
            });
        }
        return found;
    }

    /** Fetch one mirror unattended, unless it has no remote; a held lock is waited out. */
    async function fetchMirror(at: Where): Promise<FetchFailure | null> {
        const remotes = await remoteCmd(at, []);
        if (!remotes.ok) {
            return { state: 'unchecked', reason: 'fetch_failed', error: remotes.error };
        }
        if (!remotes.output.split('\n').some((one) => one.trim() === 'origin')) return null;
        const named = (process.env.GIT_SSH_COMMAND ?? '') !== '';
        const configured = named ? null : await configValue(at, 'core.sshCommand');
        if (configured !== null && !configured.ok) {
            return { state: 'unchecked', reason: 'fetch_failed', error: configured.error };
        }
        const ssh = unattendedSsh(process.env, configured?.output.trim() ?? '');
        const env = {
            GIT_TERMINAL_PROMPT: '0',
            ...(ssh === undefined ? {} : { GIT_SSH_COMMAND: ssh })
        };
        let fetched: Outcome = await fetchCmd(at, ['origin'], env);
        let tried = 1;
        while (!fetched.ok && LOCKED.test(fetched.error) && tried < LOCK_TRIES) {
            await new Promise((done) => setTimeout(done, lockWait));
            fetched = await fetchCmd(at, ['origin'], env);
            tried++;
        }
        if (fetched.ok) return null;
        if (LOCKED.test(fetched.error)) return { state: 'unchecked', reason: 'mirror_busy' };
        return { state: 'unchecked', reason: 'fetch_failed', error: fetched.error };
    }

    /**
     * Both checks of one project, over its mirror as it stands. Anything that throws while they
     * read the code folder or run git (a folder that cannot be read, a file gone between its
     * listing and its read) is a comparison that failed, for both checks, so the run goes on to
     * the next project. A mirror never fetched, a failed fetch and a failed comparison leave both
     * unchecked, except the reproduction's verdict on a value that is no commit hash or is empty,
     * which needs no mirror. `facts` are the mirror's remote facts of this run.
     */
    async function checkOne(id: string, one: Covered, facts: RemoteFacts): Promise<DepositCheck> {
        const at = one.deposit.at;
        const fetched = lastFetch(at.dir);
        const { commit, text } = commitOf(one.deposit.manifest);
        const base = {
            at: new Date(now()).toISOString(),
            ...(fetched === undefined ? {} : { fetched }),
            commit: text
        };
        const unread = (unchecked: Unchecked): DepositCheck => ({
            ...base,
            deposit: unchecked,
            ...(one.dated ? { reproduction: writtenVerdict(commit) ?? unchecked } : {})
        });
        const unchecked: Unchecked | undefined =
            failures.get(id) ??
            (facts.never ? { state: 'unchecked', reason: 'never_fetched' } : undefined);
        if (unchecked !== undefined) return unread(unchecked);
        try {
            const deposit = await depositFreshness(one.deposit.code, one.deposit.ignored, at);
            if (!one.dated) return { ...base, deposit };
            return { ...base, deposit, reproduction: await reproductionFreshness(at, commit) };
        } catch (error) {
            log(`deposit checks: ${id}: ${reason(error)}`);
            return unread({ state: 'unchecked', reason: 'compare_failed', error: reason(error) });
        }
    }

    /**
     * The mark of one row whose mirror is made, with the reproduction check `check` read for its
     * reproduction behind tag and `facts`, the mirror's remote facts of this run. A count that
     * could not be read is said and counts no change.
     */
    async function markOf(
        one: Deposit,
        check: DepositCheck | undefined,
        facts: RemoteFacts
    ): Promise<DepositMark> {
        const { at } = one;
        let changes = 0;
        try {
            const counted = await changeCount(at, one.code, one.ignored);
            if (counted.ok) changes = counted.count;
            else log(`deposit checks: ${one.id}: ${counted.error}`);
        } catch (error) {
            log(`deposit checks: ${one.id}: ${reason(error)}`);
        }
        // What a remote never fetched holds is not known, so its commits to push are counted none.
        const ahead = facts.never ? 0 : await unpushedCount(at, facts.remote);
        if (facts.never) return { tag: 'never_fetched', changes, ahead };
        if (changes > 0) return { tag: 'uncommitted', changes, ahead };
        if (ahead > 0) return { tag: 'unpushed', changes, ahead };
        const verdict = check?.reproduction?.state ?? '';
        if (REPRODUCTION_FINDINGS.includes(verdict)) return { tag: 'reproduction', changes, ahead };
        return { tag: null, changes, ahead };
    }

    /** Keep the results and the marks, write the results, publish both and build the audit. */
    function keep(next: Record<string, DepositCheck>, read: Record<string, DepositMark>): void {
        held = next;
        marks = read;
        const written = writeResults(file, held);
        if (!written.ok) log(`deposit checks: ${written.error}`);
        publish();
        options.reaudit();
    }

    /**
     * Check the projects `ids` and read their marks, every project for none, fetching every made
     * mirror among them first when asked.
     */
    async function run(ids: readonly string[] | null, fetch: boolean): Promise<void> {
        const deposits = everyDeposit(options.deposit());
        const projects = covered(deposits);
        const mirrors = new Map(deposits.filter((one) => made(one.at)).map((one) => [one.id, one]));
        codeFolders = new Map(
            [...mirrors.values()].filter((one) => hasDeposit(one)).map((one) => [one.id, one.code])
        );
        const asked = ids ?? deposits.map((one) => one.id);
        if (fetch) {
            for (const id of asked) {
                const one = mirrors.get(id);
                if (one === undefined || closed) continue;
                const failed = await holding(one.at.dir, () => fetchMirror(one.at));
                if (failed === null) failures.delete(id);
                else failures.set(id, failed);
            }
        }
        const next: Record<string, DepositCheck> = ids === null ? {} : { ...held };
        const read: Record<string, DepositMark> = ids === null ? {} : { ...marks };
        for (const id of asked) {
            if (closed) return;
            // The check and the mark of one project read one mirror, under one hold of it, so both
            // see the remote facts of one read.
            const one = projects.get(id);
            const row = mirrors.get(id);
            const marked = row !== undefined && hasDeposit(row) ? row : undefined;
            if (one === undefined) Reflect.deleteProperty(next, id);
            if (marked === undefined) Reflect.deleteProperty(read, id);
            const at = one?.deposit.at ?? marked?.at;
            if (at === undefined) continue;
            await holding(at.dir, async () => {
                const facts = await remoteFacts(at);
                if (one !== undefined) next[id] = await checkOne(id, one, facts);
                if (marked !== undefined) read[id] = await markOf(marked, next[id], facts);
            });
        }
        if (!closed) keep(next, read);
    }

    /** A portfolio published: every project at the first, then the ones whose fields changed. */
    function portfolioRead(snapshot: Snapshot): void {
        if (closed) return;
        const next = fieldsOf(snapshot, switches());
        const before = fields;
        fields = next;
        if (before === null) {
            void checkAll(false);
            return;
        }
        const changed = [...new Set([...before.keys(), ...next.keys()])].filter(
            (id) => before.get(id) !== next.get(id)
        );
        if (changed.length > 0) void checkProjects(changed);
    }

    function checkAll(fetch: boolean): Promise<void> {
        if (pending !== null && (pending.fetch || !fetch)) return pending.done;
        const entry = { fetch, done: serial(() => run(null, fetch)) };
        pending = entry;
        void entry.done.then(() => {
            if (pending === entry) pending = null;
        });
        return entry.done;
    }

    function checkProjects(ids: readonly string[]): Promise<void> {
        return serial(() => run(ids, false));
    }

    /** Clear both waits after a write, so neither asks a run. */
    function clearWaits(): void {
        if (quietTimer !== null) clock.clearTimeout(quietTimer);
        if (mostTimer !== null) clock.clearTimeout(mostTimer);
        quietTimer = null;
        mostTimer = null;
    }

    /** One wait after a write ran out: the projects waiting are checked in one run. */
    function waited(): void {
        clearWaits();
        const ids = [...waiting];
        waiting.clear();
        if (!closed && ids.length > 0) void checkProjects(ids);
    }

    /**
     * A `files` message: the projects whose code folder it reaches join the ones waiting, the quiet
     * starts again, and the most wait starts with the first of them. A message with the empty root
     * names a bookmarks file or the workspaces, never a write, and is passed over.
     */
    function filesRead(files: FilesPayload): void {
        if (closed || files.root === '') return;
        let reached = false;
        for (const [id, code] of codeFolders) {
            if (!foldersNamedUnder(files.root, files.folders, code)) continue;
            waiting.add(id);
            reached = true;
        }
        if (!reached) return;
        if (quietTimer !== null) clock.clearTimeout(quietTimer);
        quietTimer = clock.setTimeout(waited, quiet);
        mostTimer ??= clock.setTimeout(waited, mostWait);
    }

    publish();
    // A portfolio is read once the publish that hands it has returned, so the first one, which the
    // server publishes while it is still being built, reads the deposits once the server is.
    const unread = hub.read(['portfolio'], (message) => {
        void Promise.resolve()
            .then(() => portfolioRead(message.payload as Snapshot))
            .catch((error: unknown) => log(`deposit checks: ${reason(error)}`));
    });
    const unreadFiles = hub.read(['files'], (message) => {
        filesRead(message.payload as FilesPayload);
    });

    return {
        results: () => held,
        marks: () => marks,
        checkAll,
        checkProjects,
        fetched: (id) => {
            failures.delete(id);
            return checkProjects([id]);
        },
        exclusive: (id, work) => {
            const mirror = depositFor(id, options.deposit())?.at.dir;
            return mirror === undefined ? work() : holding(mirror, work);
        },
        close(): void {
            closed = true;
            unread();
            unreadFiles();
            clearWaits();
            waiting.clear();
        }
    };
}
