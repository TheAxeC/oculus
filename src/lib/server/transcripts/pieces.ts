// Layer 2, server. Read a line-delimited JSON file in pieces and hand on each record it holds: in
// one go (`foldFrom`), over one byte range of it (`foldRange`), or giving the thread back between
// pieces (`foldYielding`). The sessions scan and its background pass, the read of a transcript's
// turns, the read of a subagent's transcript and the usage fold all read by it.
//
// Nothing here throws. A file that cannot be read hands on nothing.

import { constants } from 'node:buffer';
import { closeSync, fstatSync, openSync, readSync } from 'node:fs';
import { setImmediate as nextMacrotask } from 'node:timers/promises';
import { isMap } from '../../data/helpers/guards.ts';

/** The bytes a read takes from a file at a time. */
export const PIECE_BYTES = 8 * 1024 * 1024;

/** What a fold hands each record: the record and the byte its line starts at. */
type Apply = (record: Record<string, unknown>, at: number) => void;

/**
 * Fold every complete line from `offset`, one piece of the file per step, and return the bytes
 * consumed, up to the last line feed read. The offset is in bytes, and no byte at or past `until`
 * is read, so a line that crosses it is left out as a line still being written is. The file is read
 * in pieces of `piece` bytes (`PIECE_BYTES`; a caller passes a smaller size to read a short file in
 * several), and each complete line is decoded alone, so a multi-byte character split across the end
 * of a piece is never cut in half and no decode is larger than one line. A line longer than `limit`
 * bytes (Node's longest string, `buffer.constants.MAX_STRING_LENGTH`; a caller passes a smaller one
 * to test the skip) cannot be decoded: it is skipped and its bytes count as consumed, so the read
 * goes past it. With `insideLine` the first line is skipped the same way, since a read that starts
 * inside a line holds only its end. A failure after some lines answers the bytes consumed up to it.
 * The generator stops between pieces, so a caller decides what runs there and whether to go on;
 * leaving it early closes the file.
 */
function* foldPieces(
    path: string,
    offset: number,
    apply: Apply,
    piece: number,
    limit: number,
    insideLine: boolean,
    until: number
): Generator<void, number> {
    let handle: number;
    try {
        handle = openSync(path, 'r');
    } catch {
        return 0;
    }
    let consumed = 0;
    try {
        const size = Math.min(fstatSync(handle).size, until);
        if (size <= offset) return 0;
        const buffer = Buffer.allocUnsafe(Math.min(piece, size - offset));
        /** The start of the line being read, copied out of the earlier pieces. */
        let carry: Buffer[] = [];
        let carried = 0;
        /** Set while the line being read is one to drop: too long to decode, or cut at its head. */
        let skipping = insideLine;
        let position = offset;
        while (position < size) {
            const got = readSync(
                handle,
                buffer,
                0,
                Math.min(buffer.length, size - position),
                position
            );
            if (got <= 0) break;
            const chunk = buffer.subarray(0, got);
            let start = 0;
            for (;;) {
                const end = chunk.indexOf(0x0a, start);
                if (end < 0) {
                    const rest = chunk.subarray(start);
                    carried += rest.length;
                    if (carried > limit) {
                        skipping = true;
                        carry = [];
                    } else if (!skipping) {
                        carry.push(Buffer.from(rest));
                    }
                    break;
                }
                const tail = chunk.subarray(start, end);
                if (!skipping && carried + tail.length <= limit) {
                    const bytes = carry.length === 0 ? tail : Buffer.concat([...carry, tail]);
                    foldLine(bytes, position + start - carried, apply);
                }
                carry = [];
                carried = 0;
                skipping = false;
                consumed = position + end + 1 - offset;
                start = end + 1;
            }
            position += got;
            if (position < size) yield;
        }
        return consumed;
    } catch {
        return consumed;
    } finally {
        closeSync(handle);
    }
}

/** Run a read of `foldPieces` to its end without a pause, and answer the bytes it consumed. */
function drain(steps: Generator<void, number>): number {
    let step = steps.next();
    while (step.done !== true) step = steps.next();
    return step.value;
}

/**
 * Fold every complete line from `offset` in one go and return the bytes consumed, as `foldPieces`
 * says. It holds the thread for the whole read, so it is for the scan, which folds a file whole
 * only when its part not yet folded is within one piece and leaves a longer part to the background
 * pass.
 */
export function foldFrom(
    path: string,
    offset: number,
    apply: Apply,
    piece: number = PIECE_BYTES,
    limit: number = constants.MAX_STRING_LENGTH
): number {
    return drain(foldPieces(path, offset, apply, piece, limit, false, Number.POSITIVE_INFINITY));
}

/**
 * Fold the complete lines of one byte range, `from` to `until`, in one go and return the bytes
 * consumed. With `insideLine` the first line is dropped, since a read that starts inside a line
 * holds only its end.
 */
export function foldRange(
    path: string,
    from: number,
    until: number,
    apply: Apply,
    insideLine: boolean
): number {
    const limit = constants.MAX_STRING_LENGTH;
    return drain(foldPieces(path, from, apply, PIECE_BYTES, limit, insideLine, until));
}

/** How a yielding read goes: from inside a line, and until what. */
export type YieldingRead = {
    /** The read starts inside a line, so its first line is dropped. */
    insideLine?: boolean;
    /** The byte the read stops short of, the file's end when left out. */
    until?: number;
    /** Ends the read at the next piece, for a reader that went away. */
    signal?: AbortSignal;
};

/**
 * Fold every complete line from `offset` and answer the bytes consumed, as `foldPieces` says, and
 * give the thread back between pieces: the server has one thread, a file can hold gigabytes, and
 * every other request waits while a piece is read. A macrotask lets the requests waiting on that
 * thread run, which a promise alone would not. A read `signal` ended answers 0.
 */
export async function foldYielding(
    path: string,
    offset: number,
    apply: Apply,
    { insideLine = false, until = Number.POSITIVE_INFINITY, signal }: YieldingRead = {}
): Promise<number> {
    const limit = constants.MAX_STRING_LENGTH;
    const steps = foldPieces(path, offset, apply, PIECE_BYTES, limit, insideLine, until);
    let step = steps.next();
    while (step.done !== true) {
        await nextMacrotask();
        if (signal?.aborted === true) {
            steps.return(0);
            return 0;
        }
        step = steps.next();
    }
    return step.value;
}

/**
 * Parse one line as JSON and hand it on with the byte it starts at when it is a map; a blank or
 * broken line is skipped.
 */
function foldLine(bytes: Buffer, at: number, apply: Apply): void {
    const line = bytes.toString('utf8');
    if (line.trim() === '') return;
    let parsed: unknown;
    try {
        parsed = JSON.parse(line) as unknown;
    } catch {
        return;
    }
    if (isMap(parsed)) apply(parsed, at);
}
