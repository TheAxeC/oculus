// Layer 1, data tests. The rail list of config/defaults/layout.yml over values of the wrong type
// at every place the readers look. Findings are compared whole, in order.

import { describe, expect, it } from 'vitest';
import {
    boardsGroup,
    railFindings,
    readRail,
    unplacedGroup
} from '../../../../src/lib/data/sources/config/rail.ts';
import { engineDir, loadConfig, textCatalog } from '../../../../src/lib/data/sources/config.ts';

const CATALOG = textCatalog(loadConfig(engineDir()).config);

/** Every kind of row the rule refuses, then two good ones, a repeat, and an unknown glyph. */
const ROWS = [
    3,
    null,
    [],
    { label: 3, glyph: 'g', page: 'p' },
    { label: ' ', glyph: 'g', page: 'p' },
    { label: 'L', glyph: 3, page: 'p' },
    { label: 'L', glyph: 'g', page: 3 },
    { label: 'L', glyph: 'g', page: 'zz' },
    { label: 'A', glyph: 'g', page: 'a' },
    { label: 'A2', glyph: 'g', page: 'a' },
    { label: 'B', glyph: 'nope', page: 'b' },
    { label: 'B', glyph: 'g', page: 'b', unplaced_collections: true, project_boards: true }
];

describe('railFindings', () => {
    const find = (config: Record<string, unknown>) =>
        railFindings(config, () => 'layout.yml', CATALOG);
    const at = (key: string, message: string) => ({ file: 'layout.yml', key, message });

    it('words each problem of the list against the arrangements and glyphs it holds', () => {
        const found = find({ rail: ROWS, arrangements: { a: 1, b: 1 }, glyphs: { g: 'x' } });
        const shape = 'button not a map of label, glyph and page';
        expect(found).toStrictEqual([
            at('rail[0]', shape),
            at('rail[1]', shape),
            at('rail[2]', shape),
            at('rail[3]', 'p: no label'),
            at('rail[4]', 'p: no label'),
            at('rail[5]', 'p: no glyph'),
            at('rail[6]', 'button has no page'),
            at('rail[7]', 'zz: unknown page'),
            at('rail[9]', 'a named twice'),
            at('rail[10]', 'b: unknown glyph')
        ]);
    });

    it('words a chord or group glyph it does not use, and keeps the button with the rest', () => {
        const rows = [
            { label: 'A', glyph: 'g', page: 'a', chord: 'ab', group_glyph: 'nope' },
            { label: 'B', glyph: 'g', page: 'b', chord: 3, group_glyph: 3 },
            { label: 'C', glyph: 'g', page: 'c', chord: 'C', group_glyph: '' },
            { label: 'D', glyph: 'g', page: 'd', chord: 'd', group_glyph: 'g' },
            { label: 'E', glyph: 'g', page: 'e', chord: '' }
        ];
        const config = {
            rail: [
                ...rows.slice(0, 4),
                { ...rows[4], unplaced_collections: true, project_boards: true }
            ],
            arrangements: { a: 1, b: 1, c: 1, d: 1, e: 1 }
        };
        const chord = (page: string) => `${page}: chord not one lowercase letter`;
        const glyph = (page: string) => `${page}: unknown group glyph`;
        expect(find({ ...config, glyphs: { g: 'x' } })).toStrictEqual([
            at('rail[0]', chord('a')),
            at('rail[0]', glyph('a')),
            at('rail[1]', chord('b')),
            at('rail[1]', glyph('b')),
            at('rail[2]', chord('c'))
        ]);
        const read = readRail(rows, ['a', 'b', 'c', 'd', 'e'], ['g']);
        expect(read.entries.map((one) => [one.page, one.chord, one.group_glyph])).toEqual([
            ['a', '', ''],
            ['b', '', ''],
            ['c', '', ''],
            ['d', 'd', 'g'],
            ['e', '', '']
        ]);
    });

    it('words a rail with no entry flagged unplaced_collections, and reads no group from it', () => {
        const rows = [
            { label: 'A', glyph: 'g', page: 'a', project_boards: true },
            { label: 'B', glyph: 'g', page: 'b', unplaced_collections: false }
        ];
        const config = { rail: rows, arrangements: { a: 1, b: 1 }, glyphs: { g: 'x' } };
        expect(find(config)).toStrictEqual([at('rail', 'no button has unplaced_collections')]);
        expect(unplacedGroup(config)).toBe(null);
    });

    it('words a rail with two entries flagged, and reads the first', () => {
        const rows = [
            { label: 'A', glyph: 'g', page: 'a', unplaced_collections: true },
            { label: 'B', glyph: 'g', page: 'b', project_boards: true },
            { label: 'C', glyph: 'g', page: 'c', unplaced_collections: true }
        ];
        const config = { rail: rows, arrangements: { a: 1, b: 1, c: 1 }, glyphs: { g: 'x' } };
        expect(find(config)).toStrictEqual([at('rail', 'c and a both have unplaced_collections')]);
        expect(unplacedGroup(config)).toBe('a');
    });

    it('words a flag that is not true or false, and keeps the button without it', () => {
        const rows = [
            { label: 'A', glyph: 'g', page: 'a', unplaced_collections: 'yes' },
            { label: 'B', glyph: 'g', page: 'b', unplaced_collections: true, project_boards: true }
        ];
        const config = { rail: rows, arrangements: { a: 1, b: 1 }, glyphs: { g: 'x' } };
        expect(find(config)).toStrictEqual([
            at('rail[0]', 'a: unplaced_collections not true or false')
        ]);
        expect(unplacedGroup(config)).toBe('b');
    });

    it("reads Oculus's rail as one flagged entry, Registries, with no finding", () => {
        const own = loadConfig(engineDir()).config;
        expect(find(own)).toStrictEqual([]);
        expect(unplacedGroup(own)).toBe('registries');
    });

    it("case 4: reads Oculus's rail as one entry carrying project_boards, Projects", () => {
        expect(boardsGroup(loadConfig(engineDir()).config)).toBe('projects');
    });

    it('case 4: words a rail with no entry carrying project_boards, and reads no group from it', () => {
        const rows = [
            { label: 'A', glyph: 'g', page: 'a', unplaced_collections: true },
            { label: 'B', glyph: 'g', page: 'b', project_boards: false }
        ];
        const config = { rail: rows, arrangements: { a: 1, b: 1 }, glyphs: { g: 'x' } };
        expect(find(config)).toStrictEqual([at('rail', 'no button has project_boards')]);
        expect(boardsGroup(config)).toBe(null);
    });

    it('case 4: words a rail with two entries carrying project_boards, and reads the first', () => {
        const rows = [
            { label: 'A', glyph: 'g', page: 'a', project_boards: true },
            { label: 'B', glyph: 'g', page: 'b', unplaced_collections: true },
            { label: 'C', glyph: 'g', page: 'c', project_boards: true }
        ];
        const config = { rail: rows, arrangements: { a: 1, b: 1, c: 1 }, glyphs: { g: 'x' } };
        expect(find(config)).toStrictEqual([at('rail', 'c and a both have project_boards')]);
        expect(boardsGroup(config)).toBe('a');
    });

    it('words a project_boards that is not true or false, and keeps the button without it', () => {
        const rows = [
            { label: 'A', glyph: 'g', page: 'a', project_boards: 'yes' },
            { label: 'B', glyph: 'g', page: 'b', unplaced_collections: true, project_boards: true }
        ];
        const config = { rail: rows, arrangements: { a: 1, b: 1 }, glyphs: { g: 'x' } };
        expect(find(config)).toStrictEqual([at('rail[0]', 'a: project_boards not true or false')]);
        expect(boardsGroup(config)).toBe('b');
        expect(readRail(rows, ['a', 'b']).entries.map((one) => one.page)).toEqual(['a', 'b']);
    });
});
