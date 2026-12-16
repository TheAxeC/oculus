// Layer 2, server. The diff texts the writing module's `diff` call site answers for a reader:
// what a commit made now would take, which the suggested commit message is written from
// (commit/git-message.ts), one file's diff for the pane the Repositories view opens over a row,
// and a worktree's diff from the branch it came from (git-reads.ts). They are reads, kept beside
// git-write.ts rather than in server/core/git/ because `diff` is run from git-write.ts's call
// site, which already answers the writes' diffs; each is refused for a root the writes may not
// name, as a write is.
//
// What a commit made now would take is what is staged, or, with nothing staged, what the commit
// box stages before it commits (views/shared/changes/CommitBox.svelte): every tracked change and
// every untracked path, the Stage All of each group, or under `git.untracked_changes` hidden every
// tracked change alone. A commit of one folder, which a tab limited to that folder makes, takes the
// same of the paths under the folder alone, so its diff is read under the folder as a literal
// pathspec; a commit of listed paths, which a Session tab makes, reads them as literal pathspecs
// the same way. The untracked paths are read NUL separated from `status -z`, so a name with a
// space or a letter outside ASCII reaches the diff as git wrote it, and each is read from the disk
// with no link followed. A name holding a quote, a backslash or a control character is written
// C-quoted, as git writes it.
//
// The diff with nothing staged is held to the bound a staged diff is held to (`MAX_OUTPUT`): the
// untracked files are read one at a time, in the order git lists them, until the next one's
// content would pass the bound, and every path from there on is named alone with the catalog's
// line saying its content is not read. When the names no longer fit either, one line says how
// many new paths are left out, so the whole diff stays within the bound.
//
// The staged and the tracked diffs are read with `core.quotePath` off, so a letter outside ASCII
// in a tracked path reaches the diff as it is, as it does in an untracked one.

import { existsSync, lstatSync, readFileSync, readlinkSync, type Stats } from 'node:fs';
import { join } from 'node:path';
import { changeUnder } from '../../data/helpers/files/paths.ts';
import { isWholeText } from '../../data/helpers/files/text-kind.ts';
import { isBinaryFile } from '../files/source/source.ts';
import { permitted } from '../core/paths.ts';
import { words } from '../core/words.ts';
import { PANE_DIFF } from '../core/git/parse.ts';
import { pathInside } from '../core/git/run.ts';
import {
    MAX_OUTPUT,
    allowedRoots,
    checkPaths,
    diff,
    failed,
    revParse,
    statusIn,
    type GitAt,
    type Outcome
} from './git-write.ts';
import { worktreeRefusal } from './git-refs.ts';

/** The largest untracked text file whose content the commit's diff holds; a larger one is named. */
const UNTRACKED_TEXT_MAX = 64 * 1024;

/**
 * What a commit made now would take, which the suggested message is written from: the staged diff
 * while anything is staged; with nothing staged, the diff of every tracked change against HEAD
 * (none in a repository with no commit yet, where every path is untracked), then every untracked
 * path as a new file (`untrackedDiff`), within `MAX_OUTPUT` as the head comment says. Empty when
 * nothing is staged, changed or untracked. With `folder`, a path of the repository, each of these
 * is read under that folder alone, as a commit limited to it takes them; with `listed`, the paths a
 * Session tab lists, each is read of those paths alone, and an empty list reads nothing. With
 * `untracked` false, which a commit box under `git.untracked_changes` hidden asks for, no untracked
 * path is read, as that commit stages none.
 */
export async function commitDiff(
    at: GitAt,
    text: Record<string, string>,
    roots: string[] = allowedRoots(),
    folder = '',
    untracked = true,
    listed?: readonly string[]
): Promise<Outcome> {
    if (!permitted(at.root, roots)) return failed(words(text, 'server.git.unknown_directory'));
    const named = listed ?? (folder === '' ? [] : [folder]);
    const outside = named.find((path) => !pathInside(at.root, path));
    if (outside !== undefined) {
        return failed(words(text, 'server.git.path_outside_workspace', outside));
    }
    if (listed?.length === 0) return { ok: true, output: '', error: '' };
    const under = named.length === 0 ? [] : ['--', ...named.map((path) => `:(literal)${path}`)];
    const takes = (record: { path: string; from?: string | null }): boolean =>
        listed === undefined ? changeUnder(folder, record) : listed.includes(record.path);
    const staged = await diff(unquoted(at), ['--cached', ...under]);
    if (!staged.ok || staged.output.trim() !== '') return staged;
    const head = await revParse(at, ['--verify', '--quiet', 'HEAD']);
    const tracked = head.ok
        ? await diff(unquoted(at), ['HEAD', ...under])
        : { ok: true, output: '', error: '' };
    if (!tracked.ok || !untracked) return tracked;
    const paths: string[] = [];
    const status = await statusIn(at, (record) => {
        if (record.code === '??' && takes(record)) paths.push(record.path);
    });
    if (!status.ok) return status;
    const parts = [tracked.output];
    let room = MAX_OUTPUT - Buffer.byteLength(tracked.output) - LEFT_OUT_ROOM;
    let past = false;
    for (const [index, path] of paths.entries()) {
        if (index > 0 && index % YIELD_EVERY === 0) await new Promise(setImmediate);
        const read: string | null = past ? null : untrackedDiff(at.root, path, text, room);
        past = read === null;
        const part = read ?? pastLimit(at.root, path, text);
        if (Buffer.byteLength(part) > room) {
            parts.push(`${words(text, 'server.git.untracked_left_out', paths.length - index)}\n`);
            break;
        }
        parts.push(part);
        room -= Buffer.byteLength(part);
    }
    return { ok: true, output: parts.join(''), error: '' };
}

/**
 * How many untracked paths are read between two turns of the server's event loop: the reads are
 * synchronous, and a folder of many thousand new files takes seconds, in which every other
 * request of the page would wait.
 */
const YIELD_EVERY = 256;

/** The room kept for the one line that says how many new paths are left out. */
const LEFT_OUT_ROOM = 256;

/** The repository read with `core.quotePath` off, so git writes a path's letters as they are. */
function unquoted(at: GitAt): GitAt {
    const args = (): string[] => [...at.credentials.args(), '-c', 'core.quotePath=false'];
    return { ...at, credentials: { ...at.credentials, args } };
}

/** One untracked path as git names it: its path with no trailing slash, and its two sides. */
type Untracked = { path: string; full: string; held: Stats | null; a: string; b: string };

/** An untracked path as `status` lists it, a folder with a trailing slash, under its root. */
function untracked(root: string, listed: string): Untracked {
    const path = listed.endsWith('/') ? listed.slice(0, -1) : listed;
    const full = join(root, path);
    return {
        path,
        full,
        held: lstatOf(full),
        a: quotedPath(`a/${path}`),
        b: quotedPath(`b/${path}`)
    };
}

/**
 * The mode git writes for a new path: a file's own, a link's 120000 and a repository of its own's
 * 160000; null for a path git writes no mode for here (a folder, a path gone).
 */
function modeOf(one: Untracked): string | null {
    const held = one.held;
    if (held === null) return null;
    if (held.isSymbolicLink()) return '120000';
    if (held.isDirectory()) return existsSync(join(one.full, '.git')) ? '160000' : null;
    if (!held.isFile()) return null;
    return (held.mode & 0o111) !== 0 ? '100755' : '100644';
}

/** The head lines of a new path's diff, its mode line when git writes one. */
function headOf(one: Untracked): string {
    const mode = modeOf(one);
    return `diff --git ${one.a} ${one.b}\n${mode === null ? '' : `new file mode ${mode}\n`}`;
}

/** A new path named alone past the bound, with the catalog's line saying its content is unread. */
function pastLimit(root: string, listed: string, text: Record<string, string>): string {
    return `${headOf(untracked(root, listed))}${words(text, 'server.git.untracked_past_limit')}\n`;
}

/**
 * One untracked path as the diff of a new file, as `git diff` writes one, or null when its
 * content would pass `room` bytes, which the caller names instead. A file is told binary by its
 * head bytes first, so a binary file of any size is git's own binary line; a text file of at most
 * UNTRACKED_TEXT_MAX bytes has every line added, and a larger one is named with the catalog's line
 * saying so. A link's content is the path it names, as git stores a link. A path that is no file
 * and no link (a repository of its own, a folder) is named with the line saying its content is not
 * read. The path is read with no link followed, so nothing outside the repository reaches the diff.
 */
function untrackedDiff(
    root: string,
    listed: string,
    text: Record<string, string>,
    room: number
): string | null {
    const one = untracked(root, listed);
    const head = headOf(one);
    const fits = (part: string): string | null => (Buffer.byteLength(part) > room ? null : part);
    const notFile = `${head}${words(text, 'server.git.untracked_not_file')}\n`;
    if (one.held?.isSymbolicLink() === true) {
        const target = linkOf(one.full);
        return fits(target === null ? notFile : `${head}${addedLines(one, target)}`);
    }
    if (one.held?.isFile() !== true) return fits(notFile);
    const binary = `${head}Binary files /dev/null and ${one.b} differ\n`;
    if (isBinaryFile(one.full)) return fits(binary);
    if (one.held.size > UNTRACKED_TEXT_MAX) {
        return fits(`${head}${words(text, 'server.git.untracked_large', one.held.size)}\n`);
    }
    if (one.held.size > room) return null;
    const bytes = bytesOf(one.full);
    if (bytes === null) return fits(notFile);
    if (!isWholeText(bytes)) return fits(binary);
    if (bytes.length === 0) return fits(head);
    return fits(`${head}${addedLines(one, bytes.toString('utf8'))}`);
}

/**
 * A new file's content as the hunk git writes for it: every line added, a count of one left out of
 * the range as git leaves it out, the missing newline at the end said, and a tab after the `+++`
 * name when the name holds a space, as git writes it for patch programs.
 */
function addedLines(one: Untracked, body: string): string {
    const ended = body.endsWith('\n');
    const lines = (ended ? body.slice(0, -1) : body).split('\n');
    const added = lines.map((line) => `+${line}\n`).join('');
    const last = ended ? '' : '\\ No newline at end of file\n';
    const range = lines.length === 1 ? '+1' : `+1,${String(lines.length)}`;
    const tab = one.path.includes(' ') ? '\t' : '';
    return `--- /dev/null\n+++ ${one.b}${tab}\n@@ -0,0 ${range} @@\n${added}${last}`;
}

/** The escapes git writes for the characters of a path it quotes. */
const C_ESCAPES: Record<string, string> = {
    '\u0007': '\\a',
    '\b': '\\b',
    '\t': '\\t',
    '\n': '\\n',
    '\v': '\\v',
    '\f': '\\f',
    '\r': '\\r',
    '"': '\\"',
    '\\': '\\\\'
};

/**
 * A path as git writes it in a diff's head: as it is, or, when it holds a quote, a backslash or a
 * control character, C-quoted, each such character escaped (a control character with no escape of
 * its own as three octal digits). A letter outside ASCII is kept as it is.
 */
function quotedPath(name: string): string {
    const escape = (ch: string): string => {
        const code = ch.charCodeAt(0);
        const named = C_ESCAPES[ch] as string | undefined;
        if (named !== undefined) return named;
        return code < 0x20 || code === 0x7f ? `\\${code.toString(8).padStart(3, '0')}` : ch;
    };
    const body = Array.from(name, escape).join('');
    return body === name ? name : `"${body}"`;
}

/** A path's own status, a link's and not its target's, or null for a path that is gone. */
function lstatOf(full: string): Stats | null {
    try {
        return lstatSync(full);
    } catch {
        return null;
    }
}

/** The path a link names, read from the link itself and never followed, or null for one gone. */
function linkOf(full: string): string | null {
    try {
        return readlinkSync(full);
    } catch {
        return null;
    }
}

/** A file's bytes, or null for a file gone since its status was read. */
function bytesOf(full: string): Buffer | null {
    try {
        return readFileSync(full);
    } catch {
        return null;
    }
}

/**
 * One file's diff, staged or not, for the pane the Repositories view opens over a row: its head
 * lines, which the read answers beside the file's two versions. A read: the `git` channel carries
 * the paths and this answers one of them, since a diff of every changed file of every root on every
 * event is what the channel's throttle is there to avoid. A path in conflict, which `git diff`
 * answers as a combined diff, is read as Current's version (stage 2, `--ours`) against the
 * worktree, the side the reader's edits go to. A path the pane names as new (`added`, which the
 * changed group's pane under `git.untracked_changes` mixed sends for an entry git lists as
 * untracked) is read from the disk as the diff of a new file (`untrackedDiff`), named alone when
 * its content passes the bound, with no git run, as `git diff` answers nothing for it; every other
 * path is one `git diff`.
 */
export async function fileDiff(
    at: GitAt,
    path: string,
    staged: boolean,
    text: Record<string, string>,
    roots: string[] = allowedRoots(),
    added = false
): Promise<Outcome & { ours: boolean }> {
    const wrong = checkPaths(at.root, [path], text, roots);
    if (wrong !== '') return { ...failed(wrong), ours: false };
    if (added && !staged) {
        const output =
            untrackedDiff(at.root, path, text, MAX_OUTPUT) ?? pastLimit(at.root, path, text);
        return { ok: true, output, error: '', ours: false };
    }
    const flags = [...PANE_DIFF, '--', path];
    const read = await diff(at, [...(staged ? ['--cached'] : []), ...flags]);
    if (staged || !read.ok || !read.output.startsWith('diff --cc '))
        return { ...read, ours: false };
    return { ...(await diff(at, ['--ours', ...flags])), ours: true };
}

/**
 * The branch a worktree's diff starts from: the repository's checked-out branch, or its HEAD for a
 * detached checkout, which has no branch to name. The worktree's diff is the three-dot diff from it
 * to the worktree's own HEAD, which is what the reader is about to merge back.
 *
 * The repository is named by the caller and never worked out from the path: a worktree of the hub
 * is itself a workspace on the `git` channel and therefore a root of its own, so a path would
 * answer with itself and every worktree this hub makes would be refused. `worktree.dir` is the
 * worktrees folder its path must lie in.
 */
export async function worktreeFrom(
    at: GitAt,
    worktree: { path: string; dir: string },
    text: Record<string, string>,
    roots: string[]
): Promise<Outcome> {
    const refused = worktreeRefusal(at, worktree, text, roots);
    if (refused !== null) return refused;
    const head = await revParse(at, ['--abbrev-ref', 'HEAD']);
    if (!head.ok) return head;
    const name = head.output.trim();
    const from = name === '' || name === 'HEAD' ? await revParse(at, ['HEAD']) : head;
    return from.ok ? { ...from, output: from.output.trim() } : from;
}

/** What a worktree holds that the repository's checked-out branch does not, as a diff. */
export async function worktreeDiff(
    at: GitAt,
    path: string,
    dir: string,
    text: Record<string, string>,
    roots: string[] = allowedRoots()
): Promise<Outcome> {
    const from = await worktreeFrom(at, { path, dir }, text, roots);
    return from.ok ? worktreeRange({ ...at, root: path }, from.output) : from;
}

/**
 * The three-dot diff of a worktree, the root of `tree`, from the branch `worktreeFrom` named,
 * which it checked.
 */
export function worktreeRange(tree: GitAt, from: string): Promise<Outcome> {
    return diff(tree, [...PANE_DIFF, `${from}...HEAD`]);
}
