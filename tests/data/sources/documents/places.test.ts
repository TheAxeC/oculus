// Layer 1, data tests. The places of one project (data/sources/documents/places.ts): its code
// folder, its deck folder and each `project_docs` document, each the project's own `paths.<key>`
// when the manifest sets one that reads, else the hub's value (G159). One row per input that gives
// a different outcome: the places answered and the problems found, as key and kind. A refused
// value or key is a problem and is not read, and the findings the build makes of the problems name
// the manifest's file and the key. A `project_docs` row whose label is a key of `paths` of its own
// is a finding of the hub's config, and is not read.

import { mkdirSync, symlinkSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect } from 'vitest';
import { manuscriptFolder } from '../../../../src/lib/data/prose/latex.ts';
import { engineDir, loadConfig, textCatalog } from '../../../../src/lib/data/sources/config.ts';
import { hubRowFindings } from '../../../../src/lib/data/sources/config/catalogs.ts';
import { projectDocList } from '../../../../src/lib/data/sources/config/settings/hub-rows.ts';
import type { SettingProblem } from '../../../../src/lib/data/sources/config/settings/reader.ts';
import {
    projectPlaces,
    withPlaces,
    type HubPlaces
} from '../../../../src/lib/data/sources/documents/places.ts';
import { it, scratchDir, test } from '../../../fixtures/scratch.ts';

const SHIPPED = loadConfig(engineDir()).config;

/** The hub's places every row is read against, the shipped documents with names of their own. */
const HUB: HubPlaces = {
    codeDir: 'code',
    deckDir: 'present',
    docs: [
        { name: 'README.md', label: 'README' },
        { name: 'code/README.md', label: 'CODE' },
        { name: 'manuscript/main.pdf', label: 'PDF' },
        { name: 'manuscript/main.tex', label: 'TEX' }
    ]
};

let dir = '';
let project = '';

test.beforeAll(() => {
    dir = scratchDir('oculus-places-test-');
    project = join(dir, 'hub', 'projects', 'alpha');
    mkdirSync(join(project, 'src'), { recursive: true });
    mkdirSync(join(dir, 'elsewhere'), { recursive: true });
    symlinkSync(join(dir, 'elsewhere'), join(project, 'away'));
    mkdirSync(join(dir, 'hub', 'projects', 'alpha', 'kept'), { recursive: true });
    symlinkSync(join(project, 'kept'), join(project, 'near'));
});

/** The name each document label reads for the project. */
function namesOf(docs: readonly { name: string; label: string }[]): Record<string, string> {
    return Object.fromEntries(docs.map((doc) => [doc.label, doc.name]));
}

const HUB_NAMES = namesOf(HUB.docs);

describe('the places of a project (G159)', () => {
    it.each([
        {
            input: 'no paths',
            paths: undefined,
            code: 'code',
            deck: 'present',
            docs: {},
            problems: []
        },
        {
            input: 'paths.code_dir: src',
            paths: { code_dir: 'src' },
            code: 'src',
            deck: 'present',
            docs: { CODE: 'src/README.md' },
            problems: []
        },
        {
            input: 'paths.deck_dir: slides',
            paths: { deck_dir: 'slides' },
            code: 'code',
            deck: 'slides',
            docs: {},
            problems: []
        },
        {
            input: 'paths.TEX: manuscript/thesis.tex',
            paths: { TEX: 'manuscript/thesis.tex' },
            code: 'code',
            deck: 'present',
            docs: { TEX: 'manuscript/thesis.tex' },
            problems: []
        },
        {
            input: 'paths.code_dir: ../other',
            paths: { code_dir: '../other' },
            code: 'code',
            deck: 'present',
            docs: {},
            problems: ['paths.code_dir: outside']
        },
        {
            input: 'paths.code_dir: /abs',
            paths: { code_dir: '/abs' },
            code: 'code',
            deck: 'present',
            docs: {},
            problems: ['paths.code_dir: absolute']
        },
        {
            input: 'paths.code_dir as the empty text',
            paths: { code_dir: '' },
            code: 'code',
            deck: 'present',
            docs: {},
            problems: ['paths.code_dir: empty']
        },
        {
            input: 'paths.deck_dir as a number',
            paths: { deck_dir: 7 },
            code: 'code',
            deck: 'present',
            docs: {},
            problems: ['paths.deck_dir: not_text']
        },
        {
            input: 'paths.results_doc',
            paths: { results_doc: 'results.md' },
            code: 'code',
            deck: 'present',
            docs: {},
            problems: ['paths.results_doc: unknown']
        },
        {
            input: 'paths as a list',
            paths: ['a', 'b'],
            code: 'code',
            deck: 'present',
            docs: {},
            problems: ['paths: not_map']
        },
        {
            input: 'paths.code_dir: ./src/',
            paths: { code_dir: './src/' },
            code: 'src',
            deck: 'present',
            docs: { CODE: 'src/README.md' },
            problems: []
        },
        {
            input: 'paths.code_dir naming a link that points outside the project',
            paths: { code_dir: 'away' },
            code: 'code',
            deck: 'present',
            docs: {},
            problems: ['paths.code_dir: outside']
        },
        {
            input: 'paths.code_dir naming a link that points inside the project',
            paths: { code_dir: 'near' },
            code: 'near',
            deck: 'present',
            docs: { CODE: 'near/README.md' },
            problems: []
        },
        {
            input: 'paths.cluster',
            paths: { cluster: '~/projects/alpha' },
            code: 'code',
            deck: 'present',
            docs: {},
            problems: []
        },
        {
            input: 'paths.CODE beside paths.code_dir',
            paths: { CODE: 'docs/CODE.md', code_dir: 'src' },
            code: 'src',
            deck: 'present',
            docs: { CODE: 'docs/CODE.md' },
            problems: []
        }
    ])('$input', ({ paths, code, deck, docs, problems }) => {
        const read = projectPlaces(project, paths, HUB);
        expect(read.places.codeDir).toBe(code);
        expect(read.places.deckDir).toBe(deck);
        expect(namesOf(read.places.docs)).toEqual({ ...HUB_NAMES, ...docs });
        expect(read.problems.map((one) => `${one.key}: ${one.kind}`)).toEqual(problems);
    });

    it('gives the LaTeX main folder of paths.TEX', () => {
        const read = projectPlaces(project, { TEX: 'manuscript/thesis.tex' }, HUB);
        expect(manuscriptFolder(read.places.docs)).toBe('manuscript');
    });

    it("words each problem as a finding of the manifest's file naming the key", () => {
        const file = join(project, 'project.yml');
        const manifest = {
            id: 'alpha',
            file,
            folder: 'projects/alpha',
            paths: { code_dir: '../other', results_doc: 'r.md' }
        };
        const placed = withPlaces(join(dir, 'hub'), [manifest], HUB, textCatalog(SHIPPED));
        const found = placed.findings;
        expect(found.map((one) => [one.file, one.key])).toEqual([
            [file, 'paths.code_dir'],
            [file, 'paths.results_doc']
        ]);
        expect(found.every((one) => one.message.includes(one.key))).toBe(true);
    });
});

describe('a project_docs label that is a key of paths of its own (G159)', () => {
    it.each(['cluster', 'code_dir', 'deck_dir'])(
        '%s is a finding of the hub and not read',
        (label) => {
            const rows = [
                { name: 'README.md', label: 'README' },
                { name: 'notes.md', label }
            ];
            const problems: SettingProblem[] = [];
            const read = projectDocList({ ...SHIPPED, project_docs: rows }, problems);
            expect(read).toEqual([{ name: 'README.md', label: 'README' }]);
            expect(problems.map((one) => [one.key, one.where])).toEqual([
                ['project_docs', 'reserved']
            ]);
            const found = hubRowFindings({ ...SHIPPED, project_docs: rows }, 'config.yml');
            expect(found.map((one) => one.key)).toEqual(['project_docs']);
            expect(found[0].message).toContain(label);
        }
    );
});
