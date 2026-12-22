// Layer 2, server. The reader of one line of the process table. ps.ts runs `ps` with the columns
// pid, ppid, user, stat, pcpu, rss, lstart and command, and this turns each line into a row: `stat`
// is the process's state, whose first letter is `Z` for one that has ended and whose parent has not
// collected its result, `pcpu` is the percentage `ps` reports, `rss` the resident set in kilobytes,
// `lstart` the start as the machine's local wall-clock time in the fixed English form
// `Thu Oct  2 11:53:00 2026`, and the command is the rest of the line, the program and its
// arguments as `ps` printed them, or `<defunct>` for a process that has ended. The start is
// turned into an instant by a Date built from those local fields, so it carries the offset in force
// on the start's own date and not today's. A line that does not read is left out. The processes of
// one terminal are read the same way, from the columns pgid, tpgid and command, and the program of
// each process from the columns pid and comm. Whether a process
// is a shell is read from the text of the machine's shells list (`/etc/shells`, which live.ts
// reads): the base name of the command's program, a login shell's leading `-` taken off, is the
// base name of a line of the list. Nothing here runs `ps` or reads the machine.

/** One process of the table, before its folder is known. */
export type Entry = {
    pid: number;
    ppid: number;
    user: string;
    /** Whether it has ended and its parent has not collected its result. */
    ended: boolean;
    started: string;
    cpu: number;
    memory: number;
    command: string;
};

/** One process of a terminal: its process group, the group the terminal follows, and its line. */
export type TtyProcess = {
    pgid: number;
    tpgid: number;
    command: string;
};

/** pid, then the program. */
const PROGRAM_LINE = /^\s*(\d+)\s+(\S.*)$/;

/** pgid and tpgid, which is negative off a terminal on some systems, then the command. */
const TTY_LINE = /^\s*(\d+)\s+(-?\d+)\s+(\S.*)$/;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * pid, ppid, user, stat, pcpu, rss, then the five words of lstart (weekday, month, day, time,
 * year), then the command. A line with fewer fields, or a number that is not one, does not match.
 */
const LINE =
    /^\s*(\d+)\s+(\d+)\s+(\S+)\s+(\S+)\s+(\d+(?:\.\d+)?)\s+(\d+)\s+[A-Z][a-z]{2}\s+([A-Z][a-z]{2})\s+(\d{1,2})\s+(\d{2}):(\d{2}):(\d{2})\s+(\d{4})\s+(\S.*)$/;

/** The UTC ISO time of a local wall-clock time, or empty when the fields are no such time. */
function instantOf(fields: number[]): string {
    const [year, month, day, hour, minute, second] = fields;
    const date = new Date(year, month, day, hour, minute, second);
    const same =
        date.getFullYear() === year &&
        date.getMonth() === month &&
        date.getDate() === day &&
        date.getHours() === hour &&
        date.getMinutes() === minute &&
        date.getSeconds() === second;
    return same ? date.toISOString() : '';
}

/** The last segment of a path. */
function baseName(path: string): string {
    return path.slice(path.lastIndexOf('/') + 1);
}

/**
 * The base names of the shells a shells list names, one path a line; a blank line and a line whose
 * first character past its spaces is `#` name none.
 */
export function shellNames(list: string): ReadonlySet<string> {
    const names = new Set<string>();
    for (const line of list.split('\n')) {
        const path = line.trim();
        if (path === '' || path.startsWith('#')) continue;
        const name = baseName(path);
        if (name !== '') names.add(name);
    }
    return names;
}

/**
 * Whether a command runs a shell: the base name of its program (its first word, a login shell's
 * leading `-` taken off) is one of `shells`.
 */
export function isShell(command: string, shells: ReadonlySet<string>): boolean {
    const [program = ''] = command.trimStart().split(/\s/, 1);
    return shells.has(baseName(program.replace(/^-/, '')));
}

/** The row of one line of `ps -t` output, or null when the line does not read. */
export function ttyProcessOf(line: string): TtyProcess | null {
    const found = TTY_LINE.exec(line);
    if (found === null) return null;
    return { pgid: Number(found[1]), tpgid: Number(found[2]), command: found[3] };
}

/** The pid and the program of one line of `ps`'s programs, or null when the line does not read. */
export function programLine(line: string): [number, string] | null {
    const found = PROGRAM_LINE.exec(line);
    return found === null ? null : [Number(found[1]), found[2].trimEnd()];
}

/** The row of one line of `ps` output, or null when the line does not read. */
export function entryOf(line: string): Entry | null {
    const found = LINE.exec(line);
    if (found === null) return null;
    const month = MONTHS.indexOf(found[7]);
    const pid = Number(found[1]);
    const ppid = Number(found[2]);
    if (!Number.isSafeInteger(pid) || pid <= 0 || !Number.isSafeInteger(ppid)) return null;
    const started = instantOf([
        Number(found[12]),
        month,
        Number(found[8]),
        Number(found[9]),
        Number(found[10]),
        Number(found[11])
    ]);
    if (started === '') return null;
    return {
        pid,
        ppid,
        user: found[3],
        ended: found[4].startsWith('Z'),
        started,
        cpu: Number(found[5]),
        memory: Number(found[6]) * 1024,
        command: found[13]
    };
}
