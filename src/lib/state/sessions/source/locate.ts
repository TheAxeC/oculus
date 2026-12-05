// Layer 2, client state. The paths a line of text names and where the server finds each: what a
// terminal's output links (views/sessions/terminal/grid/links/path-links.ts) and what Open File...
// opens from a typed path (shell/keys/lists/files/path-row.svelte.ts, through the terminals store's
// `locate`). `pathsIn` reads a line for runs that look like a path: absolute, under `~/`, relative
// with a folder in it or a bare name with an extension, each with an optional `:line` or
// `:line:col` after it; a URL's parts are no path. Whether such a run names a file is never guessed
// here: `locatePaths` asks the locate route (server/files/source/local-root.ts) in one request for
// the runs of one line, which answers each as a file under the workspace folder that holds it or
// under the `:local` root, a folder, or nothing.

import { z } from 'zod';
import { postWithToken, type TokenSource } from '../../shared/stores/token-post.ts';

/** The route that answers where paths are. */
const LOCATE_PATH = '/api/locate';

/** The most runs of one line asked about, the route's own bound. */
const LOCATE_MOST = 16;

/** A run of a line that may be a path, where it sits in the line and the place after it. */
export type PathRun = {
    /** Where the run starts in the line, and where it ends, the place after the path included. */
    start: number;
    end: number;
    path: string;
    line?: number;
    column?: number;
};

/**
 * A run of path characters with an optional `:line` or `:line:col` after it. The run may start
 * with `~/`, `./`, `../` or `/`; it is never read from the middle of a word, an address or another
 * path, which the look-behind keeps out.
 */
const RUN =
    /(?<![\w./~:%@+-])((?:~|\.{1,2})?\/?[\w.+@%~-]+(?:\/[\w.+@%~-]+)*\/?)(?::(\d+)(?::(\d+))?)?/g;

/** A last name with an extension, which makes a run without a slash a path. */
const EXTENDED = /\.[A-Za-z0-9]+$/;

/** The runs of a line that may be paths, at most LOCATE_MOST of them, in their order. */
export function pathsIn(text: string): PathRun[] {
    const runs: PathRun[] = [];
    for (const match of text.matchAll(RUN)) {
        const path = match[1].replace(/\.+$/, '');
        if (path === '' || path === '~' || /^\.+$/.test(path)) continue;
        if (!path.includes('/') && !EXTENDED.test(path)) continue;
        const start = match.index;
        // The place after the path is matched only when the path ran to it, no dot cut off.
        const lineText = match.at(2);
        const columnText = match.at(3);
        const placed = match[1].length === path.length && lineText !== undefined;
        const end = start + (placed ? match[0].length : path.length);
        const line = placed ? Number(lineText) : undefined;
        const column = placed && columnText !== undefined ? Number(columnText) : undefined;
        runs.push({
            start,
            end,
            path,
            ...(line === undefined ? {} : { line }),
            ...(column === undefined ? {} : { column })
        });
        if (runs.length === LOCATE_MOST) break;
    }
    return runs;
}

/** Where the server found a path: a file under a root, a folder, or nothing. */
export type Located = { root: string; path: string } | { error: 'folder' | 'missing' };

const locatedShape = z.union([
    z.object({ root: z.string(), path: z.string() }),
    z.object({ error: z.enum(['folder', 'missing']) })
]);

const answerShape = z.object({ places: z.array(locatedShape) });

/**
 * Where each path is, in the order asked, a relative one read from the folder the pane of
 * `terminal` is in, or from the home folder with no terminal; null when the request failed or the
 * answer does not hold one place per path.
 */
export async function locatePaths(
    writes: TokenSource,
    terminal: string | undefined,
    paths: readonly string[]
): Promise<Located[] | null> {
    if (paths.length === 0) return [];
    try {
        const body = terminal === undefined ? { paths } : { terminal, paths };
        const response = await postWithToken(LOCATE_PATH, body, writes);
        if (!response.ok) return null;
        const answer = answerShape.safeParse(await response.json());
        if (!answer.success || answer.data.places.length !== paths.length) return null;
        return answer.data.places;
    } catch {
        return null;
    }
}
