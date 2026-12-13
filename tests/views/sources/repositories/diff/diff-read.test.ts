// Layer 4, view tests. The key a diff pane's read is made under (readKeyOf in diff-read.ts) moves
// with the hash of the file on disk for the comparison of a save conflict and for no other pane.
// The pane reads again when its key changes, so a key that missed a move of the file would leave
// the left side of the conflict showing the text the disk held before, and a reader who then
// presses Overwrite would write over a change they never saw. A key that moved for any other pane
// would read a working-tree diff or a Replace Preview again at every change of its file. The pane
// of a file of the Refactor Preview moves with the preview's revision, which a check changes, and
// with no change of the file on disk.
//
// The pane a group head's Open Changes opens reads the paths of the group: a session's pane the
// paths its section lists, and the Repositories view's pane the group read uncut where the channel
// cut it. A session's pane that read uncut would open hundreds of diffs its section never listed.

import { afterEach, describe, expect, it, vi } from 'vitest';
import type { GitEntry } from '../../../../../src/lib/data/model/index.ts';
import type { ReplacePreview } from '../../../../../src/lib/data/file-ops.ts';
import { diffState } from '../../../../../src/lib/state/sources/repositories/diff/subject.ts';
import { groupSubject } from '../../../../../src/lib/views/shared/changes/groups/change-menu.ts';
import {
    readKeyOf,
    readPaneDiff
} from '../../../../../src/lib/views/sources/repositories/diff/diff-read.ts';
import { git } from '../../../../fixtures/sessions-fixture.ts';

const PREVIEW: ReplacePreview = {
    query: { q: 'old', word: false, case: false, regex: false, under: '' },
    replace: 'new',
    preserveCase: false,
    hits: [{ line: 3, at: 4 }]
};

/** The hash the disk answers for the one file, read again by a later call of the key. */
function disk(hash: string): (root: string, path: string) => string {
    return () => hash;
}

describe('the read key of a diff pane', () => {
    const pane = { id: 'diff:hub:notes.md', root: 'hub', path: 'notes.md' };

    it('changes with the disk hash for the compare of a save conflict', () => {
        const held = { ...pane, unsaved: 'source:hub:notes.md' };
        expect(readKeyOf(held, disk('aaaa'))).not.toBe(readKeyOf(held, disk('bbbb')));
        expect(readKeyOf(held, disk('aaaa'))).toBe(readKeyOf(held, disk('aaaa')));
    });

    it('stays the same for a working-tree compare when the file changes', () => {
        expect(readKeyOf(pane, disk('aaaa'))).toBe(readKeyOf(pane, disk('bbbb')));
    });

    it('stays the same for a Replace Preview when the file changes', () => {
        const held = { ...pane, replace: PREVIEW };
        expect(readKeyOf(held, disk('aaaa'))).toBe(readKeyOf(held, disk('bbbb')));
        expect(readKeyOf(held, disk('aaaa'))).not.toBe(readKeyOf(pane, disk('aaaa')));
    });

    it('moves with the revision of a Refactor Preview and stays the same when the file changes', () => {
        const held = { ...pane, refactor: { id: '3' } };
        const at = (revision: number, hash: string) => readKeyOf(held, disk(hash), () => revision);
        expect(at(1, 'aaaa')).not.toBe(at(2, 'aaaa'));
        expect(at(1, 'aaaa')).toBe(at(1, 'bbbb'));
        expect(at(1, 'aaaa')).not.toBe(readKeyOf(pane, disk('aaaa')));
        expect(at(1, 'aaaa')).not.toBe(
            readKeyOf({ ...pane, refactor: { id: '4' } }, disk('aaaa'), () => 1)
        );
    });
});

/** One changed entry at `path`. */
function changed(path: string): GitEntry {
    return { path, status: 'M', added: 1, deleted: 0 };
}

/** A repository whose changed list the channel cut: two paths listed of 409. */
const CUT = git({
    unstaged: [changed('a.txt'), changed('b.txt')],
    held: { staged: 0, changes: 409, untracked: 0, merge: 0 }
});

/** The uncut read's answer: three changed paths. */
const UNCUT = {
    lists: {
        staged: [],
        unstaged: [changed('a.txt'), changed('b.txt'), changed('c.txt')],
        untracked: [],
        conflicted: [],
        held: { staged: 0, changes: 3, untracked: 0, merge: 0 }
    }
};

/** Every URL the pane's read asked for, answering the uncut read with UNCUT. */
function asked(): string[] {
    const urls: string[] = [];
    vi.stubGlobal('fetch', (url: string) => {
        urls.push(url);
        const body = url.includes('status=') ? UNCUT : { files: [] };
        return Promise.resolve(new Response(JSON.stringify(body), { status: 200 }));
    });
    return urls;
}

describe("the paths a group head's Open Changes reads", () => {
    afterEach(() => vi.unstubAllGlobals());

    const noSides = () => null;

    it('reads the paths a session lists, never the group uncut', async () => {
        const urls = asked();
        const state = diffState(groupSubject('/w/hub', 'changed', '', 's1'), 'Changes');
        await readPaneDiff(state, CUT, '', noSides);
        expect(urls.some((url) => url.includes('status='))).toBe(false);
        expect(urls.map((url) => new URL(url, 'http://x').searchParams.get('path'))).toEqual([
            'a.txt',
            'b.txt'
        ]);
    });

    it("reads the Repositories view's group uncut where the channel cut it", async () => {
        const urls = asked();
        const state = diffState(groupSubject('/w/hub', 'changed', '', undefined), 'Changes');
        await readPaneDiff(state, CUT, '', noSides);
        expect(urls[0]).toContain('status=');
        expect(
            urls.slice(1).map((url) => new URL(url, 'http://x').searchParams.get('path'))
        ).toEqual(['a.txt', 'b.txt', 'c.txt']);
    });
});
