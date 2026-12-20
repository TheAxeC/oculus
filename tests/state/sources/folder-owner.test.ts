// Layer 2, client-state tests. Which record Detach Folder of the Files view moves: the record whose
// own folder the folder is (`folderOwnerAt`), an entry of a collection read from that folder or a
// project whose folder it is, a workspace folder's own project included; a folder that is no
// record's own folder, such as the folder above one or the hub's folder of a project that is a row
// of the projects file, and the folder of a hub's record, which is always its folder, offer no
// Detach Folder.
//
// Nothing here reads or writes a file: the records are written out as the page holds them.

import { describe, expect } from 'vitest';
import type { Collection, Entry } from '../../../src/lib/data/model/index.ts';
import { folderOwnerAt } from '../../../src/lib/state/sources/explorer/view/owned.ts';
import { fixtureProject } from '../../fixtures/entities-fixture.ts';
import { it } from '../../fixtures/scratch.ts';

/** An entry of the hub `hub`'s funding file, with a folder of its own when `folder` is given. */
function grant(id: string, folder?: string): Entry {
    return {
        id,
        title: id.toUpperCase(),
        fields: { key: id },
        root: 'hub',
        file: folder === undefined ? '/w/hub/funding.yml' : `/w/hub/${folder}/project.yml`,
        index: folder === undefined ? 0 : -1,
        ...(folder === undefined ? {} : { folder: { path: folder, dir: `/w/hub/${folder}` } })
    };
}

const funding: Collection = {
    id: 'hub:funding',
    root: 'hub',
    title: 'Funding',
    file: '/w/hub/funding.yml',
    registry: 'funding',
    entries: [grant('ecf', 'funding/ecf'), grant('row')]
};

const projects = [
    fixtureProject({ id: 'hub:hcc', root: 'hub', title: 'HCC', folder: 'projects/hcc' }),
    fixtureProject({ id: 'hub:sketch', root: 'hub', title: 'Sketch', folder: '' }),
    fixtureProject({
        id: 'hub:scotoma',
        root: 'hub',
        title: 'Scotoma',
        folder: '/w/scotoma',
        workspaceFolder: { root: 'scotoma', dir: '/w/scotoma', path: '' }
    })
];

/**
 * The owner of the folder `path` of the workspace folder `root`, the projects file keyed
 * `projects`.
 */
function ownerOf(root: string, path: string) {
    return folderOwnerAt([funding], projects, root, path, () => 'projects');
}

describe('the record Detach Folder moves (folderOwnerAt)', () => {
    it("names the entry read from the folder, by its collection's key", () => {
        expect(ownerOf('hub', 'funding/ecf')).toEqual({
            collection: 'funding',
            id: 'ecf',
            title: 'ECF',
            hub: 'hub',
            folder: 'funding/ecf'
        });
    });

    it("names a project of the hub's folder under the key of the projects file", () => {
        expect(ownerOf('hub', 'projects/hcc')).toEqual({
            collection: 'projects',
            id: 'hub:hcc',
            title: 'HCC',
            hub: 'hub',
            folder: 'projects/hcc'
        });
    });

    it("names the project that is a workspace folder's own", () => {
        expect(ownerOf('scotoma', '')).toMatchObject({ collection: 'projects', id: 'hub:scotoma' });
    });

    it("names no record for a folder above a record's folder, nor for the hub's folder", () => {
        expect(ownerOf('hub', 'funding')).toBeNull();
        expect(ownerOf('hub', '')).toBeNull();
    });

    it("names no record for the folder of a hub's record, which is always its folder", () => {
        const record: Entry = {
            id: 'lab',
            title: 'Lab',
            fields: { id: 'lab' },
            root: 'lab',
            file: '/w/hub/lab/project.yml',
            index: -1,
            folder: { path: 'lab', dir: '/w/hub/lab' }
        };
        const hubs: Collection = {
            id: 'lab:hubs',
            root: 'lab',
            title: 'Hubs',
            file: '',
            registry: 'hubs',
            entries: [record]
        };
        expect(folderOwnerAt([hubs], [], 'lab', 'lab', () => 'projects')).toBeNull();
    });
});
