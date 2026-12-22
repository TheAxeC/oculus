// Layer 2, client state. The words the Processes view draws for a command line: the command that
// runs, without what its starter put around it. `ps` prints a line with every argument's quoting
// lost, so each form is read by its own fixed text, and a line that does not read to its end is
// drawn as it is. The whole line stays the row's hover and the text a press opens.
//
// Three things are taken off. Claude runs each command of its Bash tool in a shell that first
// reads a snapshot of the user's shell, and hands it the command as one quoted text to `eval`: that
// text is what is drawn, as it was given. Claude runs a program of its own under a small `sh`
// program that ends it when Claude does: the program after it is drawn. And a program is drawn
// without its folder (data/helpers/run/program.ts), `git` also without the options in front of its
// command that only set it up.

import { programOf } from '../../../../data/helpers/run/program.ts';

/**
 * The line of a command Claude's Bash tool runs: the quoted text `eval` is given is the group. The
 * shell writes its folder to a file at the end, for Claude to read.
 */
const SHELL =
    /^[^ ]*sh -c source .*?\/shell-snapshots\/snapshot-.*? && eval '(.*)'(?: < \/dev\/null)? && pwd -P >\| [^ ]+$/;

/** A quote inside the text given to `eval`: the text ends, a quoted quote, and it goes on. */
const QUOTE = `'"'"'`;

/** What stands in front of a program Claude runs under its own `sh` program. */
const WATCHED = /^[^ ]*sh -c exec 3<&0; .*?; kill \$stopper sh (?=[^ ])/;

/** The options of `git` that only set it up and take no value. */
const SETUP = '--literal-pathspecs|--no-optional-locks|--no-pager';

/** One such option at the start of a text, with the space after it. */
const SETUP_FIRST = new RegExp(`^(?:${SETUP})(?: |$)`);

/** The start of `-c <key>=<value>`, up to the value. */
const SETTING = /^-c [^ =]+=/;

/** Where the value of a `-c` in front of `git`'s command ends when another option follows it. */
const NEXT_OPTION = new RegExp(` (?=-c [^ =]+=|(?:${SETUP})(?: |$)|-C )`);

/** One more option of `git`, `-C` with the first word of its folder. */
const OPTION = /^(?:-C [^ ]+|-[^ ]*)(?: |$)/;

/** A command of `git`, or a word that reads as one. */
const COMMAND = /^[a-z][a-z-]*$/;

/** The first word of a text. */
function firstWord(text: string): string {
    return text.split(' ', 1)[0];
}

/**
 * The value at the start of `text`, which follows `-c <key>=`, or null when it cannot be told from
 * `git`'s command: it ends at the next option that sets `git` up, and with none after it, it is one
 * word. A value of several words whose second one reads as a command or an option may be one word
 * and the command.
 */
function settingValue(text: string): string | null {
    const next = text.search(NEXT_OPTION);
    if (next === -1) return firstWord(text);
    const value = text.slice(0, next);
    const second = value.split(' ').at(1) ?? '';
    return second.startsWith('-') || COMMAND.test(second) ? null : value;
}

/** The arguments of `git` without the options that only set it up; null when they do not read. */
function gitArguments(text: string): string | null {
    let rest = text;
    let kept = '';
    let last = '';
    while (rest !== '') {
        const setup = SETUP_FIRST.exec(rest);
        const setting = SETTING.exec(rest);
        if (setup !== null) {
            last = '';
            rest = rest.slice(setup[0].length);
        } else if (setting !== null) {
            const value = settingValue(rest.slice(setting[0].length));
            if (value === null) return null;
            last = '';
            rest = rest.slice(setting[0].length + value.length + 1);
        } else {
            const option = OPTION.exec(rest);
            if (option === null) break;
            [last] = option;
            kept += last;
            rest = rest.slice(last.length);
        }
    }
    const command = firstWord(rest);
    if (command === '' ? last === '' : !COMMAND.test(command)) return null;
    return `${kept}${rest}`;
}

/** A line with its program's folder taken off, and `git`'s setting up too. */
function named(line: string, program: string): string {
    const { start, name } = programOf(line, program);
    const shown = line.slice(start);
    if (name !== 'git' || !shown.startsWith('git ')) return shown;
    const rest = gitArguments(shown.slice('git '.length));
    return rest === null ? shown : `git ${rest}`;
}

/** The words a command line is drawn with, by the path of the program it runs (`program`). */
export function shortCommand(line: string, program: string): string {
    const given = SHELL.exec(line)?.[1].split(QUOTE);
    if (given?.every((part) => !part.includes("'")) === true) {
        // `ps` prints a newline and a tab as a backslash and three octal digits.
        return given.join("'").replace(/\\01[12]/g, ' ');
    }
    return named(line.replace(WATCHED, ''), program);
}
