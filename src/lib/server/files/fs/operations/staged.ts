// Layer 2, server. The pieces of an upload too large for one request, gathered in a folder of the
// server's own before the upload lands: the page sends a file of any size a piece at a time, each
// appended to the file of its upload, and the upload that names that file (`staged`) then lands it
// as an upload of one request lands its bytes. This is how VS Code's browser upload sends a file
// over a megabyte into its target a piece at a time (`doUploadFileBuffered`), with the target here
// written once, whole, when the last piece is in, so no folder the Files view or the photo wall
// lists holds half a file. The Files view's upload (fs/ops.ts) and the photo wall's
// (content/memories.ts) both gather their pieces here.
//
// An upload is named by an id the page makes (a UUID), so the server holds nothing between the
// pieces but the file itself, and a name that is no UUID is refused before it touches the folder.
// A piece names where in the file it starts: the first starts at zero and makes the file anew, and
// any other must start where the file ends, so a piece sent twice or out of turn is refused rather
// than written into the middle. A staged file is removed when its upload lands, and a staged file
// nothing lands stays in the system's temporary folder, which the system clears.
//
// A staged file lands by a rename over its target, so the target is the whole file or the file it
// was before, never a part of the new one, and no folder holds a part of it while it lands. When
// the staging folder and the target lie on two file systems, where no rename reaches, it is copied
// beside the target under a name that starts with `LANDING_PREFIX`, which no listing of a folder
// and no list of names shows, and that copy is renamed over the target.

import {
    appendFileSync,
    copyFileSync,
    mkdirSync,
    renameSync,
    rmSync,
    statSync,
    writeFileSync
} from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { LANDING_PREFIX } from '../../../../data/helpers/search/query.ts';

/** What an upload's id is: a UUID, and so a name with no folder in it. */
export const STAGED_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** The folder the pieces are gathered in when the caller names none. */
export function defaultStaging(): string {
    return join(tmpdir(), 'oculus-uploads');
}

/** The bytes of a base64 text, or null for a text that is not base64. */
export function decodedBase64(data: string): Buffer | null {
    if (data.length % 4 !== 0 || !/^[A-Za-z0-9+/]*={0,2}$/.test(data)) return null;
    return Buffer.from(data, 'base64');
}

/**
 * Append one piece, as base64, to the file of upload `id` in `dir`: `ok`, `bad` for an id that is
 * no UUID or a piece that is not base64, `gap` for a piece that does not start where the file ends,
 * or `failed` when the folder or the file could not be written.
 */
export function stagePart(
    dir: string,
    id: string,
    at: number,
    data: string
): 'ok' | 'bad' | 'gap' | 'failed' {
    const bytes = decodedBase64(data);
    if (!STAGED_ID.test(id) || bytes === null) return 'bad';
    const file = join(dir, id);
    try {
        if (at === 0) {
            mkdirSync(dir, { recursive: true, mode: 0o700 });
            writeFileSync(file, bytes, { mode: 0o600 });
            return 'ok';
        }
        if (stagedSize(file) !== at) return 'gap';
        appendFileSync(file, bytes);
        return 'ok';
    } catch {
        return 'failed';
    }
}

/** The size of a staged file, or -1 when there is none. */
function stagedSize(file: string): number {
    try {
        return statSync(file).size;
    } catch {
        return -1;
    }
}

/** The path of the staged file of upload `id` in `dir`, or null when there is none. */
export function stagedFile(dir: string, id: string): string | null {
    if (!STAGED_ID.test(id)) return null;
    const file = join(dir, id);
    return stagedSize(file) < 0 ? null : file;
}

/** Remove the staged file of upload `id`, which its upload has landed or will never land. */
export function dropStaged(dir: string, id: string): void {
    if (STAGED_ID.test(id)) rmSync(join(dir, id), { force: true });
}

/**
 * Write the staged file `from` as `target`: renamed over it, or across two file systems copied
 * beside it under a name no listing shows and renamed over it from there. A copy that fails removes
 * what it wrote and throws.
 */
export function landStaged(from: string, target: string): void {
    try {
        renameSync(from, target);
        return;
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'EXDEV') throw error;
    }
    const beside = join(dirname(target), `${LANDING_PREFIX}${basename(from)}`);
    try {
        copyFileSync(from, beside);
        renameSync(beside, target);
    } catch (error) {
        rmSync(beside, { force: true });
        throw error;
    }
}
