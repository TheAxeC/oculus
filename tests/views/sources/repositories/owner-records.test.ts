// Layer 3, view tests. The records Group by Owner groups a repository's changes under, read from
// the client's records as the view reads them (views/sources/repositories/changes/owner-input.ts
// into state/sources/repositories/changes/owners.ts): a project's row is named and ordered as its
// card is, and a collection keyed `projects` is a kind of its own beside Projects.
//
// A project row titled otherwise than its card would make the reader look for a name the boards
// never show, and a collection that shared the Projects kind would draw its entries as projects,
// under the label and the place of whichever kind was set last.

import { describe, expect, it } from 'vitest';
import type { Collection, GitEntry } from '../../../../src/lib/data/model/index.ts';
import { engineDir, loadConfig, textCatalog } from '../../../../src/lib/data/sources/config.ts';
import { setCatalog } from '../../../../src/lib/state/shared/words/text.ts';
import {
    groupByOwner,
    ownerIndex,
    ownerRecords
} from '../../../../src/lib/state/sources/repositories/changes/owners.ts';
import { ownerInput } from '../../../../src/lib/views/sources/repositories/changes/owner-input.ts';
import { fixtureProject } from '../../../fixtures/entities-fixture.ts';

setCatalog(textCatalog(loadConfig(engineDir()).config));

const HUB = '/w/hub';

/** One changed entry at `path`. */
function changed(path: string): GitEntry {
    return { path, status: 'M', added: 1, deleted: 0 };
}

/** A collection of the hub keyed `key`, with one entry whose `folder` is `folder`. */
function collection(key: string, title: string, folder: string): Collection {
    return {
        id: `hub:${key}`,
        root: 'hub',
        title,
        file: `${HUB}/data/${key}.yml`,
        entries: [
            {
                id: 'one',
                root: 'hub',
                title: 'The one entry',
                fields: { folder },
                file: `${HUB}/data/${key}.yml`,
                index: 0
            }
        ]
    };
}

/** The kinds and records of the hub's repository a group of `paths` falls into. */
function grouped(
    projects: Parameters<typeof ownerInput>[0]['projects'],
    collections: Collection[],
    paths: string[]
) {
    const records = ownerRecords(
        ownerInput({
            projects,
            collections,
            folderOf: (project) => `${HUB}/projects/${project.id.slice('hub:'.length)}`,
            folders: [{ key: 'hub', dir: HUB, hub: true }],
            views: [],
            config: undefined,
            vocabs: null
        })
    );
    const index = ownerIndex(records, HUB, [HUB], [{ key: 'hub', dir: HUB }], 'hub');
    if (index === null) throw new Error('the hub holds no record');
    return groupByOwner(index, paths.map(changed));
}

describe('the records of Group by Owner', () => {
    it("titles and orders a project's row by its card's label, the short handle where it has one", () => {
        const kinds = grouped(
            [
                fixtureProject({ id: 'hub:zeta', root: 'hub', title: 'Zeta', short: 'Alpha' }),
                fixtureProject({ id: 'hub:beta', root: 'hub', title: 'Beta' })
            ],
            [],
            ['projects/zeta/a.txt', 'projects/beta/b.txt']
        );
        expect(kinds.map((kind) => kind.kind.id)).toEqual(['projects']);
        expect(kinds[0].records.map((one) => one.record.title)).toEqual(['Alpha', 'Beta']);
    });

    it('keeps a collection keyed projects a kind apart from Projects', () => {
        const kinds = grouped(
            [fixtureProject({ id: 'hub:alpha', root: 'hub', title: 'Alpha' })],
            [collection('projects', 'Project list', 'listed/x')],
            ['projects/alpha/a.txt', 'listed/x/b.txt']
        );
        expect(kinds.map((kind) => [kind.kind.id, kind.kind.label])).toEqual([
            ['projects', 'Projects'],
            ['collection:projects', 'Project list']
        ]);
        expect(kinds.map((kind) => kind.records.map((one) => one.record.title))).toEqual([
            ['Alpha'],
            ['The one entry']
        ]);
    });
});
