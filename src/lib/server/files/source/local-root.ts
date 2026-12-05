// Layer 2, server. The `:local` root: a file outside every folder of the open workspace that the
// editor opens read and write, as a path a terminal's output or Open File... names, addressed by
// the root key `:local` and its absolute path. Only the routes the editor opens, reads, saves and
// follows a file through are handed it (`withLocalRoot`: the file route, the source route and the
// `source:` channel); every other route that takes a root is handed the workspace's folders alone,
// so it refuses `:local` as a root it does not serve and no `:local` path is listed, searched or
// walked. The path is resolved with realpath before any read or write (files.ts
// `resolveRootPath`), and a folder, a socket or a missing file is no file to open.
//
// `locate` answers where a path a reader names is: a file inside a workspace folder is that
// folder's, however it is spelled (relative, absolute, under `~/`, or through a link), so one file
// has one tab; a file outside them all is `:local`'s. The locate route (`handleLocate`) answers the
// paths of one terminal line or of the palette's query in one request, each against the folder the
// terminal's pane is in at that moment, or the home folder for none.

import { json } from '@sveltejs/kit';
import { statSync } from 'node:fs';
import { homedir } from 'node:os';
import { isAbsolute, relative, resolve } from 'node:path';
import { z } from 'zod';
import { LOCAL_ROOT } from '../../../data/helpers/files/address.ts';
import { tokenedBody } from '../../core/auth.ts';
import { inside, realPath } from '../../core/paths.ts';
import { expandHome, type Root } from '../workspace/folders.ts';

/** The root a file outside every workspace folder is read and written under. */
const LOCAL: Root = { key: LOCAL_ROOT, dir: '/' };

/** The roots of the editor's file, source and save routes: the workspace's folders and `:local`. */
export function withLocalRoot(roots: readonly Root[]): Root[] {
    return [...roots.filter((one) => one.key !== LOCAL_ROOT), LOCAL];
}

/** Where a path is: a file under a root and its path there, or why it opens nothing. */
type Located = { root: string; path: string } | { error: 'folder' | 'missing' };

/**
 * Where the file a reader names is: a path under `~/` from the home folder, a relative one from
 * `from`, then resolved with realpath; under the workspace folder that holds it most closely, else
 * under `:local` with its real absolute path. A folder is `folder`; nothing there, a socket or any
 * other thing that is no file, and a path a link loop leaves unresolved, are `missing`.
 */
function locate(roots: readonly Root[], path: string, from: string): Located {
    const spelled = expandHome(path);
    const real = realPath(isAbsolute(spelled) ? spelled : resolve(from, spelled));
    if (real === null) return { error: 'missing' };
    try {
        const info = statSync(real);
        if (info.isDirectory()) return { error: 'folder' };
        if (!info.isFile()) return { error: 'missing' };
    } catch {
        return { error: 'missing' };
    }
    let best: { root: string; dir: string } | null = null;
    for (const root of roots) {
        if (root.key === LOCAL_ROOT) continue;
        const dir = realPath(expandHome(root.dir));
        if (dir === null || !inside(real, dir)) continue;
        if (best === null || dir.length > best.dir.length) best = { root: root.key, dir };
    }
    if (best === null) return { root: LOCAL_ROOT, path: real };
    return { root: best.root, path: relative(best.dir, real) };
}

/** The most paths one locate request may name: a terminal line's candidates or one query. */
const LOCATE_MOST = 16;

/** The longest path a locate request may name. */
const PATH_LONGEST = 4096;

/** A locate request: the terminal whose pane's folder a relative path is read from, the paths. */
const locateShape = z.object({
    terminal: z.string().max(200).optional(),
    paths: z.array(z.string().min(1).max(PATH_LONGEST)).max(LOCATE_MOST)
});

/**
 * POST /api/locate: where each path of the body is (`locate`), in the order asked, behind the
 * write token. `folderOf` answers the folder a terminal's pane is in now, or null when the
 * terminal names no pane; a request with no terminal, or one whose pane has no folder, reads a
 * relative path from the home folder.
 */
export async function handleLocate(
    request: Request,
    token: string,
    text: () => Record<string, string>,
    roots: readonly Root[],
    folderOf: (terminal: string) => Promise<string | null>
): Promise<Response> {
    const read = await tokenedBody(request, token, { text });
    if (read instanceof Response) return read;
    const body = locateShape.safeParse(read.body);
    if (!body.success) return json({ error: 'paths must be a list of paths' }, { status: 400 });
    const terminal = body.data.terminal;
    const from = (terminal === undefined ? null : await folderOf(terminal)) ?? homedir();
    const places = body.data.paths.map((path) => locate(roots, path, from));
    return json({ places }, { headers: { 'cache-control': 'no-store' } });
}
