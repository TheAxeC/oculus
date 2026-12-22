// Layer 2, client-state tests. Where the server finds a list of paths (state/sessions/source/
// locate.ts `locatePaths`): the paths go to the locate route in one request, and the places come
// back in the order asked, so a drop of any number of files from Finder opens them all, in the
// order dropped. A request that fails answers null. The runs of a line that may be paths
// (`pathsIn`) are every one the line holds. The route is a stub of `fetch` that answers each path
// with a file of that name.

import { afterEach, describe, expect, it, vi } from 'vitest';
import { locatePaths, pathsIn } from '../../../../src/lib/state/sessions/source/locate.ts';

afterEach(() => vi.unstubAllGlobals());

const writes = { writeToken: () => 'token', renewToken: () => Promise.resolve() };

/** The paths each request asked about, with the route answering a file for each, or refusing. */
function route(refuse = false): string[][] {
    const asked: string[][] = [];
    vi.stubGlobal('fetch', (_url: string, init: { body: string }) => {
        const { paths } = JSON.parse(init.body) as { paths: string[] };
        asked.push(paths);
        const places = paths.map((path) => ({ root: 'r', path }));
        return Promise.resolve(
            refuse
                ? new Response('{}', { status: 500 })
                : new Response(JSON.stringify({ places }), { status: 200 })
        );
    });
    return asked;
}

const PATHS = Array.from({ length: 20 }, (_, at) => `/Users/reader/file-${String(at)}.txt`);

describe('the places of a list of paths', () => {
    it('asks for 20 paths in one request and answers them in order', async () => {
        const asked = route();
        const places = await locatePaths(writes, undefined, PATHS);
        expect(asked).toEqual([PATHS]);
        expect(places).toEqual(PATHS.map((path) => ({ root: 'r', path })));
    });

    it('answers null when the request fails', async () => {
        route(true);
        expect(await locatePaths(writes, undefined, PATHS)).toBeNull();
    });
});

describe('the runs of a line that may be paths', () => {
    it('reads every one of 20 paths a line names', () => {
        expect(pathsIn(PATHS.join(' ')).map((run) => run.path)).toEqual(PATHS);
    });
});
