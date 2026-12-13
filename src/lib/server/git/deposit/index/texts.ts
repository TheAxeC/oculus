// Layer 2, server. The two texts of one file of the Deposits view for the diff pane, in one of the
// comparisons of compare/deposit-compare.ts's `TEXT_SIDES`. The paths a comparison lists are read
// here at the request: the Changes group (index/stage.ts's `compareAt`) for `code`, the files the
// index stages against HEAD for `staged`. Only a listed path is read, so a request reaches no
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
    } else if (against === 'staged') {
        const read = await statusIn(deposit.at, (record) => {
            if (!' ?'.includes(record.code.charAt(0))) listed.push(record.path);
        });
        if (!read.ok) return { ...read, texts: null };
    } else {
        return { ...failed(words(text, 'server.deposit.diff_unknown_side', against)), texts: null };
    }
    return textsOf(deposit.at, against, path, { paths: listed, code: deposit.code }, text);
}
