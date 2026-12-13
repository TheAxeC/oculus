// Layer 2, server. Commit of the Deposits view: the mirror's index as staged, never staged again
// from the code folder. The secret scan reads exactly the files the commit holds against HEAD, with
// their sizes in the index (index/stage.ts's `stagedFindings`); a finding refuses the commit, the
// refusal names each file and the answer carries the findings, so a secret in a file left unstaged
// never blocks a commit of the others (G30, G157). A message is needed, and so is a staged file.
// The route asks for the page's confirm before this runs, and runs the deposit checks for the
// project after it.

import type { DepositFinding } from '../../../../data/model/index.ts';
import { words } from '../../../core/words.ts';
import { commitMessage } from '../deposit-git.ts';
import { done, failed, type DepositOptions } from '../deposit.ts';
import { isDeposit, madeDeposit, stagedFindings, type ScannedOutcome } from './stage.ts';

/** The files the findings name, each once, in the order the scan found them. */
function named(findings: readonly DepositFinding[]): string {
    return [...new Set(findings.map((one) => one.path))].join(', ');
}

/** Commit what the mirror's index of the deposit `id` stages, with `message`. */
export async function commitIndex(
    id: string,
    message: string,
    text: Record<string, string>,
    options: DepositOptions
): Promise<ScannedOutcome> {
    if (typeof message !== 'string' || message.trim() === '') {
        return { ...failed(words(text, 'server.deposit.commit_needs_message')), findings: [] };
    }
    const deposit = madeDeposit(id, text, options);
    if (!isDeposit(deposit)) return { ...deposit, findings: [] };
    const found = await stagedFindings(deposit.at, deposit.readme);
    if (!('findings' in found)) return { ...found, findings: [] };
    if (found.staged === 0) {
        return { ...failed(words(text, 'server.deposit.nothing_staged')), findings: [] };
    }
    if (found.findings.length > 0) {
        const error = words(text, 'server.deposit.scan_found_commit', named(found.findings));
        return { ...failed(error), findings: found.findings };
    }
    const written = await commitMessage(deposit.at, message);
    return written.ok ? { ...done(written.output), findings: [] } : { ...written, findings: [] };
}
