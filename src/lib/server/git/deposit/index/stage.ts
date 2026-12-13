// Layer 2, server. The index of a deposit's mirror as the Deposits view works it, file by file.
//
// The Changes group is the files where the tree the project's code folder would ship
// (compare/code-tree.ts's `codeTree`) differs from the mirror's index, each with git's letter read
// from the index to that tree: `A` for a file only the code folder holds, `D` for one only the
// deposit holds, `M` for one whose content or mode differs. Both trees are listed whole and
// compared here, path by path, so a rename is a `D` and an `A`. The Staged group is the mirror's
// index against its HEAD, which the `mirrors` channel carries.
//
// Stage of a file of Changes puts that tree's entry into the mirror's index (`update-index
// --index-info`, the blob `codeTree` wrote into the mirror's objects) and the index's version into
// the mirror's checkout (`checkout-index`); a `D` takes the path out of both. The root `.gitignore`
// is the tree's own entry, the text the deposit generates. A path the tree does not list is
// refused: one the code folder holds is left out by the ignore rules, any other is no change. A
// path whose checkout differs from its index (a change made inside the mirror's own folder, by a
// terminal or an agent there) is refused too, so Stage never overwrites it. Stage All stages every
// listed file, after which the index's tree is the computed tree (G155).
//
// Unstage puts a staged path of the index back to the mirror's HEAD, and its checkout too while the
// checkout holds what the index held and the index holds the code folder's version, which the code
// folder holds too; any other path keeps its checkout. On a mirror with no commit yet the path is
// taken out of the index (`rm --cached`), and out of the checkout on the same terms.
//
// Every action checks every path it names before it touches anything (index/paths.ts), and the
// route runs it inside the deposit checks' hold on the mirror. `changeCount` is the number of files
// the two groups list, which the deposit checks read for each row (compare/checks.ts).

import { existsSync, readdirSync, rmSync, rmdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import trashLibrary from 'trash';
import type { CheckedPath, DepositChanges } from '../../../../data/model/index.ts';
import { pluralWords, words } from '../../../core/words.ts';
import {
    checkoutIndex,
    indexInfo,
    lsStaged,
    lsTree,
    restoreCmd,
    revParse,
    rmCmd,
    statusIn,
    type Outcome,
    type Where
} from '../deposit-git.ts';
import { codeTree } from '../compare/code-tree.ts';
import { depositFor, done, failed, made, type Deposit, type DepositOptions } from '../deposit.ts';
import { outsideOf } from './paths.ts';

/** The paths an action names, or every path its group lists. */
export type IndexAsk = { paths: readonly string[]; all?: boolean };

/** The Trash a deposit moves a file to when its options name none: the real one. */
export const defaultTrash: NonNullable<DepositOptions['trash']> = (path, flags) =>
    trashLibrary(path, flags);

/** One entry of a tree or of the index: its mode and its object. */
type Entry = { mode: string; object: string };

/** The two trees and the files they differ in, or why they could not be read. */
type Compared =
    { ok: true; paths: CheckedPath[]; tree: Map<string, Entry> } | { ok: false; error: string };

/** The records of a NUL-ended listing, each split at its tab into its fields and its path. */
function records(output: string): { fields: string[]; path: string }[] {
    return output
        .split('\0')
        .filter((one) => one.includes('\t'))
        .map((one) => {
            const tab = one.indexOf('\t');
            return { fields: one.slice(0, tab).trim().split(/\s+/), path: one.slice(tab + 1) };
        });
}

/** The entries of `ls-tree -r -l`: mode, type, object, size. */
function treeEntries(output: string): Map<string, Entry> {
    const entries = new Map<string, Entry>();
    for (const { fields, path } of records(output)) {
        const [mode = '', , object = ''] = fields;
        entries.set(path, { mode, object });
    }
    return entries;
}

/** The entries of `ls-files -s` at stage 0: mode, object. An unmerged path is left out. */
function indexEntries(output: string): Map<string, Entry> {
    const entries = new Map<string, Entry>();
    for (const { fields, path } of records(output)) {
        const [mode = '', object = '', stage = '0'] = fields;
        if (stage === '0') entries.set(path, { mode, object });
    }
    return entries;
}

/** The files two listings differ in, read from `from` to `to`, in path order. */
function differ(from: Map<string, Entry>, to: Map<string, Entry>): CheckedPath[] {
    const paths = [...new Set([...from.keys(), ...to.keys()])].sort();
    return paths.flatMap((path) => {
        const was = from.get(path);
        const now = to.get(path);
        if (was === undefined) return [{ path, letter: 'A' }];
        if (now === undefined) return [{ path, letter: 'D' }];
        return was.mode === now.mode && was.object === now.object ? [] : [{ path, letter: 'M' }];
    });
}

/** The files the code folder's tree and the mirror's index differ in, read from the index. */
export async function compareAt(
    at: Where,
    code: string,
    ignored: readonly string[]
): Promise<Compared> {
    const computed = await codeTree(code, ignored, at);
    if (!computed.ok) return computed;
    const tree = await lsTree(at, computed.tree);
    if (!tree.ok) return { ok: false, error: tree.error };
    const index = await lsStaged(at);
    if (!index.ok) return { ok: false, error: index.error };
    const entries = treeEntries(tree.output);
    return { ok: true, paths: differ(indexEntries(index.output), entries), tree: entries };
}

/** Each path git's status lists in the mirror, with its two letters. */
async function statusOf(at: Where): Promise<Map<string, string> | Outcome> {
    const held = new Map<string, string>();
    const read = await statusIn(at, (record) => {
        held.set(record.path, record.code);
    });
    return read.ok ? held : read;
}

/** Whether git's two status letters say the index differs from HEAD at the path. */
function isStaged(letters: string): boolean {
    return !' ?'.includes(letters.charAt(0));
}

/** Whether git's two status letters say the checkout differs from the index at the path. */
function inCheckout(letters: string): boolean {
    return !' '.includes(letters.charAt(1));
}

/**
 * How many files the Staged and the Changes groups of the deposit list together: the paths the
 * index stages against HEAD and the paths the code folder's tree differs from the index in.
 */
export async function changeCount(
    at: Where,
    code: string,
    ignored: readonly string[]
): Promise<{ ok: true; count: number } | { ok: false; error: string }> {
    const status = await statusOf(at);
    if (!(status instanceof Map)) return { ok: false, error: status.error };
    const staged = [...status.values()].filter(isStaged).length;
    const compared = await compareAt(at, code, ignored);
    return compared.ok ? { ok: true, count: staged + compared.paths.length } : compared;
}

/**
 * Remove the checkout's file `path` and each folder above it the removal leaves empty, up to the
 * checkout, as git does when it removes a tracked file.
 */
function removeFile(dir: string, path: string): void {
    rmSync(join(dir, path), { force: true });
    for (let up = dirname(path); up !== '.' && up !== ''; up = dirname(up)) {
        try {
            if (readdirSync(join(dir, up)).length > 0) return;
            rmdirSync(join(dir, up));
        } catch {
            return;
        }
    }
}

/** What an Unstage of `count` files answers. */
function unstagedWords(text: Record<string, string>, count: number): string {
    return pluralWords(text, 'server.deposit.unstaged', count, count);
}

/**
 * Stage files of Changes of the mirror `at`: the entries of the tree the code folder `code` would
 * ship, under the hub's default ignore patterns `ignored`, into the index and the checkout.
 */
async function stageAt(
    at: Where,
    code: string,
    ignored: readonly string[],
    ask: IndexAsk
): Promise<Outcome> {
    if (!existsSync(code)) return failed(words(at.text, 'server.deposit.no_code'));
    const outside = outsideOf(ask.paths, [code, at.dir]);
    if (outside !== null) return failed(words(at.text, 'server.deposit.outside_folder', outside));
    const compared = await compareAt(at, code, ignored);
    if (!compared.ok) return failed(compared.error);
    const listed = new Set(compared.paths.map((one) => one.path));
    const chosen = ask.all === true ? [...listed] : [...ask.paths];
    for (const path of chosen) {
        if (listed.has(path)) continue;
        return failed(
            existsSync(join(code, path))
                ? words(at.text, 'server.deposit.ignored_path', path)
                : words(at.text, 'server.deposit.not_a_change', path)
        );
    }
    if (chosen.length === 0) return done('');
    // The code folder's version is written over the checkout, so a path whose checkout differs
    // from its index, or a file the index does not track, is refused rather than overwritten.
    const status = await statusOf(at);
    if (!(status instanceof Map)) return status;
    const held = chosen.find((path) => inCheckout(status.get(path) ?? '  '));
    if (held !== undefined) return failed(words(at.text, 'server.deposit.deposit_change', held));
    const present = chosen.filter((path) => compared.tree.has(path));
    const gone = chosen.filter((path) => !compared.tree.has(path));
    const width = [...compared.tree.values()][0]?.object.length ?? 40;
    const lines = chosen.map((path) => {
        const entry = compared.tree.get(path);
        return entry === undefined
            ? `0 ${'0'.repeat(width)}\t${path}\0`
            : `${entry.mode} ${entry.object}\t${path}\0`;
    });
    const put = await indexInfo(at, lines.join(''));
    if (!put.ok) return put;
    // A removed file goes first, so a file that takes the place of a folder finds the room free.
    for (const path of gone) removeFile(at.dir, path);
    if (present.length > 0) {
        const written = await checkoutIndex(at, present);
        if (!written.ok) return written;
    }
    return done(pluralWords(at.text, 'server.deposit.staged', chosen.length, chosen.length));
}

/**
 * Put staged paths of the mirror `at` back to its HEAD, as the head comment says. A path whose
 * index holds the code folder's version (`code` under the patterns `ignored`) and whose checkout
 * holds the index's is put back in the checkout too, since the code folder still holds that
 * version; any other keeps its checkout.
 */
async function unstageAt(
    at: Where,
    code: string,
    ignored: readonly string[],
    ask: IndexAsk
): Promise<Outcome> {
    const outside = outsideOf(ask.paths, [code, at.dir]);
    if (outside !== null) return failed(words(at.text, 'server.deposit.outside_folder', outside));
    const status = await statusOf(at);
    if (!(status instanceof Map)) return status;
    const staged = new Map([...status].filter(([, letters]) => isStaged(letters)));
    const chosen = ask.all === true ? [...staged.keys()] : [...ask.paths];
    const stray = chosen.find((path) => !staged.has(path));
    if (stray !== undefined) return failed(words(at.text, 'server.deposit.not_a_change', stray));
    if (chosen.length === 0) return done('');
    const compared = existsSync(code) ? await compareAt(at, code, ignored) : null;
    const differs = new Set(compared?.ok === true ? compared.paths.map((one) => one.path) : []);
    const fromCode = (path: string): boolean => compared?.ok === true && !differs.has(path);
    const clean = chosen.filter((path) => !inCheckout(staged.get(path) ?? '') && fromCode(path));
    const kept = chosen.filter((path) => !clean.includes(path));
    const head = await revParse(at, ['--verify', '--quiet', 'HEAD']);
    if (!head.ok) {
        const taken = await rmCmd(at, chosen);
        if (!taken.ok) return taken;
        for (const path of clean) removeFile(at.dir, path);
        return done(unstagedWords(at.text, chosen.length));
    }
    for (const [paths, args] of [
        [clean, ['--source=HEAD', '--staged', '--worktree']],
        [kept, ['--source=HEAD', '--staged']]
    ] as const) {
        if (paths.length === 0) continue;
        const back = await restoreCmd(at, [...args], paths);
        if (!back.ok) return back;
    }
    return done(unstagedWords(at.text, chosen.length));
}

/** The deposit of `id` with a mirror made, or the refusal that says why there is none. */
export function madeDeposit(
    id: string,
    text: Record<string, string>,
    options: DepositOptions
): Deposit | Outcome {
    const deposit = depositFor(id, options, text);
    if (deposit === null) return failed(words(text, 'server.deposit.no_project', id));
    if (!made(deposit.at)) return failed(words(text, 'server.deposit.no_mirror'));
    return deposit;
}

/** Whether a lookup gave a deposit rather than its refusal. */
export function isDeposit(found: Deposit | Outcome): found is Deposit {
    return 'at' in found;
}

/** The Changes group of a deposit. */
export async function codeChanges(
    id: string,
    text: Record<string, string>,
    options: DepositOptions
): Promise<Outcome & { changes: DepositChanges | null }> {
    const deposit = madeDeposit(id, text, options);
    if (!isDeposit(deposit)) return { ...deposit, changes: null };
    const folder = existsSync(deposit.code);
    if (!folder) return { ...done(''), changes: { folder, code: [] } };
    const compared = await compareAt(deposit.at, deposit.code, deposit.ignored);
    if (!compared.ok) return { ...failed(compared.error), changes: null };
    return { ...done(''), changes: { folder, code: compared.paths } };
}

/** Stage files of Changes of a deposit. */
export async function stage(
    id: string,
    ask: IndexAsk,
    text: Record<string, string>,
    options: DepositOptions
): Promise<Outcome> {
    const deposit = madeDeposit(id, text, options);
    if (!isDeposit(deposit)) return deposit;
    return stageAt(deposit.at, deposit.code, deposit.ignored, ask);
}

/** Unstage files of a deposit. */
export async function unstage(
    id: string,
    ask: IndexAsk,
    text: Record<string, string>,
    options: DepositOptions
): Promise<Outcome> {
    const deposit = madeDeposit(id, text, options);
    if (!isDeposit(deposit)) return deposit;
    return unstageAt(deposit.at, deposit.code, deposit.ignored, ask);
}
