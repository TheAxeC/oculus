// Layer 2, server. Commit of the Deposits view: the mirror's index as staged, never staged again
// from the code folder, so the commit holds exactly the files staged (G157). A message is needed,
// and so is a staged file. The route asks for the page's confirm before this runs, and runs the
// deposit checks for the project after it.
//
// Commit (Amend) replaces the commit at the mirror's HEAD with what the index stages, as the
// Repositories view's amend does: no staged file is needed, an empty message keeps the commit's
// own, and it is refused before anything runs on a mirror with no commit and on a commit the
// upstream already holds, since the only way on from there is a forced push (G30). The refusals
// are the Repositories view's words.
//
// Continue of a rebase the mirror is in the middle of carries it on as the Repositories view's
// Continue does (git-index.ts `continueRebase`), refused in the same words while a path is still
// unmerged or no rebase is in progress; the git route refuses it on a mirror, since it makes
// commits (G30).

import { words } from '../../../core/words.ts';
import { continueRebase } from '../../git-index.ts';
import { commitMessage, isAncestor, revParse, statusIn, type Outcome } from '../deposit-git.ts';
import { done, failed, upstreamName, type DepositOptions } from '../deposit.ts';
import { isDeposit, madeDeposit } from './stage.ts';

/** Commit what the mirror's index of the deposit `id` stages, with `message`, or amend HEAD. */
export async function commitIndex(
    id: string,
    message: string,
    text: Record<string, string>,
    options: DepositOptions,
    amend = false
): Promise<Outcome> {
    const body = typeof message === 'string' ? message : '';
    if (!amend && body.trim() === '') {
        return failed(words(text, 'server.deposit.commit_needs_message'));
    }
    const deposit = madeDeposit(id, text, options);
    if (!isDeposit(deposit)) return deposit;
    if (amend) {
        const head = await revParse(deposit.at, ['--verify', '--quiet', 'HEAD']);
        if (!head.ok) return failed(words(text, 'git.amend_none'));
        if ((await upstreamName(deposit.at)) !== '') {
            const held = await isAncestor(deposit.at, 'HEAD', '@{upstream}');
            if (held.ok && held.exit !== 1) return failed(words(text, 'server.git.amend_pushed'));
        }
        const amended = await commitMessage(deposit.at, body, true);
        return amended.ok ? done(amended.output) : amended;
    }
    let staged = 0;
    const read = await statusIn(deposit.at, (record) => {
        if (!' ?'.includes(record.code.charAt(0))) staged++;
    });
    if (!read.ok) return read;
    if (staged === 0) return failed(words(text, 'server.deposit.nothing_staged'));
    const written = await commitMessage(deposit.at, body);
    return written.ok ? done(written.output) : written;
}

/** Carry on the rebase the mirror of the deposit `id` is in the middle of (head comment). */
export async function continueMirrorRebase(
    id: string,
    text: Record<string, string>,
    options: DepositOptions
): Promise<Outcome> {
    const deposit = madeDeposit(id, text, options);
    if (!isDeposit(deposit)) return deposit;
    const { dir, mirrors, credentials, signal } = deposit.at;
    return continueRebase({ root: dir, credentials }, text, [mirrors], signal);
}
