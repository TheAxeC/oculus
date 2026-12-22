// Layer 2, server. The name lines at the end of a Claude transcript: the last given name it holds,
// and the append that gives it another. A given name is two lines, `custom-title` and `agent-name`,
// as Claude Code writes them itself; a session is opened under the name of the last ones.
//
// A transcript grows without end and its last name line may stand anywhere in it, so a read says
// how far it came (`NameRead`), and the next one searches only what was added after that byte. The
// scan's fold reads every line of a transcript, so a scan's answer carries such a read for each
// Claude session in it, and the server holds the last answer's (`ScannedNames`). A read made
// with an earlier one answers what the file holds at that moment, as one of the whole file does.
//
// A transcript is the user's own work and Claude Code's own file, so the append only ever adds
// bytes at the end of a file that is there, in one write: it opens the file without creating or
// truncating it, and touches no byte the file holds. The file must be a regular one whose real path
// lies in the real `projects` folder of a configured account, so neither a link nor a path from
// elsewhere leads the write out of the accounts' folders. A running session may be in the middle of
// writing a line, so to its file nothing is added while it does not end in a newline.

import { closeSync, constants, fstatSync, lstatSync, openSync, readSync, writeSync } from 'node:fs';
import { z } from 'zod';
import { USAGE_PREFIX } from '../../transcripts/names.ts';
import { lineStart, linesHolding } from '../../core/files/lines-back.ts';
import { below, realPath } from '../../core/paths.ts';
import { readAs } from '../../../data/shapes/shapes.ts';
import { realFolder } from '../folders.ts';

/** The kind of the line that holds a given name. */
export const CUSTOM_TITLE = 'custom-title';

/** The byte of a newline. */
const NEWLINE = 0x0a;

/** A `custom-title` line, whose name is empty when the name was taken away. */
const customTitleShape = z.object({ type: z.literal(CUSTOM_TITLE), customTitle: z.string() });

/** The name of a `custom-title` line, '' for an empty one; null for any other line. */
function nameOfLine(line: string): string | null {
    try {
        return readAs(customTitleShape, JSON.parse(line))?.customTitle ?? null;
    } catch {
        return null;
    }
}

/**
 * What a read of a transcript found: the file's inode, the name of the last `custom-title` line it
 * held, '' for an empty one and null for no such line, and the byte its last whole line ended at,
 * where the next read starts.
 */
export type NameRead = { inode: number; end: number; name: string | null };

/**
 * What the last scan's answer read of the given names of the Claude sessions, by transcript path.
 * ServerContext owns the process's one, which the sessions watcher fills and the writes and the
 * hook read.
 */
export class ScannedNames {
    #reads: ReadonlyMap<string, NameRead> = new Map();

    /** Hold what a scan's answer carries, and nothing else. */
    take(reads: ReadonlyMap<string, NameRead>): void {
        this.#reads = reads;
    }

    /** What the last scan read of the transcript at `path`, or null when its answer holds none. */
    of(path: string): NameRead | null {
        return this.#reads.get(path) ?? null;
    }
}

/**
 * Read the last given name of an open transcript, searching back from its end to the byte `known`
 * came to, whose name stands when nothing after it gives one. With nothing known, or for another
 * file and for one shorter than that byte, the whole file is searched. A message that quotes a name
 * line holds its quotes escaped, so nearly every line is passed over without being read as JSON.
 */
function readName(file: number, known: NameRead | null): NameRead {
    const { ino, size } = fstatSync(file);
    const held = known?.inode === ino && known.end <= size ? known : { end: 0, name: null };
    const end = lineStart(file, size, held.end);
    for (const line of linesHolding(file, `"${CUSTOM_TITLE}"`, held.end, size)) {
        const name = nameOfLine(line);
        if (name !== null) return { inode: ino, end, name };
    }
    return { inode: ino, end, name: held.name };
}

/**
 * The last given name of the transcript at `path` as it stands now, read from where `known` came to
 * (`readName`); null for a file that cannot be read, which holds no name that can be told.
 */
export function readGivenName(path: string, known: NameRead | null): NameRead | null {
    let file: number | null = null;
    try {
        file = openSync(path, 'r');
        return readName(file, known);
    } catch {
        return null;
    } finally {
        if (file !== null) closeSync(file);
    }
}

/** The two lines that give session `id` the name, or take its name away when it is empty. */
function nameLines(id: string, name: string): string {
    const lines = [
        { type: CUSTOM_TITLE, customTitle: name, sessionId: id },
        { type: 'agent-name', agentName: name, sessionId: id }
    ];
    return lines.map((line) => `${JSON.stringify(line)}\n`).join('');
}

/** Whether Claude is told a name: the usage refresher's prefix marks a session no list shows. */
export function isPassedOn(name: string): boolean {
    return !name.startsWith(USAGE_PREFIX);
}

/** The transcript a name is written to. */
export type NamedTranscript = {
    id: string;
    path: string;
    /** The `projects` folders of the configured Claude accounts. */
    stores: readonly string[];
    /** Whether the session's Claude runs, or may run. */
    running: boolean;
    /** The read the write was decided by, which the write's own read goes on from. */
    read: NameRead | null;
};

/**
 * Give the session's transcript the name, unless its last `custom-title` line has it already. A
 * file that is gone, is no regular file of a configured account, cannot be read, takes no write or,
 * for a running session, does not end in a newline is left as it is. For an ended session such a
 * file gets a newline first, so the lines stand on lines of their own.
 */
export function writeName(transcript: NamedTranscript, name: string): void {
    const { id, path, stores, running, read } = transcript;
    if (!isPassedOn(name)) return;
    let file: number | null = null;
    try {
        if (!lstatSync(path).isFile()) return;
        const real = realPath(path);
        if (real === null || !stores.some((store) => below(real, realFolder(store)))) return;
        file = openSync(real, constants.O_RDWR | constants.O_APPEND | constants.O_NOFOLLOW);
        const whole = endsWhole(file);
        if (!whole && running) return;
        if (readName(file, read).name === name) return;
        writeSync(file, Buffer.from(`${whole ? '' : '\n'}${nameLines(id, name)}`));
    } catch {
        // The name stays in Oculus, and waits for a write the file takes.
    } finally {
        if (file !== null) closeSync(file);
    }
}

/** Whether an open file holds nothing or ends in a newline. */
function endsWhole(file: number): boolean {
    const { size } = fstatSync(file);
    if (size === 0) return true;
    const last = Buffer.alloc(1);
    return readSync(file, last, 0, 1, size - 1) === 1 && last[0] === NEWLINE;
}
