// Layer 4, test. The file an entry is written in (`entryFile`): its own `project.yml`, named under
// the workspace folder that holds it, for an entry with a folder of its own, and the file of its
// collection for a row of that file. The folders are given as the client's file state gives them.

import { describe, expect, it } from 'vitest';
import { entryFile } from '../../../../src/lib/views/shared/forms/entry-file.ts';

const LISTED = { root: 'lab', path: 'hub/data/talks.yml' };

/** The client's workspace folders: `lab`, which holds the primary hub, and `home`. */
const client = {
    fs: {
        roots: () => [
            { key: 'lab', dir: '/w/lab', real: '/w/lab' },
            { key: 'home', dir: '/w/home', real: '/w/home' }
        ],
        primaryHub: () => ({ key: 'main', root: 'lab', path: 'hub' })
    }
} as unknown as Parameters<typeof entryFile>[0];

describe('the file an entry is written in', () => {
    it('is its own file for an entry with a folder, in whichever workspace folder it lies', () => {
        const own = (file: string): Parameters<typeof entryFile>[1] => ({
            file,
            folder: { root: 'home', dir: '/w/home/hub', path: 'hub' }
        });
        expect(entryFile(client, own('/w/home/hub/project.yml'), LISTED)).toEqual({
            root: 'home',
            path: 'hub/project.yml'
        });
        expect(entryFile(client, own('/w/lab/talks/one/project.yml'), null)).toEqual({
            root: 'lab',
            path: 'talks/one/project.yml'
        });
    });

    it('is the file of the collection for a row of it and for an entry no file holds', () => {
        expect(entryFile(client, { file: '/w/lab/hub/data/talks.yml' }, LISTED)).toEqual(LISTED);
        expect(entryFile(client, null, LISTED)).toEqual(LISTED);
    });
});
