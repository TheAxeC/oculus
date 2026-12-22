// Layer 2, server. The audit's findings of the reproduction check (server/git/deposit/compare/),
// read from the results the deposit checks keep, which reach the scan as `AuditInput.deposits` and
// are never computed here: a dated run whose `reproduced.commit` is empty, no commit hash, a
// short hash several commits begin with, or a commit the deposit does not hold.
//
// A finding is raised for a project whose hub's `audit.deposit_freshness` is on, whose tier is
// none `research_audit.skip_tiers` names (`isPersonal`, as every check of the hub's `audit:`
// setting reads it), whose deposit status carries `shipped` and whose
// reproduced status carries `dated` as the manifest reads now, and only while the manifest's
// `reproduced.commit` is the value the check read, so a fixed commit drops its finding at the
// rebuild before the check runs again. A check with no verdict raises nothing. A deposit that
// differs from its code folder, and a run at a commit older than the deposit, are no finding: each
// is a line of Focus's At a glance and a tag of the Deposits view. A finding is filed under
// `reproduced.commit`; its signature reads the commit or value, so a mute holds across checks until
// what was found changes.

import type { DepositCheck, Project } from '../../../data/model/index.ts';
import { byKey } from '../../../data/helpers/guards.ts';
import {
    type AuditInput,
    fileIn,
    isPersonal,
    projectAbout,
    type Raised,
    scopeOf,
    sentence
} from './rules.ts';

/** The place a finding of the reproduction check is filed under: the manifest's field it reads. */
const REPRODUCED = 'reproduced.commit';

/** The finding of the reproduction check, when the run's commit is none the deposit holds. */
function reproductionFinding(
    project: Project,
    check: DepositCheck,
    at: Omit<Raised, 'key' | 'args'>
): Raised | null {
    const found = check.reproduction;
    if (found === undefined) return null;
    switch (found.state) {
        case 'no_commit': {
            const status = project.reproduced?.status ?? '';
            return {
                ...at,
                ...sentence('audit.msg_reproduction_no_commit', status),
                signed: [status]
            };
        }
        case 'not_a_hash':
            return {
                ...at,
                ...sentence('audit.msg_reproduction_not_a_hash', found.value),
                signed: [found.value]
            };
        case 'ambiguous':
            return {
                ...at,
                ...sentence('audit.msg_reproduction_ambiguous', found.value),
                signed: [found.value]
            };
        case 'not_held':
            return {
                ...at,
                ...sentence('audit.msg_reproduction_not_held', found.commit),
                signed: [found.commit]
            };
        default:
            return null;
    }
}

/** The findings of the reproduction check over the hub's projects. */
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
            record: projectAbout(project),
            where: REPRODUCED,
            kind: 'data' as const,
            ...fileIn(input.hub, project, project.file)
        };
        if (!rules.datedRuns.has(project.reproduced?.status ?? '')) continue;
        if ((project.reproduced?.commit ?? '') !== check.commit) continue;
        const reproduction = reproductionFinding(project, check, at);
        if (reproduction !== null) add(reproduction);
    }
}
