// Layer 2, client state. The words and counts the Deposits view (views/boards/deposits/) draws from
// what the deposit checks last found and from the rows of its list: the few words and the tone at
// the end of a row, the count of the view's badge, the words of a finding of the scan, and the
// questions of Take into Code Folder and of Discard, each naming the files it acts on. A module of
// its own so the rail's badge and the view count one thing one way, and the questions are read
// without a browser.

import type {
    CheckedPath,
    DepositCheck,
    DepositChecksPayload,
    DepositFinding,
    DepositRow
} from '../../data/model/index.ts';
import { isMap } from '../../data/helpers/guards.ts';
import { plural, t } from '../shared/words/text.ts';

/** A question of the confirm dialog: its sentence and the lines under it. */
export type DepositQuestion = { message: string; detail: string };

/** The reproduction verdicts that are a finding, the ones a project card's Reproduced tag says. */
const REPRO_FINDINGS = ['older', 'not_held', 'no_commit', 'not_a_hash', 'ambiguous'];

/** Whether the deposit checks found the deposit behind its code folder. */
function behindOf(check: DepositCheck | undefined): number {
    return check?.deposit.state === 'behind' ? check.deposit.paths.length : 0;
}

/** Whether the reproduction check found something to fix: a run older, unclear or not held. */
function reproFinding(check: DepositCheck | undefined): boolean {
    return REPRO_FINDINGS.includes(check?.reproduction?.state ?? '');
}

/**
 * Whether the merged configuration turns the deposit checks off: `audit.deposit_freshness` written
 * as false. config/defaults/behavior.yml ships it as true.
 */
function freshnessOff(config: Record<string, unknown>): boolean {
    const audit = config.audit;
    return isMap(audit) && audit.deposit_freshness === false;
}

/**
 * The count of the Deposits view's badge: the deposits the checks found behind their code folder
 * or with a reproduction finding, each counted once; none when `audit.deposit_freshness` is off.
 */
export function depositsCount(
    payload: DepositChecksPayload | null,
    config: Record<string, unknown>
): number {
    if (payload === null || freshnessOff(config)) return 0;
    return Object.values(payload.checks).filter(
        (check) => behindOf(check) > 0 || reproFinding(check)
    ).length;
}

/**
 * The few words at the end of a row of the list and their hue, from what the row and the checks
 * say, the most pressing first: no mirror, behind its code folder by a count of files, a
 * reproduction to check, a check that gave no verdict. The empty words for a deposit with nothing
 * to say.
 */
export function rowWords(
    row: DepositRow,
    check: DepositCheck | undefined
): { words: string; tone: string } {
    if (!row.made) return { words: t('deposits.row_no_mirror'), tone: 'blue' };
    const behind = behindOf(check);
    if (behind > 0) return { words: plural('deposits.row_behind', behind, behind), tone: 'amber' };
    if (reproFinding(check)) return { words: t('deposits.row_repro'), tone: 'amber' };
    if (check?.deposit.state === 'unchecked') {
        return { words: t('deposits.row_unchecked'), tone: 'grey' };
    }
    return { words: '', tone: 'grey' };
}

/**
 * The question of Take into Code Folder over `rows` of the Code Folder group: how many files it
 * takes, then one line per file saying what happens to it. A file only the code folder holds (git's
 * `A`) moves to the Trash, since the deposit does not hold it; every other file gets the deposit's
 * staged version. The last line says the writes can be undone.
 */
export function takeWords(rows: readonly CheckedPath[]): DepositQuestion {
    const lines = rows.map((row) =>
        row.letter === 'A' ? t('deposits.take_trash', row.path) : t('deposits.take_copy', row.path)
    );
    return {
        message: plural('deposits.take_confirm', rows.length, rows.length),
        detail: [...lines, t('deposits.take_detail')].join('\n')
    };
}

/** One finding of the scan over what the index stages, in the words the view draws it in. */
export function findingWords(finding: DepositFinding): string {
    if (finding.kind === 'secret') return t('deposits.finding_secret', finding.path);
    if (finding.kind === 'large') {
        return t('deposits.finding_large', String(finding.mb), finding.path);
    }
    return t('deposits.finding_readme', finding.path);
}

/** The question of Discard over `paths` of the Deposit Only group, naming every file. */
export function discardWords(paths: readonly string[]): DepositQuestion {
    return {
        message: plural('deposits.discard_confirm', paths.length, paths.length),
        detail: t('deposits.discard_detail', paths.join(', '))
    };
}
