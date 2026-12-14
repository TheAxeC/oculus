// Layer 4, test helper. A scratch home and scratch repositories for the project-command suites:
// the home is what `HOME` names for the duration of a case, so the machine's own `~/.oculus` is
// never read or written, and a repository is a folder holding a `.git` marker and the files a case
// plants.

import { mkdirSync, realpathSync, writeFileSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { expect, vi } from 'vitest';
import { plantScratch, scratchDir } from '../../../../fixtures/scratch.ts';

/** A scratch home, set as `HOME` until `leaveHome` is called. Returns its real path. */
export function enterHome(): string {
    const home = realpathSync(scratchDir('oculus-home-'));
    vi.stubEnv('HOME', home);
    return home;
}

/** Restore the environment `enterHome` changed. */
export function leaveHome(): void {
    vi.unstubAllEnvs();
}

/** A repository under the temporary directory holding the given files; its real path. */
export function plantRepo(files: Record<string, string> = {}, folders: string[] = []): string {
    const dir = plantScratch('oculus-repo-', files, ['.git', ...folders]);
    return realpathSync(dir);
}

/** Write one file under `base`, refusing a path that climbs out of it. */
export function plant(base: string, rel: string, body: string): void {
    const full = join(base, rel);
    expect(resolve(full).startsWith(resolve(base) + sep)).toBe(true);
    mkdirSync(join(full, '..'), { recursive: true });
    writeFileSync(full, body);
}

/** The text of `.oculus/commands.yml` for a list of entries written as YAML lines. */
export function commandsYml(entries: string): string {
    return `commands:\n${entries}`;
}

/** The pane a task terminal double holds. */
type TaskPane = {
    cwd: string;
    /** The words the session was started with, joined by spaces. */
    line: string;
    /** The words the session was started with. */
    words: string[];
    /** The `OCULUS_ARG_<n>` values the start set with `-e`. */
    env: Record<string, string>;
    /** What `#{pane_current_command}` answers. */
    command: string;
    remain: boolean;
    exit: number | null;
    options: Record<string, string>;
    /** What `capture-pane` answers: all the text the pane holds. */
    output: string;
};

/**
 * One word of a start as tmux writes it in `#{pane_start_command}`: a word holding a space or a
 * character the shell reads inside double quotes, with a backslash before `"`, `$` and `\`, and a
 * control character as its octal number.
 */
function startWord(word: string): string {
    // The words a case starts are ASCII, so a code unit is a character.
    const escaped = word
        .split('')
        .map((char) => {
            const code = char.charCodeAt(0);
            if (code < 32) return `\\${code.toString(8).padStart(3, '0')}`;
            return '"$\\'.includes(char) ? `\\${char}` : char;
        })
        .join('');
    if (word === '') return "''";
    return /[ #';${}%"]/.test(word) ? `"${escaped}"` : escaped;
}

/** A value of `show-environment -s` as tmux writes it: quoted, with `"$\` and backtick escaped. */
/** The session a tmux target names, its leading `=` and a pane target's trailing `:` left off. */
function exact(target: string): string {
    return target.replace(/^=/, '').replace(/:$/, '');
}

function environmentValue(value: string): string {
    return `"${value.replace(/["$`\\]/g, (char) => `\\${char}`)}"`;
}

/**
 * A tmux that runs nothing and keeps every argument vector. It reads a `new-session` and the
 * commands joined to it with a `;` argument, the `set-option`, `respawn-pane` and `kill-session`
 * calls and the `if-shell -F` that kills an ended task's session while its pane is dead and its
 * pid the one named, and answers `list-sessions` and `display-message` in the format the server
 * asks for, `capture-pane` with the text a case gave the pane, `show-environment -s` with the
 * placeholder values of its start and `has-session` by failing for a session that is gone, so a
 * case reads what tmux was told and what the list then says. `end` marks a session's line as
 * ended, as a pane under `remain-on-exit` shows it.
 */
export function taskTmux(here: string) {
    const calls: string[][] = [];
    const panes = new Map<string, TaskPane>();

    /** The fields of one session as the list and `display-message` name them. */
    function fieldsOf(session: string, pane: TaskPane): Record<string, string> {
        return {
            session_name: session,
            session_created: '1757500000',
            session_attached: '0',
            pane_current_command: pane.command,
            pane_pid: '4242',
            '?pane_current_path,#{pane_current_path},#{session_path}': pane.cwd,
            '@oculus_name': pane.options['@oculus_name'] ?? '',
            '@oculus_resumes': '',
            '@oculus_title': pane.options['@oculus_title'] ?? '',
            '@oculus_icon': pane.options['@oculus_icon'] ?? '',
            '@oculus_color': pane.options['@oculus_color'] ?? '',
            '@oculus_task': pane.options['@oculus_task'] ?? '',
            pane_dead: pane.exit === null ? '0' : '1',
            pane_dead_status: pane.exit === null ? '' : String(pane.exit),
            '@oculus_app': pane.options['@oculus_app'] ?? '',
            pid: '4242',
            window_width: '80',
            window_height: '24',
            pane_start_command: pane.words.map(startWord).join(' ')
        };
    }

    /** A format answered for one session, each `#{name}` replaced by its field. */
    function answer(format: string, session: string, pane: TaskPane): string {
        const fields = fieldsOf(session, pane);
        return format
            .split('\t')
            .map((part) => fields[part.slice(2, -1)] ?? '')
            .join('\t');
    }

    function apply(args: string[]): void {
        const [verb, ...rest] = args;
        if (verb === 'new-session') {
            let session = '';
            let cwd = here;
            const env: Record<string, string> = {};
            let at = 0;
            for (; at < rest.length && rest[at] !== '--'; at += 1) {
                if (rest[at] === '-s') session = rest[(at += 1)];
                else if (rest[at] === '-c') cwd = rest[(at += 1)];
                else if (rest[at] === '-e') {
                    const pair = rest[(at += 1)];
                    const cut = pair.indexOf('=');
                    if (pair.startsWith('OCULUS_ARG_'))
                        env[pair.slice(0, cut)] = pair.slice(cut + 1);
                } else if (rest[at] === '-x' || rest[at] === '-y') at += 1;
            }
            const words = rest.slice(at + 1);
            panes.set(session, {
                cwd,
                line: words.join(' '),
                words,
                env,
                command: 'sh',
                remain: false,
                exit: null,
                options: {},
                output: ''
            });
            return;
        }
        if (verb === 'set-option') {
            const words = rest.filter((word) => !word.startsWith('-') || word.startsWith('@'));
            const unset = rest.includes('-u');
            const target = rest[rest.indexOf('-t') + 1];
            const pane = panes.get(target);
            if (pane === undefined) return;
            const [, key, value] = words;
            if (key === 'remain-on-exit') pane.remain = value === 'on';
            else if (unset) {
                pane.options = Object.fromEntries(
                    Object.entries(pane.options).filter(([name]) => name !== key)
                );
            } else pane.options[key] = value;
            return;
        }
        if (verb === 'respawn-pane') {
            const pane = panes.get(rest[rest.indexOf('-t') + 1]);
            if (pane !== undefined) pane.exit = null;
        }
        if (verb === 'kill-session') panes.delete(exact(rest[rest.indexOf('-t') + 1]));
        if (verb === 'if-shell') {
            // The end's kill, run only while the pane is dead and its pid the one it names.
            const pane = panes.get(exact(rest[rest.indexOf('-t') + 1]));
            const pid = /#\{==:#\{pane_pid\},([0-9]+)\}/.exec(rest[rest.indexOf('-t') + 2]);
            const same = pane !== undefined && pane.exit !== null && pid?.[1] === '4242';
            if (same) apply(rest[rest.indexOf('-t') + 3].split(' '));
        }
    }

    const run = (args: string[]): Promise<string> => {
        calls.push([...args]);
        const target = args[args.indexOf('-t') + 1];
        const pane = panes.get(exact(target));
        if (args[0] === 'capture-pane') return Promise.resolve(pane?.output ?? '');
        if (args[0] === 'show-environment') {
            const env = Object.entries(pane?.env ?? {});
            const lines = env.map(([name, value]) => {
                return `${name}=${environmentValue(value)}; export ${name};\n`;
            });
            return Promise.resolve(lines.join(''));
        }
        if (args[0] === 'display-message') {
            if (pane === undefined) return Promise.reject(new Error(`can't find ${target}`));
            const formats = args.filter((word, at) => args[at - 1] === target);
            return Promise.resolve(
                formats.map((format) => `${answer(format, exact(target), pane)}\n`).join('')
            );
        }
        if (args[0] === 'list-sessions') {
            const format = args[args.indexOf('-F') + 1];
            const rows = [...panes.entries()].map(([session, one]) => answer(format, session, one));
            return Promise.resolve(rows.length === 0 ? '' : `${rows.join('\n')}\n`);
        }
        let part: string[] = [];
        for (const word of [...args, ';']) {
            if (word !== ';') {
                part.push(word);
                continue;
            }
            const named = exact(part[part.indexOf('-t') + 1]);
            const gone = part[0] === 'has-session' && !panes.has(named);
            if (gone) return Promise.reject(new Error(`can't find session: ${part.join(' ')}`));
            apply(part);
            part = [];
        }
        return Promise.resolve('');
    };

    return {
        run,
        calls,
        panes,
        /** Mark the line of a session as ended with this status. */
        end(session: string, status: number): void {
            const pane = panes.get(session);
            if (pane === undefined) throw new Error(`no session ${session}`);
            pane.exit = status;
        },
        /** The calls that started a session. */
        starts: () => calls.filter((args) => args[0] === 'new-session'),
        /** The calls that respawned a pane. */
        respawns: () => calls.filter((args) => args.includes('respawn-pane'))
    };
}
