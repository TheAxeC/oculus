// Layer 2, client state test. Where each entry of a collection is read from (`entrySpot`), the
// key a collection view draws its cards by and the faults of its entries are kept by: the entries
// read from folders of their own share the index -1, so each is told apart by its `project.yml`.
// Two cards under one key stop the view from drawing, and a fault of one folder entry drawn on
// another marks the wrong card.

import { describe, expect } from 'vitest';
import {
    entrySpot,
    identityFaults,
    type Entry
} from '../../../src/lib/state/boards/collection/index.ts';
import { it } from '../../fixtures/scratch.ts';

/** A funding entry read from the folder `folder` of its own, keyed `key`. */
function inFolder(key: string, folder: string): Entry {
    return {
        id: key,
        title: folder,
        fields: { key },
        file: `/hub/funding/${folder}/project.yml`,
        index: -1,
        folder: { path: `funding/${folder}`, dir: `/hub/funding/${folder}` }
    };
}

const row: Entry = {
    id: 'fair',
    title: 'FAIR',
    fields: { key: 'fair' },
    file: '/hub/.oculus/data/academic/funding.yml',
    index: 0
};

describe('where an entry is read from (entrySpot)', () => {
    it('tells apart two entries read from folders and a row', () => {
        const spots = [inFolder('ecf', 'ecf'), inFolder('veni', 'veni'), row].map(entrySpot);
        expect(new Set(spots).size).toBe(3);
    });

    it('keeps the fault of a folder entry with an empty key to that entry alone', () => {
        const empty = inFolder('', 'blank');
        const other = inFolder('veni', 'veni');
        const faults = identityFaults([row, empty, other], 'key');
        expect(faults.get(entrySpot(empty))).toMatchObject({ kind: 'empty', own: true });
        expect(faults.get(entrySpot(other))).toBeUndefined();
        expect(faults.get(entrySpot(row))).toBeUndefined();
    });
});
