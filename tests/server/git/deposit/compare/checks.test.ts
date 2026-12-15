// Layer 4, server test. The verdict of the reproduction check for each state of a project's
// `reproduced.commit` against its deposit, and the audit's finding of it, one row per state (G156):
// the checks run over hubs whose projects share a fixture deposit (`watchDepositChecks`), and the
// audit is scanned over the results they keep, as the portfolio watcher scans it.
//
// The deposit's remote is a bare repository with three commits on `main`: the first, a second that
// changes `a.py`, and a third with the second's tree. Its mirror is cloned and fetched, and holds
// besides a commit `origin/main` does not reach and two commits whose hashes begin with the same 7
// characters, written into its objects. A second mirror is cloned and never fetched, a third has no
// `origin/main`, and one project names a mirror that does not exist. A second hub sets
// `audit.deposit_freshness: false` and a third sets it to a value that is no boolean. The project
// record the audit reads of each row is the one the snapshot's build makes from the row's manifest.
//
// Hubs of their own hold the cases of one run: a code folder holding a folder no one may read
// beside a project up to date, a hub that sets no switch while the shipped value is false, and a
// project whose kept fetch failed until a Fetch through the deposit route goes through. Each run
// keeps its results in a file under the test's folder.
//
// The check after a write in a code folder is followed one stream of `files` messages per row, each
// over a hub of its own, on a clock the test moves forward (`steppedClock`), the runs read off the
// `deposits` channel. The test's folder is taken as its real path, so a message names a code folder
// as `Deposit.code` spells it.
//
// Every repository is made under the system temporary directory with the real git, and the
// machine's and the user's git configuration are replaced by an empty file (`isolateDepositGit`).
// @module-tag slow: its cases run real git over fixture mirrors, so npm test leaves it out.

import { execFileSync } from 'node:child_process';
import { chmodSync, mkdirSync, realpathSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect } from 'vitest';
import type {
    AuditFinding,
    DepositCheck,
    DepositMark,
    FilesPayload,
    Project,
    ReproductionFreshness
} from '../../../../../src/lib/data/model/index.ts';
import { localDate } from '../../../../../src/lib/data/helpers/dates.ts';
import { pluralFindingText } from '../../../../../src/lib/data/helpers/finding-text.ts';
import { byKey, isMap } from '../../../../../src/lib/data/helpers/guards.ts';
import { hubId } from '../../../../../src/lib/data/helpers/hub-names.ts';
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
import { buildOneHub } from '../../../../fixtures/hubs/hub-build.ts';
import { it, scratchDir, test } from '../../../../fixtures/scratch.ts';
import {
    collidingCommits,
    depositTarget,
    gitIn,
    isolateDepositGit,
    offlineOptions,
    writeCommit,
    writeInside
} from '../../../../fixtures/hubs/deposit-world.ts';
import { catalog, findingsOf, said } from '../../../../routes/docs/audit-fixture.ts';
import { TEXT } from '../../../text.ts';

isolateDepositGit();

/** The time every check of the file runs at. */
const NOW = Date.UTC(2026, 11, 12, 10, 30);

/** The commit a commit hash the mirror does not hold names. */
const UNHELD = 'deadbeef'.repeat(5);

/** The write token the deposit route is called with. */
const TOKEN = mintToken();

/** Why a mirror with no `origin/main` gives no verdict. */
const NO_MAIN = TEXT['server.deposit.no_remote_main'].replace('{0}', 'origin/main');

let dir = '';
let mirrors = '';
let into: WriteTarget;
const hubs = { hub: '', off: '', odd: '' };
const commits = { first: '', second: '', third: '', side: '', ambiguous: '' };

/** One project of the table: where it is, what its manifest says, and what is expected of it. */
type Row = {
    name: string;
    hub: keyof typeof hubs;
    /** The manifest's `reproduced.commit` as written in YAML. */
    written: () => string;
    /** `reproduced.commit` as the project's record holds it (data/snapshot/normalise.ts). */
    text: () => string;
    code?: string;
    run?: string;
    repo?: string;
    tier?: string;
    /** The check expected, none for a project the checks do not cover. */
    check: () => Partial<DepositCheck> | undefined;
    /** The sentence of the finding of the reproduction check expected, null for none. */
    finding: () => string | null;
};

/** The time of the comparison as a finding says it. */
function checkedAt(): string {
    const time = new Date(NOW);
    const pad = (one: number): string => String(one).padStart(2, '0');
    return `${localDate(time)} ${pad(time.getHours())}:${pad(time.getMinutes())}`;
}

/** A row whose commit is written as a quoted text. */
function quoted(value: () => string): Pick<Row, 'written' | 'text'> {
    return { written: () => JSON.stringify(value()), text: value };
}

/** A covered, fetched row's check: the deposit up to date and the reproduction verdict given. */
function verdict(reproduction: () => ReproductionFreshness): () => Partial<DepositCheck> {
    return () => ({ deposit: { state: 'current' }, reproduction: reproduction() });
}

/** The finding of a sentence with the time of the comparison last. */
function saying(key: string, value: () => string): () => string {
    return () => said(key, value(), checkedAt());
}

/** The finding of a commit older than the deposit by two commits, with `a.py` differing. */
const OLDER = (): string =>
    pluralFindingText(
        catalog,
        'audit.msg_reproduction_older',
        2,
        2,
        commits.first,
        checkedAt(),
        'a.py'
    );

const ROWS: Row[] = [
    {
        name: 'empty',
        hub: 'hub',
        ...quoted(() => ''),
        check: verdict(() => ({ state: 'no_commit' })),
        finding: () => said('audit.msg_reproduction_no_commit', 'reproduced', checkedAt())
    },
    {
        name: 'main',
        hub: 'hub',
        ...quoted(() => commits.third),
        check: verdict(() => ({ state: 'current', commit: commits.third })),
        finding: () => null
    },
    {
        name: 'same-tree',
        hub: 'hub',
        ...quoted(() => commits.second),
        check: verdict(() => ({ state: 'current', commit: commits.second })),
        finding: () => null
    },
    {
        name: 'behind',
        hub: 'hub',
        ...quoted(() => commits.first),
        check: verdict(() => ({
            state: 'older',
            commit: commits.first,
            count: 2,
            paths: [{ letter: 'M', path: 'a.py' }]
        })),
        finding: OLDER
    },
    {
        name: 'side',
        hub: 'hub',
        ...quoted(() => commits.side),
        check: verdict(() => ({ state: 'not_held', commit: commits.side })),
        finding: saying('audit.msg_reproduction_not_held', () => commits.side)
    },
    {
        name: 'unheld',
        hub: 'hub',
        ...quoted(() => UNHELD),
        check: verdict(() => ({ state: 'not_held', commit: UNHELD })),
        finding: saying('audit.msg_reproduction_not_held', () => UNHELD)
    },
    {
        name: 'short',
        hub: 'hub',
        ...quoted(() => commits.first.slice(0, 7)),
        check: verdict(() => ({
            state: 'older',
            commit: commits.first,
            count: 2,
            paths: [{ letter: 'M', path: 'a.py' }]
        })),
        finding: OLDER
    },
    {
        name: 'ambiguous',
        hub: 'hub',
        ...quoted(() => commits.ambiguous),
        check: verdict(() => ({ state: 'ambiguous', value: commits.ambiguous })),
        finding: saying('audit.msg_reproduction_ambiguous', () => commits.ambiguous)
    },
    {
        name: 'ref',
        hub: 'hub',
        ...quoted(() => 'main'),
        check: verdict(() => ({ state: 'not_a_hash', value: 'main' })),
        finding: saying('audit.msg_reproduction_not_a_hash', () => 'main')
    },
    {
        name: 'text',
        hub: 'hub',
        ...quoted(() => 'the last run'),
        check: verdict(() => ({ state: 'not_a_hash', value: 'the last run' })),
        finding: saying('audit.msg_reproduction_not_a_hash', () => 'the last run')
    },
    {
        name: 'dash',
        hub: 'hub',
        ...quoted(() => '-abcdef1'),
        check: verdict(() => ({ state: 'not_a_hash', value: '-abcdef1' })),
        finding: saying('audit.msg_reproduction_not_a_hash', () => '-abcdef1')
    },
    {
        name: 'number',
        hub: 'hub',
        written: () => '1234567',
        text: () => '1234567',
        check: verdict(() => ({ state: 'not_a_hash', value: '1234567' })),
        finding: saying('audit.msg_reproduction_not_a_hash', () => '1234567')
    },
    {
        name: 'exponent',
        hub: 'hub',
        written: () => '12e4567',
        text: () => 'Infinity',
        check: verdict(() => ({ state: 'not_a_hash', value: '12e4567' })),
        finding: saying('audit.msg_reproduction_not_a_hash', () => '12e4567')
    },
    {
        name: 'pending',
        hub: 'hub',
        code: 'pending',
        ...quoted(() => ''),
        check: () => undefined,
        finding: () => null
    },
    {
        name: 'undated',
        hub: 'hub',
        run: 'legacy',
        ...quoted(() => ''),
        check: () => ({ deposit: { state: 'current' } }),
        finding: () => null
    },
    {
        name: 'personal',
        hub: 'hub',
        tier: 'personal',
        ...quoted(() => ''),
        check: () => undefined,
        finding: () => null
    },
    {
        name: 'switched-off',
        hub: 'off',
        ...quoted(() => ''),
        check: () => undefined,
        finding: () => null
    },
    {
        name: 'odd-switch',
        hub: 'odd',
        ...quoted(() => ''),
        check: verdict(() => ({ state: 'no_commit' })),
        finding: () => said('audit.msg_reproduction_no_commit', 'reproduced', checkedAt())
    },
    {
        name: 'no-mirror',
        hub: 'hub',
        repo: 'absent',
        ...quoted(() => commits.third),
        check: () => undefined,
        finding: () => null
    },
    {
        name: 'never-fetched',
        hub: 'hub',
        repo: 'unfetched',
        ...quoted(() => commits.third),
        check: () => ({
            deposit: { state: 'unchecked', reason: 'never_fetched' },
            reproduction: { state: 'unchecked', reason: 'never_fetched' }
        }),
        finding: () => null
    },
    {
        name: 'never-fetched-empty',
        hub: 'hub',
        repo: 'unfetched',
        ...quoted(() => ''),
        check: () => ({
            deposit: { state: 'unchecked', reason: 'never_fetched' },
            reproduction: { state: 'no_commit' }
        }),
        finding: () => said('audit.msg_reproduction_no_commit', 'reproduced', checkedAt())
    },
    {
        name: 'compare-failed',
        hub: 'hub',
        repo: 'no-main',
        ...quoted(() => commits.third),
        check: () => ({
            deposit: { state: 'unchecked', reason: 'compare_failed', error: NO_MAIN },
            reproduction: { state: 'unchecked', reason: 'compare_failed', error: NO_MAIN }
        }),
        finding: () => null
    }
];

/** The manifest of a row. */
function manifestOf(row: Row): string {
    return [
        `id: ${row.name}`,
        `tier: ${row.tier ?? 'research'}`,
        'stage: exploring',
        `title: "The title of ${row.name}"`,
        'status:',
        '  line: "the line"',
        'code_availability:',
        `  status: ${row.code ?? 'deposited'}`,
        `  repo: ${row.repo ?? 'dep'}`,
        'reproduced:',
        `  status: ${row.run ?? 'reproduced'}`,
        '  date: 2026-01-01',
        `  commit: ${row.written()}`,
        ''
    ].join('\n');
}

/** Each row's code folder: the files of the deposit's second commit. */
const CODE = { 'README.md': '# dep\n', 'a.py': 'print(2)\n' };

/** A commit of the remote's clone `other`, answering its hash. */
function commitIn(other: string, message: string, files: Record<string, string>): string {
    for (const [path, body] of Object.entries(files)) writeInside(dir, other, path, body);
    gitIn(other, 'add', '-A');
    gitIn(other, 'commit', '-q', '--allow-empty', '-m', message);
    return gitIn(other, 'rev-parse', 'HEAD').trim();
}

function options(): DepositOptions {
    return offlineOptions(mirrors, into);
}

test.beforeAll(() => {
    // The real path, so a `files` message the test publishes names a folder as `Deposit.code` does.
    dir = realpathSync(scratchDir('oculus-deposit-checks-'));
    mirrors = join(dir, 'mirrors');
    hubs.hub = join(dir, 'hub');
    hubs.off = join(dir, 'off');
    hubs.odd = join(dir, 'odd');
    const bare = join(dir, 'remote', 'dep.git');
    const other = join(dir, 'other');
    mkdirSync(mirrors, { recursive: true });
    writeInside(dir, hubs.off, '.oculus/config.yml', 'audit:\n  deposit_freshness: false\n');
    writeInside(dir, hubs.odd, '.oculus/config.yml', 'audit:\n  deposit_freshness: 3\n');
    for (const row of ROWS) {
        const folder = join(hubs[row.hub], 'projects', row.name);
        writeInside(dir, folder, 'project.yml', '');
        for (const [path, body] of Object.entries(CODE)) {
            writeInside(dir, folder, join('code', path), body);
        }
    }
    into = depositTarget(dir, hubs.hub, { scan: [{ dir: 'projects' }] });
    into.hubs = [
        { key: 'off', hub: hubs.off, config: into.config },
        { key: 'odd', hub: hubs.odd, config: into.config }
    ];

    // The remote: the generated .gitignore of a row's code folder, so the deposit is up to date.
    const code = join(hubs.hub, 'projects', 'main', 'code');
    const ignore = ignoreText(
        code,
        into.config.layout.depositIgnored,
        TEXT['server.deposit.ignore_header']
    );
    execFileSync('git', ['init', '-q', '--bare', '-b', 'main', bare]);
    execFileSync('git', ['init', '-q', '-b', 'main', other]);
    commits.first = commitIn(other, 'First', {
        '.gitignore': ignore,
        'README.md': CODE['README.md'],
        'a.py': 'print(1)\n'
    });
    commits.second = commitIn(other, 'Second', { 'a.py': CODE['a.py'] });
    commits.third = commitIn(other, 'Third', {});
    gitIn(other, 'remote', 'add', 'origin', bare);
    gitIn(other, 'push', '-q', 'origin', 'main');

    // The mirror, fetched, with a commit of its own and two commits sharing a short hash.
    const mirror = join(mirrors, 'dep');
    execFileSync('git', ['clone', '-q', bare, mirror]);
    gitIn(mirror, 'fetch', '-q', 'origin');
    const tree = gitIn(mirror, 'rev-parse', `${commits.third}^{tree}`).trim();
    commits.side = gitIn(mirror, 'commit-tree', tree, '-p', commits.third, '-m', 'Side').trim();
    gitIn(mirror, 'update-ref', 'refs/heads/side', commits.side);
    const [one, two] = collidingCommits(tree).map((body) => writeCommit(mirror, body));
    expect(one.slice(0, 7)).toBe(two.slice(0, 7));
    expect(one).not.toBe(two);
    commits.ambiguous = one.slice(0, 7);

    // A mirror cloned and never fetched, and one with no origin/main that reads as fetched.
    execFileSync('git', ['clone', '-q', bare, join(mirrors, 'unfetched')]);
    execFileSync('git', ['init', '-q', '-b', 'main', join(mirrors, 'no-main')]);
    writeFileSync(join(mirrors, 'no-main', '.git', 'FETCH_HEAD'), '');

    for (const row of ROWS) {
        writeFileSync(join(hubs[row.hub], 'projects', row.name, 'project.yml'), manifestOf(row));
    }
});

/** The projects of each hub, as the snapshot's build reads them from the hub's manifests. */
const built = new Map<keyof typeof hubs, Record<string, Project>>();

/**
 * The project record of a row, as the snapshot holds it: built from the row's manifest by the
 * snapshot's own reader (data/snapshot/normalise.ts), so its `reproduced.commit` is the value the
 * snapshot gives the audit and the card.
 */
function projectOf(row: Row): Project {
    let projects = built.get(row.hub);
    if (projects === undefined) {
        const build = buildOneHub(hubs[row.hub], into.config, 0, [], undefined, null, row.hub);
        projects = build.snapshot.entities.projects;
        built.set(row.hub, projects);
    }
    const project = byKey(projects, row.name);
    if (project === undefined) throw new Error(`the build holds no project ${row.name}`);
    // The id and the root the merge of the hubs gives the record (data/snapshot/hubs/merge.ts).
    return { ...project, root: row.hub, id: hubId(row.hub, project.id) };
}

/** The sentences of the audit's findings of the checks for one row, over the results given. */
function findingsFor(row: Row, results: Readonly<Record<string, DepositCheck>>): string[] {
    const found: AuditFinding[] = findingsOf(
        hubs[row.hub],
        [projectOf(row)],
        row.hub === 'hub',
        null,
        new Set<string>(),
        [],
        results
    );
    return found.filter((one) => one.where === 'deposit').map((one) => one.message);
}

/** A check that found the deposit behind and the commit empty, which the audit would word. */
const BEHIND: DepositCheck = {
    at: new Date(NOW).toISOString(),
    fetched: new Date(NOW).toISOString(),
    commit: '',
    deposit: { state: 'behind', paths: [{ letter: 'M', path: 'a.py' }] },
    reproduction: { state: 'no_commit' }
};

describe('the reproduction check and its finding, one row per state of reproduced.commit (G156)', () => {
    it('gives each row its verdict and its finding, and keeps the results in the results file', async () => {
        const file = join(dir, 'deposit-checks.json');
        const checks = watchDepositChecks({
            hub: new Hub(),
            deposit: options,
            file,
            reaudit: () => undefined,
            now: () => NOW,
            log: () => undefined
        });
        try {
            await checks.checkAll(false);
            const results = checks.results();
            const table = ROWS.map((row) => {
                const check = results[`${row.hub}:${row.name}`] as DepositCheck | undefined;
                const { fetched, ...rest } = check ?? { at: '', commit: '', deposit: null };
                return {
                    name: row.name,
                    check: check === undefined ? undefined : rest,
                    fetched: fetched !== undefined,
                    findings: findingsFor(row, results)
                };
            });
            expect(table).toEqual(
                ROWS.map((row) => {
                    const expected = row.check();
                    return {
                        name: row.name,
                        check:
                            expected === undefined
                                ? undefined
                                : {
                                      at: new Date(NOW).toISOString(),
                                      commit: row.text(),
                                      ...expected
                                  },
                        fetched: expected !== undefined && row.repo !== 'unfetched',
                        findings: [row.finding()].filter((one) => one !== null)
                    };
                })
            );
            expect(readResults(file)).toEqual(results);
        } finally {
            checks.close();
        }
    });

    it('raises no finding for a hub that sets deposit_freshness to false, whatever the results say', () => {
        const row = ROWS.find((one) => one.hub === 'off');
        expect(row).toBeDefined();
        if (row === undefined) return;
        expect(findingsFor(row, { [`off:${row.name}`]: BEHIND })).toEqual([]);
    });

    it('raises no finding for a project of a tier skip_tiers names, whatever the results say', () => {
        const row = ROWS.find((one) => one.tier === 'personal');
        expect(row).toBeDefined();
        if (row === undefined) return;
        expect(findingsFor(row, { [`hub:${row.name}`]: BEHIND })).toEqual([]);
    });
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
        const row: Row = {
            name: project,
            hub: 'hub',
            repo: repos[project],
            ...quoted(() => commits.third),
            check: () => undefined,
            finding: () => null
        };
        writeInside(dir, folder, join('projects', project, 'project.yml'), manifestOf(row));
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
    reproduction: { state: 'current', commit: commits.third }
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
            commit: commits.third,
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
