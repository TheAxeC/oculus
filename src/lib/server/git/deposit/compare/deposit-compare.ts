// Layer 2, server. What the Deposits view shows of a mirror beside its Changes: how far the current
// branch is ahead of its upstream, how far it is ahead of and behind `origin/main`, the files its
// commits differ from `origin/main` in, Fetch, and the two texts of one file for the diff editor. A
// leaf over `Where`: it finds no project and reads no manifest, so deposit.ts resolves the mirror
// and calls it.
//
// The comparison with `origin/main` is between commits: the files `git diff origin/main HEAD`
// names, each shown as the text of `origin/main` against the text of `HEAD`. A file of the Changes
// is shown as the index's text against the code folder's file (Code folder), against the
// checkout's file (Deposit only), or as `HEAD`'s text against the index's (Staged). Only a path the
// caller names as listed is read, so a request cannot reach another file of the mirror.
//
// Nothing here moves the mirror's checkout or its current branch: `fetch origin` writes the
// remote-tracking refs alone, and the rest reads.

import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import type { MainComparison } from '../../../../data/model/index.ts';
import { words } from '../../../core/words.ts';
import {
    MAX_OUTPUT,
    diffCmd,
    fetchCmd,
    logCmd,
    revParse,
    showCmd,
    type Outcome,
    type Where
} from '../deposit-git.ts';

/** The remote branch the mirror is compared with, and the code folder and a reproduced commit. */
export const REMOTE_MAIN = 'origin/main';

/** What a mirror with nothing to compare reads as. */
export const UNCOMPARED: MainComparison = { known: false, ahead: 0, behind: 0, differ: [] };

/** The two texts of one file, the left side first. */
type FileTexts = { original: string; modified: string };

/** An answer of the texts, with the texts on success. */
export type TextsOutcome = Outcome & { texts: FileTexts | null };

function lines(output: string): string[] {
    return output.split('\n').filter((one) => one !== '');
}

/** Fetch origin into the mirror's remote-tracking branches. */
export function fetchOrigin(at: Where, text: Record<string, string>): Promise<Outcome> {
    return fetchCmd(at, ['origin']).then((fetched) =>
        fetched.ok
            ? { ...fetched, output: words(text, 'server.deposit.fetched', 'origin') }
            : fetched
    );
}

/** How far the mirror's branch is ahead of and behind `origin/main`, and the files that differ. */
export async function compareWithMain(at: Where): Promise<MainComparison> {
    const there = await revParse(at, ['--verify', '--quiet', REMOTE_MAIN]);
    if (!there.ok) return UNCOMPARED;
    const here = await revParse(at, ['--verify', '--quiet', 'HEAD']);
    if (!here.ok) return UNCOMPARED;
    const ahead = await logCmd(at, ['--format=%H', `${REMOTE_MAIN}..HEAD`]);
    const behind = await logCmd(at, ['--format=%H', `HEAD..${REMOTE_MAIN}`]);
    const named = await diffCmd(at, ['--name-only', '--no-renames', '-z', REMOTE_MAIN, 'HEAD']);
    if (!ahead.ok || !behind.ok || !named.ok) return UNCOMPARED;
    return {
        known: true,
        ahead: lines(ahead.output).length,
        behind: lines(behind.output).length,
        differ: named.output
            .split('\0')
            .filter((one) => one !== '')
            .sort()
    };
}

/**
 * The current branch's upstream as git names it (`origin/main`) and how many commits the branch is
 * ahead of it. No upstream is the empty name and nothing to send.
 */
export async function upstreamOf(at: Where): Promise<{ name: string; ahead: number }> {
    const up = await revParse(at, ['--abbrev-ref', '@{upstream}']);
    if (!up.ok) return { name: '', ahead: 0 };
    const name = up.output.trim();
    const counted = await logCmd(at, ['--format=%H', `${name}..HEAD`]);
    return { name, ahead: counted.ok ? lines(counted.output).length : 0 };
}

/**
 * The text of a path in a commit, or in the index for the empty name, empty when it holds no such
 * path.
 */
async function committed(at: Where, commit: string, path: string): Promise<string> {
    const shown = await showCmd(at, [`${commit}:${path}`]);
    return shown.ok ? shown.output : '';
}

/** The text of a path in a folder (the checkout or the code folder), empty for a file not there. */
function onDisk(folder: string, path: string): { text: string; size: number } {
    const file = join(folder, path);
    try {
        const size = statSync(file).size;
        return { text: size > MAX_OUTPUT ? '' : readFileSync(file, 'utf8'), size };
    } catch {
        return { text: '', size: 0 };
    }
}

/**
 * The comparisons a diff of the Deposits view is one of: `main` (`origin/main` against `HEAD`),
 * `code` (the index against the code folder's file), `deposit` (the index against the checkout's
 * file) and `staged` (`HEAD` against the index).
 */
const TEXT_SIDES = ['main', 'code', 'deposit', 'staged'] as const;

/** The left side of each comparison: a commit, or the index (the empty name, as in `:path`). */
const ORIGINAL: Record<(typeof TEXT_SIDES)[number], string> = {
    main: REMOTE_MAIN,
    code: '',
    deposit: '',
    staged: 'HEAD'
};

/**
 * The two texts of `path` for the diff editor, in the comparison `against` names. The caller lists
 * the paths of `code`, `deposit` and `staged` (`listed`) and names the code folder (`code`); a path
 * the comparison does not list is refused, as is a file past what one command may answer.
 */
export async function textsOf(
    at: Where,
    against: string,
    path: string,
    listed: { paths: readonly string[]; code: string },
    text: Record<string, string>
): Promise<TextsOutcome> {
    const refused = (error: string): TextsOutcome => ({
        ok: false,
        output: '',
        error,
        texts: null
    });
    const side = TEXT_SIDES.find((one) => one === against);
    if (side === undefined) {
        return refused(words(text, 'server.deposit.diff_unknown_side', against));
    }
    const paths = side === 'main' ? (await compareWithMain(at)).differ : listed.paths;
    if (!paths.includes(path)) {
        return refused(words(text, 'server.deposit.diff_not_listed', path));
    }
    const original = await committed(at, ORIGINAL[side], path);
    if (side === 'main' || side === 'staged') {
        const modified = await committed(at, side === 'main' ? 'HEAD' : '', path);
        return { ok: true, output: '', error: '', texts: { original, modified } };
    }
    const read = onDisk(side === 'code' ? listed.code : at.dir, path);
    if (read.size > MAX_OUTPUT) {
        return refused(words(text, 'server.deposit.diff_too_large', path));
    }
    return { ok: true, output: '', error: '', texts: { original, modified: read.text } };
}
