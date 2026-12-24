// Layer 2, client state test. Which fields of a collection entry a card draws
// (state/boards/collection `drawnFields`): the fields of the section `website.schema_section`
// names are left out, and with that setting empty, or before the configuration has reached the
// page, every field of the schema is drawn. A `url` is drawn as a web link and names no file of
// the hub (`namesHubFile`, `linkHrefOf`), whatever it reads like; a `link` holding a path is the
// hub file.

import { hubRepositories } from '../../../src/lib/state/boards/collection/hub-card.ts';
import { describe, expect } from 'vitest';
import {
    drawnFields,
    linkHrefOf,
    namesHubFile,
    type Entry,
    type SchemaField
} from '../../../src/lib/state/boards/collection';
import { it } from '../../fixtures/scratch.ts';

const SCHEMA: SchemaField[] = [
    { field: 'title', type: 'text', display: 1 },
    { field: 'summary', type: 'text' },
    { field: 'site_blurb', type: 'text', section: 'Site' }
];

const ENTRY: Entry = {
    id: 'e1',
    title: 'One',
    fields: { title: 'One', summary: 'A summary', site_blurb: 'For the site' },
    file: '/hub/.oculus/data/one.yml',
    index: 0
};

describe('the fields a card draws', () => {
    it('leaves out the section the website section setting names, and no other (G13)', () => {
        const names = (website: string | null) =>
            drawnFields(ENTRY, SCHEMA, website).map((one) => one.field);
        expect([names('Site'), names('Website'), names(''), names(null)]).toEqual([
            ['summary'],
            ['summary', 'site_blurb'],
            ['summary', 'site_blurb'],
            ['summary', 'site_blurb']
        ]);
    });
});

/** A funding entry holding a `url` and a `link` that both read as paths inside the hub. */
const FUNDING: Entry = {
    id: 'nwo',
    title: 'NWO',
    fields: { title: 'NWO', url: 'calls/nwo.html', link: 'calls/nwo.html' },
    file: '/hub/.oculus/data/academic/funding.yml',
    index: 0
};

/** The funding fields the entry fills. */
const FUNDING_SCHEMA: SchemaField[] = [
    { field: 'title', type: 'text', display: 1 },
    { field: 'url', type: 'text' },
    { field: 'link', type: 'text' }
];

describe('a url is a web address only', () => {
    it('draws url calls/nwo.html as a link line that names no hub file and goes to the web, and link calls/nwo.html as the hub file', () => {
        const drawn = drawnFields(FUNDING, FUNDING_SCHEMA, null).map((one) => [
            one.field,
            one.kind,
            namesHubFile(one.field, one.values[0] ?? ''),
            linkHrefOf(one.field, one.values[0] ?? '', 'hub')
        ]);
        expect(drawn).toEqual([
            ['url', 'link', false, 'https://calls/nwo.html'],
            ['link', 'link', true, linkHrefOf('link', 'calls/nwo.html', 'hub')]
        ]);
        expect(linkHrefOf('link', 'calls/nwo.html', 'hub')).not.toMatch(/^https:/);
        expect(linkHrefOf('url', 'https://nwo.nl/calls', 'hub')).toBe('https://nwo.nl/calls');
    });
});

describe('the repositories of a hub', () => {
    const none = { url: '', visibility: '', description: '', homepage: '', date: '', topics: [] };

    it('are its one record or each record of its list, the parts it leaves out empty', () => {
        const one = { url: 'https://a.org/b', visibility: 'private', topics: ['x', 'y'] };
        expect(hubRepositories(one)).toEqual([{ ...none, ...one }]);
        expect(hubRepositories([one, { url: 'c' }])).toEqual([
            { ...none, ...one },
            { ...none, url: 'c' }
        ]);
    });

    it('are none for no value and for a value that is no record', () => {
        expect(hubRepositories(undefined)).toEqual([]);
        expect(hubRepositories('https://a.org/b')).toEqual([]);
    });
});
