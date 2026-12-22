// Layer 2, server. The lines of a text file from its last to its first, read from the end in pieces
// and no further back than the caller asks: what a reader of a file that grows without end, the
// change log of server/core/changes.ts, goes through, so the cost of what it asks stands apart from
// the length of the file. A reader that asks for the lines holding one word (`linesHolding`), as
// that of a transcript's given name does, goes back until one of them is what it looks for, and no
// further than the byte it names, as where its last read came to.
//
// A line is decoded once all of it is read. A piece may end inside a line or inside a character of
// several bytes, so the bytes of a line are held as they were read and joined at the newline that
// begins it, and no character is cut: the byte of a newline is part of no other character in UTF-8.

import { closeSync, fstatSync, openSync, readSync } from 'node:fs';

/** The bytes one read takes, a size of the read and not a bound on a line or a file. */
const PIECE = 64 * 1024;

/** The bytes one read of a search takes, a size of the read and not a bound on what is searched. */
const SEARCHED = 1024 * 1024;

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

/**
 * The lines of an open file that hold `word`, newest first, each without its newline: what a reader
 * of the last line of one kind goes through in a file of any length. The bytes are searched as they
 * are, and only a line that holds the word is decoded. The lines are those between two bytes,
 * `from`, where a line starts, and `until`, and no byte outside them is read.
 */
export function* linesHolding(
    handle: number,
    word: string,
    from: number,
    until: number
): Generator<string, void> {
    const wanted = Buffer.from(word);
    /** The byte the search has come to: none after it holds a line not answered. */
    let end = until;
    while (end > from) {
        const start = Math.max(from, end - SEARCHED);
        const at = pieceOf(handle, start, end - start).lastIndexOf(wanted);
        if (at >= 0) {
            const first = lineStart(handle, start + at, from);
            const last = lineEnd(handle, start + at, until);
            yield pieceOf(handle, first, last - first).toString('utf8');
            end = first;
        } else if (start > from) {
            // A word across the two pieces is whole in the next one.
            end = start + wanted.length - 1;
        } else {
            end = from;
        }
    }
}

/**
 * The byte the line that holds the byte `at` of an open file starts at, no further back than
 * `from`: with the file's size, the byte after its last newline.
 */
export function lineStart(handle: number, at: number, from: number): number {
    for (let end = at; end > from; end = Math.max(from, end - PIECE)) {
        const start = Math.max(from, end - PIECE);
        const newline = pieceOf(handle, start, end - start).lastIndexOf(NEWLINE);
        if (newline >= 0) return start + newline + 1;
    }
    return from;
}

/** The byte after the last one of the line that holds the byte `at`, its newline left out. */
function lineEnd(handle: number, at: number, size: number): number {
    for (let start = at; start < size; start += PIECE) {
        const newline = pieceOf(handle, start, Math.min(PIECE, size - start)).indexOf(NEWLINE);
        if (newline >= 0) return start + newline;
    }
    return size;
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
