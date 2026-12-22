// Layer 2, client state. How the page sends the bytes of an upload, as VS Code's Upload... does
// (workbench/contrib/files/browser/fileImportExport.ts `doUploadEntry`): a file of one piece or
// less goes whole in the upload's own request, and a larger one is read and sent a piece at a time
// (`doUploadFileBuffered`), each piece naming the upload and the byte it starts at, which the
// server appends to a file it gathers them in (server/files/fs/operations/staged.ts). The upload
// then names that file in place of its bytes. Only one piece is held at a time, so the size of a
// file never decides whether it can be sent.

import { toBase64 } from '../bytes/bytes.ts';

/**
 * The bytes in one piece: the size above which VS Code streams an upload rather than sending it in
 * one buffer (`file.size > ByteSize.MB`).
 */
const PIECE_BYTES = 1024 * 1024;

/** One piece of an upload: the upload it belongs to, the byte it starts at, its bytes as base64. */
export type UploadPart = { id: string; at: number; data: string };

/** What the upload's request carries: the bytes, the gathered file, or the refusal of a piece. */
export type UploadBody<A> = { data: string } | { staged: string } | { refused: A };

/** The base64 text of the bytes of `blob` from `from` up to `to`. */
async function pieceOf(blob: Blob, from: number, to: number): Promise<string> {
    return toBase64(new Uint8Array(await blob.slice(from, to).arrayBuffer()));
}

/**
 * Send the bytes of `blob` for the upload `id`: the body its request carries. A refused piece
 * stops the sending and is the answer.
 */
export async function sendPieces<A extends { ok: boolean }>(
    blob: Blob,
    id: string,
    send: (part: UploadPart) => Promise<A>
): Promise<UploadBody<A>> {
    if (blob.size <= PIECE_BYTES) return { data: await pieceOf(blob, 0, blob.size) };
    for (let at = 0; at < blob.size; at += PIECE_BYTES) {
        const answer = await send({ id, at, data: await pieceOf(blob, at, at + PIECE_BYTES) });
        if (!answer.ok) return { refused: answer };
    }
    return { staged: id };
}
