// Layer 1, data tests. The registries, feeds and collections a hub reads by the `collections:`
// entries of its own `.oculus/config.yml` (portfolioConfigFrom, readCollections and buildOneHub),
// against a synthetic hub in a temporary directory, under G13 and G32. Nothing outside it is read
// or written.

import { join } from 'node:path';
import { describe, expect } from 'vitest';
import { hubVocabOf, portfolioConfigFrom } from '../../../../src/lib/data/index.ts';
import { buildOneHub, placesOfHub } from '../../../fixtures/hubs/hub-build.ts';
import { readCollections } from '../../../../src/lib/data/sources/collections.ts';
import { engineDir, loadConfig, textCatalog } from '../../../../src/lib/data/sources/config.ts';
import { findingText } from '../../../../src/lib/data/helpers/findings/finding-text.ts';
import { HUBS_REGISTRY } from '../../../../src/lib/data/model/model-collections.ts';
import { it, plantScratch } from '../../../fixtures/scratch.ts';

const MERGED = loadConfig(engineDir()).config;

describe('a hub reports only the files its own configuration names', () => {
    it('reads a registry from the collections entry that names it and leaves the others unnamed', () => {
        const hub = plantScratch('oculus-collections-named-', {
            '.oculus/config.yml':
                'collections:\n  - { key: venues, file: { root: hub, path: elsewhere/venues.yml }, registry: venues }\n'
        });
        const { config, from } = loadConfig(engineDir(), { hub });
        const named = portfolioConfigFrom(config, from, placesOfHub(hub, 'hub'));
        const own = portfolioConfigFrom(MERGED);
        expect(named.registries.venues).toBe('elsewhere/venues.yml');
        expect(named.registries.people).toBe(own.registries.people);
        expect(named.registries.funding).toBe(own.registries.funding);
        expect(named.unnamed?.registries).toContain('people');
        expect(named.unnamed?.registries).not.toContain('venues');
    });

    it('reads a feed from the collections entry that names it, as no collection, and finds a named file that is not there', () => {
        const hub = plantScratch('oculus-collections-feed-', {
            '.oculus/config.yml':
                'feed_registries: [leads, radar]\ncollections:\n  - { key: radar, file: { root: hub, path: elsewhere/radar.yml }, registry: radar }\n  - { key: leads, file: { root: hub, path: gone/leads.yml }, registry: leads }\n',
            'elsewhere/radar.yml': 'meta:\n  last_run: the last pass\nentries: []\n'
        });
        const { config, from } = loadConfig(engineDir(), { hub });
        const portfolio = portfolioConfigFrom(config, from, placesOfHub(hub, 'hub'));
        expect(portfolio.feeds.radar).toBe('elsewhere/radar.yml');
        expect(portfolio.feeds.leads).toBe('gone/leads.yml');
        expect(portfolio.unnamed?.feeds).toEqual([]);
        const built = buildOneHub(hub, portfolio);
        expect(Object.keys(built.snapshot.entities.collections)).toEqual([HUBS_REGISTRY]);
        expect(built.snapshot.entities.feeds.radar).toEqual({ lastRun: 'the last pass' });
        const missing = built.snapshot.findings.filter(
            (one) => one.file === join(hub, 'gone/leads.yml')
        );
        expect(missing.map((one) => one.message)).toEqual([
            findingText(textCatalog(config), 'findings.registries.file_missing')
        ]);
    });

    it.each([
        ['holds the file there', true],
        ['holds none', false]
    ])(
        "reads Literature from the engine's path when its list names none and it %s",
        (_name, held) => {
            const hub = plantScratch('oculus-collections-literature-', {
                '.oculus/config.yml':
                    'collections:\n  - { key: venues, file: { root: hub, path: lists/venues.yml }, registry: venues }\n',
                'lists/venues.yml': 'entries: []\n',
                ...(held
                    ? {
                          '.oculus/data/literature/literature.yml':
                              'entries:\n  - { key: a24, title: A }\n'
                      }
                    : {})
            });
            const { config, from } = loadConfig(engineDir(), { hub });
            const portfolio = portfolioConfigFrom(config, from, placesOfHub(hub, 'hub'));
            const built = buildOneHub(hub, portfolio);
            const literature = built.snapshot.entities.collections.literature as
                { file: string; entries: { fields: Record<string, unknown> }[] } | undefined;
            expect({
                file: literature?.file,
                titles: literature?.entries.map((one) => one.fields.title),
                listed: hubVocabOf(hub, portfolio).collections.some(
                    (one) => one.registry === 'literature'
                ),
                findings: built.snapshot.findings.filter((one) =>
                    one.file.endsWith('literature.yml')
                )
            }).toEqual(
                held
                    ? {
                          file: join(hub, '.oculus/data/literature/literature.yml'),
                          titles: ['A'],
                          listed: true,
                          findings: []
                      }
                    : { file: undefined, titles: undefined, listed: false, findings: [] }
            );
        }
    );

    it('reads the first of two collections entries for one key and names the key in a finding', () => {
        const hub = plantScratch('oculus-collections-twice-', {
            '.oculus/config.yml':
                'collections:\n  - { key: venues, file: { root: hub, path: one.yml }, registry: venues }\n  - { key: venues, file: { root: hub, path: two.yml }, registry: venues }\n'
        });
        const { config, from } = loadConfig(engineDir(), { hub });
        const portfolio = portfolioConfigFrom(config, from, placesOfHub(hub, 'hub'));
        expect(portfolio.registries.venues).toBe('one.yml');
        const read = readCollections(hub, portfolio.collections, textCatalog(config));
        expect(read.findings.filter((one) => one.key === 'venues').map((one) => one.file)).toEqual([
            join(hub, 'two.yml')
        ]);
    });
});
