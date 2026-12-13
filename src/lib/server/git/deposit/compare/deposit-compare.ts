// Layer 2, server. What the Deposits view reads of a mirror beside its Changes: Fetch, and the two
// texts of one file for the diff pane. A leaf over `Where`: it finds no project and reads no
// manifest, so deposit.ts and index/texts.ts resolve the mirror and call it.
//
// A file of Changes is shown as the index's text against the code folder's file (`code`), a file
// of Staged as `HEAD`'s text against the index's (`staged`). Only a path the caller names as
// listed is read, so a request cannot reach another file of the mirror.
//
// Nothing here moves the mirror's checkout or its current branch: `fetch origin` writes the
// remote-tracking refs alone, and the rest reads.

import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { words } from '../../../core/words.ts';
import { MAX_OUTPUT, fetchCmd, showCmd, type Outcome, type Where } from '../deposit-git.ts';

/** The remote branch the deposit is published on, which the checks and the Zenodo copy read. */
export const REMOTE_MAIN = 'origin/main';

/** The two texts of one file, the left side first. */
type FileTexts = { original: string; modified: string };

/** An answer of the texts, with the texts on success. */
export type TextsOutcome = Outcome & { texts: FileTexts | null };

/** Fetch origin into the mirror's remote-tracking branches. */
export function fetchOrigin(at: Where, text: Record<string, string>): Promise<Outcome> {
    return fetchCmd(at, ['origin']).then((fetched) =>
        fetched.ok
            ? { ...fetched, output: words(text, 'server.deposit.fetched', 'origin') }
            : fetched
    );
}

/**
 * The text of a path in a commit, or in the index for the empty name, empty when it holds no such
 * path.
 */
async function committed(at: Where, commit: string, path: string): Promise<string> {
    const shown = await showCmd(at, [`${commit}:${path}`]);
    return shown.ok ? shown.output : '';
}

/** The text of a path in the code folder, empty for a file not there. */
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
 * The comparisons a diff of the Deposits view is one of: `code` (the index against the code
 * folder's file) and `staged` (`HEAD` against the index).
 */
const TEXT_SIDES = ['code', 'staged'] as const;

/**
 * The two texts of `path` for the diff pane, in the comparison `against` names. The caller lists
 * the paths of the comparison (`listed`) and names the code folder (`code`); a path the comparison
 * does not list is refused, as is a file past what one command may answer.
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
    if (!listed.paths.includes(path)) {
        return refused(words(text, 'server.deposit.diff_not_listed', path));
    }
    if (side === 'staged') {
        const original = await committed(at, 'HEAD', path);
        const modified = await committed(at, '', path);
        return { ok: true, output: '', error: '', texts: { original, modified } };
    }
    const original = await committed(at, '', path);
    const read = onDisk(listed.code, path);
    if (read.size > MAX_OUTPUT) {
        return refused(words(text, 'server.deposit.diff_too_large', path));
    }
    return { ok: true, output: '', error: '', texts: { original, modified: read.text } };
}
