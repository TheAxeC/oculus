// Layer 1, data tests. The hub setting `new_entry_folders:` as the sources findings (data/index.ts
// `sourcesFindings`) read it through data/sources/config/settings/folders.ts: each part that is
// wrong is a finding naming the key, filed on the settings file, and is not used while the rest of
// the value is; a hub settings file that holds `scan:` or `new_project_dir:` has each named as a
// key the file does not take.

import { describe, expect } from 'vitest';
import { portfolioConfigFrom, sourcesFindings } from '../../../../../src/lib/data/index.ts';
import { findingText } from '../../../../../src/lib/data/helpers/findings/finding-text.ts';
import { HUB_FILE } from '../../../../../src/lib/data/helpers/hub-names.ts';
import { engineDir, loadConfig, textCatalog } from '../../../../../src/lib/data/sources/config.ts';
import { newEntryFolders } from '../../../../../src/lib/data/sources/config/settings/folders.ts';
import type { NewEntryFolders } from '../../../../../src/lib/data/model/index.ts';
import { it, plantScratch } from '../../../../fixtures/scratch.ts';

const MERGED = loadConfig(engineDir()).config;
const CATALOG = textCatalog(MERGED);

/** The settings file the findings are filed on. */
const SOURCES = '/hub/.oculus/config.yml';

/** The words a value is checked against: two collections, the projects and two tiers. */
const WORDS = {
    collections: ['funding', 'events'],
    projects: 'projects',
    tiers: ['research', 'personal']
};

/** A finding of the setting, by its catalog key under `findings.manifests` and its arguments. */
type Said = [string, ...string[]];

type Row = {
    name: string;
    value: unknown;
    /** The settings read. */
    read: NewEntryFolders;
    /** The findings, in order. */
    said: Said[];
};

/** The place `path` under the hub with the box start `ticked`. */
const at = (path: string, ticked = false) => ({ place: { path }, folderByDefault: ticked });

const ROWS: Row[] = [
    {
        name: 'a value that is no map',
        value: ['funding'],
        read: { collections: {}, projects: {} },
        said: [['new_entry_folders_not_a_map']]
    },
    {
        name: 'a key that names no collection the hub lists',
        value: { grants: { place: { path: 'funding' } }, funding: { place: { path: 'funding' } } },
        read: { collections: { funding: at('funding') }, projects: {} },
        said: [['new_entry_folders_collection', 'grants']]
    },
    {
        name: 'a tier that is no word of tiers',
        value: {
            projects: {
                software: { place: { path: 'tools' } },
                research: { place: { path: 'projects/ideas' } }
            }
        },
        read: { collections: {}, projects: { research: at('projects/ideas') } },
        said: [['new_entry_folders_tier', 'software', 'research, personal']]
    },
    {
        name: 'a setting with no place',
        value: { events: { folder_by_default: true } },
        read: { collections: {}, projects: {} },
        said: [['new_entry_folders_value', 'events']]
    },
    {
        name: 'a setting with a key a setting does not take',
        value: { events: { place: { path: 'events' }, nested: true } },
        read: { collections: {}, projects: {} },
        said: [['new_entry_folders_value', 'events']]
    },
    {
        name: 'a place that climbs out of the hub',
        value: { events: { place: { path: '../elsewhere' } } },
        read: { collections: {}, projects: {} },
        said: [['new_entry_folders_outside', 'events']]
    },
    {
        name: 'a place whose root names no workspace folder',
        value: { events: { place: { root: 'nowhere', path: 'events' } } },
        read: { collections: {}, projects: {} },
        said: [['new_entry_folders_outside', 'events']]
    },
    {
        name: 'a place under a dot folder',
        value: { events: { place: { path: '.hidden/events' } } },
        read: { collections: {}, projects: {} },
        said: [['new_entry_folders_dot', 'events']]
    },
    {
        name: "a place inside a record's folder",
        value: { events: { place: { path: 'projects/ideas/a/talks' } } },
        read: { collections: {}, projects: {} },
        said: [['new_entry_folders_record', 'events']]
    },
    {
        name: 'the funding place in the hub folder named by the workspace, its box ticked',
        value: {
            funding: { place: { root: 'research-hub', path: 'funding' }, folder_by_default: true }
        },
        read: {
            collections: {
                funding: { place: { root: 'research-hub', path: 'funding' }, folderByDefault: true }
            },
            projects: {}
        },
        said: []
    }
];

describe('the new_entry_folders setting', () => {
    it.each(ROWS)('reads $name, a wrong part as a finding naming the key', (row) => {
        const hub = plantScratch('oculus-new-entry-', {
            'projects/ideas/a/project.yml': 'id: a\ntier: research\nstage: nascent\ntitle: A\n'
        });
        const folders = [{ key: 'research-hub', dir: hub, hub: true as const }];
        const read = newEntryFolders(row.value, WORDS, SOURCES, CATALOG, { hub, folders });
        expect(read.folders).toEqual(row.read);
        expect(read.findings).toEqual(
            row.said.map(([key, ...args]) => ({
                file: SOURCES,
                key: 'new_entry_folders',
                message: findingText(CATALOG, `findings.manifests.${key}`, ...args)
            }))
        );
    });

    it("finds a wrong part of the hub's value through the sources findings, filed on its file", () => {
        const hub = plantScratch('oculus-new-entry-', {});
        const config = portfolioConfigFrom({
            ...MERGED,
            new_entry_folders: { nosuch: { place: { path: 'x' } } }
        });
        const found = sourcesFindings(
            config,
            { newEntryFolders: SOURCES, memoriesDir: SOURCES, wallpaperDir: SOURCES },
            hub
        );
        expect(found.filter((one) => one.key === 'new_entry_folders')).toEqual([
            {
                file: SOURCES,
                key: 'new_entry_folders',
                message: findingText(
                    CATALOG,
                    'findings.manifests.new_entry_folders_collection',
                    'nosuch'
                )
            }
        ]);
    });

    it.each(['scan', 'new_project_dir'])(
        'names %s, which a hub settings file no longer takes, as a key it does not take',
        (key) => {
            const hub = plantScratch('oculus-new-entry-', {
                [HUB_FILE]: `${key}: []\n`
            });
            const read = loadConfig(engineDir(), { hub });
            expect(read.findings.map((one) => one.message)).toContain(
                findingText(CATALOG, 'findings.config.hub_key_unknown', key)
            );
            expect(Object.hasOwn(read.config, key)).toBe(false);
        }
    );
});
