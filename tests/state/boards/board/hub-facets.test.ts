// Layer 2, client-state tests. The group lists of the Projects board's bar on a workspace of two
// hubs (state/boards/board/facets.ts, facets, over the values state.ts's facetValues reads): a
// domain, a resource and a waited-on person that both hubs' projects name are one row each, counted
// over both hubs, and a filter on that row keeps both hubs' projects (state.ts, applyFilters). With
// another facet's value in force, the shared domain is counted over both hubs' projects that value
// leaves, and the Domain list keeps every value the board holds, at 0 where none is left. A tag
// two hubs' projects write in two cases is one row, in one spelling. The items are synthetic and
// hold only what the facets read, their `slice` empty since the preset has no categories; the
// tagged projects are made by board-fixture.ts; the second hub's ids carry its prefix, as the
// merged portfolio gives them.
//
// It does not cover the group lists drawing the rows, which the look does.

import { describe, expect, it } from 'vitest';
import {
    NONE,
    mapPreset,
    type BoardItem,
    type BoardPreset
} from '../../../../src/lib/state/boards/board/presets.ts';
import { facets } from '../../../../src/lib/state/boards/board/facets.ts';
import { boardItems } from '../../../../src/lib/state/boards/board/items.ts';
import { applyFilters } from '../../../../src/lib/state/boards/board/state.ts';
import { CONFIG, project, snapshotOf } from './board-fixture.ts';

/**
 * A project of the primary hub, or of `root`, in the domain `methods` on the resource `utwente`,
 * waiting on the person `amir`.
 */
function item(id: string, root?: string): BoardItem {
    const key = (one: string): string => (root === undefined ? one : `${root}:${one}`);
    return {
        id: key(id),
        project: root === undefined ? { id, chips: [] } : { id: key(id), root, chips: [] },
        category: '',
        slice: '',
        venue: null,
        year: '',
        domain: { id: key('methods'), label: 'Methods', tone: '' },
        pillars: [],
        funding: [],
        datasets: [],
        tags: [],
        chips: [],
        compute: [{ id: key('utwente'), label: 'UTwente HPC', kind: 'hpc', order: 1 }],
        reproduced: '',
        code: '',
        sessions: 'none',
        waiting: [{ id: key('amir'), label: 'Amir', kind: 'person' }],
        haystack: ''
    } as unknown as BoardItem;
}

const ITEMS = [item('one'), item('two', 'look-hub2')];
const PRESET = { categories: [], roles: [], stageOrder: [] } as unknown as BoardPreset;

describe('the group lists on a workspace of two hubs', () => {
    it('lists a value both hubs name once, counted over both', () => {
        const found = facets(ITEMS, PRESET);
        const rows = (key: string) => found.find((facet) => facet.key === key)?.values;
        expect(rows('domain')).toEqual([{ value: 'methods', label: 'methods', count: 2 }]);
        expect(rows('compute')).toEqual([{ value: 'utwente', label: 'UTwente HPC', count: 2 }]);
        expect(rows('waiting')).toEqual([{ value: 'amir', label: 'Amir', count: 2 }]);
    });

    it("keeps both hubs' projects under a filter on that value", () => {
        const other: BoardItem = {
            ...item('three'),
            waiting: [{ id: 'zed', label: 'Zed', kind: 'person' }]
        };
        const filters = { domain: ['methods'], compute: ['utwente'], waiting: ['amir'] };
        const kept = applyFilters([...ITEMS, other], filters, '');
        expect(kept.map((one) => one.id)).toEqual(['one', 'look-hub2:two']);
    });

    it("counts that value over both hubs' projects another facet's value leaves", () => {
        const funded = (one: BoardItem, scheme: string): BoardItem => ({
            ...one,
            funding: [{ id: scheme, label: scheme }]
        });
        const items = [
            funded(item('one'), 'zonmw'),
            funded(item('two', 'look-hub2'), 'look-hub2:zonmw'),
            funded(item('three', 'look-hub2'), 'look-hub2:fwo'),
            {
                ...funded(item('four', 'look-hub2'), 'look-hub2:fwo'),
                domain: { id: 'look-hub2:other', label: 'Other', tone: '' }
            }
        ];
        const found = facets(items, PRESET, false, { filters: { funding: ['zonmw'] }, search: '' });
        const rows = (key: string) => found.find((facet) => facet.key === key)?.values;
        expect(rows('domain')).toEqual([
            { value: 'methods', label: 'methods', count: 2 },
            { value: 'other', label: 'other', count: 0 }
        ]);
        expect(rows('funding')?.map((one) => [one.value, one.count])).toEqual([
            ['fwo', 2],
            ['zonmw', 2]
        ]);
    });

    it.each<{ name: string; written: Record<string, string[]>; rows: unknown[] }>([
        {
            name: 'a tag written in two cases once, as most projects write it, over both hubs',
            written: { one: ['ECG'], 'lab:two': ['ECG'], 'lab:three': ['ecg'] },
            rows: [{ value: 'ecg', label: 'ECG', count: 3 }]
        },
        {
            name: 'a tag of two spellings equally written by the first in alphabetical order',
            written: { one: ['ECG'], 'lab:two': ['ecg'] },
            rows: [{ value: 'ecg', label: 'ecg', count: 2 }]
        },
        {
            name: 'the same spelling with the projects read the other way round',
            written: { 'lab:two': ['ecg'], one: ['ECG'] },
            rows: [{ value: 'ecg', label: 'ecg', count: 2 }]
        },
        {
            name: 'a project with no tag, or tags of no words, under the value for none',
            written: { one: ['ECG'], two: [], three: ['  '] },
            rows: [
                { value: 'ecg', label: 'ECG', count: 1 },
                { value: NONE, label: NONE, count: 2 }
            ]
        },
        {
            name: 'a tag __none__ as a tag of its own beside the value for none',
            written: { one: [NONE], two: [] },
            rows: [
                { value: ` ${NONE}`, label: NONE, count: 1 },
                { value: NONE, label: NONE, count: 1 }
            ]
        }
    ])('lists $name', (row) => {
        const projects = Object.entries(row.written).map(([id, tags]) =>
            project(id, id.startsWith('lab:') ? { root: 'lab', tags } : { tags })
        );
        const preset = mapPreset(CONFIG);
        const found = facets(boardItems(snapshotOf(projects), preset), preset);
        expect(found.find((facet) => facet.key === 'tag')?.values).toEqual(row.rows);
    });
});
