// Layer 2, server. The tree a project's code folder would ship, computed without copying the code
// folder and without touching the mirror's checkout, index or branches, and that tree against the
// mirror's `origin/main`: the deposit check of compare/checks.ts, the Changes group and Stage of
// index/stage.ts, and the check the Zenodo copy makes before it uploads (zenodo/zenodo-copy.ts).
//
// The tree is what `git add -A` in the mirror would stage from a copy of the code folder without
// the names `copyable` (deposit-tree.ts) refuses, under the root `.gitignore` `ignoreText` gives in
// place of the code folder's own and without the root `.depositignore`: the user's excludes file,
// the mirror's `info/exclude` and every nested `.gitignore` apply, and a path the mirror's index
// already tracks stays staged whatever the ignore rules say. Those rules are read here over a
// folder of names under the OS temporary folder: the code folder's folders and files by name, each
// file empty but a nested `.gitignore`, which is copied, the root `.gitignore` written from
// `ignoreText`, a link made with its target as written, and the names `copyable` refuses and the
// root `.depositignore` left out.
// The folders of each level are asked of `check-ignore` before the level below is read, so a
// folder the rules exclude is never listed, only the paths the mirror's index tracks inside it;
// git cannot take a file back out of an excluded folder, so nothing below it ships otherwise.
// `ls-files` over the folder of names, with the mirror's index, then gives the files `add -A`
// would leave staged, the ones the folder holds.
//
// Those files are read from the code folder into the mirror's objects and a temporary index
// (`hashCodeFiles`, the one command with the code folder as its work tree), with their modes and
// link targets as `add` reads them, the generated `.gitignore` is written as a blob in place of
// the code folder's own, and `write-tree` gives the tree. A file the rules exclude is never read.
// Every git command runs through deposit-git.ts; the folder of names and the index are removed
// when the computation ends.

import {
    copyFileSync,
    existsSync,
    lstatSync,
    mkdirSync,
    mkdtempSync,
    readdirSync,
    readlinkSync,
    rmSync,
    symlinkSync,
    writeFileSync
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import type { CheckedPath, DepositFreshness } from '../../../../data/model/index.ts';
import { words } from '../../../core/words.ts';
import {
    diffCmd,
    hashCodeFiles,
    hashText,
    ignoredNames,
    indexBlob,
    lsFiles,
    revParse,
    stagedNames,
    writeTree,
    type Where
} from '../deposit-git.ts';
import { DEPOSIT_IGNORE, copyable, ignoreText, pathsOf } from '../deposit-tree.ts';
import { REMOTE_MAIN } from './deposit-compare.ts';

/** The generated ignore file at the root of the tree. */
const ROOT_IGNORE = '.gitignore';

/** A computed tree, or the error of the git command that failed. */
type ComputedTree = { ok: true; tree: string } | { ok: false; error: string };

/** What the folder of names holds once it is built: its files, by their paths. */
type Names = { dir: string; files: Set<string> };

/** One path joined under a folder path, the empty folder path being the root. */
function under(folder: string, name: string): string {
    return folder === '' ? name : `${folder}/${name}`;
}

/**
 * Put the entry `path` of the code folder into the folder of names: a link with its target as
 * written, a nested `.gitignore` as its text, any other file empty, and the root `.gitignore` as
 * the generated text. An entry that is no file, link or folder (a socket, a pipe) is left out, as
 * git leaves it out of a tree.
 */
function placeName(code: string, names: Names, path: string, ignore: string): void {
    const source = join(code, path);
    const target = join(names.dir, path);
    const stat = lstatSync(source);
    if (!stat.isSymbolicLink() && !stat.isFile()) return;
    mkdirSync(dirname(target), { recursive: true });
    if (stat.isSymbolicLink()) symlinkSync(readlinkSync(source), target);
    else if (path === ROOT_IGNORE) writeFileSync(target, ignore, 'utf8');
    else if (path.endsWith(`/${ROOT_IGNORE}`)) copyFileSync(source, target);
    else writeFileSync(target, '');
    names.files.add(path);
}

/**
 * Whether `path` is a file or a link the copy of the code folder holds: every name on its way is
 * one `copyable` keeps and every folder on its way is a folder, not a link, as `cpSync` copies it.
 */
function copiedFile(code: string, path: string): boolean {
    const parts = path.split('/');
    if (parts.some((one) => !copyable(one))) return false;
    if (parts.length === 1 && parts[0] === DEPOSIT_IGNORE) return false;
    try {
        for (let at = 1; at < parts.length; at++) {
            if (!lstatSync(join(code, ...parts.slice(0, at))).isDirectory()) return false;
        }
        const last = lstatSync(join(code, path));
        return last.isFile() || last.isSymbolicLink();
    } catch {
        return false;
    }
}

/**
 * Build the folder of names level by level: each level's entries are placed, then its folders are
 * asked of the ignore rules, and only a folder they leave in is read; inside an excluded folder
 * only the paths `tracked` names are placed. Answers the error of a `check-ignore` that failed.
 */
async function buildNames(
    code: string,
    names: Names,
    tracked: readonly string[],
    ignore: string,
    at: Where
): Promise<string | null> {
    let level = [''];
    while (level.length > 0) {
        const folders: string[] = [];
        for (const folder of level) {
            for (const entry of readdirSync(join(code, folder), { withFileTypes: true })) {
                const path = under(folder, entry.name);
                if (!copyable(entry.name) || path === DEPOSIT_IGNORE || path === ROOT_IGNORE) {
                    continue;
                }
                if (entry.isDirectory()) {
                    mkdirSync(join(names.dir, path), { recursive: true });
                    folders.push(path);
                } else placeName(code, names, path, ignore);
            }
        }
        if (folders.length === 0) break;
        const asked = await ignoredNames(at, names.dir, folders);
        if (!asked.ok) return asked.error;
        const excluded = new Set(pathsOf(asked.output));
        for (const folder of excluded) {
            for (const path of tracked) {
                if (path.startsWith(`${folder}/`) && copiedFile(code, path)) {
                    placeName(code, names, path, ignore);
                }
            }
        }
        level = folders.filter((one) => !excluded.has(one));
    }
    return null;
}

/**
 * The tree the code folder `code` would ship into the mirror `at`, with the hub's
 * `deposit.default_ignore` patterns `defaults`, its objects written into the mirror's store.
 */
export async function codeTree(
    code: string,
    defaults: readonly string[],
    at: Where
): Promise<ComputedTree> {
    const ignore = ignoreText(code, defaults, words(at.text, 'server.deposit.ignore_header'));
    const work = mkdtempSync(join(tmpdir(), 'oculus-deposit-tree-'));
    const names: Names = { dir: join(work, 'names'), files: new Set() };
    const index = join(work, 'index');
    try {
        mkdirSync(names.dir);
        // The root `.gitignore` is the generated one whatever the code folder holds.
        writeFileSync(join(names.dir, ROOT_IGNORE), ignore, 'utf8');
        names.files.add(ROOT_IGNORE);
        const listed = await lsFiles(at);
        if (!listed.ok) return { ok: false, error: listed.error };
        const failed = await buildNames(code, names, pathsOf(listed.output), ignore, at);
        if (failed !== null) return { ok: false, error: failed };
        const staged = await stagedNames(at, names.dir);
        if (!staged.ok) return { ok: false, error: staged.error };
        const kept = [...new Set(pathsOf(staged.output))].filter((one) => names.files.has(one));
        const read = await hashCodeFiles(
            at,
            code,
            index,
            kept.filter((one) => one !== ROOT_IGNORE)
        );
        if (!read.ok) return { ok: false, error: read.error };
        if (kept.includes(ROOT_IGNORE)) {
            const blob = await hashText(at, ignore);
            if (!blob.ok) return { ok: false, error: blob.error };
            const put = await indexBlob(at, index, blob.output.trim(), ROOT_IGNORE);
            if (!put.ok) return { ok: false, error: put.error };
        }
        const tree = await writeTree(at, index);
        return tree.ok ? { ok: true, tree: tree.output.trim() } : { ok: false, error: tree.error };
    } finally {
        rmSync(work, { recursive: true, force: true });
    }
}

/**
 * The paths of a `diff --name-status -z` answer, each with its letter, in git's order, which is
 * by path: the letter and the path alternate, each ended by a NUL.
 */
function changedPaths(output: string): CheckedPath[] {
    const fields = output.split('\0');
    const paths: CheckedPath[] = [];
    for (let at = 0; at + 1 < fields.length; at += 2) {
        if (fields[at] === '') break;
        paths.push({ letter: fields[at], path: fields[at + 1] });
    }
    return paths;
}

/**
 * The paths `origin/main` and the tree or commit `other` differ in, read from `origin/main` to
 * `other`, or the error of the `diff` that failed.
 */
export async function differFromMain(
    at: Where,
    other: string
): Promise<{ ok: true; paths: CheckedPath[] } | { ok: false; error: string }> {
    const named = await diffCmd(at, ['--name-status', '--no-renames', '-z', REMOTE_MAIN, other]);
    return named.ok
        ? { ok: true, paths: changedPaths(named.output) }
        : { ok: false, error: named.error };
}

/**
 * The deposit check of one project: the tree its code folder would ship against `origin/main`. A
 * code folder that is not there, a mirror with no `origin/main` and a git command that failed give
 * no verdict.
 */
export async function depositFreshness(
    code: string,
    defaults: readonly string[],
    at: Where
): Promise<DepositFreshness> {
    if (!existsSync(code)) return { state: 'unchecked', reason: 'no_code' };
    const main = await revParse(at, ['--verify', '--quiet', `${REMOTE_MAIN}^{tree}`]);
    if (!main.ok) {
        const error = words(at.text, 'server.deposit.no_remote_main', REMOTE_MAIN);
        return { state: 'unchecked', reason: 'compare_failed', error };
    }
    const computed = await codeTree(code, defaults, at);
    if (!computed.ok) {
        return { state: 'unchecked', reason: 'compare_failed', error: computed.error };
    }
    if (computed.tree === main.output.trim()) return { state: 'current' };
    const differ = await differFromMain(at, computed.tree);
    if (!differ.ok) return { state: 'unchecked', reason: 'compare_failed', error: differ.error };
    return differ.paths.length === 0
        ? { state: 'current' }
        : { state: 'behind', paths: differ.paths };
}
