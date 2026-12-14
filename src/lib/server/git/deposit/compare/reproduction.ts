// Layer 2, server. The reproduction check of compare/checks.ts: whether the commit a dated run
// names in `reproduced.commit` is the deposit's `origin/main`, or a commit `origin/main` reaches
// and how far behind it is. Publish's confirm runs it too, on the mirror at the press, whatever the
// project's coverage (zenodo/zenodo.ts `publishReproduction`).
//
// The value is read before any git command: no value asks for the commit; a value that is not 7
// to 40 hex characters (a ref name such as `main` or `HEAD`, other text, a value starting with `-`,
// a value the manifest wrote as no text, such as a YAML number) is no commit hash and reaches no
// git command. A mirror with no `origin/main` gives no verdict on a hash, since there is no
// deposit to hold it. A hash is resolved in the mirror as one argument after `--verify --quiet`; a
// short hash several commits begin with is ambiguous. Set as Reproduced Commit
// (deposit-reproduced.ts) resolves the commit it writes by the same function (`heldCommit`). The
// deposit holds the commit when `origin/main` reaches it (`merge-base --is-ancestor`): a commit
// only the mirror holds, or one a force push took off the remote, is not in the deposit. Every git
// command runs through deposit-git.ts and only reads.

import { readFileSync } from 'node:fs';
import { isNode, parseDocument } from 'yaml';
import type { RawManifest, ReproductionFreshness } from '../../../../data/model/index.ts';
import { isMap } from '../../../../data/helpers/guards.ts';
import { words } from '../../../core/words.ts';
import {
    countCommits,
    isAncestor,
    objectTypes,
    revParse,
    type Outcome,
    type Where
} from '../deposit-git.ts';
import { differFromMain } from './code-tree.ts';
import { REMOTE_MAIN } from './deposit-compare.ts';

/** What a commit hash looks like: 7 to 40 hex characters. */
export const COMMIT_HASH = /^[0-9a-f]{7,40}$/i;

/** The object types `<hash>^{commit}` resolves from: a commit, and a tag that points at one. */
const COMMIT_ISH = ['commit', 'tag'];

/**
 * The manifest's `reproduced.commit` as the check reads it: absent or empty, text, or a value that
 * is no text (a YAML number, a boolean, a date, a list or a map) with the text it is written as in
 * the file.
 */
export type WrittenCommit =
    { kind: 'none' } | { kind: 'text'; value: string } | { kind: 'written'; written: string };

/** The text `reproduced.commit` is written as in the manifest file, or none when not read. */
function writtenText(file: string): string | undefined {
    try {
        const source = readFileSync(file, 'utf8');
        const node = parseDocument(source).getIn(['reproduced', 'commit'], true);
        if (!isNode(node) || node.range == null) return undefined;
        return source.slice(node.range[0], node.range[1]).trim();
    } catch {
        return undefined;
    }
}

/**
 * The manifest's `reproduced.commit` as the reproduction check reads it, and as the text the
 * project's record holds (data/snapshot/normalise.ts: a number as its digits, any other value that
 * is no text as none), which a verdict is shown against. A value that is no text (a YAML number, a
 * boolean, a date, a list or a map) is carried as the manifest writes it.
 */
export function commitOf(manifest: RawManifest): { commit: WrittenCommit; text: string } {
    const block = manifest.reproduced;
    const value = isMap(block) ? block.commit : undefined;
    if (value === undefined || value === null) return { commit: { kind: 'none' }, text: '' };
    if (typeof value === 'string') {
        const commit: WrittenCommit =
            value.trim() === '' ? { kind: 'none' } : { kind: 'text', value };
        return { commit, text: value };
    }
    const text = typeof value === 'number' ? String(value) : '';
    const written = writtenText(manifest.file) ?? (text === '' ? JSON.stringify(value) : text);
    return { commit: { kind: 'written', written }, text };
}

/** The verdict of a git command that failed: no verdict, with what git said. */
function failedWith(done: Outcome): ReproductionFreshness {
    return { state: 'unchecked', reason: 'compare_failed', error: done.error };
}

/**
 * How many commit-ish objects of the mirror begin with `hash`, which tells an ambiguous short hash
 * from one the mirror does not hold, or the failed command.
 */
async function commitsBeginning(at: Where, hash: string): Promise<number | Outcome> {
    const listed = await revParse(at, [`--disambiguate=${hash}`]);
    if (!listed.ok) return listed;
    const hashes = listed.output.split('\n').filter((one) => one !== '');
    if (hashes.length < 2) return hashes.length;
    const typed = await objectTypes(at, hashes);
    if (!typed.ok) return typed;
    const types = typed.output.split('\n').map((line) => line.split(' ')[1] ?? '');
    return types.filter((type) => COMMIT_ISH.includes(type)).length;
}

/**
 * A commit hash resolved in a mirror: the full hash of the one commit it names, none held, several
 * commits beginning with it, or the git command that failed.
 */
type HeldCommit =
    | { state: 'held'; commit: string }
    | { state: 'not_held' }
    | { state: 'ambiguous' }
    | { state: 'failed'; done: Outcome };

/**
 * The commit the hash `hash` (lower case, 7 to 40 hex characters) names in the mirror `at`,
 * resolved as one argument after `--verify --quiet`; a hash that resolves to none is told apart as
 * a short hash several commits begin with or one the mirror does not hold. The reproduction check
 * and Set as Reproduced Commit (deposit-reproduced.ts) resolve a hash here.
 */
export async function heldCommit(at: Where, hash: string): Promise<HeldCommit> {
    const resolved = await revParse(at, ['--verify', '--quiet', `${hash}^{commit}`]);
    if (resolved.ok) return { state: 'held', commit: resolved.output.trim() };
    const count = await commitsBeginning(at, hash);
    if (typeof count !== 'number') return { state: 'failed', done: count };
    return count > 1 ? { state: 'ambiguous' } : { state: 'not_held' };
}

/**
 * The verdict the value of `reproduced.commit` gives with no git command: no commit for an absent
 * or empty value, no commit hash for any other value that is not 7 to 40 hex characters. A hash
 * gives none, since only the mirror can judge it.
 */
export function writtenVerdict(commit: WrittenCommit): ReproductionFreshness | null {
    if (commit.kind === 'none') return { state: 'no_commit' };
    if (commit.kind === 'written') return { state: 'not_a_hash', value: commit.written };
    const value = commit.value.trim();
    if (value === '') return { state: 'no_commit' };
    if (!COMMIT_HASH.test(value)) return { state: 'not_a_hash', value };
    return null;
}

/** The reproduction check of one project whose mirror `at` holds a fetched `origin/main`. */
export async function reproductionFreshness(
    at: Where,
    commit: WrittenCommit
): Promise<ReproductionFreshness> {
    const read = writtenVerdict(commit);
    if (read !== null) return read;
    const value = commit.kind === 'text' ? commit.value.trim() : '';
    const main = await revParse(at, ['--verify', '--quiet', REMOTE_MAIN]);
    if (!main.ok) {
        const error = words(at.text, 'server.deposit.no_remote_main', REMOTE_MAIN);
        return { state: 'unchecked', reason: 'compare_failed', error };
    }
    const hash = value.toLowerCase();
    const held = await heldCommit(at, hash);
    if (held.state === 'failed') return failedWith(held.done);
    if (held.state === 'ambiguous') return { state: 'ambiguous', value };
    if (held.state === 'not_held') return { state: 'not_held', commit: hash };
    const full = held.commit;
    const reached = await isAncestor(at, full, REMOTE_MAIN);
    if (!reached.ok) return failedWith(reached);
    if (reached.exit === 1) return { state: 'not_held', commit: full };
    if (full === main.output.trim()) return { state: 'current', commit: full };
    const differ = await differFromMain(at, full);
    if (!differ.ok) return { state: 'unchecked', reason: 'compare_failed', error: differ.error };
    if (differ.paths.length === 0) return { state: 'current', commit: full };
    const counted = await countCommits(at, `${full}..${REMOTE_MAIN}`);
    if (!counted.ok) return failedWith(counted);
    return {
        state: 'older',
        commit: full,
        count: Number.parseInt(counted.output.trim(), 10),
        paths: differ.paths
    };
}
