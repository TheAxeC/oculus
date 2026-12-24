// Layer 4, data test. A hub that holds no data files of its own beside one that does, as the
// watcher publishes the two (lib/server/root/watch/portfolio/portfolio.ts). A hub whose settings
// name no `collections:` list and which holds no `.oculus/data/` folder has no missing file, in the
// build and in the Audit; a file its list names is one, and so is every file of Oculus's list once
// the hub holds that folder. A `foreign_key:` target naming a registry the hub's list leaves out is
// read as that registry by its key in Oculus's own list (data/sources/registries.ts
// `targetEntries`), so a key the other hub holds is no finding, resolves in the merge and is
// offered by the field's picker.

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect } from 'vitest';
import { engineDir, loadConfig } from '../../../src/lib/data/sources/config.ts';
import { choicesFor, namesPeople } from '../../../src/lib/state/forms/schema.ts';
import { it, scratchDir } from '../../fixtures/scratch.ts';
import { plantHub } from '../../fixtures/hubs/workspace.ts';
import { copyHub, published, type Published } from './hubs-fixture.ts';

/** A person and a dataset of the demo hub, which the bare hub's project names. */
const PERSON = 'dana-example';
const DATASET = 'synthgraph';

/**
 * The first build over a copy of the demo hub, which holds the person and the dataset, and the hub
 * `bare` with one project led by that person and using that dataset, whose settings file holds
 * `settings`; with `folder` the bare hub holds an empty `.oculus/data/` folder.
 */
function withBare(settings: string, folder = false): Published {
    const base = scratchDir('oculus-unlisted-');
    const full = copyHub(base, 'full');
    const bare = join(base, 'bare');
    mkdirSync(join(bare, 'paper'), { recursive: true });
    plantHub(bare, settings);
    if (folder) mkdirSync(join(bare, '.oculus/data'));
    writeFileSync(
        join(bare, 'paper', 'project.yml'),
        `id: paper\ntitle: Paper\ntier: research\nstage: building\nlead: [${PERSON}]\ndatasets: [${DATASET}]\n`
    );
    return published(
        [
            { name: 'full', dir: full },
            { name: 'bare', dir: bare }
        ],
        'full'
    );
}

/** The collections of the bare hub the Audit says have no file. */
function missing({ audit }: Published): string[] {
    return audit.findings
        .filter((one) => one.hub === 'bare' && one.key === 'audit.msg_collection_missing')
        .map((one) => one.scope);
}

/** The findings of the bare hub's project that say a key is in no list. */
function unresolved({ snapshot }: Published): string[] {
    return snapshot.findings
        .filter((one) => one.file.includes(join('bare', 'paper')))
        .map((one) => one.message)
        .filter((text) => text.includes(PERSON) || text.includes(DATASET));
}

describe('a hub with no data files of its own', { tags: ['slow'] }, () => {
    it('has no missing file while its settings name no list and it holds no data folder', () => {
        const built = withBare('{}\n');
        expect(missing(built)).toEqual([]);
        expect(unresolved(built)).toEqual([]);
    });

    it('has every file of the list missing once it holds an empty data folder', () => {
        expect(missing(withBare('{}\n', true))).toContain('people');
    });

    it('has the file its own list names missing, and no other', () => {
        const list =
            'collections:\n  - { key: people, file: { root: bare, path: .oculus/data/people.yml }, registry: people }\n';
        expect(missing(withBare(list))).toEqual(['people']);
    });

    it("finds the other hub's records by Oculus's keys when its list leaves the registries out", () => {
        const built = withBare('collections: []\n');
        const { snapshot } = built;
        expect(missing(built)).toEqual([]);
        expect(unresolved(built)).toEqual([]);
        expect(snapshot.unlisted.bare).toMatchObject({ people: 'people', data: 'datasets' });
        const paper = snapshot.entities.projects['bare:paper'];
        expect(paper.lead).toEqual([`full:${PERSON}`]);
        expect(paper.datasetIds).toEqual([`full:${DATASET}`]);

        const { config } = loadConfig(engineDir());
        const offered = (target: string): string[] =>
            choicesFor(
                { field: 'x', label: 'x', section: 'Core', type: 'tags', foreign_key: target },
                snapshot,
                config,
                'bare'
            ).map((one) => one.id);
        expect(offered('people').some((id) => id.includes(PERSON))).toBe(true);
        expect(offered('data').some((id) => id.includes(DATASET))).toBe(true);
        expect(namesPeople('people', snapshot, 'bare')).toBe(true);
    });
});
