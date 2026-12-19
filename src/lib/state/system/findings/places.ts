// Layer 2, client state, pure. The open audit findings two views draw at their top: a collection
// whose file is missing, drawn at the top of that collection's view, and the findings of the
// website's files under `website.folder`, drawn at the top of the Career pane, which holds Write
// the website. A website finding about a record is drawn on that record too.

import type { FindingRow } from './findings.svelte.ts';

/**
 * The open findings that a collection's file is missing, for the collections `files` of one key,
 * each by its hub and the absolute path of its file: the audit's finding of kind `data` of that
 * scope that names no file and no record, raised in that hub, whose place is that file. The audit's
 * collection check raises it alone (server/content/audit/projects.ts `collections`), its place the
 * file's path under the hub, or the whole path for a file outside it; an entry's finding is placed
 * by the entry's title or number, so a finding about an entry of a collection whose file lies
 * outside the hub, which names no file either, is never taken for it.
 */
export function missingCollection(
    findings: readonly FindingRow[],
    key: string,
    files: readonly { hub: string; file: string }[]
): FindingRow[] {
    return findings.filter((row) => {
        const audit = row.audit;
        if (audit?.scope !== key || audit.kind !== 'data' || audit.file !== '') return false;
        if (audit.record !== undefined || audit.where === '') return false;
        return files.some(
            (one) =>
                one.hub === audit.hub &&
                (one.file === audit.where || one.file.endsWith(`/${audit.where}`))
        );
    });
}

/**
 * The open findings of the website's files: the audit's of kind `publink`, a record's included, and
 * every one that offers Write the website (`action: website`).
 */
export function websiteFindings(findings: readonly FindingRow[]): FindingRow[] {
    return findings.filter(
        (row) =>
            row.audit !== undefined &&
            (row.audit.kind === 'publink' || row.audit.action === 'website')
    );
}
