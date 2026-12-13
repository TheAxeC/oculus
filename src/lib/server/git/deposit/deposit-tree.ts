// Layer 2, server. What a deposit ships out of a project's code folder (the hub's `code_dir`), as
// git's own answer: a folder's checkout emptied of everything but `.git` and the repository's own
// worktrees, the code folder copied in without `__pycache__`, `*.pyc` and `.git`, a `.gitignore`
// written from the patterns of the code folder's `.gitignore` and `.depositignore` (with the hub's
// `deposit.default_ignore` added when there is no `.depositignore`), `git add -A`, `git ls-files
// -z`, and whatever git did not stage removed. The Snapshot of the GitHub mirror (deposit.ts) is
// staged this way, and so is the Zenodo review copy (zenodo/zenodo-copy.ts) in a folder of its own
// under the OS temp folder, so both ship the same files.
// A link is copied with its target as written. The deposit check computes the tree this commits
// without copying (compare/code-tree.ts), from the same `copyable` and `ignoreText`. Every git
// command runs through deposit-git.ts.

import { cpSync, existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative, sep } from 'node:path';
import { below, realPath } from '../../core/paths.ts';
import { words } from '../../core/words.ts';
import { addAll, lsFiles, type Outcome, type Where } from './deposit-git.ts';

/** What a deposit never copies out of the code folder, whatever the ignore files say. */
const NEVER_COPY = ['.git', '__pycache__'];

/**
 * The code folder's file of deposit patterns, merged into the checkout's `.gitignore` and never
 * shipped itself at the root.
 */
export const DEPOSIT_IGNORE = '.depositignore';

/** What staging answered: git's `add`, and its listing of what is staged. */
export type Staged = { staged: Outcome; listed: Outcome };

/**
 * Empty the checkout at `at` of everything but `.git`, copy `code` in, write the ignore (with the
 * patterns `ignored`, the hub's `deposit.default_ignore`, when `code` holds no `.depositignore`,
 * under the first line the catalog of `at` words as `server.deposit.ignore_header`), stage, and
 * then drop whatever the ignore excluded. The copy is wholesale because the exclusion is git's to
 * interpret, and the checkout is what `git add -A` made of it; the prune is what keeps the files
 * the ignore names from being kept a second time. A listing that failed leaves the checkout
 * unpruned, and the answer carries it.
 */
export async function stageTree(
    code: string,
    ignored: readonly string[],
    at: Where
): Promise<Staged> {
    const kept = worktreesIn(at.dir);
    emptyCheckout(at.dir, kept);
    cpSync(code, at.dir, { recursive: true, filter: copyable, verbatimSymlinks: true });
    const header = words(at.text, 'server.deposit.ignore_header');
    rmSync(join(at.dir, DEPOSIT_IGNORE), { force: true });
    writeFileSync(join(at.dir, '.gitignore'), ignoreText(code, ignored, header), 'utf8');
    const staged = await addAll(at);
    if (!staged.ok) return { staged, listed: staged };
    const listed = await lsFiles(at);
    if (listed.ok) prune(at.dir, new Set(pathsOf(listed.output)), kept);
    return { staged, listed };
}

/** The paths of one `ls-files -z` answer, each as git wrote it, with no quoting. */
export function pathsOf(output: string): string[] {
    return output.split('\0').filter((one) => one !== '');
}

/**
 * The folders of the checkout at `dir` that are worktrees of its own repository, against `dir`:
 * each `.git/worktrees/<name>/gitdir` names the `.git` file of one. A worktree the Deposits view
 * made lies under the mirror (server/git/deposit/mirror-root.ts), and neither the empty checkout
 * nor the prune removes it.
 */
function worktreesIn(dir: string): Set<string> {
    const kept = new Set<string>();
    const listed = join(dir, '.git', 'worktrees');
    if (!existsSync(listed)) return kept;
    const names = readdirSync(listed);
    const real = realPath(dir) ?? dir;
    for (const name of names) {
        const pointed = linesOf(join(listed, name, 'gitdir'))[0]?.trim() ?? '';
        if (pointed === '') continue;
        const folder = realPath(dirname(pointed)) ?? dirname(pointed);
        if (below(folder, real)) kept.add(relative(real, folder).split(sep).join('/'));
    }
    return kept;
}

/** Whether `rel` is a kept folder or holds one. */
function holdsKept(rel: string, kept: Set<string>): boolean {
    return [...kept].some((one) => one === rel || one.startsWith(`${rel}/`));
}

/** Everything the checkout holds that git did not stage, so the checkout is what ships. */
function prune(dir: string, tracked: Set<string>, kept: Set<string>, prefix = ''): void {
    for (const entry of readdirSync(join(dir, prefix), { withFileTypes: true })) {
        const rel = prefix === '' ? entry.name : `${prefix}/${entry.name}`;
        if (rel === '.git' || kept.has(rel)) continue;
        if (entry.isDirectory()) {
            prune(dir, tracked, kept, rel);
            if (readdirSync(join(dir, rel)).length === 0)
                rmSync(join(dir, rel), { force: true, recursive: true });
            continue;
        }
        if (!tracked.has(rel)) rmSync(join(dir, rel), { force: true });
    }
}

/**
 * Everything but `.git` and the worktrees `kept` goes, so a file deleted from the code folder
 * leaves the deposit too.
 */
function emptyCheckout(dir: string, kept: Set<string>, prefix = ''): void {
    for (const entry of readdirSync(join(dir, prefix))) {
        const rel = prefix === '' ? entry : `${prefix}/${entry}`;
        if (rel === '.git' || kept.has(rel)) continue;
        if (holdsKept(rel, kept)) emptyCheckout(dir, kept, rel);
        else rmSync(join(dir, rel), { recursive: true, force: true });
    }
}

/**
 * What a copy out of the code folder never carries, whatever the ignore files say: a name of
 * `NEVER_COPY` or one ending in `.pyc`, at any depth. deposit/compare/code-tree.ts leaves the
 * same names out of the tree it computes.
 */
export function copyable(source: string): boolean {
    const name = basename(source);
    if (NEVER_COPY.includes(name)) return false;
    return !name.endsWith('.pyc');
}

/**
 * The text of the checkout's `.gitignore`, from the patterns of the code folder's `.gitignore` and
 * `.depositignore`. Comments are dropped on purpose: they explain the hub-and-deposit split and
 * name a file the deposit does not have. Without a `.depositignore`, the patterns `defaults` are
 * added, the hub's `deposit.default_ignore`, which names what the hub keeps and a deposit never
 * ships. The first line is `header`. `stageTree` writes it, and deposit/compare/code-tree.ts
 * puts the same text in the tree it computes.
 */
export function ignoreText(code: string, defaults: readonly string[], header: string): string {
    const patterns: string[] = [];
    const seen = new Set<string>();
    const has = existsSync(join(code, DEPOSIT_IGNORE));
    for (const name of ['.gitignore', DEPOSIT_IGNORE]) {
        for (const line of linesOf(join(code, name))) {
            const one = line.trim();
            if (one === '' || one.startsWith('#') || seen.has(one)) continue;
            seen.add(one);
            patterns.push(one);
        }
    }
    for (const one of has ? [] : defaults) {
        if (seen.has(one)) continue;
        seen.add(one);
        patterns.push(one);
    }
    return `${header}\n${patterns.join('\n')}\n`;
}

function linesOf(file: string): string[] {
    try {
        return readFileSync(file, 'utf8').split('\n');
    } catch {
        return [];
    }
}
