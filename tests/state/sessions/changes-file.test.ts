// Layer 2, client state test. How the History view names the file of a row: the record holds the
// absolute path, a file under the primary hub's folder reads as its path inside it, a file under a
// served folder as the folder's name and the path inside it, and a file outside every served
// folder as its absolute path. The primary hub is given by its place: the workspace folder holding
// it and its path inside that folder.
//
// What this does NOT cover: the fetch of the log and the filter of its rows.

import { describe, expect, it } from 'vitest';
import { fileShown } from '../../../src/lib/state/sessions/changes.svelte.ts';

const ROOTS = [
    { key: 'research-hub', dir: '/work/research-hub' },
    { key: 'lab', dir: '/work/lab' }
];

/** The primary hub at the top of the workspace folder `root`. */
const atTop = (root: string): { root: string; path: string } => ({ root, path: '' });

describe('the file of a History row', () => {
    it.each([
        [
            'a file of the primary',
            '/work/research-hub/.oculus/data/academic/tasks.yml',
            atTop('research-hub'),
            '.oculus/data/academic/tasks.yml'
        ],
        [
            'a file of another served folder',
            '/work/lab/.oculus/data/academic/tasks.yml',
            atTop('research-hub'),
            'lab/.oculus/data/academic/tasks.yml'
        ],
        [
            'the same file after the primary moved',
            '/work/research-hub/.oculus/data/academic/tasks.yml',
            atTop('lab'),
            'research-hub/.oculus/data/academic/tasks.yml'
        ],
        [
            'a file of a primary hub that lies in a folder of its workspace folder',
            '/work/research-hub/hubs/main/.oculus/data/academic/tasks.yml',
            { root: 'research-hub', path: 'hubs/main' },
            '.oculus/data/academic/tasks.yml'
        ],
        [
            'a file outside the served folders',
            '/home/me/.oculus/sessions.json',
            atTop('lab'),
            '/home/me/.oculus/sessions.json'
        ]
    ])('names %s', (_row, file, primary, shown) => {
        expect(fileShown(file, ROOTS, primary)).toBe(shown);
    });

    it("names a file of the workspace folder outside the primary hub it holds by the folder's name and its path, and one inside the hub by its path in the hub", () => {
        const nested = { root: 'research-hub', path: 'hubs/main' };
        expect(
            [
                '/work/research-hub/projects/a/README.md',
                '/work/research-hub/hubs/main-old/README.md',
                '/work/research-hub/hubs/main/README.md'
            ].map((file) => fileShown(file, ROOTS, nested))
        ).toEqual([
            'research-hub/projects/a/README.md',
            'research-hub/hubs/main-old/README.md',
            'README.md'
        ]);
    });

    it('names a file by its absolute path when the workspace has no primary and no folder holds it', () => {
        expect(fileShown('/work/none/x.yml', ROOTS, null)).toBe('/work/none/x.yml');
    });
});
