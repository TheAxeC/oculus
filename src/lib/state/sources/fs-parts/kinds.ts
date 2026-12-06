// Layer 2, client state, part of fs.svelte.ts. What a file opens as, read from its name and its
// head bytes, held in the client state's query client under `fs` and `kind` (fs.svelte.ts marks it
// with a root's listings and texts when a message says a file under the root changed). The Files
// view, the openers and the file view ask what a file opens as (`readFileKind`); a source tab asks
// what its file's bytes are, whatever its name says (`readHeadKind`).

import { FILE_SIZE_HEADER } from '../../../data/helpers/files/address.ts';
import { TEXT_SNIFF_READ } from '../../../data/helpers/files/text-kind.ts';
import type { Queries } from '../../shared/stores/shapes.ts';
import { fileBytesUrl, readCappedBytes } from '../fs-transport.ts';
import { treeKey, typeOfFile, type FileType } from '../fs.ts';

/** The status the file route answers for a file that is not there. */
const NOT_FOUND = 404;

/**
 * What one file opens as, with `unread` when its head could not be read and the answer is what
 * the name says, and the file's size in bytes when its head was read.
 */
export type KindAnswer = FileType & { unread?: true; size?: number };

/** The kind reads of one client's file store. */
export type Kinds = {
    readFileKind: (root: string, path: string) => Promise<KindAnswer>;
    readHeadKind: (root: string, path: string, fresh?: boolean) => Promise<KindAnswer>;
    heldFileKind: (root: string, path: string) => KindAnswer | null;
};

/** The kind reads over one client's query client. */
export function createKinds(queries: Queries): Kinds {
    /** The query key of what one file opens as. */
    function kindKey(root: string, path: string): string[] {
        return ['fs', 'kind', root, treeKey(root, path)];
    }

    /**
     * What one file opens as, as far as it is already known: the name's answer for a format the
     * browser draws, the answer held and not marked for anything else, and null for a file whose
     * bytes have not been read yet. It is what a view draws by while readFileKind is running.
     */
    function heldFileKind(root: string, path: string): KindAnswer | null {
        const named = typeOfFile(path);
        if (named.kind !== 'other') return named;
        const found = queries.peek<KindAnswer>(kindKey(root, path));
        return found.stale ? null : (found.data ?? null);
    }

    /**
     * What one file opens as. A name that names a format the browser draws is answered without a
     * request; anything else is decided by the head of the file, and a file that cannot be read at
     * all is a download, which is what the file view draws for it. A file the route says is not
     * there is `missing`, which the file browser opens in the source tab so the tab says it cannot
     * be opened.
     *
     * The answer is held until it is marked, and the asks made while one read is in flight are that
     * one read: a double click opens a row three times and the tab it opens asks once more, which
     * is one request between them and none at all on the next click. A `missing` answer is not
     * held, so the next ask reads the file again and finds what it is once it is back, and neither
     * is an `unread` one, so the next ask reads the head again rather than keep the name's answer.
     */
    async function readFileKind(root: string, path: string): Promise<KindAnswer> {
        const named = typeOfFile(path);
        if (named.kind !== 'other') return named;
        const remembered = heldFileKind(root, path);
        if (remembered !== null) return remembered;
        const key = kindKey(root, path);
        const found = await queries.fetch(key, () => readKind(root, path));
        if (found.kind === 'missing' || found.unread === true) queries.forget(key);
        return found;
    }

    /**
     * What one file's head bytes say, whatever its name says: `text`, `other` for bytes no editor
     * reads, `missing`, or the name's answer marked `unread` when the head could not be read. A
     * source tab asks it before it reads its file, so a page or a picture whose bytes are text
     * stays in the tab. A name the browser draws by is read under a key of its own, held as
     * readFileKind's answers are; any other name's answer is readFileKind's. `fresh` drops what is
     * held of the file first, for a tab told by its own channel that the file changed, which can
     * come before the `files` message that marks what is held.
     */
    async function readHeadKind(root: string, path: string, fresh = false): Promise<KindAnswer> {
        if (fresh) queries.forget(kindKey(root, path));
        if (typeOfFile(path).kind === 'other') return readFileKind(root, path);
        const key = [...kindKey(root, path), 'head'];
        const found = await queries.fetch(key, () => readKind(root, path, ''));
        if (found.kind === 'missing' || found.unread === true) queries.forget(key);
        return found;
    }

    /**
     * Read one file's head and answer what its bytes say under `name`, the file's own by default.
     * The route lets a browser keep an answer for a minute, so the read asks the server each time,
     * as the source tab's own text read does: a file changed on disk is judged by its bytes now.
     * A 404 answers `missing`; any other head the route refuses and a read that fails answer what
     * the name says, the download, marked `unread`, so the file view stops saying it is reading and
     * draws the link, and a source tab reads the file as text and says the read's error.
     */
    async function readKind(root: string, path: string, name = path): Promise<KindAnswer> {
        const named = typeOfFile(name);
        try {
            const response = await fetch(fileBytesUrl(root, path), { cache: 'no-cache' });
            if (response.status === NOT_FOUND) return { kind: 'missing' };
            if (!response.ok) return { ...named, unread: true };
            const size = Number(response.headers.get(FILE_SIZE_HEADER) ?? NaN);
            const head = await readCappedBytes(response, TEXT_SNIFF_READ);
            const found = typeOfFile(name, head.bytes);
            return Number.isFinite(size) ? { ...found, size } : found;
        } catch {
            return { ...named, unread: true };
        }
    }

    return { readFileKind, readHeadKind, heldFileKind };
}
