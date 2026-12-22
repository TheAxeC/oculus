// Layer 2, client-state tests. How the page sends the bytes of an upload
// (state/shared/stores/upload-pieces.ts): a file of one piece or less goes in the upload's own
// request, and a larger one a piece at a time, each naming the upload and where it starts, so the
// upload then names the gathered file; a refused piece stops the sending and is the answer.
//
// What this does NOT cover: the server's gathering of the pieces, which
// tests/server/files/ops-paste.test.ts runs.
//
// @module-tag slow: two cases read a file of several megabytes in pieces.

import { describe, expect, it } from 'vitest';
import { sendPieces } from '../../../src/lib/state/shared/stores/upload-pieces.ts';

/** The bytes of one piece, VS Code's `ByteSize.MB`, above which an upload is sent in pieces. */
const PIECE_BYTES = 1024 * 1024;

/** The bytes of a file of `size` bytes, each the low byte of its place. */
function bytesOf(size: number): Uint8Array<ArrayBuffer> {
    return Uint8Array.from({ length: size }, (_, at) => at % 256);
}

const ID = '0b4d6a52-61f4-4d6c-9a43-5a1e6c2f7d10';

describe('the bytes of an upload', () => {
    it('go in the upload itself for a file of one piece', async () => {
        const sent: unknown[] = [];
        const body = await sendPieces(new Blob([bytesOf(10)]), ID, (part) => {
            sent.push(part);
            return Promise.resolve({ ok: true });
        });
        expect({ body, sent }).toEqual({
            body: { data: Buffer.from(bytesOf(10)).toString('base64') },
            sent: []
        });
    });

    it('go a piece at a time for a larger file, and the upload names them', async () => {
        const bytes = bytesOf(2 * PIECE_BYTES + 5);
        const sent: { id: string; at: number; data: string }[] = [];
        const body = await sendPieces(new Blob([bytes]), ID, (part) => {
            sent.push(part);
            return Promise.resolve({ ok: true });
        });
        expect(body).toEqual({ staged: ID });
        expect(sent.map((one) => [one.id, one.at])).toEqual([
            [ID, 0],
            [ID, PIECE_BYTES],
            [ID, 2 * PIECE_BYTES]
        ]);
        const joined = Buffer.concat(sent.map((one) => Buffer.from(one.data, 'base64')));
        expect(joined.equals(Buffer.from(bytes))).toBe(true);
    });

    it('stop at a refused piece, which is the answer', async () => {
        let count = 0;
        const body = await sendPieces(new Blob([bytesOf(3 * PIECE_BYTES)]), ID, () => {
            count += 1;
            return Promise.resolve(count === 2 ? { ok: false, error: 'denied' } : { ok: true });
        });
        expect({ body, count }).toEqual({
            body: { refused: { ok: false, error: 'denied' } },
            count: 2
        });
    });
});
