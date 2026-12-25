// Layer 2, server tests. The files of the transcript cache (sessions/cache/cache.ts and folder.ts):
// one for each transcript, a session's or a subagent's, and one for how far back the scans read. A
// scan writes the file of each entry it read further and no other; a new scan thread answers a
// session from its entry's file, shown by a value planted in it that the transcript does not hold;
// an entry of another reader's version, or a damaged one, is read again from its transcript; a
// later read another thread wrote stands, and one of a transcript that was cut since does not; and
// the file of a transcript that is gone is removed. The stores and the state files are made under
// the system temporary directory, with their times set from the moment the case runs.
//
// What this does NOT cover: the background pass's writes and how the pass and the scans take turns,
// which scan-thread.test.ts covers, and two servers of different versions, which versions.test.ts
// covers.

import { appendFileSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect } from 'vitest';
import type { SizedAgent } from '../../../../src/lib/data/model/index.ts';
import { createScanner, type ScanAsk } from '../../../../src/lib/server/sessions/stores/changes.ts';
import { it } from '../../../fixtures/scratch.ts';
import {
    REACH_FILE,
    cacheStamps,
    cachedFiles,
    cachedName,
    cachedReach,
    plantCached,
    plantReach,
    type CachedFile
} from '../../../fixtures/sessions-fixture.ts';
import {
    DAY,
    HOUR,
    answer,
    folded,
    prompt,
    put,
    records,
    spent,
    store,
    withAgent
} from './scan-store.ts';

/** A scan thread and the records its answers hold. */
function thread(ask: ScanAsk) {
    const { signal } = new AbortController();
    const scan = createScanner();
    const held = records();
    return {
        scan: () => held.take(scan(ask, signal)),
        /** Scan until the background pass has nothing left to fold. */
        passed: () => folded(scan, ask, signal, held),
        /** Each session's title by its id. */
        titles: (): Record<string, string> =>
            Object.fromEntries(held.shown().map(([id, , , title]) => [id, title])),
        /** The prompts of the session at `path`, in order. */
        prompts: (path: string): (string | null)[] =>
            held.at(path)?.turns.map((turn) => turn.prompt) ?? [],
        /** What the one subagent of the session at `path` spent. */
        tokens: (path: string): number | null | undefined => {
            const agent: SizedAgent | undefined = held.at(path)?.agents[0];
            return agent?.tokens;
        }
    };
}

/** The names of the files that are new, written again or gone between two reads of the folder. */
function moved(one: Record<string, unknown>, other: Record<string, unknown>): string[] {
    const names = new Set([...Object.keys(one), ...Object.keys(other)]);
    return [...names].filter((name) => JSON.stringify(one[name]) !== JSON.stringify(other[name]));
}

/** Plant a first prompt in the entry of `path`, the title of a record answered from it. */
const plantTitle = (cache: string, path: string, title: string): void =>
    plantCached(cache, path, ({ entry }) => {
        entry.acc.firstPrompt = title;
    });

describe('the files a scan writes', () => {
    it("are the file of the session that grew alone, no other entry's and not the reach's", () => {
        const { ask, cache, path } = store();
        const at = Date.now() - HOUR;
        const grown = put(path('grown'), prompt('grown', 'one', at), at);
        put(path('other'), prompt('other', 'one', at), at);
        withAgent(path('lead'), 'lead', at);
        const { scan } = thread(ask);
        scan();
        const first = cacheStamps(cache);
        expect(Object.keys(first)).toHaveLength(5);
        appendFileSync(grown, answer('more', Date.now()));
        scan();
        expect(moved(first, cacheStamps(cache))).toEqual([cachedName(grown)]);
        expect(cachedFiles(cache).get(grown)?.entry.size).toBe(readFileSync(grown).length);
    });

    it('are none when nothing changed, with a subagent whose last line is half written', () => {
        const { ask, cache, path } = store();
        const at = Date.now() - HOUR;
        put(path('kept'), prompt('kept', 'one', at), at);
        const own = withAgent(path('lead'), 'lead', at);
        appendFileSync(own, spent('m2', at).slice(0, 60));
        const { scan } = thread(ask);
        scan();
        const first = cacheStamps(cache);
        expect(Object.keys(first)).toHaveLength(4);
        scan();
        expect(cacheStamps(cache)).toEqual(first);
    });

    it("are the subagent's own when its transcript grew and its session's did not", () => {
        const { ask, cache, path } = store();
        const at = Date.now() - HOUR;
        put(path('other'), prompt('other', 'one', at), at);
        const own = withAgent(path('lead'), 'lead', at);
        const { scan } = thread(ask);
        scan();
        const first = cacheStamps(cache);
        appendFileSync(own, spent('m2', Date.now()));
        scan();
        expect(moved(first, cacheStamps(cache))).toEqual([cachedName(own)]);
        expect(cachedFiles(cache).get(own)?.entry.usage.tokens).toBe(600);
    });
});

describe('a new thread over the cache', () => {
    it('answers each session from its entry, and reads one that grew from its offset', () => {
        const { ask, cache, path } = store();
        const at = Date.now() - HOUR;
        const kept = put(path('kept'), prompt('kept', 'of the transcript', at), at);
        const grown = put(path('grown'), prompt('grown', 'of the transcript', at), at);
        thread(ask).scan();
        for (const one of [kept, grown]) {
            plantCached(cache, one, ({ entry }) => {
                entry.acc.firstPrompt = 'planted';
                entry.acc.prompts = 41;
            });
        }
        appendFileSync(grown, prompt('grown', 'of today', Date.now()));
        const again = thread(ask).scan().records;
        const read = again.map((one) => [one.id, one.title, one.prompts]);
        expect(read.sort()).toEqual([
            ['grown', 'planted', 42],
            ['kept', 'planted', 41]
        ]);
    });

    it('answers two transcripts of one name, and one of a long path, each from its own entry', () => {
        const { ask, cache, path } = store();
        const at = Date.now() - HOUR;
        const folder = `with a space \u00e9 ${'d'.repeat(120)}`;
        const paths = [
            path('same', 'one'),
            path('same', 'two'),
            path(`${'l'.repeat(120)} \u00e9`, folder)
        ];
        expect(paths[2].length).toBeGreaterThan(255);
        for (const one of paths) put(one, prompt('same', 'of the transcript', at), at);
        thread(ask).scan();
        paths.forEach((one, index) => plantTitle(cache, one, `planted ${String(index)}`));
        const again = thread(ask).scan().records;
        const titles = paths.map((one) => again.find((record) => record.path === one)?.title);
        expect(titles).toEqual(['planted 0', 'planted 1', 'planted 2']);
    });

    it("reads an entry of another reader's version again, and as far back as the reach", async () => {
        const { ask, cache, path } = store();
        const at = Date.now() - HOUR;
        const recent = put(path('new'), prompt('new', 'of new', at), at);
        const old = put(path('old'), prompt('old', 'of old', at - 5 * DAY), at - 5 * DAY);
        const first = thread(ask);
        first.scan();
        await first.passed();
        for (const one of [recent, old]) {
            plantTitle(cache, one, 'planted');
            plantCached(cache, one, (file) => {
                file.version = 'another reader';
            });
        }
        const again = thread({ ...ask, reach: undefined });
        expect(again.scan().reach).toEqual({ claude: 0, codex: null, archived: false });
        await again.passed();
        expect(again.titles()).toEqual({ new: 'of new', old: 'of old' });
    });
});

/** What spoils the file of an entry, given its path and what it holds. */
const SPOILT: [string, (file: string, held: CachedFile) => void][] = [
    [
        'half a JSON text',
        (file) => {
            writeFileSync(file, readFileSync(file, 'utf8').slice(0, 200));
        }
    ],
    [
        'a field of the wrong type',
        (file, held) => {
            const entry = { ...held.entry, offset: 'far' };
            writeFileSync(file, JSON.stringify({ ...held, entry }));
        }
    ],
    [
        'a path that does not give its name',
        (file, held) => {
            const entry = { ...held.entry, path: '/elsewhere.jsonl' };
            writeFileSync(file, JSON.stringify({ ...held, entry }));
        }
    ]
];

describe("a damaged entry's file", () => {
    it.each(SPOILT)('with %s has its session read again, and no other', (_row, spoil) => {
        const { ask, cache, path } = store();
        const at = Date.now() - HOUR;
        const damaged = put(path('damaged'), prompt('damaged', 'of the transcript', at), at);
        const other = put(path('other'), prompt('other', 'of the transcript', at), at);
        thread(ask).scan();
        for (const one of [damaged, other]) plantTitle(cache, one, 'planted');
        const held = cachedFiles(cache).get(damaged);
        expect(held?.entry.acc.firstPrompt).toBe('planted');
        if (held !== undefined) spoil(join(cache, cachedName(damaged)), held);
        const again = thread(ask);
        again.scan();
        expect(again.titles()).toEqual({ damaged: 'of the transcript', other: 'planted' });
        expect(cachedFiles(cache).get(damaged)?.entry.acc.firstPrompt).toBe('of the transcript');
    });
});

describe('what another thread wrote since', () => {
    it('stands where it read further, and its wider reach stays', () => {
        const { ask, cache, path } = store();
        const at = Date.now() - HOUR;
        const lead = path('lead');
        const own = withAgent(lead, 'lead', at);
        const mine = thread({ ...ask, reach: undefined });
        mine.scan();
        appendFileSync(lead, answer('more', Date.now()) + answer('last', Date.now()).trimEnd());
        appendFileSync(own, spent('m2', Date.now()) + spent('m3', Date.now()).trimEnd());
        // The other thread read both transcripts to their end at a later last write, where this one
        // leaves the last line, which has no line feed yet.
        const later = Date.now() + HOUR;
        plantCached(cache, lead, ({ entry }) => {
            entry.size = readFileSync(lead).length;
            entry.offset = entry.size;
            entry.mtime = later;
            entry.acc.firstPrompt = 'planted';
        });
        plantCached(cache, own, ({ entry }) => {
            entry.stamp.mtime = later;
            entry.usage.offset = readFileSync(own).length;
            entry.usage.mtime = later;
            entry.usage.tokens = 4242;
        });
        plantReach(cache, { claude: 5, codex: 7, archived: true });
        mine.scan();
        const held = cachedFiles(cache);
        expect([
            held.get(lead)?.entry.acc.firstPrompt,
            held.get(own)?.entry.usage.tokens,
            cachedReach(cache)
        ]).toEqual(['planted', 4242, { claude: 5, codex: 7, archived: true }]);
    });

    it('does not stand where the transcript was cut since, a session or a subagent', () => {
        const { ask, cache, path } = store();
        const at = Date.now() - HOUR;
        const grown = put(path('grown'), prompt('grown', 'one', at), at);
        const lead = path('lead');
        const own = withAgent(lead, 'lead', at);
        const both = [grown, own];
        const short = both.map((one) => readFileSync(one, 'utf8'));
        const mine = thread(ask);
        const other = thread(ask);
        mine.scan();
        other.scan();
        /** Put these texts in both transcripts, last written `minutes` after their first write. */
        const set = (texts: string[], minutes: number): void => {
            both.forEach((one, index) => put(one, texts[index], at + minutes * 60e3));
        };
        set([short[0] + prompt('grown', 'two', at), short[1] + spent('m2', at)], 1);
        other.scan();
        set(short, 2);
        mine.scan();
        const lines = ['TWO', 'three', 'four'].map((text) => prompt('grown', text, at));
        const answers = ['M2', 'm3', 'm4'].map((id) => spent(id, at));
        set([short[0] + lines.join(''), short[1] + answers.join('')], 3);
        mine.scan();
        const again = thread(ask);
        again.scan();
        for (const one of [mine, again]) {
            expect(one.prompts(grown)).toEqual(['one', 'TWO', 'three', 'four']);
            expect(one.tokens(lead)).toBe(1200);
        }
        const held = cachedFiles(cache);
        expect(held.get(grown)?.entry.acc.prompts).toBe(4);
        expect(held.get(own)?.entry.usage.tokens).toBe(1200);
    });

    it('does not stand where the transcript is cut back to what this thread holds of it', () => {
        const { ask, cache, path } = store();
        const at = Date.now() - HOUR;
        const grown = put(path('grown'), prompt('grown', 'one', at), at);
        const short = readFileSync(grown, 'utf8');
        const mine = thread(ask);
        const other = thread(ask);
        mine.scan();
        other.scan();
        put(grown, short + prompt('grown', 'two', at), at + 60e3);
        other.scan();
        // The file is put back whole, its last write with it, so this scan reads nothing further.
        put(grown, short, at);
        mine.scan();
        expect(cachedFiles(cache).get(grown)?.entry.size).toBe(short.length);
        put(grown, short + prompt('grown', 'TWO', at) + prompt('grown', 'three', at), at + 120e3);
        const again = thread(ask);
        again.scan();
        expect(again.prompts(grown)).toEqual(['one', 'TWO', 'three']);
    });
});

describe('the entry of a transcript that is gone', () => {
    it('is removed at the next save, held or of another version, and the others stay', () => {
        const { ask, cache, path } = store();
        const at = Date.now() - HOUR;
        const kept = put(path('kept'), prompt('kept', 'one', at), at);
        const gone = put(path('gone'), prompt('gone', 'one', at), at);
        const other = put(path('other'), prompt('other', 'one', at), at);
        const lead = path('lead');
        const own = withAgent(lead, 'lead', at);
        const mine = thread(ask);
        mine.scan();
        plantCached(cache, other, (file) => {
            file.version = 'another reader';
        });
        const names = (): string[] => Object.keys(cacheStamps(cache)).sort();
        const those = (paths: string[]): string[] => [...paths.map(cachedName), REACH_FILE].sort();
        expect(names()).toEqual(those([kept, gone, other, lead, own]));
        // The scan asks for the subagent's transcript, so its entry is let go ahead of the save.
        for (const one of [gone, own]) rmSync(one);
        mine.scan();
        expect(names()).toEqual(those([kept, other, lead]));
        // This thread scans a store with none of these transcripts, so it holds the entry of
        // another version by its file alone.
        const elsewhere = thread({ ...ask, stores: store().ask.stores });
        elsewhere.scan();
        rmSync(other);
        elsewhere.scan();
        expect(names()).toEqual(those([kept, lead]));
    });
});
