// Layer 2, server. The deterministic scan of what the hub is missing: open markers left in a
// document, a manifest field a live project has not filled in, a project with no lead, on no board
// or on a chip lane it is done with, a field long enough to stop being a glance, and the
// conventions the hub's own `audit:` setting names (setting.ts): the files a project must hold, the
// headings a file must hold while a manifest key has a value, the folders a project at a stage is
// kept under, and every part of the setting that is not of its shape. A hub that sets no `audit:`
// is held to none of those. For the primary hub it also compares the website's generated files with
// what the hub's files give (publications.ts). It words what the deposit check and the reproduction
// check last found (freshness.ts), from their kept results, and runs neither.
//
// It does not repeat the findings of data/snapshot/validate.ts, what is wrong in the files
// themselves, a bad id or an unknown chip; this is what is true of the files and still wants
// doing. The two kinds the data layer already reports, the manifest schema errors and the
// references that resolve to nothing, are therefore not scanned again here.
//
// Every finding carries a signature, twelve hex characters of a sha1 over its scope, its place, its
// kind, the catalog key of its message and the arguments that fill it. It is what the mute list
// `audit_ignore:` holds, so a muted finding is still muted after a rebuild, and rewording a
// message in the catalog keeps every mute. A finding also names the file it is about, outside the
// signature, which a press on its row opens, and the record it is about where it has one, which
// the record's card and page draw it on (rules.ts `projectAbout`, `entryAbout`).
//
// The scan reads the disk (a document's text, whether a folder is there), so it runs once per
// rebuild in the portfolio watcher and never per request. It is pure over its arguments: the hub
// path, the hub's projects and collections of the merged snapshot, the user (the person marked
// `self: true`, whom the key `self` of the primary hub's `local.yml` names), the rules read out of
// the configuration, the hub's `audit:` setting, the primary hub's website, and the text catalog
// the messages are written in. Each hub is scanned with its name as `root`, which marks its
// findings and, for a hub other than the primary, prefixes the scope its signatures read, and with
// its own setting.

import type { AuditFinding, AuditKind } from '../../../data/model/index.ts';
import {
    markers,
    gaps,
    guardrails,
    readability,
    collections,
    requiredFiles,
    requiredSections,
    settingProblems,
    stageFolders
} from './projects.ts';
import { depositChecks } from './freshness.ts';
import { publications } from './publications.ts';
import { type AuditInput, collector } from './rules.ts';

/** The order of the kinds, the order the findings come back in. */
const KINDS: AuditKind[] = ['todo', 'data', 'conform', 'manifest', 'readability', 'publink'];

/**
 * The whole scan: every rule over the hub on disk and the snapshot's entities, the findings in
 * section order and, inside a section, by the project or collection they are about.
 */
export function auditFindings(input: AuditInput): AuditFinding[] {
    const { found, add } = collector(input.catalog, input.root, input.primary, input.place);
    markers(input, add);
    gaps(input, add);
    requiredSections(input, add);
    requiredFiles(input, add);
    settingProblems(input, add);
    guardrails(input, add);
    stageFolders(input, add);
    readability(input, add);
    collections(input, add);
    publications(input, add);
    depositChecks(input, add);
    return found.sort(
        (left, right) =>
            KINDS.indexOf(left.kind) - KINDS.indexOf(right.kind) ||
            left.scope.localeCompare(right.scope) ||
            left.where.localeCompare(right.where) ||
            left.message.localeCompare(right.message)
    );
}

export {
    type AuditInput,
    type AuditRules,
    SIGNATURE,
    auditRules,
    mutedSignatures,
    signatureOf
} from './rules.ts';
export { firstMarker } from './projects.ts';
export { hubAuditSetting, type AuditSetting } from './setting.ts';
export type { WebsiteCheck } from './publications.ts';
