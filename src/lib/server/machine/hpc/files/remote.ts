// Layer 2, server, pure. The remote commands of Live HPC's Files section and the reading of their
// answers, each one `ssh` run on the cluster (G169). Every path reaches a command through `quoted`
// alone, in single quotes and after `--`, so a name holding a space, a quote, a newline, `$`, a
// backtick, `*` or a leading `-` is one word that no shell reads and no program takes as an
// option. A path under the home tree is relative, which the remote shell reads from the account's
// home, where ssh starts it.
//
// A listing prints every entry as `<kind><target kind> <size> <mtime> <name>` ended by a NUL byte,
// so a name holding a newline lists as itself; each folder's entries follow a record of the
// folder's index, and a folder that cannot be read prints, in their place, a record of why. The
// three kinds of record start differently (a letter, \x1e, \x1f), so no name is taken for a mark.

import { explorerOrder } from '../../../../data/helpers/files/paths.ts';

/**
 * One path as one shell word: in single quotes, a quote in it closed, escaped and opened again. A
 * job id the GPU read of a poll names reaches its command through it too (../poll/gpu.ts), and so
 * do the session names a Stop of the Login node names (../poll/login.ts).
 */
export function quoted(path: string): string {
    return `'${path.replaceAll("'", `'\\''`)}'`;
}

/** The mark that starts the record of the folder whose entries follow. */
const FOLDER_MARK = '\x1e';
/** The mark that starts the record of why a folder could not be read. */
const FAILED_MARK = '\x1f';

/**
 * The command that lists the folders, in one run: each folder's entries after its index. A folder
 * that cannot be entered prints the words of its `cd`; one that can be entered but not read (a
 * folder the account may pass through and not list) prints the words `find` writes to its error
 * stream, which the command takes while the entries go to the output as they come.
 */
export function listCommand(folders: string[]): string {
    return folders
        .map((folder, at) => {
            const there = quoted(folder);
            const failed = `printf '${FAILED_MARK}%s\\0' "$said"`;
            return (
                `printf '${FOLDER_MARK}%s\\0' ${String(at)}; ` +
                `if said=$(cd -- ${there} 2>&1); then ` +
                `{ said=$( (cd -- ${there} && ` +
                `find . -mindepth 1 -maxdepth 1 -printf '%y%Y %s %T@ %P\\0') 2>&1 1>&3 3>&-); } ` +
                `3>&1 || ${failed}; else ${failed}; fi`
            );
        })
        .join('; ');
}

/** One entry of a folder on the cluster, as the explorer tree reads an entry. */
type RemoteEntry = {
    name: string;
    kind: 'file' | 'dir';
    size: number;
    mtime: number;
    link?: true;
};

/** What one folder of a listing answered: its entries, or the remote's words for why not. */
export type RemoteFolder = { entries: RemoteEntry[] } | { error: string };

/** One entry record: its kind and its target's kind, its size, its time and its name. */
function entryOf(record: string): RemoteEntry | null {
    const found = /^([a-zA-Z])([a-zA-Z?]) (\d+) ([\d.]+) ([\s\S]+)$/.exec(record);
    if (found === null) return null;
    const link = found[1] === 'l';
    const kind = (link ? found[2] : found[1]) === 'd' ? 'dir' : 'file';
    return {
        name: found[5],
        kind,
        size: Number(found[3]),
        mtime: Math.round(Number(found[4]) * 1000),
        ...(link ? { link: true as const } : {})
    };
}

/**
 * The answer of `listCommand` over the same folders, each folder's entries or why not, the entries
 * in the order the Files tree lists a folder of this machine in.
 */
export function parseList(output: string, folders: string[]): RemoteFolder[] {
    const read: RemoteFolder[] = folders.map(() => ({ error: '' }));
    let at = -1;
    for (const record of output.split('\0')) {
        if (record.startsWith(FOLDER_MARK)) {
            at = Number(record.slice(1));
            if (at >= 0 && at < read.length) read[at] = { entries: [] };
            continue;
        }
        const folder = read[at] as RemoteFolder | undefined;
        if (folder === undefined || !('entries' in folder)) continue;
        if (record.startsWith(FAILED_MARK)) {
            read[at] = { error: record.slice(1).trim() };
            continue;
        }
        const entry = entryOf(record);
        if (entry !== null) folder.entries.push(entry);
    }
    for (const folder of read) if ('entries' in folder) folder.entries.sort(explorerOrder);
    return read;
}

/** The command that prints at most `limit` and one bytes of a file. */
export function readCommand(path: string, limit: number): string {
    return `head -c ${String(limit + 1)} -- ${quoted(path)}`;
}

/** The exit code the write and the make commands leave when the file is not the one read. */
export const CHANGED_CODE = 73;
/** The exit code a make, a move or a copy leaves when its target is there already. */
export const EXISTS_CODE = 74;

/**
 * The line that sets `real` to the file "$1" names, through a symlink to its target, or to "$1"
 * itself when nothing is there yet.
 */
const RESOLVED =
    'if [ -e "$1" ] || [ -L "$1" ]; then ' +
    'real=$(readlink -f -- "$1" && printf x) || exit 1; ' +
    'real=${real%x}; real=${real%?}; else real=$1; fi';

/**
 * The command that writes the text on its standard input over a file, refused with `CHANGED_CODE`
 * and nothing written when the file's hash is not `base` (the hash of the bytes the tab read), or,
 * with no `base`, when a file is there and `create` asks for a new one.
 *
 * The path is set once as the shell's first argument. The file written is the one the name
 * resolves to (`readlink -f`), so a save through a symlink writes its target and leaves the link.
 * The hash is read from the file's input stream, so the line `sha256sum` prints never holds the
 * name, which GNU's escapes with a leading backslash when it holds a backslash or a newline. The
 * text goes to a neighbour, `<file>.oculus-save`, made first as a copy of the file with its mode
 * (`cp -p`; `tee` keeps the mode of a file it writes over), then renamed over the file, so a saved
 * script stays executable; a new file takes the default mode. A copy or a write that fails part
 * way (a full quota) removes the neighbour before the command exits, with the remote's words on
 * its error stream. A command substitution drops the newlines that end its output, so the
 * resolved name is read with a mark after it and the newline `readlink` ends it with taken off.
 */
export function writeCommand(path: string, base: string | undefined, create: boolean): string {
    const changed = `exit ${String(CHANGED_CODE)}`;
    const taken = create && base === undefined;
    return [
        `set -- ${quoted(path)}`,
        ...(taken ? [`if ls -d -- "$1" >/dev/null 2>&1; then ${changed}; fi`] : []),
        RESOLVED,
        ...(base === undefined
            ? []
            : [
                  'now=$(sha256sum < "$real" 2>/dev/null)',
                  `if [ "\${now%% *}" != '${base}' ]; then ${changed}; fi`
              ]),
        ...throughNeighbour('tee -- "$save" >/dev/null')
    ].join('; ');
}

/**
 * The lines that write a file `real` names through its neighbour `<file>.oculus-save`: the
 * neighbour made first as a copy of the file with its mode, then `fill` writing the new bytes into
 * it (`$save`), then the neighbour renamed over the file, so the file changes only once the new
 * bytes are whole. A copy or a fill that fails removes the neighbour and exits 1, leaving the file
 * as it was.
 */
function throughNeighbour(fill: string): string[] {
    return [
        'save=$real.oculus-save',
        'rm -f -- "$save"',
        'if [ -e "$real" ]; then cp -p -- "$real" "$save" || { rm -f -- "$save"; exit 1; }; fi',
        `if ${fill} && mv -f -- "$save" "$real"; then exit 0; fi`,
        'rm -f -- "$save"',
        'exit 1'
    ];
}

/** The line that refuses when the target is there, so nothing is written over it. */
function absent(path: string): string {
    return `if ls -d -- ${quoted(path)} >/dev/null 2>&1; then exit ${String(EXISTS_CODE)}; fi; `;
}

/** The command that makes an empty file or a folder, refused when the name is taken. */
export function makeCommand(path: string, folder: boolean): string {
    return `${absent(path)}${folder ? 'mkdir' : 'touch'} -- ${quoted(path)}`;
}

/**
 * The command that moves (renames) or copies one item: refused when its target is there, unless
 * `replace` says the reader agreed to replace it, which removes the target first.
 */
export function placeCommand(from: string, to: string, copy: boolean, replace: boolean): string {
    const first = replace ? `rm -rf -- ${quoted(to)} && ` : absent(to);
    return `${first}${copy ? 'cp -R' : 'mv'} -- ${quoted(from)} ${quoted(to)}`;
}

/** The command that deletes items for good, folders with everything under them. */
export function deleteCommand(paths: string[]): string {
    return `rm -rf -- ${paths.map(quoted).join(' ')}`;
}

/**
 * The command that writes the base64 on its standard input as a file: refused when the name is
 * taken, unless `replace` says the reader agreed to write over it. The bytes are decoded into the
 * file's neighbour, which is renamed over the file only once it is whole, as a save writes, so an
 * upload that fails part way (a full quota, input that is not base64) leaves a file it replaces as
 * it was and leaves no partial file. `base64 -d` writes the neighbour itself, so its exit status is
 * the decode's and the write's.
 */
export function uploadCommand(path: string, replace: boolean): string {
    return [
        `${replace ? '' : absent(path)}set -- ${quoted(path)}`,
        RESOLVED,
        ...throughNeighbour('base64 -d > "$save"')
    ].join('; ');
}

/**
 * The command line a local shell runs to open a login shell on the cluster in a folder: ssh with
 * its options and a terminal asked for, and the remote command quoted once more for the local
 * shell, so the folder reaches the remote `cd` as one word whatever it holds.
 */
export function terminalLine(sshArgs: string[], folder: string): string {
    const remote = `cd -- ${quoted(folder)} && exec "\${SHELL:-/bin/sh}" -l`;
    return ['ssh', '-t', ...sshArgs, remote].map(quoted).join(' ');
}
