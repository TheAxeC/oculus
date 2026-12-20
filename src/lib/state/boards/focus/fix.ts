// Layer 2, client state, pure. What the Focus command center's three listed groups draw: the lists
// of the layout's `command_center:`, read by `commandCenter`, which this module hands the page from
// data/sources/config/sections/command-center.ts, the reading the config check words its findings
// from too; and the findings of To fix, read from the audit's findings among the open rows of the
// findings store (state/system/findings/findings.svelte.ts), kind by kind in the order its list
// names them.
//
// A finding of a project is kept when the project is among the projects the Focus filter keeps,
// matched by the record the finding is about, the project's hub and its key in that hub, as the
// audit names it (server/content/audit/rules.ts `projectAbout`); a finding's scope names a folder
// several projects can share, such as the workspace folder that holds a hub's projects. A finding
// of the website's CV check about the website or the career file, filed under the scope `website`
// (server/content/audit/publications.ts), is kept when its hub is the hub of a project the filter
// keeps, so a filter that keeps nothing of a hub keeps none of its CV lines.

import type { AuditFinding, Project } from '../../../data/model/index.ts';
import { bareId, PROJECTS_TARGET, rootOf } from '../../../data/helpers/hub-names.ts';
import { FIX_KINDS } from '../../../data/sources/config/sections/command-center.ts';

export { commandCenter } from '../../../data/sources/config/sections/command-center.ts';

/** The scope the audit files a finding about the website itself under. */
const WEBSITE = 'website';

/**
 * One line of To fix: the kind its list names, the finding, and its project, null for a finding
 * about the website itself.
 */
export type FixItem = { kind: string; finding: AuditFinding; project: Project | null };

/** Whether `project` is the project a finding is about: its hub, and its key in that hub. */
function names(finding: AuditFinding, project: Project): boolean {
    return (
        finding.record?.collection === PROJECTS_TARGET &&
        rootOf(project) === finding.hub &&
        finding.record.id === bareId(project)
    );
}

/**
 * The lines of To fix: for each kind of `kinds` in order, each audit finding among the open rows
 * `rows` of that kind whose project the Focus filter keeps (`projects`), or, for a CV finding about
 * the website, whose hub is the hub of a kept project; the findings of a kind in the order the
 * audit reported them.
 */
export function fixItems(
    kinds: readonly string[],
    rows: readonly { audit?: AuditFinding }[],
    projects: readonly Project[]
): FixItem[] {
    const open = rows.flatMap((row) => (row.audit === undefined ? [] : [row.audit]));
    const hubs = new Set(projects.map(rootOf));
    return kinds.flatMap((kind) => {
        const holds = FIX_KINDS[kind] as ((key: string) => boolean) | undefined;
        if (holds === undefined) return [];
        return open.flatMap((finding): FixItem[] => {
            if (!holds(finding.key)) return [];
            const project = projects.find((one) => names(finding, one)) ?? null;
            if (project !== null) return [{ kind, finding, project }];
            if (finding.scope === WEBSITE && hubs.has(finding.hub)) {
                return [{ kind, finding, project: null }];
            }
            return [];
        });
    });
}
