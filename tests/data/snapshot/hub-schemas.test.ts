// Layer 1, data tests. Where a hub's schema rules govern files: the editor matches a rule to a file
// by the served workspace folder and the path inside it, so a hub's own globs are written under the
// workspace folder that holds the hub's folder, below the hub's path there (`hubAt`,
// `resolvedSchemas`), and a hub other than the primary keeps the globs of that folder alone
// (`scopedSchemas`).
//
// What this does NOT cover: the rules a hub's settings generate (schema-rules.test.ts) and the
// editor's matching of a rule to an open file.

import { describe, expect, it } from 'vitest';
import {
    hubAt,
    resolvedSchemas,
    scopedSchemas,
    type SchemaSet
} from '../../../src/lib/data/snapshot/schema/set.ts';

const FOLDERS = [
    { key: 'repo', dir: '/ws/repo' },
    { key: 'site', dir: '/ws/repo/site' }
];

const SET: SchemaSet = {
    rules: [
        { name: 'people', hub: ['.oculus/data/people/people.yml'] },
        { name: 'deck', hub: ['**/present/present.yml', '../../deck/present.yml'] }
    ],
    texts: { people: '{}', deck: '{}' }
};

describe('where a hub lies in the workspace', () => {
    it.each([
        {
            row: 'a hub nested in a workspace folder',
            dir: '/ws/repo/hubs/main',
            at: { root: 'repo', path: 'hubs/main' }
        },
        {
            row: 'a hub that is a workspace folder',
            dir: '/ws/repo',
            at: { root: 'repo', path: '' }
        },
        {
            row: 'a hub in the inner of two folders',
            dir: '/ws/repo/site/hub',
            at: { root: 'site', path: 'hub' }
        },
        {
            row: 'a hub in no workspace folder',
            dir: '/elsewhere/hub',
            at: { root: 'main', path: '' }
        },
        {
            row: 'a hub in a folder whose name starts like a workspace folder',
            dir: '/ws/repository/hub',
            at: { root: 'main', path: '' }
        }
    ])('reads $row', ({ dir, at }) => {
        expect(hubAt(dir, 'main', FOLDERS)).toEqual(at);
    });
});

describe("a hub's schema rules", () => {
    it("are written under the workspace folder that holds the hub, below the hub's path, a glob that climbs out of the hub resolved", () => {
        const got = resolvedSchemas(SET, { root: 'repo', path: 'hubs/main' }, []);
        expect(got.rules.map((one) => [one.name, one.roots])).toEqual([
            ['people', { repo: ['hubs/main/.oculus/data/people/people.yml'] }],
            ['deck', { repo: ['hubs/main/**/present/present.yml', 'deck/present.yml'] }]
        ]);
    });

    it('are kept as written for a hub at the top of its workspace folder', () => {
        const got = resolvedSchemas(SET, { root: 'repo', path: '' }, []);
        expect(got.rules[0].roots).toEqual({ repo: ['.oculus/data/people/people.yml'] });
    });

    it("of a hub other than the primary keep the globs of the folder that holds it, named by the hub's key", () => {
        const resolved = resolvedSchemas(SET, { root: 'repo', path: 'hubs/other' }, []);
        const got = scopedSchemas('other', resolved, 'repo');
        expect(got.rules.map((one) => [one.name, one.roots])).toEqual([
            ['other:people', { repo: ['hubs/other/.oculus/data/people/people.yml'] }],
            ['other:deck', { repo: ['hubs/other/**/present/present.yml', 'deck/present.yml'] }]
        ]);
    });
});
