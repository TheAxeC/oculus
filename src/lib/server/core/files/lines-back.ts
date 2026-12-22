// Layer 2, server. The lines of a text file from its last to its first, read from the end in pieces
// and no further back than the caller asks: what a reader of a file that grows without end, the
// change log of server/core/changes.ts, goes through, so the cost of what it asks stands apart from
// the length of the file.
//
// A line is decoded once all of it is read. A piece may end inside a line or inside a character of
// several bytes, so the bytes of a line are held as they were read and joined at the newline that
// begins it, and no character is cut: the byte of a newline is part of no other character in UTF-8.

import { closeSync, fstatSync, openSync, readSync } from 'node:fs';

/** The bytes one read takes, a size of the read and not a bound on a line or a file. */
const PIECE = 64 * 1024;

/** The byte of a newline. */
const NEWLINE = 0x0a;

/**
 * The lines of the file at `path`, newest first, each without its newline: the pieces
 * `text.split('\n')` gives, from the last one back, so the first answer is the empty string when
 * the file ends with a newline or holds nothing. A file that is not there or cannot be opened gives
 * none. The file is closed when the caller stops, and a line written after the open is not read.
 */
export function* linesBack(path: string): Generator<string, void> {
    let handle: number;
    try {
        handle = openSync(path, 'r');
    } catch {
        return;
    }
    try {
        /** The bytes read of the line being read, its last piece first. */
        let held: Buffer[] = [];
        const whole = (): string => {
            const line = Buffer.concat(held.reverse()).toString('utf8');
            held = [];
            return line;
        };
        let start = fstatSync(handle).size;
        while (start > 0) {
            const length = Math.min(PIECE, start);
            start -= length;
            const piece = pieceOf(handle, start, length);
            let end = piece.length;
            while (end > 0) {
                const at = piece.lastIndexOf(NEWLINE, end - 1);
                held.push(piece.subarray(at + 1, end));
                if (at < 0) break;
                yield whole();
                end = at;
            }
        }
        yield whole();
    } finally {
        closeSync(handle);
    }
}

/** The `length` bytes at `start`, or the ones that are there when the file was cut meanwhile. */
function pieceOf(handle: number, start: number, length: number): Buffer {
    const piece = Buffer.allocUnsafe(length);
    let read = 0;
    while (read < length) {
        const got = readSync(handle, piece, read, length - read, start + read);
        if (got === 0) break;
        read += got;
    }
    return piece.subarray(0, read);
}
