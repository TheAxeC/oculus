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
    { name: 'Connections', glyph: 'server', members: ['host', 'hpc', 'usage', 'server'] },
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
const CONNECTIONS = SHIPPED[1];

describe('status_groups (G13)', () => {
    it('ships Repository, Connections and File, with no finding (G13)', () => {
        expect(statusGroups(OCULUS).groups).toEqual(SHIPPED);
        expect(statusGroupsFindings(OCULUS, 'behavior.yml', CATALOG)).toEqual([]);
    });

    it.each([
        {
            row: 'a member that is no bar item',
            groups: [{ ...CONNECTIONS, members: ['hots', 'hpc', 'usage', 'server'] }],
            drawn: [{ ...CONNECTIONS, members: ['hpc', 'usage', 'server'] }],
            said: ['status_groups: status_groups: Connections: no bar item hots']
        },
        {
            row: 'a member that is a map, worded as its value',
            groups: [{ ...CONNECTIONS, members: [{ id: 'host' }, 'hpc', 'usage', 'server'] }],
            drawn: [{ ...CONNECTIONS, members: ['hpc', 'usage', 'server'] }],
            said: ['status_groups: status_groups: Connections: no bar item {"id":"host"}']
        },
        {
            row: 'a member in two groups, kept by the first',
            groups: [REPOSITORY, { ...CONNECTIONS, members: ['branch', 'host'] }],
            drawn: [REPOSITORY, { ...CONNECTIONS, members: ['host'] }],
            said: ['status_groups: status_groups: Connections: branch is a member of Repository']
        },
        {
            row: 'a member twice in one group',
            groups: [{ ...CONNECTIONS, members: ['usage', 'usage', 'server'] }],
            drawn: [{ ...CONNECTIONS, members: ['usage', 'server'] }],
            said: ['status_groups: status_groups: Connections: usage twice']
        },
        {
            row: 'a glyph the catalog does not hold, the group drawn with none',
            groups: [{ ...CONNECTIONS, glyph: 'nosuch' }],
            drawn: [{ ...CONNECTIONS, glyph: '' }],
            said: ['status_groups: status_groups: Connections: no glyph nosuch']
        },
        {
            row: 'a group with no members',
            groups: [REPOSITORY, { ...CONNECTIONS, members: [] }],
            drawn: [REPOSITORY],
            said: ['status_groups: status_groups: Connections has no members']
        },
        {
            row: 'two groups of one name, the first drawn',
            groups: [REPOSITORY, { ...CONNECTIONS, name: 'Repository' }],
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
            groups: [{ ...REPOSITORY, name: '' }, CONNECTIONS],
            drawn: [CONNECTIONS],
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
                    '    - { name: Connections, glyph: server, members: [hpc, usage, server, hots] }\n'
            );
            expect(findingLines(read.findings)).toEqual([]);
            expect(statusGroups(read.config).groups).toEqual([
                { name: 'Connections', glyph: 'server', members: ['hpc', 'usage', 'server'] }
            ]);
            expect(
                findingLines(readerFindings(read)).filter((one) => one.includes(STATUS_GROUPS))
            ).toEqual([
                `${WORKSPACE_FILE} | status_groups | status_groups: Connections: no bar item hots`
            ]);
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
