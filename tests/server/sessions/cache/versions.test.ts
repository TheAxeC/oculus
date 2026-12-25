// Layer 2, server tests. Two servers of different reader versions over one transcript cache folder
// (sessions/cache/cache.ts), as the development server and the app are after a change of the
// reader: each holds what it read at its start, reads the transcripts of its own stores, and
// writes the entries it read further, so the entries of the other one stay as they are, at a save
// and at a load. The stores and the cache are made under the system temporary directory, with their
// times set from the moment the case runs.

import { appendFileSync } from 'node:fs';
import { describe, expect } from 'vitest';
import { holdCache } from '../../../../src/lib/server/sessions/cache/cache.ts';
import { scanBatches } from '../../../../src/lib/server/sessions/stores/transcripts.ts';
import { it } from '../../../fixtures/scratch.ts';
import { cacheStamps, cachedFiles, cachedName } from '../../../fixtures/sessions-fixture.ts';
import { HOUR, answer, prompt, put, store } from './scan-store.ts';

describe('two servers of different reader versions over one cache', () => {
    it('leave the entries of each other, at every save and every load', () => {
        const one = store();
        const other = store();
        const { cache } = one;
        const at = Date.now() - HOUR;
        const mine = put(one.path('mine'), prompt('mine', 'one', at), at);
        const quiet = put(one.path('quiet'), prompt('quiet', 'one', at), at);
        const theirs = put(other.path('theirs'), prompt('theirs', 'one', at), at);
        const idle = put(other.path('idle'), prompt('idle', 'one', at), at);
        /** A server of the reader `version` over the stores of `ask`, and its scan. */
        const server = (version: string, { ask }: typeof one) => {
            const held = holdCache(cache, version);
            return () => scanBatches({ ...ask, cachePath: cache, version, cache: held });
        };
        const first = server('one', one);
        const second = server('two', other);
        first();
        second();
        const versions = (): Record<string, string> =>
            Object.fromEntries([...cachedFiles(cache)].map(([path, file]) => [path, file.version]));
        const every = { [mine]: 'one', [quiet]: 'one', [theirs]: 'two', [idle]: 'two' };
        expect(versions()).toEqual(every);
        const unchanged = cacheStamps(cache);
        for (const path of [mine, theirs]) appendFileSync(path, answer('more', Date.now()));
        first();
        second();
        const saved = cacheStamps(cache);
        for (const path of [quiet, idle].map(cachedName)) {
            expect(saved[path]).toEqual(unchanged[path]);
        }
        expect(versions()).toEqual(every);
        holdCache(cache, 'one');
        holdCache(cache, 'two');
        expect(cacheStamps(cache)).toEqual(saved);
    });
});
