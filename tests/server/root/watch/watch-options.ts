// Layer 4, test helper. The options of a sessions watcher (root/watch/sessions.ts) over the scratch
// folders of a case, its file events and its slow clock turned off, so a scan runs only when the
// watcher starts, when the case asks for one and at the liveness re-check it turns on.

import { join } from 'node:path';
import type { SessionsWatchOptions } from '../../../../src/lib/server/root/watch/sessions.ts';

/**
 * The options over the transcripts of `dir` and the state files of `state`, with a liveness
 * re-check every `liveness` milliseconds, or none for 0.
 */
export function watchOptions(
    dir: string,
    state: string,
    liveness = 0
): SessionsWatchOptions & { cache: string } {
    return {
        stores: [join(dir, 'projects')],
        codexStores: [],
        registries: [],
        cache: join(state, 'transcript-cache'),
        overrides: join(state, 'sessions.json'),
        liveness,
        rescanEvery: 0,
        debounce: 600000
    };
}
