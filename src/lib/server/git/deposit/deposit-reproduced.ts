// Layer 2, server. Set as Reproduced Commit, on a commit of the Deposits view's Graph, and Set
// HEAD as Reproduced Commit, on a deposit's row: the deposit route's action `setReproduced`,
// reached only from deposit-routes.ts, which runs the project's deposit checks again after a write
// that went through.
//
// It writes four fields of the project's manifest through the one manifest writer and no other:
// `reproduced.status`, the one word of the hub's `reproduced_statuses` that carries `dated`, read
// from the hub's merged vocabulary as Push reads its status, so no status word is written here;
// `reproduced.date` as given; `reproduced.commit`, the full hash of the commit given, written in
// double quotes whether the key is new or held, so it reads back as text whatever its characters;
// and `reproduced.note` as a typed field is read, trimmed at its ends with its line breaks kept,
// an empty note removing the key. Every other key and comment of the file stays as it was, and the
// write lands in the change log as a form's write does.
//
// Each refusal is said in plain words and writes nothing, and every one is made before the file
// is touched: a deposit with no mirror; a date not written as YYYY-MM-DD, or of that shape and no
// day of the calendar; a vocabulary with no word carrying `dated`, or with two; a commit the
// mirror does not hold, a short hash several commits begin with, and a value that is no 7 to 40
// hex characters, which reaches no git command. The commit is resolved in the mirror by the
// reproduction check's own function (compare/reproduction.ts `heldCommit`); a commit the mirror
// holds and `origin/main` lacks is written, and the reproduction check then reads it as not in
// the deposit.

import { ISO_DATE, readPeriod } from '../../../data/helpers/dates.ts';
import { REPRODUCED_STATUSES } from '../../../data/shapes/project-facts.ts';
import { wordsWith } from '../../../data/shapes/vocab-keys.ts';
import { words } from '../../core/words.ts';
import { recordWrite, writeManifest } from '../../edit/writes.ts';
import { COMMIT_HASH, heldCommit } from './compare/reproduction.ts';
import { done, failed, type DepositOptions } from './deposit.ts';
import type { Outcome } from './deposit-git.ts';
import { isDeposit, madeDeposit } from './index/stage.ts';

/** What the action is given: the commit, the day of the run and the note, as the reader typed. */
type ReproducedFields = { commit: string; date: string; note: string };

/** The field whose text is written in double quotes, so a hash is never read as a number. */
const COMMIT_FIELD = 'reproduced.commit';

/** How many characters of a hash the answer names the commit by, as the graph's rows do. */
const SHORT = 7;

/** Why the day `date` is refused, or null for a day of the calendar written as YYYY-MM-DD. */
function dayRefusal(date: string, text: Record<string, string>): string | null {
    if (!ISO_DATE.test(date)) return words(text, 'server.deposit.reproduced_date_shape', date);
    if (readPeriod(date) === null) return words(text, 'server.deposit.reproduced_no_day', date);
    return null;
}

/** The one word of `reproduced_statuses` carrying `dated`, or the refusal of none or of two. */
function datedWord(
    config: Record<string, unknown>,
    text: Record<string, string>
): { word: string } | { refusal: string } {
    const dated = wordsWith(config, REPRODUCED_STATUSES, 'dated');
    if (dated.length === 0) return { refusal: words(text, 'server.deposit.reproduced_no_dated') };
    if (dated.length > 1) {
        return { refusal: words(text, 'server.deposit.reproduced_two_dated', dated.join(', ')) };
    }
    return { word: dated[0] };
}

/**
 * Set the reproduced commit of the project `id` to the commit `fields.commit` of its deposit's
 * mirror, run on `fields.date`, with the note `fields.note`, or refuse in plain words and write
 * nothing.
 */
export async function setReproduced(
    id: string,
    fields: ReproducedFields,
    text: Record<string, string>,
    options: DepositOptions
): Promise<Outcome> {
    const deposit = madeDeposit(id, text, options);
    if (!isDeposit(deposit)) return deposit;
    // The date is read as the writer reads a typed field, trimmed, so the check and the write
    // agree.
    const date = fields.date.trim();
    const day = dayRefusal(date, text);
    if (day !== null) return failed(day);
    const { into: at, id: inner } = deposit.home;
    const status = datedWord(at.config.merged, text);
    if ('refusal' in status) return failed(status.refusal);
    const given = fields.commit.trim();
    if (!COMMIT_HASH.test(given)) {
        return failed(words(text, 'server.deposit.reproduced_not_held', given));
    }
    const held = await heldCommit(deposit.at, given.toLowerCase());
    if (held.state === 'failed') return held.done;
    if (held.state === 'ambiguous') {
        return failed(words(text, 'server.deposit.reproduced_ambiguous', given));
    }
    if (held.state === 'not_held') {
        return failed(words(text, 'server.deposit.reproduced_not_held', given));
    }
    const outcome = writeManifest(
        at.hub,
        at.config,
        inner,
        {
            'reproduced.status': status.word,
            'reproduced.date': date,
            [COMMIT_FIELD]: held.commit,
            'reproduced.note': fields.note
        },
        'form',
        undefined,
        undefined,
        [COMMIT_FIELD]
    );
    if (!outcome.found) return failed(words(text, 'server.deposit.no_project', id));
    await recordWrite(outcome, 'manifest', at);
    const refused = outcome.refused.at(0);
    if (refused !== undefined) {
        return failed(words(text, 'server.deposit.reproduced_refused', refused.reason));
    }
    const short = held.commit.slice(0, SHORT);
    return done(words(text, 'server.deposit.reproduced_set', short, date));
}
