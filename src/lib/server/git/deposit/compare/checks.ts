// Layer 2, server. When the deposit check (code-tree.ts) and the reproduction check
// (reproduction.ts) run, over which projects, and what is kept of them.
//
// A project is checked when its hub's `audit.deposit_freshness` is on (content/audit/setting.ts),
// its tier is none `research_audit.skip_tiers` names, its `code_availability.status` is a word of
// `deposit_statuses` carrying `shipped` and its mirror exists; the reproduction check runs besides
// when its `reproduced.status` carries `dated`. Any other project has no result, so it reads as not
// checked and draws as it would with no checks.
//
// The checks run when the first portfolio is published, which is the server's start; for the
// projects whose deposit fields changed, when a later portfolio is published; for one project,
// after its Fetch, Commit, Push, Snapshot or Take through the deposit route and after any action
// of the git route on its mirror (mirror-root.ts); and for every project after the automatic fetch
// and on Check Deposits, both of which fetch every mirror with a remote first. They never run
// inside the audit's rebuild: each run ends by writing the results file (results.ts), publishing
// them on the `deposits` channel and asking for the audit to be built again over them.
//
// One run at a time: a run waits for the one before it, and Check Deposits pressed while a run of
// every project is in flight or waiting joins that run. A fetch or a check of a mirror holds that
// mirror (`exclusive`), which the deposit route holds too while its git runs, so no two fetches of
// one mirror and no route write over a fetch run at once. A fetch is unattended, as the automatic
// fetch of the workspace's repositories is, with the server's git credentials; a fetch another git
// of this machine holds the mirror's lock against is tried again, and one still held reads as a
// busy mirror, never as a fetch that failed. A mirror never fetched, a fetch that failed or was
// held off, a code folder that is not there and a comparison that failed (a git command, or a read
// of the code folder that threw) each read as not checked, never as up to date, and a comparison
// that failed ends the check of its project only, never the run. A failed or held-off fetch is kept
// until a fetch of the mirror goes through: the checks' own fetch, or a Fetch through the deposit
// route (`fetched`).

import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { isNode, parseDocument } from 'yaml';
import type {
    DepositCheck,
    RawManifest,
    Snapshot,
    Unchecked
} from '../../../../data/model/index.ts';
import { isMap } from '../../../../data/helpers/guards.ts';
import { rootOf } from '../../../../data/helpers/hub-names.ts';
import { DEPOSIT_STATUSES, REPRODUCED_STATUSES } from '../../../../data/shapes/project-facts.ts';
import { wordsWith } from '../../../../data/shapes/vocab-keys.ts';
import { auditRules, isPersonal, type AuditRules } from '../../../content/audit/rules.ts';
import { hubAuditSetting } from '../../../content/audit/setting.ts';
import type { Hub } from '../../../core/channels.ts';
import { unattendedSsh } from '../../../core/git/reads.ts';
import {
    depositFor,
    depositHubs,
    everyDeposit,
    type Deposit,
    type DepositOptions
} from '../deposit.ts';
import {
    configValue,
    defaultChecksFile,
    fetchCmd,
    remoteCmd,
    type Outcome,
    type Where
} from '../deposit-git.ts';
import { depositFreshness } from './code-tree.ts';
import { reproductionFreshness, writtenVerdict, type WrittenCommit } from './reproduction.ts';
import { readResults, writeResults } from './results.ts';

/** The channel the results are published on. */
const DEPOSITS_CHANNEL = 'deposits';

/** How many times a fetch another git holds the mirror's lock against is tried. */
const LOCK_TRIES = 3;

/** Milliseconds between two tries of a fetch against a held lock. */
const LOCK_WAIT_MS = 1000;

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
    /** Where a line of the module's own is said; standard error when absent. */
    log?: (line: string) => void;
};

export type DepositChecks = {
    /** The checks of every checked project, by project id. */
    results: () => Record<string, DepositCheck>;
    /**
     * Run both checks for every project, after a fetch of every mirror with a remote when `fetch`
     * is set. A call while such a run is in flight or waiting answers that run.
     */
    checkAll: (fetch: boolean) => Promise<void>;
    /** Run both checks for the projects `ids`, with no fetch. */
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

/** The text `reproduced.commit` is written as in the manifest file, or none when not read. */
function writtenText(file: string): string | undefined {
    try {
        const source = readFileSync(file, 'utf8');
        const node = parseDocument(source).getIn(['reproduced', 'commit'], true);
        if (!isNode(node) || node.range == null) return undefined;
        return source.slice(node.range[0], node.range[1]).trim();
    } catch {
        return undefined;
    }
}

/**
 * The manifest's `reproduced.commit` as the reproduction check reads it, and as the text the
 * project's record holds (data/snapshot/normalise.ts: a number as its digits, any other value that
 * is no text as none), which a verdict is shown against. A value that is no text (a YAML number, a
 * boolean, a date, a list or a map) is carried as the manifest writes it.
 */
function commitOf(manifest: RawManifest): { commit: WrittenCommit; text: string } {
    const block = manifest.reproduced;
    const value = isMap(block) ? block.commit : undefined;
    if (value === undefined || value === null) return { commit: { kind: 'none' }, text: '' };
    if (typeof value === 'string') {
        const commit: WrittenCommit =
            value.trim() === '' ? { kind: 'none' } : { kind: 'text', value };
        return { commit, text: value };
    }
    const text = typeof value === 'number' ? String(value) : '';
    const written = writtenText(manifest.file) ?? (text === '' ? JSON.stringify(value) : text);
    return { commit: { kind: 'written', written }, text };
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
    let held = readResults(file);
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

    function publish(): void {
        if (closed) return;
        hub.publish(DEPOSITS_CHANNEL, { checks: held, running: running > 0 });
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

    /** Whether each hub's switch is on, by hub name, each hub's settings file read once. */
    function switches(): Map<string, boolean> {
        return new Map(
            depositHubs(options.deposit()).map(({ key, hub: folder, merged }) => [
                key,
                hubAuditSetting(folder, merged).depositFreshness
            ])
        );
    }

    /**
     * The projects the checks cover, by project id: none of a hub whose switch is off, and none of
     * a tier `research_audit.skip_tiers` names, which the audit holds to none of the checks its
     * `audit:` setting names (content/audit/rules.ts `isPersonal`).
     */
    function covered(): Map<string, Covered> {
        const on = switches();
        const rules = new Map<string, AuditRules>();
        const found = new Map<string, Covered>();
        for (const one of everyDeposit(options.deposit())) {
            const { primary: name, config } = one.home.into;
            if (on.get(name) === false) continue;
            const hubRules = rules.get(name) ?? auditRules(config.merged);
            rules.set(name, hubRules);
            if (isPersonal({ tier: textOf(one.manifest.tier) }, hubRules)) continue;
            const code = one.manifest.code_availability;
            const status = textOf(isMap(code) ? code.status : undefined);
            if (!wordsWith(config.merged, DEPOSIT_STATUSES, 'shipped').includes(status)) continue;
            if (!existsSync(join(one.at.dir, '.git'))) continue;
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
     * which needs no mirror.
     */
    async function checkOne(id: string, one: Covered): Promise<DepositCheck> {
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
            (fetched === undefined ? { state: 'unchecked', reason: 'never_fetched' } : undefined);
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

    /** Keep the results, write them, publish them and build the audit again. */
    function keep(next: Record<string, DepositCheck>): void {
        held = next;
        const written = writeResults(file, held);
        if (!written.ok) log(`deposit checks: ${written.error}`);
        publish();
        options.reaudit();
    }

    /** Check the projects `ids`, every covered project for none, fetching first when asked. */
    async function run(ids: readonly string[] | null, fetch: boolean): Promise<void> {
        const projects = covered();
        const asked = ids ?? [...projects.keys()];
        if (fetch) {
            for (const id of asked) {
                const one = projects.get(id);
                if (one === undefined || closed) continue;
                const failed = await holding(one.deposit.at.dir, () => fetchMirror(one.deposit.at));
                if (failed === null) failures.delete(id);
                else failures.set(id, failed);
            }
        }
        const next: Record<string, DepositCheck> = ids === null ? {} : { ...held };
        for (const id of asked) {
            const one = projects.get(id);
            if (closed) return;
            if (one === undefined) {
                Reflect.deleteProperty(next, id);
                continue;
            }
            next[id] = await holding(one.deposit.at.dir, () => checkOne(id, one));
        }
        if (!closed) keep(next);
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

    publish();
    // A portfolio is read once the publish that hands it has returned, so the first one, which the
    // server publishes while it is still being built, reads the deposits once the server is.
    const unread = hub.read(['portfolio'], (message) => {
        void Promise.resolve()
            .then(() => portfolioRead(message.payload as Snapshot))
            .catch((error: unknown) => log(`deposit checks: ${reason(error)}`));
    });

    return {
        results: () => held,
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
        }
    };
}
