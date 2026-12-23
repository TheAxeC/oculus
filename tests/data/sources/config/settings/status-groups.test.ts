// Layer 1, data tests. The `status_groups` list of config/defaults/behavior.yml as the status bar
// draws it and the config check words it, over the shipped options catalog: each wrong entry is one
// finding naming `status_groups` and the entry, and the rest of the list is drawn; a value that is
// no list draws the shipped groups. The list is a key of the workspace file's `settings:`, set
// whole there, and a hub's `.oculus/config.yml` that sets it gets the unknown-key finding.

import { describe, expect, it } from 'vitest';
import { textCatalog } from '../../../../../src/lib/data/sources/config.ts';
import {
    STATUS_GROUPS,
    statusGroups,
    statusGroupsFindings
} from '../../../../../src/lib/data/sources/config/sections/status-groups.ts';
import {
    HUB_SETTINGS,
    OCULUS,
    WORKSPACE_FILE,
    findingLines,
    readerFindings,
    withHub,
    withSettings
} from '../layers/layers-fixture.ts';

const CATALOG = textCatalog(OCULUS);

/** The groups Oculus ships, as the setting's default writes them. */
const SHIPPED = [
    { name: 'Repository', glyph: 'repositories', members: ['repository', 'branch', 'sync'] },
    {
        name: 'File',
        glyph: 'language',
        members: [
            'indent',
            'encoding',
            'line_ending',
            'language_server',
            'interpreter',
            'compile_database',
            'svelte_config',
            'linter',
            'language'
        ]
    }
];

/** The shipped config with `status_groups` replaced. */
function withGroups(groups: unknown): Record<string, unknown> {
    return { ...OCULUS, [STATUS_GROUPS]: groups };
}

/** The config check's findings over `status_groups`, each as its key and sentence. */
function said(groups: unknown): string[] {
    return statusGroupsFindings(withGroups(groups), 'behavior.yml', CATALOG).map(
        (one) => `${one.key}: ${one.message}`
    );
}

/** The groups drawn, each as its name, its glyph and its members. */
function drawn(groups: unknown): { name: string; glyph: string; members: string[] }[] {
    return statusGroups(withGroups(groups)).groups;
}

const REPOSITORY = SHIPPED[0];
/** A group a workspace sets itself. */
const NET = { name: 'Net', glyph: 'server', members: ['server', 'hpc', 'usage'] };

describe('status_groups (G13)', () => {
    it('ships Repository and File, with no finding (G13)', () => {
        expect(statusGroups(OCULUS).groups).toEqual(SHIPPED);
        expect(statusGroupsFindings(OCULUS, 'behavior.yml', CATALOG)).toEqual([]);
    });

    it.each([
        {
            row: 'a member that is no bar item',
            groups: [{ ...NET, members: ['hots', 'server', 'hpc', 'usage'] }],
            drawn: [NET],
            said: ['status_groups: status_groups: Net: no bar item hots']
        },
        {
            row: 'a member that is a map, worded as its value',
            groups: [{ ...NET, members: [{ id: 'server' }, 'hpc', 'usage'] }],
            drawn: [{ ...NET, members: ['hpc', 'usage'] }],
            said: ['status_groups: status_groups: Net: no bar item {"id":"server"}']
        },
        {
            row: 'a member in two groups, kept by the first',
            groups: [REPOSITORY, { ...NET, members: ['branch', 'server'] }],
            drawn: [REPOSITORY, { ...NET, members: ['server'] }],
            said: ['status_groups: status_groups: Net: branch is a member of Repository']
        },
        {
            row: 'a member twice in one group',
            groups: [{ ...NET, members: ['usage', 'usage', 'server'] }],
            drawn: [{ ...NET, members: ['usage', 'server'] }],
            said: ['status_groups: status_groups: Net: usage twice']
        },
        {
            row: 'a glyph the catalog does not hold, the group drawn with none',
            groups: [{ ...NET, glyph: 'nosuch' }],
            drawn: [{ ...NET, glyph: '' }],
            said: ['status_groups: status_groups: Net: no glyph nosuch']
        },
        {
            row: 'a group with no members',
            groups: [REPOSITORY, { ...NET, members: [] }],
            drawn: [REPOSITORY],
            said: ['status_groups: status_groups: Net has no members']
        },
        {
            row: 'two groups of one name, the first drawn',
            groups: [REPOSITORY, { ...NET, name: 'Repository' }],
            drawn: [REPOSITORY],
            said: ['status_groups: status_groups: two groups named Repository']
        },
        {
            row: 'an entry that is no map',
            groups: [3, REPOSITORY],
            drawn: [REPOSITORY],
            said: ['status_groups: status_groups: entry 1 is no map of name, glyph and members']
        },
        {
            row: 'an entry with an empty name',
            groups: [{ ...REPOSITORY, name: '' }, NET],
            drawn: [NET],
            said: ['status_groups: status_groups: entry 1 has no name']
        },
        {
            row: 'a value that is no list, the shipped groups drawn',
            groups: 3,
            drawn: SHIPPED,
            said: ['status_groups: status_groups must be a list']
        },
        {
            row: 'the empty list, every item in its own place',
            groups: [],
            drawn: [],
            said: []
        }
    ])('draws $row, with its findings (G13)', ({ groups, drawn: groupsDrawn, said: findings }) => {
        expect(drawn(groups)).toEqual(groupsDrawn);
        expect(said(groups)).toEqual(findings);
    });

    it(
        "takes a workspace file's list whole, and words its wrong entry and keeps the rest (G13)",
        { tags: ['slow'] },
        () => {
            const read = withSettings(
                '  status_groups:\n' +
                    '    - { name: Net, glyph: server, members: [server, hpc, usage, hots] }\n'
            );
            expect(findingLines(read.findings)).toEqual([]);
            expect(statusGroups(read.config).groups).toEqual([NET]);
            expect(
                findingLines(readerFindings(read)).filter((one) => one.includes(STATUS_GROUPS))
            ).toEqual([`${WORKSPACE_FILE} | status_groups | status_groups: Net: no bar item hots`]);
        }
    );

    it(
        "refuses a hub's status_groups with the unknown-key finding, the shipped groups drawn (G13)",
        { tags: ['slow'] },
        () => {
            const read = withHub('status_groups: []\n');
            expect(findingLines(read.findings)).toEqual([
                `${HUB_SETTINGS} | status_groups | unknown key status_groups`
            ]);
            expect(statusGroups(read.config).groups).toEqual(SHIPPED);
        }
    );
});
