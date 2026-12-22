// Layer 1, data. Which program a command line runs: where the program's name starts after its
// folder, and the name alone. `ps` joins a program and its arguments with spaces and quotes none of
// them, so the line alone does not say where a path with a space in it ends. The path `ps` gives
// the program in a column of its own says it, and the line starts with that path. For a line
// without one, as the program Claude runs under its own `sh`, the first word is the program, unless
// it may be the start of a folder with a space in it: that line is left whole. The Processes view
// draws a command by it, and the server names the parent of a process that has ended by it.

/** Where a command line names its program: the index the name starts at, and the name alone. */
export type Program = { start: number; name: string };

/** A first word whose last folder is a `bin` or an `sbin`, which holds programs and no folders. */
const BIN = /^(?:.*\/)?s?bin\/[^/]+$/;

/** The first word of a text. */
function firstWord(text: string): string {
    return text.split(' ', 1)[0];
}

/**
 * The path a line without one of its own starts with, or null when its end cannot be told: a `/`
 * ahead of the first argument that is an option or an absolute path may be one of the path's own.
 */
function pathOf(line: string): string | null {
    const word = firstWord(line);
    if (!word.includes('/') || BIN.test(word)) return word;
    const [rest] = line.slice(word.length).split(/ [/-]/, 1);
    return word.endsWith('/') || rest.includes('/') ? null : word;
}

/**
 * The program of a command line, by the path `ps` gives it (`program`, empty for none). A process
 * that wrote its own title has that title there, whose first word is then the program. The name has
 * no `-` of a login shell and no `:` of such a title. `start` is 0 for a line that names its
 * program without a folder, and for one whose program cannot be told, whose name is then the line.
 */
export function programOf(line: string, program: string): Program {
    const given = program !== '' && `${line} `.startsWith(`${program} `);
    const path = given && firstWord(program).includes('/') ? program : pathOf(line);
    if (path === null) return { start: 0, name: line };
    const start = path.lastIndexOf('/') + 1;
    return { start, name: path.slice(start).replace(/^-|:$/g, '') };
}
