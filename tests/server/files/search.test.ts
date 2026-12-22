// What server/files/search/search.ts does with a query and with a request for names: which roots it
// runs over, and which paths of a hub it gives ripgrep for the hub's notes folder, its `notes_dir`.

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect } from 'vitest';
import {
    runNames,
    runSearch,
    type RunOutcome
} from '../../../src/lib/server/files/search/search.ts';
import {
    ALL_ROOTS,
    NOTES_SCOPE,
    emptyQuery,
    type SearchQuery
} from '../../../src/lib/data/helpers/search/query.ts';
import type { Root } from '../../../src/lib/server/files/files.ts';
import { it, scratchDir } from '../../fixtures/scratch.ts';

const ROOTS: Root[] = [
    { key: 'hub', dir: '/hub' },
    { key: 'notes', dir: '/notes' }
];

/** What a names list of a case is given past its run and the folders it skips. */
const NAMES = { withheld: [] };

function query(changes: Partial<SearchQuery> = {}): SearchQuery {
    return { ...emptyQuery(), q: 'needle', ...changes };
}

/** A run that answers nothing at all, so the fold sees an empty stream. */
function quiet(): RunOutcome {
    return { code: 1, stderr: '', stopped: false };
}

describe('what the process is given', () => {
    it('refuses a root outside the served list before any process starts', async () => {
        let started = 0;
        // `:local`, the root of the editor's file routes, is no root a search serves.
        for (const root of ['elsewhere', ':local']) {
            const outcome = await runSearch(ROOTS, query({ root }), {
                run: () => {
                    started += 1;
                    return Promise.resolve(quiet());
                },
                skipFolders: []
            });
            expect(outcome, root).toEqual({ ok: false, refused: 'unknown_root' });
        }
        expect(started).toBe(0);
    });

    it('runs a pattern of 1500 characters, as it is', async () => {
        const q = 'n'.repeat(1500);
        const patterns: string[] = [];
        const outcome = await runSearch(ROOTS, query({ root: 'hub', q }), {
            run: (_dir, args) => {
                patterns.push(...args.filter((one) => one === q));
                return Promise.resolve(quiet());
            },
            skipFolders: []
        });
        expect([outcome.ok, patterns]).toEqual([true, [q]]);
    });

    it('hands ripgrep one negated glob per name search.skip_folders gives, in a search and a names list (G13)', async () => {
        const given: string[][] = [];
        const run = (_dir: string, args: string[]) => {
            given.push(args);
            return Promise.resolve(quiet());
        };
        const skipFolders = ['node_modules', 'build out'];
        await runSearch(ROOTS, query({ root: 'hub' }), { run, skipFolders });
        await runNames(ROOTS, 'hub', { run, skipFolders, ...NAMES });
        const globs = given.map((args) =>
            args.flatMap((one, at) => (args[at - 1] === '--glob' ? [one] : []))
        );
        // The names list also leaves out the copy an upload lands by (staged.ts `landStaged`).
        expect(globs).toEqual([
            ['!node_modules', '!build\\ out'],
            ['!node_modules', '!build\\ out', '!.oculus-landing-*']
        ]);
    });

    it('refuses a names list for a root outside the served list before any process starts', async () => {
        for (const root of ['elsewhere', '']) {
            let started = 0;
            const run = (): Promise<RunOutcome> => {
                started += 1;
                return Promise.resolve(quiet());
            };
            const outcome = await runNames(ROOTS, root, { run, skipFolders: [], ...NAMES });
            expect(outcome).toEqual({ ok: false, refused: 'unknown_root' });
            expect(started).toBe(0);
        }
    });
});

/** The paths each run was given: the arguments after the pattern. */
function pathsOf(given: string[][]): string[][] {
    return given.map((args) => args.slice(args.indexOf('--regexp') + 2));
}

/** A scratch hub whose notes folder, its `notes_dir`, is there. */
function hubWithNotes(notes: string): string {
    const hub = scratchDir('oculus-search-notes-');
    mkdirSync(join(hub, ...notes.split('/')), { recursive: true });
    return hub;
}

describe("the hub's notes folder a search reads, the hub's notes_dir", () => {
    it.each([
        ['a dot folder, named beside the root', '.lab/notes', ['.', './.lab/notes']],
        ['no dot folder, read with the root', 'journal', ['.']]
    ])('searches a whole hub whose notes folder is in %s (G13)', async (_name, notes, paths) => {
        const given: string[][] = [];
        const run = (_dir: string, args: string[]) => {
            given.push(args);
            return Promise.resolve(quiet());
        };
        const roots: Root[] = [
            { key: 'hub', dir: hubWithNotes(notes), hubs: [''], notes: [notes] }
        ];
        await runSearch(roots, query({ root: 'hub' }), { run, skipFolders: [] });
        expect(pathsOf(given)).toEqual([paths]);
    });

    it('searches the notes folder each hub names for the notes of every root, and no root that is no hub (G13)', async () => {
        const given: string[][] = [];
        const dirs: string[] = [];
        const run = (dir: string, args: string[]) => {
            dirs.push(dir);
            given.push(args);
            return Promise.resolve(quiet());
        };
        const lab = hubWithNotes('.lab/notes');
        const journal = hubWithNotes('journal');
        const roots: Root[] = [
            { key: 'lab', dir: lab, hubs: [''], notes: ['.lab/notes'] },
            { key: 'plain', dir: scratchDir('oculus-search-plain-') },
            { key: 'journal', dir: journal, hubs: [''], notes: ['journal'] }
        ];
        const all = query({ root: ALL_ROOTS, under: NOTES_SCOPE });
        await runSearch(roots, all, { run, skipFolders: [] });
        expect(dirs).toEqual([lab, journal]);
        expect(pathsOf(given)).toEqual([['./.lab/notes'], ['./journal']]);
    });
});

describe('the files a search reads', () => {
    it(
        'finds a hit in a file of three megabytes, which ripgrep is given no size to skip',
        { tags: ['slow'] },
        async () => {
            const dir = scratchDir('oculus-search-large-');
            const filler = 'a quiet line of words\n'.repeat(Math.ceil((3 * 1024 * 1024) / 22));
            writeFileSync(join(dir, 'large.txt'), `${filler}the needle at the end\n`);
            const roots: Root[] = [{ key: 'big', dir }];
            const found = await runSearch(roots, query({ root: 'big' }), { skipFolders: [] });
            expect(found.ok && found.answer.files.map((one) => one.path)).toEqual(['large.txt']);
        }
    );
});

describe('the names a list answers', () => {
    it('leaves out the copy an upload lands by, at any depth, and keeps every other dotfile', async () => {
        const dir = scratchDir('oculus-search-landing-');
        mkdirSync(join(dir, 'sub'));
        const copy = '.oculus-landing-0b4d6a52-61f4-4d6c-9a43-5a1e6c2f7d14';
        for (const path of ['a.txt', '.env', copy, `sub/${copy}`])
            writeFileSync(join(dir, path), 'x');
        const names: string[] = [];
        const roots: Root[] = [{ key: 'own', dir }];
        await runNames(roots, 'own', {
            skipFolders: [],
            ...NAMES,
            onNames: (_root, paths) => names.push(...paths)
        });
        expect(names.sort()).toEqual(['.env', 'a.txt']);
    });
});
