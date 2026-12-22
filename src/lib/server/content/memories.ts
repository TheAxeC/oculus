// Layer 2, server. The photo wall's folder: which pictures are in it, one of them streamed, and one
// added. routes/api/(docs)/memories/+server.ts is the endpoint and holds nothing but its GET and
// POST, since a route module may export only its verbs.
//
// The rules the folders are read under are server/content/images.ts's, the same ones the wallpaper
// route obeys: each folder is resolved under its hub and replaced by the standard one if it is not
// inside it, a path that leaves the folder is refused, only the four picture extensions are served,
// and every request is judged by where it came from. What is here is the wall's own half: the list
// the view draws its tiles from, which holds the photo wall of every hub of the workspace with
// every folder under it, each picture's hub and path in the folder with its width and height so a
// tile has its picture's shape before the picture arrives, a picture served as
// `<hub key>/<file path>`, and the upload of one picture into the primary hub's folder itself (the
// first hub's when the workspace has no primary). A picture of any size is taken: the page sends
// one larger than a piece a piece at a time, gathered as the Files view's upload gathers its
// pieces (files/fs/operations/staged.ts), and then the upload that names them.
//
// An upload is behind the write token as well as the origin guard, and the name is reduced to its
// last segment before anything is done with it, so a name that tried to reach out of the folder is
// a file name in the folder or is refused. The three extensions the wall accepts are the JPEG and
// PNG ones: a picture arrives from a camera or a phone, and `.webp` is served if the reader puts
// one in the folder by hand but is not something the control offers to write.
//
// The extension is not taken as the reader's word for what the file is: the first bytes must be the
// ones that format starts with, and must be the format the extension names, so a script or a text
// file cannot be written under a picture's name into a folder the page then draws from.

import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { byKey } from '../../data/helpers/guards.ts';
import type { Picture } from '../../data/model/index.ts';
import { tokenedBody } from '../core/auth.ts';
import { writeBytesAtomic } from '../core/json.ts';
import { words } from '../core/words.ts';
import {
    defaultStaging,
    dropStaged,
    landStaged,
    STAGED_ID,
    stagedFile,
    stagePart
} from '../files/fs/operations/staged.ts';
import { images, isName, sizeOf, stream, type HubPictures } from './images.ts';
import { closeSync, existsSync, openSync, readSync } from 'node:fs';
import { basename, extname, join } from 'node:path';

/** The extensions an upload may carry. The wall serves `.webp` too; nothing writes one. */
const UPLOADED = ['.jpg', '.jpeg', '.png'];

/** The bytes each accepted format begins with, by the extension that names it. */
const MAGIC: Record<string, number[][]> = {
    '.jpg': [[0xff, 0xd8, 0xff]],
    '.jpeg': [[0xff, 0xd8, 0xff]],
    '.png': [[0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]]
};

/**
 * The pictures of every hub's photo wall and the folders under it, hubs in the workspace's order
 * and each hub's pictures in path order, each with the size the head of its file gives. The sizes
 * are read on every listing rather than kept, since a kept size would be stale the moment a picture
 * of the same name replaced it; a listing reads the head of each, READ_CAP bytes, and past it the
 * heads of the segments or chunks a walk steps over (images.ts).
 */
export function pictures(hubs: readonly HubPictures[]): Picture[] {
    return hubs.flatMap((one) =>
        images(one.memories).map((name) => {
            const size = sizeOf(join(one.memories, name));
            return { hub: one.hub, name, width: size?.width ?? null, height: size?.height ?? null };
        })
    );
}

/**
 * What an upload was asked to write: the file's own name, and its bytes as base64 or the id of the
 * upload whose pieces were gathered (files/fs/operations/staged.ts).
 */
export type Upload = { name: string; data: string } | { name: string; staged: string };

/** One piece of an upload larger than one piece: its upload's id, where it starts, its bytes. */
type Piece = { id: string; at: number; data: string };

/** What an upload answers with: the name it wrote, or the one word saying what was wrong. */
export type UploadOutcome =
    { written: string } | { error: 'name' | 'data' | 'taken' | 'unwritable' };

/**
 * The folder an upload goes to: the primary hub's photo wall, else the first hub's, and null when
 * the workspace has no hub.
 */
export function addFolder(hubs: readonly HubPictures[], primary: string | null): string | null {
    const own = hubs.find((one) => one.hub === primary) ?? hubs.at(0);
    return own?.memories ?? null;
}

/** The body of an upload: a name and the data, or a name and the id of its gathered pieces. */
const uploadShape = z.union([
    z.object({ name: z.string(), data: z.string() }),
    z.object({ name: z.string(), staged: z.string().regex(STAGED_ID) })
]) satisfies z.ZodType<Upload>;

/** The body of one piece. */
const pieceShape = z.object({
    id: z.string().regex(STAGED_ID),
    at: z.number().int().min(0),
    data: z.string()
}) satisfies z.ZodType<Piece>;

/** Read the body of an upload, or null when it is not one. */
export function upload(body: unknown): Upload | null {
    const held = uploadShape.safeParse(body);
    return held.success ? held.data : null;
}

/** The first bytes of a file, as many as the longest mark of a format, or none when unread. */
function headOf(path: string): Uint8Array {
    try {
        const head = Buffer.alloc(8);
        const fd = openSync(path, 'r');
        try {
            return head.subarray(0, readSync(fd, head, 0, head.length, 0));
        } finally {
            closeSync(fd);
        }
    } catch {
        return new Uint8Array(0);
    }
}

/** Whether the bytes begin the way the named extension's format does. */
export function isPicture(name: string, bytes: Uint8Array): boolean {
    const wanted = byKey(MAGIC, extname(name).toLowerCase());
    if (wanted === undefined) return false;
    return wanted.some(
        (marks) => bytes.byteLength >= marks.length && marks.every((byte, at) => bytes[at] === byte)
    );
}

/**
 * Write one picture into the folder. The name is its own last segment and must end in one of the
 * three extensions; the data is base64, with a `data:` prefix tolerated, as the browser's own
 * FileReader writes one. Nothing outside the folder is ever written: the name is checked again
 * after the basename, so a name that reduces to nothing or to a dotfile is refused.
 *
 * `Buffer.from` on a string that is not base64 gives back the bytes it could read rather than
 * throwing, so what stands between a text file under a picture's name and the folder is the check
 * on the first bytes, not a decode that fails. A name already on the wall is refused, so no picture
 * is ever replaced by a press. A picture of any size is taken: one sent in pieces is the staged
 * file of its id in `staging`, checked by its first bytes the same way and removed once answered.
 */
export function write(dir: string, asked: Upload, staging = defaultStaging()): UploadOutcome {
    const staged = 'staged' in asked ? stagedFile(staging, asked.staged) : null;
    try {
        return writeFrom(dir, asked, staged);
    } finally {
        if ('staged' in asked) dropStaged(staging, asked.staged);
    }
}

/** The checks and the write of one picture, its bytes those it carries or the staged file's. */
function writeFrom(dir: string, asked: Upload, staged: string | null): UploadOutcome {
    const name = basename(asked.name.trim());
    if (!isName(name) || !UPLOADED.includes(extname(name).toLowerCase())) return { error: 'name' };
    const bytes =
        'data' in asked ? Buffer.from(asked.data.split(',').at(-1) ?? '', 'base64') : null;
    const head = bytes ?? (staged === null ? new Uint8Array(0) : headOf(staged));
    if (head.byteLength === 0 || !isPicture(name, head)) return { error: 'data' };
    if (existsSync(join(dir, name))) return { error: 'taken' };
    try {
        if (bytes !== null) writeBytesAtomic(join(dir, name), bytes);
        else if (staged !== null) landStaged(staged, join(dir, name));
    } catch {
        return { error: 'unwritable' };
    }
    return { written: name };
}

/** The pictures of every hub's photo wall with their sizes, as JSON. */
export function listing(hubs: readonly HubPictures[]): Response {
    return json({ images: pictures(hubs) });
}

/**
 * One picture of a photo wall, named `<hub key>/<file path>`, streamed. The hub is the part
 * before the first `/`, so the file path may name a folder under the wall. 404 for a hub the
 * workspace does not list and for anything not there.
 */
export function serve(hubs: readonly HubPictures[], asked: string | null): Response {
    const cut = asked === null ? -1 : asked.indexOf('/');
    if (asked === null || cut < 1) return new Response(null, { status: 404 });
    const held = hubs.find((one) => one.hub === asked.slice(0, cut));
    if (held === undefined) return new Response(null, { status: 404 });
    return stream(held.memories, asked.slice(cut + 1));
}

/**
 * One picture added to the wall, or one piece of a picture sent in pieces gathered for it. The
 * order is the write endpoint's: the request must carry the process token, the body must be a
 * picture or a piece, and only then is a file written. A refusal names what was wrong and the
 * folder is untouched; a piece out of turn is `gap`.
 */
export async function add(
    dir: string | null,
    request: Request,
    token: string,
    text: () => Record<string, string>,
    staging = defaultStaging()
): Promise<Response> {
    const read = await tokenedBody(request, token, { text });
    if (read instanceof Response) return read;
    const body = read.body;
    const piece = pieceShape.safeParse(body);
    const asked = piece.success ? null : upload(body);
    if (!piece.success && asked === null) {
        return json({ error: 'the body is not a picture to add' }, { status: 400 });
    }
    if (dir === null) {
        return json({ error: words(text(), 'server.memories.no_wall') }, { status: 404 });
    }
    if (piece.success) {
        const staged = stagePart(staging, piece.data.id, piece.data.at, piece.data.data);
        return staged === 'ok'
            ? json({ ok: true })
            : json({ error: staged }, { status: staged === 'failed' ? 500 : 400 });
    }
    if (asked === null) return json({ error: 'the body is not a picture to add' }, { status: 400 });
    const outcome = write(dir, asked, staging);
    if ('error' in outcome) {
        return json(
            { error: outcome.error },
            { status: outcome.error === 'unwritable' ? 500 : 400 }
        );
    }
    return json({ ok: true, written: outcome.written });
}
