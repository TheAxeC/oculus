// Layer 2, server. Suggest of the Deposits view's commit box: a commit message for what a commit
// of the deposit made now would take, written by server/git/commit/git-message.ts's
// `suggestMessage` from the diff this module reads, the one the Repositories view's Suggest is
// written from in every other part (the catalog's instruction, the model, the account).
//
// While the mirror's index stages anything, the diff is the index against HEAD, the files the
// commit holds. While it stages nothing, the commit box's Commit stages every file of Changes
// first, so the diff is the index against the tree the code folder would ship
// (compare/code-tree.ts's `codeTree`), read from the index to that tree as Changes reads it.
// Under `git.untracked_changes` hidden the commit box stages the changed files of Changes alone
// and asks with `untracked` false, and the diff then leaves out the files only the code folder
// holds, as the Repositories view's Suggest leaves out the untracked paths. The mirror's own
// checkout is never read: a change made inside the mirror's folder is no file of Changes and no
// commit of the deposit takes it.

import { existsSync } from 'node:fs';
import type { AgentAccount } from '../../../../data/model/index.ts';
import { words } from '../../../core/words.ts';
import { suggestMessage, type MessageOptions } from '../../commit/git-message.ts';
import { codeTree } from '../compare/code-tree.ts';
import { diffCmd, type Outcome } from '../deposit-git.ts';
import { failed, type DepositOptions } from '../deposit.ts';
import { isDeposit, madeDeposit } from './stage.ts';

/** The arguments every diff of a suggestion is read with: plain text, git's own diff. */
const PLAIN = ['--cached', '--no-color', '--no-ext-diff'];

/**
 * What leaves the new files out of the diff of the code folder's tree, which is read from the index
 * to that tree (`-R`), so a file only the code folder holds is added there: renames read apart, as
 * Changes reads them, and every added file dropped.
 */
const NO_NEW_FILES = ['--no-renames', '--diff-filter=a'];

/**
 * The diff a commit of the deposit `id` made now would take, as the head comment says; with
 * nothing staged and `untracked` false it holds the changed files of Changes alone.
 */
async function depositDiff(
    id: string,
    text: Record<string, string>,
    options: DepositOptions,
    untracked: boolean
): Promise<Outcome> {
    const deposit = madeDeposit(id, text, options);
    if (!isDeposit(deposit)) return deposit;
    const staged = await diffCmd(deposit.at, PLAIN);
    if (!staged.ok || staged.output.trim() !== '') return staged;
    if (!existsSync(deposit.code)) return failed(words(text, 'server.deposit.no_code'));
    const computed = await codeTree(deposit.code, deposit.ignored, deposit.at);
    if (!computed.ok) return failed(computed.error);
    const scope = untracked ? [] : NO_NEW_FILES;
    return diffCmd(deposit.at, [...PLAIN, ...scope, '-R', computed.tree]);
}

/** What a suggestion runs with: the instruction, the program, the model and the account. */
export type SuggestWith = {
    prompt: string;
    claudeBin: string;
    model: string;
    account: AgentAccount | null;
    /** The subprocess and the other options a test replaces; the real ones when absent. */
    message?: MessageOptions;
};

/**
 * A commit message for the deposit `id`, from the diff `depositDiff` reads, the new files of
 * Changes left out of it when `untracked` is false.
 */
export function suggestDeposit(
    id: string,
    text: Record<string, string>,
    options: DepositOptions,
    using: SuggestWith,
    untracked = true
): Promise<Outcome> {
    const at = { root: '', credentials: options.credentials };
    return suggestMessage(at, using.prompt, text, using.claudeBin, {
        ...using.message,
        diff: () => depositDiff(id, text, options, untracked),
        model: using.model,
        account: using.account
    });
}
