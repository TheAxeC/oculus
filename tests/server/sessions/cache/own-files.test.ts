// Layer 2, server tests. The transcript cache writes and removes only its own files
// (sessions/cache/folder.ts): the machine's `sessions_cache` may name any path, so whatever else is
// in that folder stays as it is through a load, a scan, the background pass and the removal of an
// entry, and a path no folder can be made at leaves the sessions listed and what stands there as it
// was. The stores and the folders are made under the system temporary directory, with their times
// set from the moment the case runs.

import { readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect } from 'vitest';
import { createScanner } from '../../../../src/lib/server/sessions/stores/changes.ts';
import { it, plantScratch } from '../../../fixtures/scratch.ts';
import { cachedFiles } from '../../../fixtures/sessions-fixture.ts';
import { DAY, HOUR, folded, prompt, put, records, store } from './scan-store.ts';

/** One row: the reader's files, the cache's path among them, and whether entries are kept. */
type Row = { name: string; files: Record<string, string>; cache: string; kept: boolean };

const ROWS: Row[] = [
    {
        name: 'a folder that holds files and a folder of the reader',
        cache: 'mine',
        files: {
            'mine/notes.json': '{"mine":1}',
            'mine/reach.json': '{"claude":1}',
            [`mine/${'g'.repeat(64)}.json`]: '{"entry":{"path":"/gone.jsonl"}}',
            'mine/notes.json.123': 'a copy',
            'mine/papers/deep.json': '{}'
        },
        kept: true
    },
    {
        name: 'a path where a file stands',
        cache: 'mine',
        files: { mine: 'a text of the reader' },
        kept: false
    },
    {
        name: 'a path below a file',
        cache: 'mine/cache',
        files: { mine: 'a text of the reader' },
        kept: false
    }
];

describe('the transcript cache at a path the reader uses too', () => {
    it.each(ROWS)('$name: lists the sessions and leaves the rest', async (row) => {
        const { ask, path } = store();
        const at = Date.now() - HOUR;
        const gone = put(path('gone'), prompt('gone', 'of gone', at), at);
        put(path('new'), prompt('new', 'of new', at), at);
        put(path('old'), prompt('old', 'of old', at - 5 * DAY), at - 5 * DAY);
        const dir = plantScratch('oculus-own-files-', row.files);
        const cache = join(dir, row.cache);
        /** Each of the reader's files as it stands: its inode, its last write and its text. */
        const standing = (): [string, number, number, string][] =>
            Object.keys(row.files).map((name) => {
                const { ino, mtimeMs } = statSync(join(dir, name));
                return [name, ino, mtimeMs, readFileSync(join(dir, name), 'utf8')];
            });
        const first = standing();
        const { signal } = new AbortController();
        const asked = { ...ask, cachePath: cache };

        // A load, a scan and a pass, then the removal of an entry, then the load of a new thread.
        const scan = createScanner();
        const held = records();
        held.take(scan(asked, signal));
        await folded(scan, asked, signal, held);
        expect(held.shown().map(([id, , , title]) => [id, title])).toEqual([
            ['gone', 'of gone'],
            ['new', 'of new'],
            ['old', 'of old']
        ]);
        rmSync(gone);
        scan(asked, signal);
        const again = records();
        const next = createScanner();
        again.take(next(asked, signal));
        await folded(next, asked, signal, again);
        expect(again.shown().map(([id]) => id)).toEqual(['new', 'old']);

        expect(standing()).toEqual(first);
        expect(readdirSync(dir)).toEqual(['mine']);
        if (!row.kept) return;
        expect([...cachedFiles(cache).keys()].sort()).toEqual([path('new'), path('old')]);
    });
});
