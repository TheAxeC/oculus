// Layer 2, client state, pure. What a finding is about, which decides where it is drawn: on its
// record's card and page and in that record's group of Focus's findings section, or in the group
// of the hub, the workspace, oculus or the workspace folder it belongs to.
//
// A finding names its record where it was raised (`Finding.record`, `AuditFinding.record`), and
// that record owns it. An audit finding about no one record is owned by the hub its scan raised it
// in, since the audit scans one hub at a time. Any other finding about no one record is owned by
// the first of these that holds it: the workspace, for the open workspace file wherever that file
// lies (inside a hub's folder too), the findings of its folder entries included; oculus, for a
// file under oculus's own `config/` folder, even where oculus's checkout is a folder of the
// workspace; in the innermost folder of the workspace its file lies in, the hub whose folder holds
// the file most closely, by the hub's key, else that folder by the name the workspace file gives
// it, so a workspace folder nested in a hub's folder owns its own files; the hub whose collection
// reads the file, for a data file no folder holds; and the workspace, for a file no folder of the
// workspace holds.

import {
    fileUnder,
    pathUnder,
    type HubPlaceRef,
    type RootFolder
} from '../../../data/helpers/files/paths.ts';
import { PROJECTS_TARGET, bareId, rootOf } from '../../../data/helpers/hub-names.ts';
import type { AuditFinding, Finding, FindingRecord } from '../../../data/model/index.ts';

/** What a finding is about: a record, a hub, the workspace, oculus or a folder of the workspace. */
export type FindingOwner =
    | { kind: 'record'; record: FindingRecord }
    | { kind: 'hub'; hub: string }
    | { kind: 'workspace' }
    | { kind: 'oculus' }
    | { kind: 'folder'; folder: string };

/** Where the owner of a finding about no record is read from. */
export type OwnerPlaces = {
    /** The folders of the open workspace, in the workspace file's order. */
    folders: readonly RootFolder[];
    /** The hubs of the open workspace, each by its key and its place in a workspace folder. */
    hubs: readonly HubPlaceRef[];
    /** The hub each data file of a collection belongs to, by the file's absolute path. */
    hubFiles: ReadonlyMap<string, string>;
    /** The open workspace file's paths, as written and resolved; none while it is unsaved. */
    workspace: readonly string[];
    /** The absolute path of oculus's own `config/` folder, the empty text while it is not known. */
    config: string;
};

/**
 * The record a record of the page is, as a finding names it: its hub, the key of the collection it
 * is read from (`projects` for a project, the feed's kind for a lead or a Lit Watch paper) and its
 * key in its own hub's files, its internal id with the hub's key off.
 */
export function findingAbout(
    collection: string,
    record: { id: string; root?: string }
): FindingRecord {
    return { hub: rootOf(record), collection, id: bareId(record) };
}

/** The record a project is, as a finding names it. */
export function projectAbout(project: { id: string; root?: string }): FindingRecord {
    return findingAbout(PROJECTS_TARGET, project);
}

/** One text that names a record, so two findings about it find each other in a map. */
export function recordKey(record: FindingRecord): string {
    return JSON.stringify([record.hub, record.collection, record.id]);
}

/** The owner of a file finding: its record, else the place its file lies in. */
export function findingOwner(
    finding: Pick<Finding, 'file' | 'record'>,
    places: OwnerPlaces
): FindingOwner {
    if (finding.record !== undefined) return { kind: 'record', record: finding.record };
    const { file } = finding;
    if (file === '' || places.workspace.includes(file)) return { kind: 'workspace' };
    if (places.config !== '' && pathUnder(places.config, file) !== null) return { kind: 'oculus' };
    const hub = hubOfFinding(file, places);
    if (hub !== null) return { kind: 'hub', hub };
    const under = fileUnder(file, places.folders, null);
    return under === null ? { kind: 'workspace' } : { kind: 'folder', folder: under.root };
}

/**
 * The hub a file belongs to: of the hubs in the innermost workspace folder holding it, the one
 * whose folder holds it most closely, none when no hub's folder there holds it, and for a file no
 * folder holds the hub whose collection reads it, else none.
 */
function hubOfFinding(file: string, places: OwnerPlaces): string | null {
    const under = fileUnder(file, places.folders, null);
    if (under === null) return places.hubFiles.get(file) ?? null;
    let best: HubPlaceRef | null = null;
    for (const hub of places.hubs) {
        if (hub.root !== under.root) continue;
        const holds = hub.path === '' || under.path.startsWith(`${hub.path}/`);
        if (holds && (best === null || hub.path.length > best.path.length)) best = hub;
    }
    return best?.key ?? null;
}

/** The owner of an audit finding: its record, else the hub whose scan raised it. */
export function auditOwner(finding: Pick<AuditFinding, 'hub' | 'record'>): FindingOwner {
    return finding.record === undefined
        ? { kind: 'hub', hub: finding.hub }
        : { kind: 'record', record: finding.record };
}
