// Layer 4, server test. What a run of the deposit checks (`watchDepositChecks`) covers and what it
// survives (G156): each case is a hub of its own whose projects share one fixture deposit, up to
// date with it. A code folder holding a folder no one may read stands beside a project up to date,
// a hub sets no switch while the shipped value is false, and a project whose kept fetch failed is
// checked again once a Fetch through the deposit route goes through. Each run keeps its results in
// a file under the test's folder.
//
// The check after a write in a code folder is followed one stream of `files` messages per row, each
// over a hub of its own, on a clock the test moves forward (`steppedClock`), the runs read off the
// `deposits` channel. The test's folder is taken as its real path, so a message names a code folder
// as `Deposit.code` spells it.
//
// The deposit's remote is a bare repository with one commit on `main` holding the generated
// .gitignore and the files of every code folder; its mirror is cloned and fetched. Every
// repository is made under the system temporary directory with the real git, and the machine's and
// the user's git configuration are replaced by an empty file (`isolateDepositGit`).
// @module-tag slow: its cases run real git over fixture mirrors, so npm test leaves it out.

import { execFileSync } from 'node:child_process';
import { chmodSync, mkdirSync, realpathSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect } from 'vitest';
import type {
    DepositCheck,
    DepositMark,
    FilesPayload
} from '../../../../../src/lib/data/model/index.ts';
import { isMap } from '../../../../../src/lib/data/helpers/guards.ts';
import { mintToken } from '../../../../../src/lib/server/core/auth.ts';
import { Hub } from '../../../../../src/lib/server/core/channels.ts';
import {
    watchDepositChecks,
    type DepositChecks
} from '../../../../../src/lib/server/git/deposit/compare/checks.ts';
import {
    readResults,
    writeResults
} from '../../../../../src/lib/server/git/deposit/compare/results.ts';
import type { DepositOptions } from '../../../../../src/lib/server/git/deposit/deposit.ts';
import { handleDeposit } from '../../../../../src/lib/server/git/deposit/deposit-routes.ts';
import { ignoreText } from '../../../../../src/lib/server/git/deposit/deposit-tree.ts';
import type { WriteTarget } from '../../../../../src/lib/server/edit/writes.ts';
import { steppedClock } from '../../../../fixtures/doubles.ts';
import { it, scratchDir, test } from '../../../../fixtures/scratch.ts';
import {
    depositTarget,
    gitIn,
    isolateDepositGit,
    offlineOptions,
    writeInside
} from '../../../../fixtures/hubs/deposit-world.ts';
import { TEXT } from '../../../text.ts';

isolateDepositGit();

/** The time every check of the file runs at. */
const NOW = Date.UTC(2026, 11, 12, 10, 30);

/** The write token the deposit route is called with. */
const TOKEN = mintToken();

/** Each project's code folder: the files of the deposit's commit besides its .gitignore. */
const CODE = { 'README.md': '# dep\n', 'a.py': 'print(2)\n' };

let dir = '';
let mirrors = '';
/** The deposit's commit, which `origin/main` names. */
let deposited = '';

function options(): DepositOptions {
    return offlineOptions(mirrors, depositTarget(dir, join(dir, 'hub'), {}));
}

test.beforeAll(() => {
    // The real path, so a `files` message the test publishes names a folder as `Deposit.code` does.
    dir = realpathSync(scratchDir('oculus-deposit-check-runs-'));
    mirrors = join(dir, 'mirrors');
    mkdirSync(mirrors, { recursive: true });
    const bare = join(dir, 'remote', 'dep.git');
    const other = join(dir, 'other');
    const target = depositTarget(dir, join(dir, 'hub'), {});
    const ignore = ignoreText(
        join(dir, 'hub', 'projects', 'any', 'code'),
        target.config.layout.depositIgnored,
        TEXT['server.deposit.ignore_header']
    );
    execFileSync('git', ['init', '-q', '--bare', '-b', 'main', bare]);
    execFileSync('git', ['init', '-q', '-b', 'main', other]);
    for (const [path, body] of Object.entries({ '.gitignore': ignore, ...CODE })) {
        writeInside(dir, other, path, body);
    }
    gitIn(other, 'add', '-A');
    gitIn(other, 'commit', '-q', '-m', 'First');
    deposited = gitIn(other, 'rev-parse', 'HEAD').trim();
    gitIn(other, 'remote', 'add', 'origin', bare);
    gitIn(other, 'push', '-q', 'origin', 'main');
    const mirror = join(mirrors, 'dep');
    execFileSync('git', ['clone', '-q', bare, mirror]);
    gitIn(mirror, 'fetch', '-q', 'origin');
});

/**
 * A hub of its own under the test's folder, `name`, holding for each of `projects` a deposited,
 * dated project of the tier research whose deposit is the fetched mirror `dep`, or the mirror
 * `repos` names for it, and whose code folder is up to date with `dep`, and the write target of
 * that hub alone.
 */
function ownHub(
    name: string,
    projects: readonly string[],
    repos: Readonly<Record<string, string>> = {}
): WriteTarget {
    const folder = join(dir, name);
    for (const project of projects) {
        const manifest = [
            `id: ${project}`,
            'tier: research',
            'stage: exploring',
            `title: "The title of ${project}"`,
            'status:',
            '  line: "the line"',
            'code_availability:',
            '  status: deposited',
            `  repo: ${repos[project] ?? 'dep'}`,
            'reproduced:',
            '  status: reproduced',
            '  date: 2026-01-01',
            `  commit: ${JSON.stringify(deposited)}`,
            ''
        ].join('\n');
        writeInside(dir, folder, join('projects', project, 'project.yml'), manifest);
        for (const [path, body] of Object.entries(CODE)) {
            writeInside(dir, folder, join('projects', project, 'code', path), body);
        }
    }
    return depositTarget(dir, folder, { scan: [{ dir: 'projects' }] });
}

/** The checks over the hub `target` alone, keeping their results in a file of the test's folder. */
function checksOver(target: WriteTarget, file: string): DepositChecks {
    return watchDepositChecks({
        hub: new Hub(),
        deposit: () => ({ ...options(), into: target }),
        file,
        reaudit: () => undefined,
        now: () => NOW,
        log: () => undefined
    });
}

/** A check that read the deposit and the run up to date with `origin/main`. */
const CURRENT = (): Pick<DepositCheck, 'deposit' | 'reproduction'> => ({
    deposit: { state: 'current' },
    reproduction: { state: 'current', commit: deposited }
});

/** One run of the checks a stream of `files` messages gave: when it started, what it checked. */
type HeardRun = { at: number; ids: string[] };

/** One stream of `files` messages over a hub of the projects `one`, `two` and `bare`. */
type FilesRow = {
    name: string;
    /** The messages, each with the clock's time it is published at, over the hub's folder. */
    heard: (root: string) => { at: number; files: FilesPayload }[];
    /** Publish the messages before the checks start, so their reader is handed the last at once. */
    replayed?: boolean;
    /** The clock's time the checks are closed at. */
    closed?: number;
    /** The runs expected after the first. */
    runs: HeardRun[];
};

/** The step the clock is moved by, and the time the stream is followed to, past every wait. */
const STEP = 500;
const HEARD_UNTIL = 25_000;

/** A message naming the folders `folders` of the hub's folder `root`. */
function named(root: string, folders: string[]): FilesPayload {
    return { root, folders };
}

const FILES_ROWS: FilesRow[] = [
    {
        name: 'a write in a code folder, run once the quiet has passed',
        heard: (root) => [{ at: 0, files: named(root, ['projects/one/code/src']) }],
        runs: [{ at: 3000, ids: ['hub:one'] }]
    },
    {
        name: 'a message every two seconds for twenty seconds, run at each most wait',
        heard: (root) =>
            Array.from({ length: 10 }, (_, step) => ({
                at: step * 2000,
                files: named(root, ['projects/one/code/src'])
            })),
        runs: [
            { at: 10_000, ids: ['hub:one'] },
            { at: 20_000, ids: ['hub:one'] }
        ]
    },
    {
        name: 'five messages inside one quiet',
        heard: (root) =>
            [0, 500, 1000, 1500, 2000].map((at) => ({
                at,
                files: named(root, ['projects/one/code/src'])
            })),
        runs: [{ at: 5000, ids: ['hub:one'] }]
    },
    {
        name: 'one message naming folders of two code folders',
        heard: (root) => [
            { at: 0, files: named(root, ['projects/one/code/src', 'projects/two/code']) }
        ],
        runs: [{ at: 3000, ids: ['hub:one', 'hub:two'] }]
    },
    {
        name: 'a message naming only folders outside every code folder',
        heard: (root) => [{ at: 0, files: named(root, ['projects/one', '']) }],
        runs: []
    },
    {
        name: 'a message naming no folders, over a root that holds code folders',
        heard: (root) => [{ at: 0, files: { root } }],
        runs: [{ at: 3000, ids: ['hub:one', 'hub:two'] }]
    },
    {
        name: 'a message with the empty root',
        heard: () => [{ at: 0, files: { root: '', workspaces: true } }],
        runs: []
    },
    {
        name: 'a write in the code folder of a row whose mirror is not made',
        heard: (root) => [{ at: 0, files: named(root, ['projects/bare/code']) }],
        runs: []
    },
    {
        name: 'a message, then close before the quiet ends',
        heard: (root) => [{ at: 0, files: named(root, ['projects/one/code/src']) }],
        closed: 1000,
        runs: []
    },
    {
        name: 'a message handed to the reader as it starts, before any run',
        heard: (root) => [{ at: 0, files: named(root, ['projects/one/code/src']) }],
        replayed: true,
        runs: []
    }
];

/** The time of a run's checks as a check's `at` says it. */
function checkedAtTime(at: number): string {
    return new Date(NOW + at).toISOString();
}

/** What one row of `FILES_ROWS` gave: the runs, the mark of `one`, the timers left, the fetch. */
type HeardOutcome = {
    name: string;
    runs: HeardRun[];
    one: DepositMark | undefined;
    timers: number;
    fetched: boolean;
};

/**
 * Follow one stream of `files` messages over a hub of its own: the checks start and run once, a
 * file is written in `one`'s code folder, then the clock is moved in steps of `STEP`, each step
 * running the timers it reaches, publishing the messages of its time and waiting for any run it
 * asked to end. A run is read off the `deposits` channel: it starts where `running` turns true and
 * checked the projects whose check carries the time it started at.
 */
async function followFiles(row: FilesRow, index: number): Promise<HeardOutcome> {
    const name = `heard-${index}`;
    const target = ownHub(name, ['one', 'two', 'bare'], { bare: 'absent' });
    const root = join(dir, name);
    const fetchHead = join(mirrors, 'dep', '.git', 'FETCH_HEAD');
    const fetchedAt = statSync(fetchHead).mtimeMs;
    const hub = new Hub();
    const clock = steppedClock();
    const heard = row.heard(root);
    if (row.replayed === true) for (const one of heard) hub.publish('files', one.files);
    const runs: HeardRun[] = [];
    const seen = { running: false, following: false, ended: (): void => undefined };
    const unread = hub.read(['deposits'], (message) => {
        const payload = message.payload as {
            checks: Record<string, DepositCheck>;
            running: boolean;
        };
        if (payload.running && !seen.running && seen.following) {
            runs.push({ at: clock.at(), ids: [] });
        } else if (!payload.running && seen.running && seen.following) {
            const run = runs.at(-1);
            if (run !== undefined) {
                run.ids = Object.entries(payload.checks)
                    .filter(([, check]) => check.at === checkedAtTime(run.at))
                    .map(([id]) => id)
                    .sort();
            }
        }
        seen.running = payload.running;
        if (!payload.running) seen.ended();
    });
    /** Wait for a turn of the event loop, then for every run in flight or asked to end. */
    const settle = async (): Promise<void> => {
        for (;;) {
            await new Promise<void>((done) => setImmediate(done));
            if (!seen.running) return;
            await new Promise<void>((done) => (seen.ended = done));
        }
    };
    const checks = watchDepositChecks({
        hub,
        deposit: () => ({ ...options(), into: target }),
        file: join(dir, `${name}.json`),
        reaudit: () => undefined,
        now: () => NOW + clock.at(),
        log: () => undefined,
        clock
    });
    try {
        await checks.checkAll(false);
        writeInside(dir, root, 'projects/one/code/src/new.py', 'print(3)\n');
        seen.following = true;
        for (let at = 0; at <= HEARD_UNTIL; at += STEP) {
            if (at > 0) clock.advance(STEP);
            if (row.closed === at) checks.close();
            if (row.replayed !== true) {
                for (const one of heard) if (one.at === at) hub.publish('files', one.files);
            }
            await settle();
        }
        return {
            name: row.name,
            runs,
            one: checks.marks()['hub:one'],
            timers: clock.held(),
            fetched: statSync(fetchHead).mtimeMs !== fetchedAt
        };
    } finally {
        checks.close();
        unread();
    }
}

describe('what a run of the deposit checks covers and what it survives', () => {
    it('reads a code folder it cannot read as a comparison that failed, and checks the next project of the same run', async () => {
        const target = ownHub('unreadable', ['locked', 'open']);
        const locked = join(dir, 'unreadable', 'projects', 'locked', 'code', 'shut');
        mkdirSync(locked);
        chmodSync(locked, 0o000);
        const file = join(dir, 'unreadable.json');
        const checks = checksOver(target, file);
        try {
            await checks.checkAll(false);
            const results = checks.results();
            const shut = results['hub:locked'] as DepositCheck | undefined;
            const failed = {
                state: 'unchecked',
                reason: 'compare_failed',
                error: `EACCES: permission denied, scandir '${locked}'`
            };
            expect([shut?.deposit, shut?.reproduction]).toEqual([failed, failed]);
            expect(results['hub:open']).toMatchObject(CURRENT());
            expect(readResults(file)).toEqual(results);
        } finally {
            checks.close();
            chmodSync(locked, 0o755);
        }
    });

    it('checks no project of a hub that does not set deposit_freshness while the shipped value is false', async () => {
        const target = ownHub('quiet', ['silent']);
        const audit = target.config.merged.audit;
        const merged = {
            ...target.config.merged,
            audit: { ...(isMap(audit) ? audit : {}), deposit_freshness: false }
        };
        target.config = { ...target.config, merged };
        const checks = checksOver(target, join(dir, 'quiet.json'));
        try {
            await checks.checkAll(false);
            expect(checks.results()).toEqual({});
        } finally {
            checks.close();
        }
    });

    it('reads a verdict for a project whose last fetch failed once a Fetch of the Deposits view goes through', async () => {
        const target = ownHub('refetched', ['again']);
        const file = join(dir, 'refetched.json');
        const lost = {
            state: 'unchecked',
            reason: 'fetch_failed',
            error: 'Could not read from remote repository.'
        } as const;
        const kept: DepositCheck = {
            at: new Date(NOW).toISOString(),
            commit: deposited,
            deposit: lost,
            reproduction: lost
        };
        expect(writeResults(file, { 'hub:again': kept }).ok).toBe(true);
        const checks = checksOver(target, file);
        try {
            const answer = await handleDeposit(
                new Request('http://localhost/api/deposit', {
                    method: 'POST',
                    headers: { 'content-type': 'application/json', 'x-oculus-token': TOKEN },
                    body: JSON.stringify({ action: 'fetch', id: 'hub:again' })
                }),
                TOKEN,
                {
                    idsFor: () => ['hub:again'],
                    deposit: { ...options(), into: target },
                    checks
                }
            );
            expect(answer.status).toBe(200);
            await checks.checkProjects(['hub:again']);
            expect(checks.results()['hub:again']).toMatchObject(CURRENT());
        } finally {
            checks.close();
        }
    });

    it('checks a made deposit again with no fetch once the writes the files channel names in its code folder pause, one row per stream of messages', async () => {
        const outcomes: HeardOutcome[] = [];
        for (const [index, row] of FILES_ROWS.entries()) {
            outcomes.push(await followFiles(row, index));
        }
        expect(outcomes).toEqual(
            FILES_ROWS.map((row) => ({
                name: row.name,
                runs: row.runs,
                one: row.runs.some((run) => run.ids.includes('hub:one'))
                    ? { tag: 'uncommitted', changes: 1 }
                    : { tag: null, changes: 0 },
                timers: 0,
                fetched: false
            }))
        );
    }, 120_000);
});
