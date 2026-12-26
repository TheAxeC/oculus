// Layer 1, data tests. The `boards` map of config/defaults/layout.yml and the `categories` list of
// config/catalogs/vocab.yml as the config check reads them: the shipped map and list give no
// finding, and each malformed form gives one finding naming the board, the category, the field, the
// block or the record. A board's words are those of any hub of the workspace. The `categories` rows
// a hub other than the primary writes in its settings file are checked against that hub's merged
// config, each finding naming that file, and a hub that writes none gets no category finding. A
// hub's `deck_order`, the primary's and another's alike, is a list of keys of that hub's merged
// `categories:`: a key no row holds is a finding naming the hub's file and is not read, and a list
// of the wrong kind or naming a key twice is a finding and Oculus's list stands. Findings are
// compared whole, in order.
// @module-tag slow: its slowest case takes 585 ms in a run of its own, and its cases time out under
// the load of a full run.

import { join } from 'node:path';
import { describe, expect } from 'vitest';
import { readOtherHub } from '../../../../src/lib/data/index.ts';
import { HUB_FILE } from '../../../../src/lib/data/helpers/hub-names.ts';
import { engineDir, loadConfig, textCatalog } from '../../../../src/lib/data/sources/config.ts';
import {
    boardsFindings,
    categoriesFindings
} from '../../../../src/lib/data/sources/config/sections/boards.ts';
import { categoriesOf, categoryOf } from '../../../../src/lib/data/shapes/boards/categories.ts';
import { it, plantScratch } from '../../../fixtures/scratch.ts';

const SHIPPED = loadConfig(engineDir()).config;
const CATALOG = textCatalog(SHIPPED);

/** The name and the glyph of a board's view, which every board names. */
const WORDS = { label: 'Theses', glyph: 'book' };

/** The findings over the shipped config with `boards` replaced, each as its key and sentence. */
function saidOf(boards: unknown): string[] {
    return boardsFindings({ ...SHIPPED, boards }, () => 'layout.yml', CATALOG).map(
        (one) => `${one.key}: ${one.message}`
    );
}

/**
 * The findings of `saidOf` with every board that is a map given WORDS first, so a row shows the
 * findings of its own fields alone.
 */
function said(boards: unknown): string[] {
    if (boards === null || typeof boards !== 'object' || Array.isArray(boards)) {
        return saidOf(boards);
    }
    const rows = Object.entries(boards as Record<string, unknown>);
    const named = rows.map(([key, row]): [string, unknown] => [
        key,
        row !== null && typeof row === 'object' && !Array.isArray(row) ? { ...WORDS, ...row } : row
    ]);
    return saidOf(Object.fromEntries(named));
}

/** The shipped config as another hub's settings leave it, with one word of its own in each list. */
const LAB = {
    ...SHIPPED,
    tiers: { ...(SHIPPED.tiers as object), games: { label: 'Games' } },
    roles: [...(SHIPPED.roles as unknown[]), { key: 'player', label: 'Player', field: 'players' }],
    stages: { ...(SHIPPED.stages as object), playing: { label: 'playing', played: true } },
    chips: { ...(SHIPPED.chips as object), coop: { label: 'co-op', shared: true } },
    forms: { ...(SHIPPED.forms as object), board: { label: 'board' } }
};

describe('boardsFindings', () => {
    it.each([
        ['tier', { tier: 'games' }, 'tier', 'tiers'],
        ['tier in a list', { tier: ['research', 'games'] }, 'tier', 'tiers'],
        ['role', { role: 'player' }, 'role', 'roles'],
        ['stage', { stages: { words: ['playing'] } }, 'stages.words', 'project_stages'],
        ['stage flag', { stages: { flags: ['played'] } }, 'stages.flags', 'stage_flags'],
        ['chip', { chips: { not_words: ['coop'] } }, 'chips.not_words', 'status_chips'],
        ['chip flag', { chips: { not_flags: ['shared'] } }, 'chips.not_flags', 'chip_flags'],
        ['form', { forms: { words: ['board'] } }, 'forms.words', 'project_forms']
    ])("takes another hub's %s, and refuses one no hub has", (_, row, field, source) => {
        const boards = { games: { ...WORDS, ...row } };
        const found = (others: Record<string, unknown>[]): string[] =>
            boardsFindings({ ...SHIPPED, boards }, () => 'layout.yml', CATALOG, others).map(
                (one) => `${one.key}: ${one.message}`
            );
        const at = `boards.games.${field}`;
        expect(found([LAB])).toEqual([]);
        expect(found([SHIPPED])).toEqual([`${at}: ${at} must be an item of ${source}`]);
    });

    it('reads the shipped boards with no finding', () => {
        expect(boardsFindings(SHIPPED, () => 'layout.yml', CATALOG)).toEqual([]);
    });

    it.each([
        [3, ['boards: boards not a map']],
        [{ projects: 3 }, ['boards.projects: boards.projects not a map']],
        [
            { projects: { tier: 'nosuch' } },
            ['boards.projects.tier: boards.projects.tier must be an item of tiers']
        ],
        [
            { projects: { width: 3 } },
            ['boards.projects.width: unknown field boards.projects.width']
        ],
        [
            { projects: { columns: 'title' } },
            ['boards.projects.columns: boards.projects.columns must be a list of maps']
        ],
        [
            { projects: { columns: [{ label: 'Project' }] } },
            ['boards.projects.columns[0]: boards.projects.columns[0] not a map']
        ],
        [
            { projects: { stages: { words: ['nonsense'] } } },
            [
                'boards.projects.stages.words: boards.projects.stages.words must be an item of project_stages'
            ]
        ],
        [
            { projects: { stages: { flags: ['nonsense'] } } },
            [
                'boards.projects.stages.flags: boards.projects.stages.flags must be an item of stage_flags'
            ]
        ],
        [
            { projects: { stages: { some: ['nascent'] } } },
            ['boards.projects.stages.some: boards.projects.stages.some must be one of its choices']
        ],
        [
            { projects: { stages: ['nascent'] } },
            ['boards.projects.stages: boards.projects.stages must be a map']
        ],
        [
            { projects: { forms: { flags: ['terminal'] } } },
            ['boards.projects.forms.flags: boards.projects.forms.flags must be one of its choices']
        ],
        [
            { projects: { chips: { not_words: ['nosuch'] } } },
            [
                'boards.projects.chips.not_words: boards.projects.chips.not_words must be an item of status_chips'
            ]
        ],
        [
            { projects: { role: ['lead', 'nosuch'] } },
            ['boards.projects.role: boards.projects.role must be an item of roles']
        ],
        [{ projects: { tier: ['research', 'personal'], role: 'lead' } }, []],
        [
            { projects: { match: { nosuch: ['ecg'] } } },
            [
                'boards.projects.match.nosuch: boards.projects.match.nosuch must be one of its choices'
            ]
        ],
        [
            { projects: { match: { domain: 'ecg' } } },
            ['boards.projects.match.domain: boards.projects.match.domain must be a list of texts']
        ],
        [
            { projects: { cards: 'stack' } },
            ['boards.projects.cards: boards.projects.cards must be one of its choices']
        ],
        [
            { projects: { label_mode: 'long' } },
            ['boards.projects.label_mode: boards.projects.label_mode must be one of its choices']
        ]
    ])('words the boards %j', (boards, expected) => {
        expect(said(boards)).toEqual(expected);
    });

    it.each([
        [
            'case 3: a board naming no label',
            { theses: { tier: 'research', glyph: 'book' } },
            ['boards.theses.label: board theses: no label']
        ],
        [
            'a board naming no glyph',
            { theses: { tier: 'research', label: 'Theses' } },
            ['boards.theses.glyph: board theses: no glyph']
        ],
        [
            'a board naming a glyph the vocabulary lacks',
            { theses: { tier: 'research', label: 'Theses', glyph: 'nosuch' } },
            ['boards.theses.glyph: boards.theses.glyph must be a glyph name']
        ]
    ])('words %s', (_, boards, expected) => {
        expect(saidOf(boards)).toEqual(expected);
    });

    it('gives no finding for a board keyed as a view id, which the page reports', () => {
        expect(saidOf({ focus: { ...WORDS, tier: 'research' } })).toEqual([]);
    });
});

/** The shipped `categories` with rows added after them. */
function withRows(...rows: unknown[]): Record<string, unknown> {
    return { ...SHIPPED, categories: [...(SHIPPED.categories as unknown[]), ...rows] };
}

/** The findings over a config, each as its key and sentence. */
function categoriesSaid(config: Record<string, unknown>): string[] {
    return categoriesFindings(config, () => 'vocab.yml', CATALOG).map(
        (one) => `${one.key}: ${one.message}`
    );
}

describe('categoriesFindings', () => {
    it('reads the shipped categories with no finding', () => {
        expect(categoriesSaid(SHIPPED)).toEqual([]);
    });

    it('reads a row added after dead-ends with no finding, the first row still holding a project', () => {
        const config = withRows({
            key: 'x',
            label: { other: 'x' },
            color: '#16a34a',
            stages: { words: ['building'] }
        });
        expect(categoriesSaid(config)).toEqual([]);
        expect(categoryOf({ stage: 'building' }, categoriesOf(config), config)?.key).toBe(
            'in-flight'
        );
    });

    it.each([
        [
            [{ key: 'y', label: { other: 'y' }, forms: { words: ['poster'] } }],
            ['categories[8]: categories[8]: no color']
        ],
        [
            [{ key: 'y', label: { other: 'y' }, stages: { words: ['submitted'] } }],
            ['categories[8]: categories[8]: no color']
        ],
        [
            [{ key: 'y', color: '#9ca3af', stages: { words: ['nonsense'] } }],
            [
                'categories[8].stages.words: categories[8].stages.words must be an item of project_stages'
            ]
        ],
        [
            [{ key: 'idea', stages: { words: ['nascent'] } }],
            ['categories[8]: categories[8]: not a map with a new key']
        ],
        [
            [{ label: { other: 'z' }, color: '#9ca3af' }],
            ['categories[8]: categories[8]: not a map with a new key']
        ]
    ])('words the added rows %j', (rows, expected) => {
        expect(categoriesSaid(withRows(...rows))).toEqual(expected);
    });

    it('words a categories that is no list', () => {
        expect(categoriesSaid({ ...SHIPPED, categories: 3 })).toEqual([
            'categories: categories not a list of maps'
        ]);
    });
});

/** The settings file of a hub whose `categories:` holds the given rows, one flow map each. */
function rowsFile(...rows: string[]): string {
    return ['categories:', ...rows.map((row) => `  - ${row}`), ''].join('\n');
}

/** The stage word `drafting` a hub adds to Oculus's stages. */
const DRAFTING = ['stages:', "  drafting: { label: Drafting, color: '#16a34a' }"].join('\n');

describe('the category rows of a hub that is not the primary', () => {
    it.each([
        [
            'a stage word the hub does not hold',
            rowsFile(
                "{ key: x, label: { other: X }, color: '#16a34a', stages: { words: [nonsense] } }"
            ),
            [
                [
                    'categories[8].stages.words',
                    'categories[8].stages.words must be an item of project_stages'
                ]
            ]
        ],
        [
            'a row naming no color',
            rowsFile('{ key: x, label: { other: X }, stages: { words: [building] } }'),
            [['categories[8]', 'categories[8]: no color']]
        ],
        [
            'a form word the hub does not hold',
            rowsFile(
                "{ key: x, label: { other: X }, color: '#16a34a', forms: { words: [nonsense] } }"
            ),
            [
                [
                    'categories[8].forms.words',
                    'categories[8].forms.words must be an item of project_forms'
                ]
            ]
        ],
        ['no categories', `${DRAFTING}\n`, []],
        [
            'a row with no key',
            rowsFile("{ label: { other: X }, color: '#16a34a' }"),
            [
                ['categories.8.key', 'categories.8.key must be a text'],
                ['categories[8]', 'categories[8]: not a map with a new key']
            ]
        ],
        [
            'a row naming a stage word the hub adds',
            `${DRAFTING}\n${rowsFile("{ key: x, label: { other: X }, color: '#16a34a', stages: { words: [drafting] } }")}`,
            []
        ],
        [
            'a key in two rows',
            rowsFile(
                "{ key: x, label: { other: X }, color: '#16a34a' }",
                "{ key: x, label: { other: Y }, color: '#16a34a' }"
            ),
            [['categories', 'categories: x named twice']]
        ],
        [
            'a categories that is no list',
            'categories: 3\n',
            [['categories', 'categories must be a list']]
        ]
    ])('gives the findings of %s, each naming its settings file', (_, text, expected) => {
        const dir = plantScratch('oculus-category-rows-', { [HUB_FILE]: text });
        const read = readOtherHub(
            { key: 'lab', dir },
            loadConfig(engineDir(), { hub: dir, other: 'lab' })
        );
        const rows = read.findings.filter((one) => one.key.startsWith('categories'));
        const file = join(dir, HUB_FILE);
        expect(rows.map((one) => [one.file, one.key, one.message])).toEqual(
            expected.map(([key, message]) => [file, key, message])
        );
    });
});

/** Oculus's own deck order, which a hub's list of the wrong kind leaves standing. */
const SHIPPED_ORDER = SHIPPED.deck_order;

/** The finding that Oculus's deck order stands for a value of the wrong kind. */
const notAList = () => ['deck_order', 'deck_order must be a list'];

describe('the deck_order of the primary hub and of a hub that is not the primary', () => {
    it.each([
        [
            'a key no row of categories holds',
            'deck_order: [publications, nowhere]\n',
            ['publications'],
            [['deck_order.1', 'deck_order.1: no category nowhere']]
        ],
        [
            'a file setting only a key no row holds',
            'deck_order: [nowhere]\n',
            [],
            [['deck_order.0', 'deck_order.0: no category nowhere']]
        ],
        [
            'a key named twice',
            'deck_order: [idea, publications, idea]\n',
            SHIPPED_ORDER,
            [['deck_order.2', 'deck_order.2: idea named twice']]
        ],
        ['a text', 'deck_order: publications\n', SHIPPED_ORDER, [notAList()]],
        ['a map', 'deck_order: { publications: 1 }\n', SHIPPED_ORDER, [notAList()]],
        [
            'a list holding a map',
            'deck_order: [publications, { key: idea }]\n',
            SHIPPED_ORDER,
            [['deck_order.1', 'deck_order.1 must be a text']]
        ],
        [
            'a key of its own categories',
            'categories:\n  - { key: mine, color: "#16a34a" }\ndeck_order: [mine, idea]\n',
            ['mine', 'idea'],
            []
        ]
    ])(
        'gives the findings of %s, naming the settings file it is in',
        (_, text, order, expected) => {
            for (const other of [undefined, 'lab']) {
                const dir = plantScratch('oculus-deck-order-', { [HUB_FILE]: text });
                const loaded = loadConfig(engineDir(), { hub: dir, ...(other && { other }) });
                const found =
                    other === undefined
                        ? loaded.findings
                        : readOtherHub({ key: other, dir }, loaded).findings;
                const rows = found.filter((one) => one.key.startsWith('deck_order'));
                const file = join(dir, HUB_FILE);
                expect(
                    rows.map((one) => [one.file, one.key, one.message]),
                    other
                ).toEqual(expected.map(([key, message]) => [file, key, message]));
                expect(loaded.config.deck_order, other).toEqual(order);
            }
        }
    );
});
