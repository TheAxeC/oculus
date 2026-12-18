// Layer 1, data tests, under G168. The fields a hub's projects file adds to the project form under
// its `schema:`, read and checked as every collection file's `schema:` is (`mergedSchemaRows` and
// the schema run): each row's field is drawn in the form of that hub's projects after oculus's
// fields of its section, and is a known key of that hub's project.yml files and of no other hub's;
// a row restating a shipped field or an earlier row is a finding on the projects file and is left
// out; a type no widget is, a key a row may not hold (`from`) and a `foreign_key` naming no
// collection or list are the findings any collection file's row gets. Every case plants a hub in
// a scratch directory.

import { join } from 'node:path';
import { describe, expect } from 'vitest';
import { portfolioConfigFrom } from '../../../../src/lib/data/index.ts';
import { HUB_FILE } from '../../../../src/lib/data/helpers/hub-names.ts';
import { engineDir, loadConfig } from '../../../../src/lib/data/sources/config.ts';
import { projectFields } from '../../../../src/lib/data/sources/records/hub.ts';
import {
    PROJECT_FIELDS_KEY,
    projectSchemaRows
} from '../../../../src/lib/data/shapes/vocab-keys.ts';
import { SCHEMA_WIDGETS } from '../../../../src/lib/data/shapes/catalog-files/manifest.ts';
import { formFields } from '../../../../src/lib/state/forms/schema.ts';
import { buildOneHub } from '../../../fixtures/hubs/hub-build.ts';
import { it, plantScratch } from '../../../fixtures/scratch.ts';

/** oculus's own merged values, with no hub. */
const OCULUS = loadConfig(engineDir()).config;

/** The projects file of a hub, at the path oculus's collections list gives it. */
const PROJECTS_FILE = '.oculus/data/projects/projects.yml';

/** A text field `grant_id` added to the Core section. */
const GRANT =
    '  - { field: grant_id, label: Grant, type: text, section: Core, help: "The grant number." }';

/** The widgets a schema row may name, as the finding on a type no widget is lists them: ten. */
const WIDGETS = `${SCHEMA_WIDGETS.slice(0, 10).join(', ')}, ...`;

/** The finding on a row whose foreign_key names no collection, projects or vocab list. */
const named = (field: string, list: string): string =>
    `schema.${field} | the field ${field} names ${list} as its foreign_key, which is no collection of the hub, projects or vocab list, so it offers no choices`;

/** The projects file holding the schema rows `rows` and no project. */
function projectsFile(rows: readonly string[]): string {
    const schema = rows.length === 0 ? 'schema: []' : `schema:\n${rows.join('\n')}`;
    return `title: Projects\n${schema}\nentries: []\n`;
}

/** A hub holding the projects file of `rows`, with the settings file `settings` when given. */
function plantedHub(rows: readonly string[], more: Record<string, string> = {}): string {
    return plantScratch('oculus-project-fields-', { [PROJECTS_FILE]: projectsFile(rows), ...more });
}

/** The settings of the hub at `hub`, as the build reads them. */
function configOf(hub: string): ReturnType<typeof portfolioConfigFrom> {
    const read = loadConfig(engineDir(), { hub });
    return portfolioConfigFrom(read.config, read.from);
}

/**
 * The fields the form of a planted hub's projects draws beyond oculus's, in the form's order, the
 * rows of its projects file as written, and the findings on that file as `key | message`.
 */
function rowsOf(
    rows: readonly string[],
    settings?: string
): { hub: string; taken: string[]; said: string[]; kept: unknown[] } {
    const hub = plantedHub(rows, settings === undefined ? {} : { [HUB_FILE]: settings });
    const config = configOf(hub);
    const kept = projectFields(hub, config);
    const file = join(hub, PROJECTS_FILE);
    const findings = buildOneHub(hub, config).snapshot.findings.filter((one) => one.file === file);
    const own = new Set(formFields(OCULUS).map((field) => field.field));
    const drawn = formFields(OCULUS, { [PROJECT_FIELDS_KEY]: kept }).map((field) => field.field);
    return {
        hub,
        taken: drawn.filter((field) => !own.has(field)),
        said: findings.map((one) => `${one.key} | ${one.message}`),
        kept
    };
}

/** The findings on the key `key` of the project `x` of a hub whose projects file holds `rows`. */
function manifestSaid(rows: readonly string[], manifest: string, key: string): string[] {
    const hub = plantedHub(rows, { 'projects/ideas/x/project.yml': manifest });
    const { snapshot } = buildOneHub(hub, configOf(hub));
    const file = join(hub, 'projects/ideas/x/project.yml');
    return snapshot.findings
        .filter((one) => one.file === file && one.key.startsWith(key))
        .map((one) => `${one.key} | ${one.message}`);
}

describe("the fields a hub's projects file adds to the project form (G168)", () => {
    it("draws the added field after oculus's fields of its section in that hub's form only", () => {
        const read = rowsOf([GRANT]);
        expect(read.said).toEqual([]);
        const own = formFields(OCULUS);
        const lab = formFields(OCULUS, { [PROJECT_FIELDS_KEY]: read.kept });
        expect(own.some((field) => field.field === 'grant_id')).toBe(false);
        const core = own.filter((field) => field.section === 'Core').map((field) => field.field);
        const labCore = lab.filter((field) => field.section === 'Core').map((field) => field.field);
        expect(labCore).toEqual([...core, 'grant_id']);
        expect(lab.find((field) => field.field === 'grant_id')).toMatchObject({
            label: 'Grant',
            type: 'text',
            help: 'The grant number.'
        });
        expect(lab.filter((field) => field.field !== 'grant_id')).toEqual(own);
    });

    it("reads the added key of that hub's project.yml with no finding, and another hub's as unknown", () => {
        const manifest = 'id: x\ntitle: X\ntier: research\nstage: nascent\ngrant_id: X1\n';
        expect(manifestSaid([GRANT], manifest, 'grant_id')).toEqual([]);
        const home = manifestSaid([], manifest, 'grant_id');
        expect(home).toHaveLength(1);
        expect(home[0]).toContain('grant_id');
    });

    it("words a row restating a shipped field or an earlier row, and a type no widget is, as for any collection's file", () => {
        const read = rowsOf([
            GRANT,
            '  - { field: title, label: T, type: text, section: Core }',
            '  - { field: a, label: A, type: text, section: Notes }',
            '  - { field: b, label: B, type: slider, section: Core }',
            '  - { field: grant_id, label: Again, type: text, section: Core }'
        ]);
        expect(read.said).toEqual([
            `schema[1] | ${PROJECTS_FILE} adds the field title, which oculus's schema for this collection already has; the row is left out and oculus's field stands`,
            `schema[3].type | schema[3].type is slider, which is not one of ${WIDGETS}`,
            `schema[4] | ${PROJECTS_FILE} adds the field grant_id a second time; the later row is left out and the earlier one stands`
        ]);
        expect(read.taken).toEqual(['grant_id', 'b', 'a']);
    });

    it("words a schema: holding a row that names no field, as for any collection's file", () => {
        const read = rowsOf([GRANT, '  - { label: C, type: text, section: Core }']);
        expect(read.said).toContain(
            'schema | schema a list is not a list of maps naming a field and a type'
        );
    });

    it('reads no project form when a row of the projects file has no type, as any collection whose schema does not read, and words the schema', () => {
        expect(projectSchemaRows(OCULUS, []).length).toBeGreaterThan(0);
        const { kept, said } = rowsOf([GRANT, '  - { field: c, label: C, section: Core }']);
        expect(projectSchemaRows(OCULUS, kept)).toEqual([]);
        expect(said).toEqual([
            'schema | schema a list is not a list of maps naming a field and a type'
        ]);
    });

    it('takes a row of field and options alone as the choices of a shipped select', () => {
        const read = rowsOf(['  - { field: form, options: [journal, poster] }']);
        expect(read.said).toEqual([]);
        expect(read.taken).toEqual([]);
        const form = formFields(OCULUS, { [PROJECT_FIELDS_KEY]: read.kept }).find(
            (field) => field.field === 'form'
        );
        expect(form?.options).toEqual(['journal', 'poster']);
    });

    it("words a row whose foreign_key names no collection, projects or vocab list, as for any collection's file", () => {
        const read = rowsOf([
            '  - { field: a, label: A, type: chips, section: Core, foreign_key: nope }',
            '  - { field: b, label: B, type: chips, section: Core, foreign_key: [people, vocab.nope] }',
            '  - { field: c, label: C, type: chips, section: Core, foreign_key: vocab.stages }',
            '  - { field: d, label: D, type: chips, section: Core, foreign_key: [people, projects] }',
            '  - { field: e, label: E, type: chips, section: Core, foreign_key: vocab.statuses.acknowledged }'
        ]);
        expect(read.said).toEqual([named('a', 'nope'), named('b', 'vocab.nope')]);
        expect(read.taken).toEqual(['a', 'b', 'c', 'd', 'e']);
    });

    it('adds a select whose foreign_key names the people, and words a row that writes from as a key the schema of a schema: row does not declare', () => {
        const read = rowsOf([
            '  - { field: advisor, label: Advisor, type: select, section: Core, foreign_key: people }',
            '  - { field: mentor, label: Mentor, type: select, section: Core, from: people }'
        ]);
        expect(read.said.map((line) => line.split(' | ')[0])).toEqual(['schema[1].from']);
        const fields = formFields(OCULUS, { [PROJECT_FIELDS_KEY]: read.kept });
        expect(fields.find((field) => field.field === 'advisor')).toMatchObject({
            type: 'select',
            foreign_key: 'people'
        });
    });

    it("holds a foreign_key to the vocab lists of the hub's own values, and words one that names nothing", () => {
        const rows = [
            '  - { field: a, label: A, type: chips, section: Core, foreign_key: vocab.leads_fit }',
            '  - { field: b, label: B, type: chips, section: Core, foreign_key: vocab.statuses.nope }',
            '  - { field: c, label: C, type: chips, section: Core, foreign_key: [] }',
            '  - { field: d, label: D, type: chips, section: Core, foreign_key: "" }',
            '  - { field: e, label: E, type: chips, section: Core, foreign_key: [people, ""] }'
        ];
        const fit = 'leads_fit: { strong: "#16a34a", reach: "#9ca3af" }\n';
        const none = (field: string): string =>
            `schema.${field} | the field ${field} has a foreign_key that names nothing, so it offers no choices`;
        const table: { rows: string[]; settings?: string; said: string[] }[] = [
            {
                rows,
                settings: fit,
                said: [named('b', 'vocab.statuses.nope'), none('c'), none('d'), named('e', '')]
            },
            { rows: [rows[0]], said: [named('a', 'vocab.leads_fit')] }
        ];
        for (const one of table) {
            expect(rowsOf(one.rows, one.settings).said).toEqual(one.said);
        }
    });
});
