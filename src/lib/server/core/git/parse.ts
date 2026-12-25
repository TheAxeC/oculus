// Layer 2, server. The parsers over git's own listing output, and the formats that produce it.
//
// They sit apart from the git modules because all of them need them: server/core/git/state.ts reads
// the log, the refs, the worktrees and the stashes for the `git` channel and
// server/core/git/reads/reads.ts the graph, the blame and the gutter marks on demand, and
// server/git/git-write.ts and server/git/deposit/deposit.ts read the branches for their branch
// menus. Every reader of `status --porcelain=v1 -z` (core/git/state.ts, and under server/git
// git-write.ts, git-refs.ts, git-index.ts, git-diffs.ts, deposit/deposit.ts through
// deposit/deposit-git.ts and commit/folder-commit.ts) takes its records one by one through
// core/git/records.ts as `StatusRecord`, and core/git/state.ts sorts them into the change lists by
// statusCollector with the line counts of parseNumstat. One parser with one format beside it is
// what keeps them from disagreeing about what a row is: a branch row is read from REFS_FORMAT by
// parseRefs, whether `for-each-ref` or `branch` printed it.
//
// Nothing here runs a process or touches a file: text in, rows out, and nothing thrown for output
// that is not what was asked for.

import type {
    DiffAttributes,
    GitBlameLine,
    GitBranch,
    GitCommit,
    GitCommitFile,
    GitEntry,
    GitFileCommit,
    GitGraphCommit,
    GitLineChange,
    GitLineMark,
    GitStash,
    GitState,
    GitTag,
    GitWorktree
} from '../../../data/model/index.ts';
import { scalar } from '../../../data/helpers/guards.ts';
import { withoutSecrets } from '../../../data/places/git-address.ts';

/**
 * The log's format: the hash, the abbreviated hash, the subject and the author date, unit
 * separated.
 */
export const LOG_FORMAT = '--format=%H%x1f%h%x1f%s%x1f%aI';

/** The field separator of the log formats, which no field of them can hold. */
const UNIT = '\x1f';

/** What opens one commit of a file's log and ends one commit of the graph's output. */
const RECORD = '\x1e';

/** The rows of a `log` in LOG_FORMAT, newest first, as git printed them. */
export function parseLog(output: string): GitCommit[] {
    const rows: GitCommit[] = [];
    for (const line of output.split('\n')) {
        if (line.trim() === '') continue;
        const parts = line.split(UNIT);
        if (parts.length < 4) continue;
        const hash = parts[0].trim();
        if (hash === '') continue;
        rows.push({ hash, short: parts[1], subject: parts[2], when: parts[3].trim() });
    }
    return rows;
}

/**
 * The format of one file's log: the hash, the abbreviated hash, the subject, the author's name and
 * email, the author date and the committer date, unit separated. Each commit's record opens with
 * the record separator, since `--name-status -z` prints the commit's status lines after its format
 * line and they belong to that commit.
 */
export const FILE_LOG_FORMAT = '--format=%x1e%H%x1f%h%x1f%s%x1f%an%x1f%ae%x1f%aI%x1f%cI';

/**
 * The rows of a `log --follow -z --name-status` in FILE_LOG_FORMAT, newest first. The format line
 * ends at the NUL or the newline git writes after it, and the status lines follow it: the rename
 * or copy that brought the file to its path in that commit, or the change made to it there. A
 * commit whose first-parent diff names no path for the file (a merge) is read at the path the
 * newer commit above it started from, and the first of the list at `asked`, the path the log was
 * asked for.
 */
export function parseFileLog(output: string, asked: string): GitFileCommit[] {
    const rows: GitFileCommit[] = [];
    let at = asked;
    for (const record of output.split(RECORD)) {
        const end = record.search(/[\0\n]/);
        const parts = (end < 0 ? record : record.slice(0, end)).split(UNIT);
        const hash = parts[0].trim();
        if (parts.length < 7 || hash === '') continue;
        const named = end < 0 ? [] : parseNameStatus(record.slice(end).replace(/^[\0\n]+/, ''));
        const file = named.at(0);
        const path = file === undefined ? at : file.path;
        const from = file === undefined ? at : file.from || file.path;
        rows.push({
            hash,
            short: parts[1],
            subject: parts[2],
            author: parts[3],
            email: parts[4],
            when: parts[5],
            committed: parts[6].trim(),
            path,
            from
        });
        at = from;
    }
    return rows;
}

/**
 * The records of `worktree list --porcelain`: one blank-line separated block per worktree, each
 * opening with its path. The first block is the checkout the others hang off, which is what `main`
 * says; a block with `detached` carries no branch and reports one as empty.
 */
export function parseWorktrees(output: string): GitWorktree[] {
    const rows: GitWorktree[] = [];
    let held: GitWorktree | null = null;
    for (const line of `${output}\n`.split('\n')) {
        const text = line.trim();
        if (text === '') {
            if (held !== null) rows.push(held);
            held = null;
            continue;
        }
        const at = text.indexOf(' ');
        const key = at === -1 ? text : text.slice(0, at);
        const value = at === -1 ? '' : text.slice(at + 1);
        if (key === 'worktree') {
            if (held !== null) rows.push(held);
            held = { path: value, branch: '', head: '', main: rows.length === 0 };
            continue;
        }
        if (held === null) continue;
        if (key === 'HEAD') held.head = value;
        // `branch refs/heads/<name>`; the short name is what every other surface here shows.
        if (key === 'branch') held.branch = value.replace(/^refs\/heads\//, '');
    }
    if (held !== null) rows.push(held);
    return rows.filter((row) => row.path !== '');
}

/**
 * The graph's format: the hash, the abbreviated hash, the parents, the ref names `%D` decorates
 * the commit with, the author, the author date, the subject and the whole message, unit separated,
 * each commit ended by the record separator, since the message runs over several lines.
 */
export const GRAPH_FORMAT = '--format=%H%x1f%h%x1f%P%x1f%D%x1f%an%x1f%aI%x1f%s%x1f%B%x1e';

/**
 * The one ref listing's format, over the branches, the tags and the stash ref together: the whole
 * ref name, a branch's upstream and whether it is checked out, the remote the upstream is on and
 * its whole name there, the remote branch and the remote a push of the branch goes to, the object,
 * the commit a tag object peels to, and a tag's subject. Unit separated, since a subject may hold a
 * tab.
 */
export const REFS_FORMAT =
    '--format=%(refname)%1f%(upstream:short)%1f%(HEAD)%1f' +
    '%(upstream:remotename)%1f%(upstream:remoteref)%1f' +
    '%(push:short)%1f%(push:remotename)%1f' +
    '%(objectname)%1f%(*objectname)%1f%(contents:subject)';

/** The stash reflog's format: git's own name for the stash, its hash, its line and its date. */
export const STASH_FORMAT = '--format=%gd%x1f%H%x1f%gs%x1f%aI';

/** The hash git names a line the worktree holds and no commit does. */
const UNCOMMITTED = '0'.repeat(40);

/** The rows of a `log` in GRAPH_FORMAT, in the order git printed them. */
export function parseGraph(output: string): GitGraphCommit[] {
    const rows: GitGraphCommit[] = [];
    for (const record of output.split(RECORD)) {
        const parts = record.replace(/^\n+/, '').split(UNIT);
        if (parts.length < 8) continue;
        const hash = parts[0].trim();
        if (hash === '') continue;
        const names = parts[3]
            .split(', ')
            .map((one) => one.trim())
            .filter(Boolean);
        const refs: string[] = [];
        const tags: string[] = [];
        let head = false;
        for (const name of names) {
            if (name === 'HEAD') {
                head = true;
            } else if (name.startsWith('HEAD -> ')) {
                head = true;
                refs.push(name.slice('HEAD -> '.length));
            } else if (name.startsWith('tag: ')) {
                tags.push(name.slice('tag: '.length));
            } else if (!name.endsWith('/HEAD')) {
                refs.push(name);
            }
        }
        rows.push({
            hash,
            short: parts[1],
            parents: parts[2].split(' ').filter(Boolean),
            refs,
            tags,
            head,
            author: parts[4],
            when: parts[5].trim(),
            subject: parts[6],
            // A message holding the separator keeps the rest of itself.
            message: parts.slice(7).join(UNIT).replace(/\n+$/, '')
        });
    }
    return rows;
}

/**
 * A branch of the ref listing as git prints it. Its remotes are names or addresses as git holds
 * them, so a row stays on the server: core/git/remotes/pushes.ts `branchOf` makes the branch a
 * state carries of it.
 */
export type BranchRow = Pick<GitBranch, 'name' | 'upstream' | 'current'> & {
    /** The remote the upstream is on, `.` for a local branch and empty with no upstream. */
    upstreamRemote: string;
    /** The whole name the upstream has on its remote. */
    upstreamRef: string;
    /** The tracking branch of the place a push goes to, empty where git names none. */
    push: string;
    /** The remote a push goes to, empty where git is configured with none. */
    pushRemote: string;
};

/** What the one ref listing holds: the branches, the tags, and whether a stash is kept. */
export type RefRows = { branches: BranchRow[]; tags: GitTag[]; stash: boolean };

/**
 * The rows of `for-each-ref` over refs/heads, refs/tags and refs/stash in REFS_FORMAT, in git's
 * order, which is the ref name's, as `branch` lists them too.
 */
export function parseRefs(output: string): RefRows {
    const found: RefRows = { branches: [], tags: [], stash: false };
    for (const line of output.split('\n')) {
        const parts = line.split(UNIT);
        if (parts.length < 10) continue;
        const [ref, upstream, head, upstreamRemote, upstreamRef, push, pushRemote] = parts;
        const [object, target] = parts.slice(7);
        if (ref === 'refs/stash') {
            found.stash = true;
        } else if (ref.startsWith('refs/heads/') && ref.length > 'refs/heads/'.length) {
            found.branches.push({
                name: ref.slice('refs/heads/'.length),
                upstream,
                current: head.trim() === '*',
                upstreamRemote,
                upstreamRef,
                push,
                pushRemote
            });
        } else if (ref.startsWith('refs/tags/') && ref.length > 'refs/tags/'.length) {
            const peeled = target.trim();
            found.tags.push({
                name: ref.slice('refs/tags/'.length),
                commit: peeled === '' ? object.trim() : peeled,
                annotated: peeled !== '',
                subject: peeled === '' ? '' : parts.slice(9).join(UNIT)
            });
        }
    }
    return found;
}

/**
 * The branches of a listing in REFS_FORMAT, as `branch` prints it for the branch menus: each by its
 * name with its upstream and whether it is checked out.
 */
export function parseBranches(output: string): Pick<GitBranch, 'name' | 'upstream' | 'current'>[] {
    return parseRefs(output).branches.map(({ name, upstream, current }) => {
        return { name, upstream, current };
    });
}

/** The rows of the stash reflog in STASH_FORMAT, newest first. */
export function parseStashes(output: string): GitStash[] {
    const rows: GitStash[] = [];
    for (const line of output.split('\n')) {
        const parts = line.split(UNIT);
        if (parts.length < 4 || !STASH_REF.test(parts[0])) continue;
        rows.push({
            ref: parts[0],
            hash: parts[1],
            message: parts.slice(2, -1).join(UNIT),
            when: (parts.at(-1) ?? '').trim()
        });
    }
    return rows;
}

/** git's own name for one stash, which is the one shape a stash write is addressed by. */
export const STASH_REF = /^stash@\{\d+\}$/;

/** One record of `status --porcelain=v1 -z`: the two letters, the path, and a rename's old path. */
export type StatusRecord = { code: string; path: string; from: string | null };

/** git's own letter for a path it does not track. */
export const UNTRACKED = '?';
/** An index or worktree column saying "nothing here". */
export const QUIET = [' ', UNTRACKED, '!'];
/** The pairs `status --porcelain` reports an unmerged path by: both columns name the conflict. */
export const UNMERGED = ['DD', 'AU', 'UD', 'UA', 'DU', 'AA', 'UU'];

/** path to (added, deleted) in the worktree; null where git reported a binary file. */
export type LineCounts = Map<string, [number | null, number | null]>;

/** The four change lists of a repository's state. */
export type StatusLists = Pick<GitState, 'staged' | 'unstaged' | 'untracked' | 'conflicted'>;

/**
 * The rows of `diff --numstat -z` by path. A binary file reports `-` and becomes null. A rename
 * ends its record after the tab and puts both paths in their own fields, the old then the new.
 */
export function parseNumstat(output: string): LineCounts {
    const out: LineCounts = new Map();
    const fields = output.split('\0');
    const count = (token: string): number | null => {
        const value = Number.parseInt(token, 10);
        return token === '-' ? null : Number.isInteger(value) ? value : 0;
    };
    let i = 0;
    while (i < fields.length) {
        const parts = fields[i].split('\t');
        i += 1;
        if (parts.length < 3) continue;
        let path = parts[2];
        if (path === '') {
            if (i + 1 >= fields.length) break;
            path = fields[i + 1];
            i += 2;
        }
        out.set(path, [count(parts[0]), count(parts[1])]);
    }
    return out;
}

/**
 * The status records sorted into the four lists one record at a time, as a status read streams
 * them, every record kept. Line counts come from the worktree diff, which says nothing about the
 * index, so a staged file reports its letter and no numbers rather than the wrong ones.
 */
export function statusCollector(counts: LineCounts): {
    add: (record: StatusRecord) => void;
    lists: () => StatusLists;
} {
    const lists: StatusLists = { staged: [], unstaged: [], untracked: [], conflicted: [] };
    const entry = (
        path: string,
        status: string,
        lines?: [number | null, number | null],
        from?: string | null
    ): GitEntry => ({
        path,
        status,
        added: lines === undefined ? 0 : lines[0],
        deleted: lines === undefined ? 0 : lines[1],
        ...(from === null || from === undefined ? {} : { from })
    });
    /** The old path for the column that holds the rename or copy, not for one holding a change. */
    const movedIn = (letter: string, from: string | null): string | null =>
        letter === 'R' || letter === 'C' ? from : null;
    const add = ({ code, path, from }: StatusRecord): void => {
        const [index, work] = [code[0], code[1]];
        if (UNMERGED.includes(index + work)) {
            lists.conflicted.push(entry(path, index + work));
        } else if (index === UNTRACKED || work === UNTRACKED) {
            lists.untracked.push(entry(path, UNTRACKED));
        } else {
            if (!QUIET.includes(index)) {
                lists.staged.push(entry(path, index, undefined, movedIn(index, from)));
            }
            if (!QUIET.includes(work)) {
                lists.unstaged.push(entry(path, work, counts.get(path), movedIn(work, from)));
            }
        }
    };
    return { add, lists: () => lists };
}

/**
 * `check-attr filter text eol working-tree-encoding ident -- <path>`: one line per attribute in the
 * order asked, each `<path>: <attribute>: <value>`; a line missing reads as git's `unspecified`.
 */
export function parseAttributes(output: string): Omit<DiffAttributes, 'autocrlf'> {
    const lines = output.split('\n');
    const value = (at: number): string => {
        const line = lines[at] ?? '';
        const cut = line.lastIndexOf(': ');
        return cut === -1 ? 'unspecified' : line.slice(cut + 2);
    };
    return {
        filter: value(0),
        text: value(1),
        eol: value(2),
        workingTreeEncoding: value(3),
        ident: value(4)
    };
}

/**
 * The records of `--name-status -z`: a letter (a rename or a copy with its score) and a path, and
 * for a rename or a copy the old path before the new one.
 */
export function parseNameStatus(output: string): GitCommitFile[] {
    const fields = output.split('\0');
    const rows: GitCommitFile[] = [];
    let at = 0;
    while (at < fields.length) {
        const code = fields[at];
        at += 1;
        if (code === '' || at >= fields.length) continue;
        const letter = code[0];
        if (letter === 'R' || letter === 'C') {
            const from = fields[at] ?? '';
            const path = fields[at + 1] ?? '';
            at += 2;
            if (path !== '') rows.push({ status: letter, path, from });
            continue;
        }
        const path = fields[at];
        at += 1;
        if (path !== '') rows.push({ status: letter, path, from: '' });
    }
    return rows;
}

/**
 * The lines of `blame --porcelain`. Each group opens with `<hash> <from> <line> [<count>]`, the
 * first group of a commit carries its author, its time and its summary, and every group ends with
 * the line itself after a tab.
 */
export function parseBlame(output: string): GitBlameLine[] {
    const known = new Map<string, { author: string; time: number; subject: string }>();
    const rows: GitBlameLine[] = [];
    let hash = '';
    let line = 0;
    for (const text of output.split('\n')) {
        if (text.startsWith('\t')) {
            if (hash === '') continue;
            const info = known.get(hash) ?? { author: '', time: 0, subject: '' };
            rows.push({
                line,
                hash,
                short: hash.slice(0, 7),
                author: info.author,
                when: info.time === 0 ? '' : new Date(info.time * 1000).toISOString(),
                subject: info.subject,
                uncommitted: hash === UNCOMMITTED
            });
            continue;
        }
        const head = /^([0-9a-f]{40}) \d+ (\d+)/.exec(text);
        if (head !== null) {
            hash = head[1];
            line = Number(head[2]);
            if (!known.has(hash)) known.set(hash, { author: '', time: 0, subject: '' });
            continue;
        }
        const info = known.get(hash);
        if (info === undefined) continue;
        if (text.startsWith('author ')) info.author = text.slice('author '.length);
        if (text.startsWith('author-time ')) info.time = Number(text.slice(12)) || 0;
        if (text.startsWith('summary ')) info.subject = text.slice('summary '.length);
    }
    return rows;
}

/**
 * The gutter marks of a `diff -U0`: from each hunk head, the lines the worktree added, the lines it
 * changed, and the place a deletion took lines out, as VS Code's quick diff draws them.
 */
export function parseLineMarks(output: string): GitLineMark[] {
    const marks: GitLineMark[] = [];
    for (const line of output.split('\n')) {
        const head = /^@@ -(\d+(?:,\d+)?) \+(\d+(?:,\d+)?) @@/.exec(line);
        if (head === null) continue;
        // A range without a count, `-4` or `+4`, is one line long.
        const [, removed = 1] = head[1].split(',').map(Number);
        const [start, added = 1] = head[2].split(',').map(Number);
        if (added === 0) {
            // `+<n>,0` names the line the deletion follows, so the wedge sits before the next.
            marks.push({ kind: 'deleted', line: start + 1, count: 0 });
        } else {
            marks.push({ kind: removed === 0 ? 'added' : 'modified', line: start, count: added });
        }
    }
    return marks;
}

/**
 * The options the diff pane's reads run `git diff` and `show` with: no colour and no external diff
 * program, so the output is git's own; no context, since the diff is read for each file's head
 * lines and hunk heads and the two texts come whole from `show` or the worktree; and no textconv,
 * so the hunks name lines of the stored text, which is what the pane shows (`version` in
 * reads/reads.ts reads each side with `--no-textconv` too).
 */
export const PANE_DIFF = ['--no-color', '--no-ext-diff', '--no-textconv', '-U0'];

/** One line of a text as git counts it: its words, and whether a line break ends it. */
type GitLine = { text: string; ended: boolean };

/**
 * A text's lines as git counts them: split at each line feed, a carriage return kept in its line,
 * and a final line break ending the last line rather than starting another.
 */
function gitLines(text: string): GitLine[] {
    if (text === '') return [];
    const parts = text.split('\n');
    const ended = parts.at(-1) === '';
    if (ended) parts.pop();
    return parts.map((line, at) => ({ text: line, ended: ended || at < parts.length - 1 }));
}

/** Whether two lines are the same, line break included. */
function sameLine(a: GitLine | undefined, b: GitLine | undefined): boolean {
    if (a === undefined || b === undefined) return false;
    return a.text === b.text && a.ended === b.ended;
}

/** The marker git writes after a line of a hunk that no line break ends. */
const NO_NEWLINE = '\\ No newline at end of file';

/**
 * One side's lines of a hunk from the lines after its head: each line marked `mark`, with the line
 * break git's marker after it says it lacks; null where a line of the hunk is not one git writes.
 */
function hunkSide(lines: string[], at: number, count: number, mark: string): GitLine[] | null {
    const side: GitLine[] = [];
    let next = at;
    while (side.length < count) {
        if (next >= lines.length || !lines[next].startsWith(mark)) return null;
        const line = lines[next];
        const ended = lines[next + 1] !== NO_NEWLINE;
        side.push({ text: line.slice(1), ended });
        next += ended ? 1 : 2;
    }
    return side;
}

/**
 * Git's line changes of one file from the hunk lines of its `-U0` diff (`DiffHead.body`), one per
 * hunk head, in the numbers Monaco's diff editor answers: `@@ -a,b +c,d @@` (a count left out is
 * one line) is `a` to `a + b - 1` of the original and `c` to `c + d - 1` of the modified, and a
 * side of count 0 is named by the line before where it would be, its end 0. The hunks are checked
 * against the two texts read: each removed line must be the original's line at the place its head
 * names, each added line the modified's, the final-newline marker as git writes it, and every line
 * between the hunks the same in both texts, so the changes are a diff of exactly those texts. A
 * file whose hunks fail the check (the worktree written between the diff and the read of its text)
 * answers null, and so does a hunk line git does not write at `-U0`.
 */
export function gitLineChanges(
    body: string[],
    original: string,
    modified: string
): GitLineChange[] | null {
    const before = gitLines(original);
    const after = gitLines(modified);
    const changes: GitLineChange[] = [];
    let was = 0;
    let now = 0;
    let at = 0;
    while (at < body.length) {
        const head = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/.exec(body[at]);
        if (head === null) return null;
        const [start, removed, place, added] = [1, 2, 3, 4].map((group) =>
            Number(head[group] ?? 1)
        );
        const from = removed === 0 ? start : start - 1;
        const to = added === 0 ? place : place - 1;
        if (from < was || from - was !== to - now) return null;
        for (let line = 0; line < from - was; line += 1) {
            if (!sameLine(before[was + line], after[now + line])) return null;
        }
        const gone = hunkSide(body, at + 1, removed, '-');
        if (gone === null) return null;
        const taken = gone.length + gone.filter((line) => !line.ended).length;
        const made = hunkSide(body, at + 1 + taken, added, '+');
        if (made === null) return null;
        if (gone.some((line, offset) => !sameLine(line, before[from + offset]))) return null;
        if (made.some((line, offset) => !sameLine(line, after[to + offset]))) return null;
        changes.push({
            originalStartLineNumber: start,
            originalEndLineNumber: removed === 0 ? 0 : start + removed - 1,
            modifiedStartLineNumber: place,
            modifiedEndLineNumber: added === 0 ? 0 : place + added - 1
        });
        was = from + removed;
        now = to + added;
        at += 1 + taken + made.length + made.filter((line) => !line.ended).length;
    }
    if (before.length - was !== after.length - now) return null;
    for (let line = 0; was + line < before.length; line += 1) {
        if (!sameLine(before[was + line], after[now + line])) return null;
    }
    return changes;
}

/**
 * One file of a diff as its head lines say: the lines from `diff --git` to the line before the
 * first `@@` (every line of a file with no hunk, a binary file's `Binary files` line among them),
 * its two paths, whether git called it binary, whether it was created or deleted, whether it is a
 * submodule (mode 160000), and its hunk lines, which hold a submodule's two commits.
 */
export type DiffHead = {
    head: string[];
    oldPath: string;
    newPath: string;
    binary: boolean;
    created: boolean;
    deleted: boolean;
    submodule: boolean;
    body: string[];
};

/** A path as git writes it in a diff: C-quoted with octal bytes when it holds an unusual byte. */
export function unquotePath(value: string): string {
    if (!value.startsWith('"') || !value.endsWith('"') || value.length < 2) return value;
    const bytes: number[] = [];
    const escapes: Record<string, number> = { n: 10, t: 9, r: 13, a: 7, b: 8, f: 12, v: 11 };
    const body = value.slice(1, -1);
    for (let at = 0; at < body.length; at += 1) {
        const char = body[at];
        if (char !== '\\') {
            bytes.push(...Buffer.from(char, 'utf8'));
            continue;
        }
        const next = body[at + 1] ?? '';
        const octal = /^[0-7]{3}/.exec(body.slice(at + 1, at + 4));
        if (octal) {
            bytes.push(Number.parseInt(octal[0], 8));
            at += 3;
        } else {
            bytes.push(escapes[next] ?? next.charCodeAt(0));
            at += 1;
        }
    }
    return Buffer.from(bytes).toString('utf8');
}

/** The path after a `a/` or `b/` prefix, unquoted, and the empty string for `/dev/null`. */
function prefixed(value: string): string {
    const path = unquotePath(value.replace(/\t$/, ''));
    return path === '/dev/null' ? '' : path.replace(/^[ab]\//, '');
}

/** The two paths of a `diff --git a/<old> b/<new>` line, read where the halves are equal. */
function gitLinePaths(line: string): [string, string] {
    const rest = line.slice('diff --git '.length);
    if (rest.startsWith('"')) {
        const end = rest.indexOf('" ', 1);
        if (end !== -1) return [prefixed(rest.slice(0, end + 1)), prefixed(rest.slice(end + 2))];
    }
    const half = (rest.length - 1) / 2;
    if (Number.isInteger(half) && rest.slice(2, half) === rest.slice(half + 3)) {
        const path = rest.slice(2, half);
        return [path, path];
    }
    const split = rest.indexOf(' b/');
    return split === -1
        ? [rest, rest]
        : [prefixed(rest.slice(0, split)), prefixed(rest.slice(split + 1))];
}

/** Every file of a `git diff` or `show` output, in git's order, by its head lines. */
export function diffHeads(output: string): DiffHead[] {
    const files: DiffHead[] = [];
    let file: DiffHead | null = null;
    let inBody = false;
    for (const line of output.split('\n')) {
        if (line.startsWith('diff --git ')) {
            const [oldPath, newPath] = gitLinePaths(line);
            file = {
                head: [line],
                oldPath,
                newPath,
                binary: false,
                created: false,
                deleted: false,
                submodule: false,
                body: []
            };
            files.push(file);
            inBody = false;
            continue;
        }
        if (file === null) continue;
        if (inBody || line.startsWith('@@')) {
            inBody = true;
            if (line !== '') file.body.push(line);
            continue;
        }
        if (line === '') continue;
        file.head.push(line);
        if (line.startsWith('rename from ')) file.oldPath = unquotePath(line.slice(12));
        else if (line.startsWith('rename to ')) file.newPath = unquotePath(line.slice(10));
        else if (line.startsWith('--- ') && line !== '--- /dev/null')
            file.oldPath = prefixed(line.slice(4));
        else if (line.startsWith('+++ ') && line !== '+++ /dev/null')
            file.newPath = prefixed(line.slice(4));
        else if (line.startsWith('new file mode ')) file.created = true;
        else if (line.startsWith('deleted file mode ')) file.deleted = true;
        else if (line.startsWith('Binary files ')) file.binary = true;
        if (
            /^(new file mode|deleted file mode|new mode|old mode|index [0-9a-f.]+) ?160000$/.test(
                line
            )
        ) {
            file.submodule = true;
        }
    }
    return files;
}

/**
 * Whether two files of a diff, one after the other, are one path whose type changed (a file turned
 * into a symbolic link or a submodule, or back): git writes such a path as its deletion followed by
 * its creation, each with its own mode.
 */
export function typeChanged(deleted: DiffHead, created: DiffHead): boolean {
    return deleted.deleted && created.created && deleted.oldPath === created.newPath;
}

/**
 * One side of a submodule's change, as git writes it: `Subproject commit <sha>` and its newline.
 */
export function submoduleText(head: DiffHead, mark: '-' | '+'): string {
    return head.body
        .filter((line) => line.startsWith(`${mark}Subproject commit `))
        .map((line) => `${line.slice(1)}\n`)
        .join('');
}

/**
 * The one line that is the reason in what git or the system answered: its first line, whole, with
 * git's own `fatal: ` prefix dropped, which says nothing a reader needs.
 */
export function reasonLine(value: unknown): string {
    const text = value instanceof Error ? value.message : scalar(value);
    const line = text.trim().split('\n')[0].trim();
    return line.toLowerCase().startsWith('fatal: ') ? line.slice('fatal: '.length) : line;
}

/**
 * The time limit of a command that runs the repository's hooks (a commit, a merge, a push, a pull,
 * a switch, a worktree add, a cherry-pick, a rebase continued): none, since a hook may take as long
 * as it needs and Cancel ends the run. `execFile` reads 0 as no timeout.
 */
export const NO_TIME_LIMIT = 0;

/**
 * The reason git's own text gives. On the error stream it is the last line that begins `fatal: `
 * (git's closing message, which follows any progress lines such as `Preparing worktree (new branch
 * 'x')`), else the stream's first line. Where git wrote nothing to the error stream it wrote its
 * reason to the output stream (`nothing to commit, working tree clean`, `Automatic merge failed;
 * fix conflicts and then commit the result.`), and that is the last non-empty line of it. Each goes
 * through reasonLine.
 */
function gitsReason(stderr: string, stdout: string): string {
    const errors = stderr.trim();
    if (errors !== '') {
        const fatal = errors
            .split('\n')
            .findLast((line) => line.trim().toLowerCase().startsWith('fatal: '));
        return reasonLine(fatal ?? errors);
    }
    return reasonLine(stdout.trim().split('\n').at(-1));
}

/**
 * Why a command that failed was not one with a reason of git's own: the run was ended by Cancel
 * (`cancelled`), by its time limit (`timed-out`), by a signal that nothing here sent (`signal`), or
 * it stopped with a status and wrote neither stream (`exit-status`). A commit git refused because
 * it knows no name or email for the author (`no-identity`) is said in the catalog's words, which
 * tell the reader what to set, since git's own line names only the address it failed to guess.
 */
type FailureCode = 'cancelled' | 'timed-out' | 'signal' | 'exit-status' | 'no-identity';

/**
 * The lines git writes when it has no name or email for a commit: its prompt to configure them,
 * the guess it could not make, an empty name, and the refusal of a guess under user.useConfigOnly.
 */
const NO_IDENTITY =
    /Please tell me who you are|unable to auto-detect email address|empty ident name|no (?:email|name) was given and auto-detection is disabled/;

/**
 * A failed command that gave no reason of its own: the code, the detail its sentence needs (the
 * limit in seconds, the limit in MB, the signal's name, the status), the program that ran, `git` or
 * `gh`, which the route words from the catalog, and what the run left unfinished.
 */
export type CommandFailure = {
    code: FailureCode;
    detail: string;
    program: string;
    /** The operation the run left unfinished, once the repository has been read for it. */
    left?: Unfinished;
};

/** What a repository can be in the middle of when a command is ended: a merge, a rebase, a pick. */
export type Unfinished = 'merge' | 'rebase' | 'cherry-pick';

/**
 * What a failed command says: git's own reason, or for a failure with none the code's name, which
 * only code that reads an `Outcome` further reads; the routes word the code from the catalog.
 */
export type Classified = { reason: string; failure?: CommandFailure };

/** The limit a command ran under, which the code of a timeout names. */
export type CommandLimits = { timeoutMs: number };

/** The parts of a failed `execFile` the classifier reads. */
type ExecFailure = Error & { code?: unknown; killed?: boolean; signal?: unknown };

/**
 * The reason a failed command gives, read in this order: Cancel (`ABORT_ERR`), the time limit
 * (`killed`, which Node sets only for its own timeout), a signal nothing here sent, git's lines for
 * a missing identity, then git's own text (see gitsReason), then an exit status with both streams
 * empty. A run ended by its time limit carries partial streams, which are never shown as its
 * reason. The streams and the error's message are read without the secrets of the addresses in them
 * (data/places/git-address.ts `withoutSecrets`), so no reason holds a password or a token.
 */
export function classifyFailure(
    error: unknown,
    stdout: unknown,
    stderr: unknown,
    limits: CommandLimits,
    program: string
): Classified {
    const failure: ExecFailure = error instanceof Error ? error : new Error(scalar(error));
    const coded = (code: FailureCode, detail: string): Classified => {
        return { reason: code, failure: { code, detail, program } };
    };
    if (failure.code === 'ABORT_ERR' || failure.name === 'AbortError')
        return coded('cancelled', '');
    if (failure.killed === true) {
        return coded('timed-out', String(Math.round(limits.timeoutMs / 1000)));
    }
    if (typeof failure.signal === 'string' && failure.signal !== '') {
        return coded('signal', failure.signal);
    }
    const errors = withoutSecrets(scalar(stderr));
    if (NO_IDENTITY.test(errors)) return coded('no-identity', '');
    const text = gitsReason(errors, withoutSecrets(scalar(stdout)));
    if (text !== '') return { reason: text };
    if (typeof failure.code === 'number') return coded('exit-status', String(failure.code));
    return { reason: reasonLine(withoutSecrets(failure.message)) || `${program} failed` };
}
