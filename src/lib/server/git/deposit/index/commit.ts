// Layer 2, server. Commit of the Deposits view: the mirror's index as staged, never staged again
// from the code folder, so the commit holds exactly the files staged (G157). A message is needed,
// and so is a staged file. The route asks for the page's confirm before this runs, and runs the
// deposit checks for the project after it.

import { words } from '../../../core/words.ts';
import { commitMessage, statusIn, type Outcome } from '../deposit-git.ts';
import { done, failed, type DepositOptions } from '../deposit.ts';
import { isDeposit, madeDeposit } from './stage.ts';

/** Commit what the mirror's index of the deposit `id` stages, with `message`. */
export async function commitIndex(
    id: string,
    message: string,
    text: Record<string, string>,
    options: DepositOptions
): Promise<Outcome> {
    if (typeof message !== 'string' || message.trim() === '') {
        return failed(words(text, 'server.deposit.commit_needs_message'));
    }
    const deposit = madeDeposit(id, text, options);
    if (!isDeposit(deposit)) return deposit;
    let staged = 0;
    const read = await statusIn(deposit.at, (record) => {
        if (!' ?'.includes(record.code.charAt(0))) staged++;
    });
    if (!read.ok) return read;
    if (staged === 0) return failed(words(text, 'server.deposit.nothing_staged'));
    const written = await commitMessage(deposit.at, message);
    return written.ok ? done(written.output) : written;
}
