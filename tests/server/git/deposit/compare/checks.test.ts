// Layer 4, server test. The verdict of the reproduction check for each state of a project's
// `reproduced.commit` against its deposit, and the audit's finding of it, one row per state (G156):
// the checks run over hubs whose projects share a fixture deposit (`watchDepositChecks`), and the
// audit is scanned over the results they keep, as the portfolio watcher scans it.
//
// The deposit's remote is a bare repository with three commits on `main`: the first, a second that
// changes `a.py`, and a third with the second's tree. Its mirror is cloned and fetched, and holds
// besides a commit `origin/main` does not reach and two commits whose hashes begin with the same 7
// characters, written into its objects. A second mirror is cloned and never fetched, which its
// remote-tracking ref makes a mirror the checks compare, against which one row's code folder is up
// to date and another's differs in `a.py`; a third is made with a remote and never fetched, which
// holds no remote-tracking ref and reads as never fetched; a fourth has no `origin/main`; and one
// project names a mirror that does not exist. A second hub sets `audit.deposit_freshness: false`
// and a third sets it to a value that is no boolean. The project record the audit reads of each row
// is the one the snapshot's build makes from the row's manifest. What a run covers and survives,
// and the check after a write in a code folder, are check-runs.test.ts beside this file.
//
// Every repository is made under the system temporary directory with the real git, and the
// machine's and the user's git configuration are replaced by an empty file (`isolateDepositGit`).
// @module-tag slow: its cases run real git over fixture mirrors, so npm test leaves it out.

import { execFileSync } from 'node:child_process';
import { mkdirSync, realpathSync, writeFileSync } from 'node:fs';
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
import { byKey } from '../../../../../src/lib/data/helpers/guards.ts';
import { hubId } from '../../../../../src/lib/data/helpers/hub-names.ts';
import { Hub } from '../../../../../src/lib/server/core/channels.ts';
import { watchDepositChecks } from '../../../../../src/lib/server/git/deposit/compare/checks.ts';
import { readResults } from '../../../../../src/lib/server/git/deposit/compare/results.ts';
import type { DepositOptions } from '../../../../../src/lib/server/git/deposit/deposit.ts';
import { ignoreText } from '../../../../../src/lib/server/git/deposit/deposit-tree.ts';
import type { WriteTarget } from '../../../../../src/lib/server/edit/writes.ts';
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
    /** The files of the row's code folder, `CODE` when none are named. */
    files?: Record<string, string>;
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

/** The mirrors no fetch has run in, which hold no FETCH_HEAD and so no time of a last fetch. */
const UNFETCHED = ['cloned', 'unread'];

/** Each row's code folder unless the row names its own: the deposit's second commit's files. */
const CODE = { 'README.md': '# dep\n', 'a.py': 'print(2)\n' };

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
        name: 'cloned-current',
        hub: 'hub',
        repo: 'cloned',
        ...quoted(() => commits.third),
        check: verdict(() => ({ state: 'current', commit: commits.third })),
        finding: () => null
    },
    {
        name: 'cloned-behind',
        hub: 'hub',
        repo: 'cloned',
        files: { ...CODE, 'a.py': 'print(3)\n' },
        ...quoted(() => commits.third),
        check: () => ({
            deposit: { state: 'behind', paths: [{ letter: 'M', path: 'a.py' }] },
            reproduction: { state: 'current', commit: commits.third }
        }),
        finding: () =>
            pluralFindingText(catalog, 'audit.msg_deposit_behind', 1, 1, checkedAt(), 'a.py')
    },
    {
        name: 'never-fetched',
        hub: 'hub',
        repo: 'unread',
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
        repo: 'unread',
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
        for (const [path, body] of Object.entries(row.files ?? CODE)) {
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

    // A mirror cloned and never fetched, whose remote-tracking ref the clone made; one made with a
    // remote and never fetched, which holds no remote-tracking ref; and one with no origin/main
    // that reads as fetched.
    execFileSync('git', ['clone', '-q', bare, join(mirrors, 'cloned')]);
    execFileSync('git', ['init', '-q', '-b', 'main', join(mirrors, 'unread')]);
    gitIn(join(mirrors, 'unread'), 'remote', 'add', 'origin', bare);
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
                        fetched: expected !== undefined && !UNFETCHED.includes(row.repo ?? ''),
                        findings: [row.finding()].filter((one) => one !== null)
                    };
                })
            );
            expect(readResults(file)).toEqual(results);
        } finally {
            checks.close();
        }
    }, 120_000);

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
