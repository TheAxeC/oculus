// Layer 3, view tests. The files a session's Changes section counts as the session's own
// (views/shared/sessions/sections/changes/changes-folds.ts `sessionEdits`): every file the session
// and its agents edited, each once by its real path, the newest first.
//
// A section that kept only the newest of them would leave a change of an older file out of the
// session's own and list it as nobody's.

import { describe, expect, it } from 'vitest';
import type { SessionFile } from '../../../../src/lib/data/model/index.ts';
import { sessionEdits } from '../../../../src/lib/views/shared/sessions/sections/changes/changes-folds.ts';

/** `count` edited files under `/work/repo`, the later ones the newer. */
function edited(prefix: string, count: number): SessionFile[] {
    return Array.from({ length: count }, (_, at) => ({
        path: `/work/repo/${prefix}-${String(at)}.txt`,
        tool: 'Edit',
        count: 1,
        last: new Date(Date.parse('2026-12-01T09:00:00Z') + at * 1000).toISOString(),
        edited: true,
        real: `/work/repo/${prefix}-${String(at)}.txt`
    }));
}

describe('the files a session edited', () => {
    it('lists every one of 250 files the session edited, the newest first', () => {
        const files = edited('own', 250);
        const edits = sessionEdits({ files }, [], null);
        expect(edits.files.map((file) => file.path)).toEqual(
            [...files].reverse().map((file) => file.path)
        );
    });
});
