// Layer 2, server tests. The batches the session scan reads (sessions/stores/transcripts.ts
// `scanBatches`) and how far back it reads (`Reach`, kept in the cache file of sessions/cache.ts).
// The first batch is the transcripts written inside the window, at most the cap of each kind; a
// scan asked for more keeps every file of a kind written at or after the oldest of that kind it
// read and reads the given number of older ones besides, newest first, through the same fold and
// cache. Each answer says how far back it read and the last write of the newest file it left
// unread. The reach is written into the cache file, so a scan that is given none, as the first scan
// after a restart is, reads as far back as the last one did; a cache file whose reach is missing or
// not a number reads the window alone. Claude and Codex are reached apart, so a kind that reached
// its cap inside the window is not read back to the other kind's oldest file. A scan that reaches
// the archived sessions answers the file of every id the overrides file archives, whatever its age,
// and keeps answering them, without reading back to them. The files a page's ask names (`asked`)
// are in the answer of the scan it is given to: a file whose cache entry covers it from the entry,
// and any other read, a long one by its ends with the rest left to the background pass
// (`createFolds`). A file reached only by how far back the scans stand is answered from its cache
// entry, or else read by the pass after the answer, so its record is in the scan after the pass.
// The cache keeps an entry for every file a scan read, however many. The store and the state files
// are made under the system temporary directory, with their times set from a given now, and
// `openSync` is the real one, wrapped to note each path it opens.
//
// @module-tag slow: most cases write and read dozens of transcripts.

import { appendFileSync, mkdirSync, readFileSync, utimesSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { setImmediate as nextMacrotask } from 'node:timers/promises';
import { describe, expect, vi } from 'vitest';
import { NO_REACH, type Reach } from '../../../src/lib/server/sessions/cache.ts';
import {
    createFolds,
    scanBatches,
    type ScanBatch,
    type ScanOptions
} from '../../../src/lib/server/sessions/stores/transcripts.ts';
import { it, plantScratch } from '../../fixtures/scratch.ts';
import { item, meta, promptAndAnswer } from './transcript-fixture.ts';

/** The path of every file opened, in order. */
const opened = vi.hoisted(() => [] as string[]);

vi.mock('node:fs', async (importOriginal) => {
    const real = await importOriginal<typeof import('node:fs')>();
    const openSync = (...args: Parameters<typeof real.openSync>): number => {
        opened.push(String(args[0]));
        return real.openSync(...args);
    };
    return { ...real, openSync, default: { ...real, openSync } };
});

const HOUR = 3600e3;
const DAY = 24 * HOUR;
const NOW = Date.parse('2026-12-13T12:00:00.000Z');
/** The reader digest the cache files of these cases are written under. */
const READER = 'test-reader';

/** Each transcript by its id, and how long before now it was last written. */
const WRITTEN: [string, number][] = [
    ['new-a', 1 * HOUR],
    ['new-b', 3 * HOUR],
    ['old-a', 5 * DAY],
    ['old-b', 6 * DAY],
    ['old-c', 7 * DAY],
    ['old-archived', 8 * DAY]
];

/** The name of a Codex rollout of `id`, which ends in the id as Codex names one. */
const rolloutName = (id: string): string => `2026/12/01/rollout-2026-12-01T09-00-00-${id}.jsonl`;

/** A Codex rollout of one session, with one message of its own. */
function rollout(id: string): string {
    return [meta(id, {}), item(id, { type: 'AgentMessage', text: `said by ${id}` }, 1)]
        .join('\n')
        .concat('\n');
}

/** The stores and the state files of a case. */
type Held = { stores: string[]; codexStores: string[]; cachePath: string; overridesPath: string };

/**
 * A Claude store of the transcripts `claude`, a Codex store of the rollouts `codex`, each with its
 * last write set before now, and the archive mark of every id of `archived`.
 */
function store(
    claude: readonly [string, number][],
    archived: readonly string[] = [],
    codex: readonly [string, number][] = []
): Held {
    const files: Record<string, string> = {};
    for (const [id, before] of claude) {
        files[`projects/ws/${id}.jsonl`] = promptAndAnswer(id, NOW - before);
    }
    for (const [id] of codex) files[`codex/${rolloutName(id)}`] = rollout(id);
    const dir = plantScratch('oculus-older-batches-', files);
    const marks = Object.fromEntries(archived.map((id) => [id, { hidden: true }]));
    const state = plantScratch('oculus-older-batches-state-', {
        'sessions.json': JSON.stringify({ sessions: marks })
    });
    const written = (path: string, before: number): void => {
        const seconds = (NOW - before) / 1000;
        utimesSync(join(dir, path), seconds, seconds);
    };
    for (const [id, before] of claude) written(`projects/ws/${id}.jsonl`, before);
    for (const [id, before] of codex) written(`codex/${rolloutName(id)}`, before);
    return {
        stores: [join(dir, 'projects')],
        codexStores: codex.length === 0 ? [] : [join(dir, 'codex')],
        cachePath: join(state, 'transcript-cache.json'),
        overridesPath: join(state, 'sessions.json')
    };
}

/** The scan of a case's stores at NOW, with no process running. */
function asking(held: Held, rest: Partial<ScanOptions> = {}): ScanOptions {
    return {
        ...held,
        registries: [],
        probe: { running: () => false, starts: () => new Map() },
        codexProbe: { commands: () => [] },
        now: NOW,
        windowDays: 2,
        maxSessions: 40,
        version: READER,
        ...rest
    };
}

/** The ids a scan answered, in its order. */
const ids = (options: ScanOptions): string[] => scanBatches(options).records.map((one) => one.id);

/**
 * A scan, with the background pass it starts run to its end, and the scan that answers after, which
 * no page asked for.
 */
async function passed(options: ScanOptions): Promise<{ first: ScanBatch; after: ScanBatch }> {
    const folds = createFolds();
    const ended = new AbortController();
    const first = scanBatches({ ...options, folds });
    folds.start(ended.signal);
    while (folds.busy()) await nextMacrotask();
    ended.abort();
    return { first, after: scanBatches({ ...options, asked: undefined }) };
}

/** How many records a scan answered, and the ids of the Claude transcripts it opened. */
function counted(options: ScanOptions): { records: number; read: string[] } {
    opened.length = 0;
    const { records } = scanBatches(options);
    const read = opened.filter((path) => path.endsWith('.jsonl'));
    return { records: records.length, read: read.map((path) => basename(path, '.jsonl')) };
}

/** `count` transcripts named `<prefix>-000` on, the first written `first` before now. */
function transcripts(prefix: string, count: number, first: number, step: number) {
    return Array.from(
        { length: count },
        (_, at) =>
            [`${prefix}-${String(at).padStart(3, '0')}`, first + at * step] as [string, number]
    );
}

describe('the batches of the session scan', () => {
    it('reads the window first, then the older ones newest first, and leaves an archived one', () => {
        const asked = asking(store(WRITTEN, ['old-archived']));

        const first = scanBatches(asked);
        expect(first.records.map((one) => one.id)).toEqual(['new-a', 'new-b']);
        expect(first.reach).toEqual({ claude: NOW - 3 * HOUR, codex: null, archived: false });
        expect(first.older).toBe(NOW - 5 * DAY);

        const second = scanBatches({ ...asked, reach: first.reach, more: 2 });
        expect(second.records.map((one) => one.id)).toEqual(['new-a', 'new-b', 'old-a', 'old-b']);
        expect(second.reach.claude).toBe(NOW - 6 * DAY);
        expect(second.older).toBe(NOW - 7 * DAY);

        const third = scanBatches({ ...asked, reach: second.reach, more: 2 });
        expect(third.records.map((one) => one.id)).toEqual([
            'new-a',
            'new-b',
            'old-a',
            'old-b',
            'old-c'
        ]);
        expect(third.reach.claude).toBe(NOW - 7 * DAY);
        expect(third.older).toBeNull();
    });

    it('counts no archived session in a batch, and none waits when only archived ones are left', () => {
        const asked = asking(store(WRITTEN, ['old-a', 'old-archived']));
        const first = scanBatches(asked);
        expect(first.older).toBe(NOW - 6 * DAY);
        const second = scanBatches({ ...asked, reach: first.reach, more: 1 });
        expect(second.records.map((one) => one.id)).toEqual(['new-a', 'new-b', 'old-b']);
        const every = asking(store(WRITTEN, ['old-a', 'old-b', 'old-c', 'old-archived']));
        expect(scanBatches(every).older).toBeNull();
    });
});

describe('how far back the scan reads, across a restart', () => {
    it('keeps its reach in the cache file, so a scan given none reads as far back', () => {
        const asked = asking(store(WRITTEN));
        const first = scanBatches(asked);
        scanBatches({ ...asked, reach: first.reach, more: 3 });
        const held = JSON.parse(readFileSync(asked.cachePath ?? '', 'utf8')) as {
            reach: unknown;
        };
        expect(held.reach).toEqual({ claude: NOW - 7 * DAY, codex: null, archived: false });
        // The first scan after a restart is given no reach: the cache file's is read.
        expect(ids(asked)).toEqual(['new-a', 'new-b', 'old-a', 'old-b', 'old-c']);
    });

    it.each([
        { name: 'no reach', reach: undefined },
        { name: 'a reach that is not a number', reach: { claude: 'a week', codex: [] } }
    ])('reads the window alone from a cache file with $name', ({ reach }) => {
        const asked = asking(store(WRITTEN));
        mkdirSync(dirname(asked.cachePath ?? ''), { recursive: true });
        writeFileSync(
            asked.cachePath ?? '',
            JSON.stringify({
                version: READER,
                entries: {},
                ...(reach === undefined ? {} : { reach })
            })
        );
        expect(ids(asked)).toEqual(['new-a', 'new-b']);
    });
});

describe('the cache of a scan that read many files', () => {
    it('keeps an entry for every file read, so a second scan folds none of them again', () => {
        const held = store(transcripts('s', 210, HOUR, HOUR));
        const asked = asking(held, { windowDays: 0, maxSessions: 0 });
        expect(scanBatches(asked).records).toHaveLength(210);
        const cache = JSON.parse(readFileSync(held.cachePath, 'utf8')) as {
            entries: Record<string, { acc: Record<string, unknown> }>;
        };
        expect(Object.keys(cache.entries)).toHaveLength(210);
        // Every entry as a reader that read another prompt left it: a record folded from byte
        // zero says its own prompt, and one served from its entry says this one.
        for (const entry of Object.values(cache.entries)) entry.acc.firstPrompt = 'from the cache';
        writeFileSync(held.cachePath, JSON.stringify(cache));
        const again = scanBatches(asked).records;
        expect(again).toHaveLength(210);
        expect(again.filter((one) => one.title !== 'from the cache').map((one) => one.id)).toEqual(
            []
        );
    });
});

describe('the reach of each kind', () => {
    it('keeps the 40 Claude sessions of the last hours when the Codex one is two days old', () => {
        const recent = transcripts('recent', 40, 4 * 60e3, 4 * 60e3);
        const earlier = transcripts('earlier', 5, 10 * HOUR, HOUR);
        const asked = asking(store([...recent, ...earlier], [], [['codex-old', 47 * HOUR]]));
        const claude = (options: ScanOptions): string[] =>
            scanBatches(options)
                .records.filter((one) => one.tool === 'claude')
                .map((one) => one.id);

        const first = scanBatches(asked);
        expect(first.reach.codex).toBe(NOW - 47 * HOUR);
        expect(first.records.filter((one) => one.tool === 'codex').map((one) => one.id)).toEqual([
            'codex-old'
        ]);
        const listed = recent.map(([id]) => id);
        expect(claude(asked)).toEqual(listed);
        // The re-check after the first answer, given the reach that answer said.
        expect(claude({ ...asked, reach: first.reach })).toEqual(listed);
    });
});

describe('the archived sessions and the older ones, in the one scan a page asks for', () => {
    // 300 transcripts four hours apart, 12 of them inside the window, the 120 oldest, all older
    // than 30 days, archived, and one archived Codex rollout older still.
    const written = transcripts('t', 300, HOUR, 4 * HOUR);
    const archived = written.slice(180).map(([id]) => id);
    const window = written.slice(0, 12).map(([id]) => id);
    /** What the Older choice asks for: every session, whenever it was written. */
    const OLDER: Reach = { claude: 0, codex: 0, archived: false };

    it('answers every archived session in that scan, and keeps answering it', async () => {
        expect(written[180][1]).toBeGreaterThan(30 * DAY);
        const held = store(
            written,
            [...archived, 'codex-archived'],
            [['codex-archived', 60 * DAY]]
        );
        const asked = asking(held);
        const first = scanBatches(asked);
        const hidden = (options: ScanOptions): string[] =>
            scanBatches(options)
                .records.filter((one) => one.hidden)
                .map((one) => one.id);

        const { first: second, after } = await passed({
            ...asked,
            reach: first.reach,
            asked: { ...NO_REACH, archived: true }
        });
        expect(second.records.filter((one) => one.hidden)).toHaveLength(121);
        expect(after.records.filter((one) => one.hidden)).toHaveLength(121);
        expect(second.reach).toEqual({ ...first.reach, archived: true });
        expect(second.older).toBe(first.older);
        // A restart's first scan, given no reach, reads them from the cache file's.
        expect(hidden(asked)).toEqual([...archived, 'codex-archived']);
    });

    it('answers every session of the Older choice in that scan', () => {
        const { records, older } = scanBatches({ ...asking(store(written)), asked: OLDER });
        expect([records.length, older]).toEqual([300, null]);
    });

    it('opens each older file once for the ask, and none for the re-check or the ask again', () => {
        const asked = asking(store(written));
        const older = (read: string[]) => read.filter((id) => !window.includes(id)).sort();
        const ask = counted({ ...asked, asked: OLDER });
        const recheck = counted({ ...asked, reach: OLDER });
        const again = counted({ ...asked, reach: OLDER, asked: OLDER });
        expect([older(ask.read), older(recheck.read), older(again.read)]).toEqual([
            written.slice(12).map(([id]) => id),
            [],
            []
        ]);
        expect([ask.records, recheck.records, again.records]).toEqual([300, 300, 300]);
    });

    it('answers a file longer than one read by its ends, and whole after the pass', async () => {
        const held = store([
            ['new', HOUR],
            ['long', 40 * DAY]
        ]);
        const path = join(held.stores[0], 'ws', 'long.jsonl');
        const padding = JSON.stringify({ type: 'summary', summary: 'x'.repeat(9 * 1024 * 1024) });
        appendFileSync(path, `${padding}\n`);
        utimesSync(path, (NOW - 40 * DAY) / 1000, (NOW - 40 * DAY) / 1000);
        const { first, after } = await passed({ ...asking(held), asked: OLDER });
        const shown = ({ records }: ScanBatch) => records.map((one) => [one.id, one.truncated]);
        expect([shown(first), shown(after)]).toEqual([
            [
                ['new', false],
                ['long', true]
            ],
            [
                ['new', false],
                ['long', false]
            ]
        ]);
    });

    it('reads the first batch alone at a restart whose cache file holds the reach and no entry', async () => {
        const held = store(written);
        writeFileSync(
            held.cachePath,
            JSON.stringify({ version: READER, entries: {}, reach: OLDER })
        );
        expect(counted(asking(held))).toEqual({ records: 12, read: window });
        const { after } = await passed(asking(held));
        expect(after.records).toHaveLength(300);
    });
});
