// Layer 4, server test. Set as Reproduced Commit (server/git/deposit/deposit-reproduced.ts), one
// table row per input that gives a different outcome (G164): the write of `reproduced.status`,
// `reproduced.date`, `reproduced.commit` and `reproduced.note` through the one manifest writer,
// every other key and comment of the file as it was, and each refusal, which writes nothing. One
// case goes through the deposit route's action, whose checks run again for the project after a
// write that went through and not after a refusal. One case calls the manifest writer itself: a
// hash held unquoted and written again in quotes makes no change record, so History offers no Undo
// that would change nothing.
//
// Every project names the one mirror `dep`, a repository with three commits and two commit
// objects whose hashes begin with the same 7 characters; its project's manifest is compared as
// text with the file the row expects. The machine's and the user's git configuration are replaced
// by an empty file (`isolateDepositGit`).
// @module-tag slow: its cases run real git over a fixture mirror, so npm test leaves it out.

import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect } from 'vitest';
import { parse } from 'yaml';
import { mintToken } from '../../../../src/lib/server/core/auth.ts';
import { words } from '../../../../src/lib/server/core/words.ts';
import type { DepositOptions } from '../../../../src/lib/server/git/deposit/deposit.ts';
import { setReproduced } from '../../../../src/lib/server/git/deposit/deposit-reproduced.ts';
import { handleDeposit } from '../../../../src/lib/server/git/deposit/deposit-routes.ts';
import { writeManifest } from '../../../../src/lib/server/edit/writes/manifest.ts';
import type { WriteTarget } from '../../../../src/lib/server/edit/writes.ts';
import { it, scratchDir, test } from '../../../fixtures/scratch.ts';
import {
    collidingCommits,
    depositTarget,
    gitIn,
    isolateDepositGit,
    offlineOptions,
    writeCommit,
    writeInside
} from '../../../fixtures/hubs/deposit-world.ts';
import { TEXT } from '../../text.ts';

isolateDepositGit();

/** The write token the deposit route is called with. */
const TOKEN = mintToken();

let dir = '';
let hub = '';
let mirrors = '';
let into: WriteTarget;

/** The mirror's commits: three in a line, and a short hash two commit objects begin with. */
const commits = { first: '', second: '', third: '', ambiguous: '' };

/** The day every row that writes is given. */
const DAY = '2026-12-14';

/** The manifest lines above the `reproduced` block, the same in every project. */
function headOf(name: string): string[] {
    return [
        '# The manifest of a project with a deposit.',
        `id: ${name}`,
        'tier: research',
        'stage: exploring',
        `title: "The title of ${name}" # the full title`,
        'code_availability:',
        '  status: deposited',
        '  repo: dep'
    ];
}

function manifestFile(name: string): string {
    return join(hub, 'projects', name, 'project.yml');
}

/** Write the manifest of `name`, its `reproduced` block the lines `block`. */
function plant(name: string, block: readonly string[]): string {
    const text = [...headOf(name), ...block, ''].join('\n');
    writeInside(dir, join(hub, 'projects', name), 'project.yml', text);
    return text;
}

/** The vocabulary of reproduced statuses a row's hub writes, in place of the shipped one. */
type Statuses = Record<string, { label: string; dated?: boolean }>;

/** What the deposit runs with: the hub's config, its `reproduced_statuses` replaced by `words`. */
function options(words?: Statuses): DepositOptions {
    if (words === undefined) return offlineOptions(mirrors, into);
    const merged = { ...into.config.merged, reproduced_statuses: words };
    return offlineOptions(mirrors, { ...into, config: { ...into.config, merged } });
}

/** One row: what the manifest holds, what Set is given, and the file or the refusal it leaves. */
type Row = {
    name: string;
    /** The `reproduced` block the file holds before Set, or the lines it is made from. */
    block: string[] | (() => string[]);
    commit: () => string;
    date?: string;
    note?: string;
    words?: Statuses;
    /** The `reproduced` block the file then holds; absent for a refusal. */
    written?: () => string[];
    /** The refusal's catalog key and its arguments; absent for a write. */
    refused?: () => [string, ...string[]];
    /** The note as the file then reads, when the row asks for it. */
    reads?: string;
};

const HELD = [
    'reproduced:',
    '  status: legacy',
    '  date: 2025-01-02',
    "  commit: 'abc1234'",
    '  note: old'
];

const ROWS: Row[] = [
    {
        name: 'a commit held, written as its full hash in double quotes',
        block: HELD,
        commit: () => commits.second,
        note: 'ran it all',
        written: () => [
            'reproduced:',
            '  status: reproduced',
            `  date: ${DAY}`,
            `  commit: "${commits.second}"`,
            '  note: ran it all'
        ]
    },
    {
        name: 'a manifest holding the same full hash unquoted, written double quoted',
        block: () => [
            'reproduced:',
            '  status: legacy',
            '  date: 2025-01-02',
            `  commit: ${commits.second}`,
            '  note: old'
        ],
        commit: () => commits.second,
        note: 'old',
        written: () => [
            'reproduced:',
            '  status: reproduced',
            `  date: ${DAY}`,
            `  commit: "${commits.second}"`,
            '  note: old'
        ]
    },
    {
        name: 'a short hash, written as the full hash',
        block: HELD,
        commit: () => commits.third.slice(0, 7),
        note: 'old',
        written: () => [
            'reproduced:',
            '  status: reproduced',
            `  date: ${DAY}`,
            `  commit: "${commits.third}"`,
            '  note: old'
        ]
    },
    {
        name: 'a short hash several commits begin with, refused',
        block: HELD,
        commit: () => commits.ambiguous,
        refused: () => ['server.deposit.reproduced_ambiguous', commits.ambiguous]
    },
    {
        name: 'a commit the mirror does not hold, refused',
        block: HELD,
        commit: () => 'f'.repeat(40),
        refused: () => ['server.deposit.reproduced_not_held', 'f'.repeat(40)]
    },
    {
        name: 'a date not written as YYYY-MM-DD, refused',
        block: HELD,
        commit: () => commits.second,
        date: '14-12-2026',
        refused: () => ['server.deposit.reproduced_date_shape', '14-12-2026']
    },
    {
        name: 'a date of that shape that is no day of the calendar, refused',
        block: HELD,
        commit: () => commits.second,
        date: '2026-02-30',
        refused: () => ['server.deposit.reproduced_no_day', '2026-02-30']
    },
    {
        name: 'a vocabulary with no word carrying dated, refused',
        block: HELD,
        commit: () => commits.second,
        words: { legacy: { label: 'legacy' }, none: { label: 'none' } },
        refused: () => ['server.deposit.reproduced_no_dated']
    },
    {
        name: 'a vocabulary with two words carrying dated, refused',
        block: HELD,
        commit: () => commits.second,
        words: {
            reproduced: { label: 'reproduced', dated: true },
            rerun: { label: 'rerun', dated: true }
        },
        refused: () => ['server.deposit.reproduced_two_dated', 'reproduced, rerun']
    },
    {
        name: 'a note of several lines, read back with its line breaks',
        block: HELD,
        commit: () => commits.first,
        note: 'the first line\nthe second line',
        written: () => [
            'reproduced:',
            '  status: reproduced',
            `  date: ${DAY}`,
            `  commit: "${commits.first}"`,
            '  note: "the first line\\nthe second line"'
        ],
        reads: 'the first line\nthe second line'
    },
    {
        name: 'a note with spaces at its ends, written trimmed',
        block: HELD,
        commit: () => commits.first,
        note: '  done  ',
        written: () => [
            'reproduced:',
            '  status: reproduced',
            `  date: ${DAY}`,
            `  commit: "${commits.first}"`,
            '  note: done'
        ]
    },
    {
        name: 'an empty note, the key removed',
        block: HELD,
        commit: () => commits.first,
        note: '',
        written: () => [
            'reproduced:',
            '  status: reproduced',
            `  date: ${DAY}`,
            `  commit: "${commits.first}"`
        ]
    },
    {
        name: 'a manifest with no reproduced block, the block written',
        block: [],
        commit: () => commits.second,
        note: 'ran it all',
        written: () => [
            'reproduced:',
            '  status: reproduced',
            `  date: ${DAY}`,
            `  commit: "${commits.second}"`,
            '  note: ran it all'
        ]
    },
    {
        name: 'a manifest with other keys and comments, every one as it was',
        block: [
            'reproduced: # the last full run',
            '  status: legacy',
            '  # the day it ran',
            '  date: 2025-01-02',
            '  commit: abc1234 # a short hash',
            '  note: old',
            'outcome: "Kept as written." # a key after the block'
        ],
        commit: () => commits.second,
        note: 'new',
        written: () => [
            'reproduced: # the last full run',
            '  status: reproduced',
            '  # the day it ran',
            `  date: ${DAY}`,
            `  commit: "${commits.second}" # a short hash`,
            '  note: new',
            'outcome: "Kept as written." # a key after the block'
        ]
    }
];

test.beforeAll(() => {
    dir = scratchDir('oculus-deposit-reproduced-');
    hub = join(dir, 'hub');
    mirrors = join(dir, 'mirrors');
    mkdirSync(mirrors, { recursive: true });
    into = depositTarget(dir, hub, { scan: [{ dir: 'projects' }] });

    const mirror = join(mirrors, 'dep');
    execFileSync('git', ['init', '-q', '-b', 'main', mirror]);
    for (const [at, key] of (['first', 'second', 'third'] as const).entries()) {
        writeInside(dir, mirror, 'run.py', `print(${String(at)})\n`);
        gitIn(mirror, 'add', '-A');
        gitIn(mirror, 'commit', '-q', '-m', `Commit ${key}`);
        commits[key] = gitIn(mirror, 'rev-parse', 'HEAD').trim();
    }
    const tree = gitIn(mirror, 'rev-parse', `${commits.third}^{tree}`).trim();
    const [one, two] = collidingCommits(tree).map((body) => writeCommit(mirror, body));
    expect(one.slice(0, 7)).toBe(two.slice(0, 7));
    commits.ambiguous = one.slice(0, 7);
});

describe('Set as Reproduced Commit (G164)', () => {
    it.each(ROWS.map((row, at) => ({ ...row, id: `row-${String(at)}` })))('$name', async (row) => {
        const before = plant(row.id, typeof row.block === 'function' ? row.block() : row.block);
        const fields = { commit: row.commit(), date: row.date ?? DAY, note: row.note ?? '' };
        const said = await setReproduced(`hub:${row.id}`, fields, TEXT, options(row.words));
        const after = readFileSync(manifestFile(row.id), 'utf8');
        if (row.refused !== undefined) {
            const [key, ...args] = row.refused();
            expect(said).toMatchObject({ ok: false, error: words(TEXT, key, ...args) });
            expect(after).toBe(before);
            return;
        }
        expect(said.error).toBe('');
        expect(said.ok).toBe(true);
        expect(after).toBe([...headOf(row.id), ...(row.written?.() ?? []), ''].join('\n'));
        if (row.reads !== undefined) {
            const read = parse(after) as { reproduced: { note: string } };
            expect(read.reproduced.note).toBe(row.reads);
        }
    });

    it('writes a held unquoted equal hash in quotes and records no change of it, so its Undo is never offered', () => {
        plant('restyled', ['reproduced:', '  status: legacy', `  commit: ${commits.second}`]);
        if (into.hub === null) throw new Error('the fixture names a hub');
        const out = writeManifest(
            into.hub,
            into.config,
            'restyled',
            { 'reproduced.status': 'reproduced', 'reproduced.commit': commits.second },
            'form',
            undefined,
            undefined,
            ['reproduced.commit']
        );
        expect(out.changed).toEqual(['reproduced.status', 'reproduced.commit']);
        expect(out.records?.map((record) => record.field)).toEqual(['reproduced.status']);
        expect(readFileSync(manifestFile('restyled'), 'utf8')).toContain(
            `  commit: "${commits.second}"`
        );
    });

    it("runs the project's checks again after a write that went through, and not after a refusal", async () => {
        plant('routed', HELD);
        const checked: string[][] = [];
        const checks = {
            checkAll: () => Promise.resolve(),
            checkProjects: (ids: readonly string[]) => {
                checked.push([...ids]);
                return Promise.resolve();
            },
            fetched: () => Promise.resolve(),
            exclusive: <T>(_id: string, work: () => Promise<T>) => work()
        };
        const post = (date: string) =>
            handleDeposit(
                new Request('http://localhost/api/deposit', {
                    method: 'POST',
                    headers: { 'content-type': 'application/json', 'x-oculus-token': TOKEN },
                    body: JSON.stringify({
                        action: 'setReproduced',
                        id: 'hub:routed',
                        commit: commits.second,
                        date,
                        note: 'through the route'
                    })
                }),
                TOKEN,
                { idsFor: () => ['hub:routed'], deposit: options(), checks }
            );
        const refused = await post('2026-13-01');
        expect(refused.status).toBe(400);
        expect(checked).toEqual([]);
        const written = await post(DAY);
        expect(written.status).toBe(200);
        expect(checked).toEqual([['hub:routed']]);
        const read = parse(readFileSync(manifestFile('routed'), 'utf8')) as {
            reproduced: Record<string, string>;
        };
        expect(read.reproduced).toEqual({
            status: 'reproduced',
            date: DAY,
            commit: commits.second,
            note: 'through the route'
        });
    });
});
