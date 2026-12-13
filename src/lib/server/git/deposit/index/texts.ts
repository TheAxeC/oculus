// Layer 2, server. The two texts of one file of the Deposits view for the diff editor, in one of
// the comparisons of compare/deposit-compare.ts's `TEXT_SIDES`. The paths a comparison lists are
// read here at the request: the Code folder group (index/stage.ts's `compareAt`) for `code`, the
// files whose checkout differs from the index for `deposit`, the files the index stages against
// HEAD for `staged`; `main` lists its own. Only a listed path is read, so a request reaches no
// other file of the mirror or of the code folder.

import { words } from '../../../core/words.ts';
import { statusIn } from '../deposit-git.ts';
import { textsOf, type TextsOutcome } from '../compare/deposit-compare.ts';
import { failed, type DepositOptions } from '../deposit.ts';
import { compareAt, isDeposit, madeDeposit } from './stage.ts';

/** The two texts of `path` of the deposit `id` in the comparison `against`. */
export async function fileTexts(
    id: string,
    against: string,
    path: string,
    text: Record<string, string>,
    options: DepositOptions
): Promise<TextsOutcome> {
    const deposit = madeDeposit(id, text, options);
    if (!isDeposit(deposit)) return { ...deposit, texts: null };
    const listed: string[] = [];
    if (against === 'code') {
        const compared = await compareAt(deposit.at, deposit.code, deposit.ignored);
        if (!compared.ok) return { ...failed(compared.error), texts: null };
        listed.push(...compared.paths.map((one) => one.path));
    } else if (against === 'deposit' || against === 'staged') {
        const column = against === 'staged' ? 0 : 1;
        const read = await statusIn(deposit.at, (record) => {
            const letter = record.code.charAt(column);
            if (!' '.includes(letter) && (column === 1 || letter !== '?')) listed.push(record.path);
        });
        if (!read.ok) return { ...read, texts: null };
    } else if (against !== 'main') {
        return { ...failed(words(text, 'server.deposit.diff_unknown_side', against)), texts: null };
    }
    return textsOf(deposit.at, against, path, { paths: listed, code: deposit.code }, text);
}
