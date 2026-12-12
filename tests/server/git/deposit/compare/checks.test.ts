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
// Every repository is made under the system temporary directory with the real git, and the
// machine's and the user's git configuration are replaced by an empty file (`isolateDepositGit`).
// @module-tag slow: its cases run real git over fixture mirrors, so npm test leaves it out.

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { chmodSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect } from 'vitest';
import type {
    AuditFinding,
    DepositCheck,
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
import type { DepositOptions, Plan } from '../../../../../src/lib/server/git/deposit/deposit.ts';
import type { GhRun } from '../../../../../src/lib/server/git/deposit/deposit-git.ts';
import { handleDeposit } from '../../../../../src/lib/server/git/deposit/deposit-routes.ts';
import { ignoreText } from '../../../../../src/lib/server/git/deposit/deposit-tree.ts';
import type { WriteTarget } from '../../../../../src/lib/server/edit/writes.ts';
import { noCredentials } from '../../../../fixtures/doubles.ts';
import { buildOneHub } from '../../../../fixtures/hubs/hub-build.ts';
import { it, scratchDir, test } from '../../../../fixtures/scratch.ts';
import {
    depositTarget,
    gitIn,
    isolateDepositGit,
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

/**
 * Two commit objects over the tree `tree` whose hashes begin with the same 7 characters, found by
 * hashing commit texts that differ in their message until two share the prefix.
 */
function collidingCommits(tree: string): [string, string] {
    const seen = new Map<string, string>();
    for (let n = 0; ; n++) {
        const body = `tree ${tree}\nauthor t <t@t> 0 +0000\ncommitter t <t@t> 0 +0000\n\nprobe ${n}\n`;
        const hash = createHash('sha1')
            .update(`commit ${Buffer.byteLength(body)}\0${body}`)
            .digest('hex');
        const before = seen.get(hash.slice(0, 7));
        if (before !== undefined) return [before, body];
        seen.set(hash.slice(0, 7), body);
    }
}

/** A commit text written into the objects of `mirror`, answering its hash. */
function writeCommit(mirror: string, body: string): string {
    return execFileSync('git', ['-C', mirror, 'hash-object', '-t', 'commit', '-w', '--stdin'], {
        input: body,
        encoding: 'utf8'
    }).trim();
}

const gh: GhRun = () =>
    Promise.resolve({ ok: false, output: '', error: 'could not resolve to a Repository' });

function options(): DepositOptions {
    return { mirrors, into, gh, plans: new Map<string, Plan>(), credentials: noCredentials() };
}

test.beforeAll(() => {
    dir = scratchDir('oculus-deposit-checks-');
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
 * dated project of the tier research whose deposit is the fetched mirror `dep` and whose code
 * folder is up to date with it, and the write target of that hub alone.
 */
function ownHub(name: string, projects: readonly string[]): WriteTarget {
    const folder = join(dir, name);
    for (const project of projects) {
        const row: Row = {
            name: project,
            hub: 'hub',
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

    it('reads a verdict for a project whose last fetch failed once a Fetch of the Deposit view goes through', async () => {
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
});
