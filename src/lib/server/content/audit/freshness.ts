// Layer 2, server. The audit's findings of the deposit check and the reproduction check
// (server/git/deposit/compare/), read from the results the checks keep, which reach the scan as
// `AuditInput.deposits` and are never computed here: a deposit that differs from what its project's
// code folder would ship, and a dated run whose `reproduced.commit` is empty, no commit hash, a
// short hash several commits begin with, a commit the deposit does not hold, or a commit older
// than the deposit with other files.
//
// A finding is raised for a project whose hub's `audit.deposit_freshness` is on, whose tier is
// none `research_audit.skip_tiers` names (`isPersonal`, as every check of the hub's `audit:`
// setting reads it), whose deposit status carries `shipped` (and, for the reproduction, whose
// reproduced status carries `dated`) as the manifest reads now, and only while the manifest's
// `reproduced.commit` is the value the check read, so a fixed commit drops its finding at the
// rebuild before the check runs again. A check with no verdict raises nothing. Each finding says
// the time of its comparison; its signature reads the paths, the count and the commit or value,
// never that time, so a mute holds across checks until what was found changes.

import type { CheckedPath, DepositCheck, Project } from '../../../data/model/index.ts';
import { localDate } from '../../../data/helpers/dates.ts';
import { byKey } from '../../../data/helpers/guards.ts';
import {
    type AuditInput,
    fileIn,
    isPersonal,
    pluralSentence,
    type Raised,
    scopeOf,
    sentence
} from './rules.ts';

/** How many of the paths that differ a finding lists; the Deposits view lists all of them. */
const LISTED_PATHS = 5;

/** The place a finding of the checks is filed under. */
const WHERE = 'deposit';

/** The time of a comparison as the finding says it: the local date, hour and minute. */
function checkedAt(iso: string): string {
    const time = new Date(iso);
    if (Number.isNaN(time.getTime())) return iso;
    const clock = [time.getHours(), time.getMinutes()]
        .map((one) => String(one).padStart(2, '0'))
        .join(':');
    return `${localDate(time)} ${clock}`;
}

/** The first paths a finding lists, joined as a reader reads them. */
function listed(paths: readonly CheckedPath[]): string {
    return paths
        .slice(0, LISTED_PATHS)
        .map((one) => one.path)
        .join(', ');
}

/** What a signature reads of the paths: every path with its letter. */
function signedPaths(paths: readonly CheckedPath[]): string[] {
    return paths.map((one) => `${one.letter} ${one.path}`);
}

/** The finding of the deposit check, when the deposit differs from the code folder. */
function depositFinding(check: DepositCheck, at: Omit<Raised, 'key' | 'args'>): Raised | null {
    const { deposit } = check;
    if (deposit.state !== 'behind') return null;
    const count = deposit.paths.length;
    return {
        ...at,
        ...pluralSentence(
            'audit.msg_deposit_behind',
            count,
            count,
            checkedAt(check.at),
            listed(deposit.paths)
        ),
        signed: [count, ...signedPaths(deposit.paths)]
    };
}

/** The finding of the reproduction check, when the run's commit is not the deposit's. */
function reproductionFinding(
    project: Project,
    check: DepositCheck,
    at: Omit<Raised, 'key' | 'args'>
): Raised | null {
    const found = check.reproduction;
    if (found === undefined) return null;
    const time = checkedAt(check.at);
    switch (found.state) {
        case 'no_commit': {
            const status = project.reproduced?.status ?? '';
            return {
                ...at,
                ...sentence('audit.msg_reproduction_no_commit', status, time),
                signed: [status]
            };
        }
        case 'not_a_hash':
            return {
                ...at,
                ...sentence('audit.msg_reproduction_not_a_hash', found.value, time),
                signed: [found.value]
            };
        case 'ambiguous':
            return {
                ...at,
                ...sentence('audit.msg_reproduction_ambiguous', found.value, time),
                signed: [found.value]
            };
        case 'not_held':
            return {
                ...at,
                ...sentence('audit.msg_reproduction_not_held', found.commit, time),
                signed: [found.commit]
            };
        case 'older':
            return {
                ...at,
                ...pluralSentence(
                    'audit.msg_reproduction_older',
                    found.count,
                    found.count,
                    found.commit,
                    time,
                    listed(found.paths)
                ),
                signed: [found.count, found.commit, ...signedPaths(found.paths)]
            };
        default:
            return null;
    }
}

/** The findings of the deposit check and the reproduction check over the hub's projects. */
export function depositChecks(input: AuditInput, add: (f: Raised) => void): void {
    if (!input.setting.depositFreshness) return;
    const { rules } = input;
    for (const project of input.projects) {
        if (isPersonal(project, input.rules)) continue;
        const check = byKey(input.deposits, project.id);
        if (check === undefined) continue;
        if (!rules.shippedDeposits.has(project.codeAvailability?.status ?? '')) continue;
        const at = {
            scope: scopeOf(project),
            where: WHERE,
            kind: 'data' as const,
            ...fileIn(input.hub, project, project.file)
        };
        const deposit = depositFinding(check, at);
        if (deposit !== null) add(deposit);
        if (!rules.datedRuns.has(project.reproduced?.status ?? '')) continue;
        if ((project.reproduced?.commit ?? '') !== check.commit) continue;
        const reproduction = reproductionFinding(project, check, at);
        if (reproduction !== null) add(reproduction);
    }
}
