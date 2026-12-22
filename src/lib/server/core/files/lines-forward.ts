// Layer 2, server. The lines of a text file from its first to its last, read from the start in
// pieces and no further than the caller asks: what a reader of the head of a file goes through
// (server/content/latex.ts), so a long file whose answer stands at the top costs one piece.
//
// The file is opened for each piece and closed after it, so a caller may stop, or keep the lines
// and ask for the rest later, with nothing left open. A line is decoded once all of it is read, so
// a character that stands on the edge of two pieces is whole: the byte of a newline is part of no
// other character in UTF-8.

import { closeSync, openSync, readSync } from 'node:fs';

/** The bytes one read takes, a size of the read and not a bound on a line or a file. */
const PIECE = 64 * 1024;

/** The byte of a newline. */
const NEWLINE = 0x0a;

/**
 * The lines of the file at `path`, each without its newline: the pieces `text.split('\n')` gives,
 * so the last one is the empty string when the file ends with a newline or holds nothing. A file
 * that is not there or cannot be read gives none.
 */
export function* linesForward(path: string): Generator<string, void> {
    /** The bytes read of the line being read. */
    let held: Buffer[] = [];
    const whole = (): string => {
        const line = Buffer.concat(held).toString('utf8');
        held = [];
        return line;
    };
    let from = 0;
    for (;;) {
        const piece = pieceAt(path, from);
        if (piece === null) return;
        if (piece.length === 0) break;
        from += piece.length;
        let start = 0;
        while (start < piece.length) {
            const at = piece.indexOf(NEWLINE, start);
            held.push(piece.subarray(start, at < 0 ? piece.length : at));
            if (at < 0) break;
            yield whole();
            start = at + 1;
        }
    }
    yield whole();
}

/** The next bytes of the file from `from`, none at its end, or null for a file not read. */
function pieceAt(path: string, from: number): Buffer | null {
    let handle: number | null = null;
    try {
        handle = openSync(path, 'r');
        const piece = Buffer.allocUnsafe(PIECE);
        return piece.subarray(0, readSync(handle, piece, 0, PIECE, from));
    } catch {
        return null;
    } finally {
        if (handle !== null) closeSync(handle);
    }
}
