// Layer 2, server. The audit's sections over the projects and collections: the open markers left in
// a document, a manifest field a live project has not filled in, a manifest naming no lead, a
// reproduced status that carries `dated` with no date, a project no board takes, a project in
// flight or an idea no Focus lane takes, a project at a terminal stage carrying the chip of a Focus
// chip lane, a field long enough to stop being a glance, a collection entry whose period or link
// wants doing, and the conventions the hub's own `audit:` setting names (setting.ts): a file a
// project must hold, a heading a file must hold while a manifest key has a value, the folders a
// project at a stage is kept under, and every part of the setting that is not of its shape. A hub
// that sets no `audit:` is held to none of those conventions. A stage word or a form written as a
// chip, and a tier that is missing or no word of `tiers`, are the manifest check's findings
// (data/snapshot/validate.ts and the manifest schema) and are not scanned here. A finding about a
// project or an entry names it (`projectAbout`, `entryAbout`), and is drawn on that record's card
// and page.

import { existsSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parse, stringify } from 'yaml';
import { z } from 'zod';
import { localDate } from '../../../data/helpers/dates.ts';
import { byKey, isMap } from '../../../data/helpers/guards.ts';
import { bareId, HUB_FILE, resolvedId } from '../../../data/helpers/hub-names.ts';
import { folderOnDisk } from '../../../data/places/folder-on-disk.ts';
import type { Project } from '../../../data/model/index.ts';
import { projectRole } from '../../../data/shapes/boards/takes.ts';
import { blockHolds, wordList, type WordBlock } from '../../../data/shapes/boards/words.ts';
import {
    type AuditInput,
    pluralSentence,
    sentence,
    type Raised,
    scopeOf,
    isPersonal,
    slurp,
    isFolder,
    fileIn,
    fileOf,
    entryAbout,
    projectAbout,
    NO_FILE,
    namesShape,
    printed,
    scalarShape
} from './rules.ts';
import { words } from '../../core/words.ts';

/**
 * The Markdown slide files of a project's deck folder `deck` (its places' `deckDir`), as
 * folder-relative names, which are scanned for the same markers as its documents.
 */
function deckDocuments(folder: string, deck: string): string[] {
    try {
        return readdirSync(join(folder, deck))
            .filter((name) => name.endsWith('.md'))
            .sort()
            .map((name) => `${deck}/${name}`);
    } catch {
        return [];
    }
}

/**
 * One global pattern over the marker words of the hub's `audit.markers`, each word escaped. A word
 * that starts and ends with an ASCII letter or digit is bounded as a whole word, so `TODO` is not
 * found inside `TODOS`; any other word is matched as it is written, so `%TODO` is also found in
 * `%TODO2` and `%TODOS`. No word, or only empty ones, is no pattern.
 */
function markerPattern(words: readonly string[]): RegExp | null {
    const parts = words
        .filter((one) => one !== '')
        .map((one) => {
            const escaped = one.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            return /^[A-Za-z0-9](.*[A-Za-z0-9])?$/s.test(one) ? `\\b${escaped}\\b` : escaped;
        });
    return parts.length === 0 ? null : new RegExp(parts.join('|'), 'g');
}

/**
 * The first marker word a text carries (`markerPattern` of the hub's `audit.markers`), as the
 * text writes it, or empty when it carries none.
 */
export function firstMarker(text: string, markers: RegExp): string {
    markers.lastIndex = 0;
    const found = markers.exec(text);
    markers.lastIndex = 0;
    return found === null ? '' : found[0];
}

/** How many markers of the pattern a text carries. */
function markerCount(text: string, markers: RegExp): number {
    markers.lastIndex = 0;
    return [...text.matchAll(markers)].length;
}

/** An ISO date from a value that is one, and null for anything else. */
function asDate(value: unknown): string | null {
    if (typeof value !== 'string') return null;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    return Number.isNaN(Date.parse(value)) ? null : value;
}

/** The newest of a project's present documents, as a local date, and the empty string for none. */
function newestDoc(project: Project): string {
    const newest = project.docs.reduce(
        (held, doc) => (doc.present && (doc.mtime ?? 0) > held ? (doc.mtime ?? 0) : held),
        0
    );
    return newest === 0 ? '' : localDate(newest);
}

/**
 * The open markers of one project's documents (the Markdown documents of its places, the hub's
 * `project_docs` at the project's own place for each, and the slides of its deck folder) and of
 * every collection entry. A hub whose `audit.markers` names none is scanned for none.
 */
export function markers(input: AuditInput, add: (f: Raised) => void): void {
    const pattern = markerPattern(input.layout.auditMarkers);
    if (pattern === null) return;
    for (const project of input.projects) {
        if (isPersonal(project, input.rules) || project.places === undefined) continue;
        const folder = folderOnDisk(input.hub, project);
        const documents = project.places.docs
            .map((one) => one.name)
            .filter((name) => name.endsWith('.md'));
        for (const name of [...documents, ...deckDocuments(folder, project.places.deckDir)]) {
            const path = join(folder, name);
            if (!existsSync(path)) continue;
            const text = slurp(path);
            const count = markerCount(text, pattern);
            if (count === 0) continue;
            add({
                scope: scopeOf(project),
                record: projectAbout(project),
                where: name,
                kind: 'todo',
                ...fileIn(input.hub, project, path),
                ...pluralSentence('audit.msg_markers', count, count, firstMarker(text, pattern))
            });
        }
    }
    for (const collection of input.collections) {
        for (const entry of collection.entries) {
            const blob = stringify(entry.fields);
            if (markerCount(blob, pattern) === 0) continue;
            add({
                scope: bareId(collection),
                ...entryAbout(collection, entry),
                where: labelOf(entry.title, entry.index),
                kind: 'todo',
                file: fileOf(input.hub, collection.file),
                ...sentence('audit.msg_entry_marker', firstMarker(blob, pattern))
            });
        }
    }
}

/** How an entry is named in a finding: its title, or its place in the file when it has none. */
function labelOf(title: string, index: number): string {
    return title === '' ? `entry #${index + 1}` : title;
}

/** A path under the hub, as the hub-relative one a finding names. */
function relative(hub: string, path: string): string {
    const root = hub.endsWith('/') ? hub : `${hub}/`;
    return path.startsWith(root) ? path.slice(root.length) : path;
}

/**
 * The manifest gaps of every project: what a live project has not filled in, and a reproduced
 * status carrying `dated` with no date or one that does not read as a date.
 */
export function gaps(input: AuditInput, add: (f: Raised) => void): void {
    const { rules } = input;
    for (const project of input.projects) {
        if (isPersonal(project, input.rules)) continue;
        const scope = scopeOf(project);
        if (
            project.stage !== undefined &&
            rules.placedStages.has(project.stage) &&
            project.venueId === undefined
        ) {
            add({
                scope,
                record: projectAbout(project),
                where: 'venue',
                kind: 'data',
                ...fileIn(input.hub, project, project.file),
                ...sentence('audit.msg_no_venue', rules.stageLabel(project.stage)),
                // The signature reads no argument, so a stored mute holds when a label is reworded.
                signed: []
            });
        }
        if (project.stage !== undefined && rules.liveStages.has(project.stage)) {
            const wanted = project.domainIds.some((id) => rules.dataDomains.has(id))
                ? ['datasets', 'results']
                : ['results'];
            for (const field of wanted) {
                const held = field === 'datasets' ? project.datasetIds : project.results;
                if (held.length > 0) continue;
                add({
                    scope,
                    record: projectAbout(project),
                    where: 'project.yml',
                    kind: 'data',
                    ...fileIn(input.hub, project, project.file),
                    ...sentence('audit.msg_missing_field', field)
                });
            }
            const mark = input.layout.provisionalMark.toLowerCase();
            const provisional =
                mark === ''
                    ? []
                    : project.results.filter((one) => one.toLowerCase().includes(mark));
            if (provisional.length > 0) {
                add({
                    scope,
                    record: projectAbout(project),
                    where: 'project.yml',
                    kind: 'data',
                    ...fileIn(input.hub, project, project.file),
                    ...pluralSentence(
                        'audit.msg_provisional',
                        provisional.length,
                        provisional.length
                    )
                });
            }
            const lag = project.staleDays ?? 0;
            const when = newestDoc(project);
            if (lag >= rules.staleLagDays && lag > 0 && when !== '') {
                add({
                    scope,
                    record: projectAbout(project),
                    where: 'project.yml',
                    kind: 'data',
                    ...fileIn(input.hub, project, project.file),
                    ...sentence('audit.msg_docs_ahead', when, lag)
                });
            }
        }
        const run = project.reproduced?.status ?? '';
        if (rules.datedRuns.has(run) && asDate(project.reproduced?.date) === null) {
            add({
                scope,
                record: projectAbout(project),
                where: 'project.yml',
                kind: 'data',
                ...fileIn(input.hub, project, project.file),
                ...sentence('audit.msg_reproduced_undated', run)
            });
        }
    }
}

/**
 * Whether a project lies under one of the hub's folders, by whole path segments: a project read
 * from a repository lies under none of them.
 */
function underFolders(project: Project, folders: readonly string[]): boolean {
    if (project.workspaceFolder !== undefined) return false;
    return folders.some((one) => project.folder === one || project.folder.startsWith(`${one}/`));
}

/** Whether a project's stage meets a word block of the setting, no block placing no condition. */
function stageMeets(input: AuditInput, project: Project, block: WordBlock | undefined): boolean {
    return block === undefined || blockHolds(block, wordList(project.stage), input.rules.stages);
}

/** Whether a project's tier meets a word block of the setting, no block placing no condition. */
function tierMeets(input: AuditInput, project: Project, block: WordBlock | undefined): boolean {
    return block === undefined || blockHolds(block, wordList(project.tier), input.rules.tiers);
}

/**
 * The files the hub's `required_files` rows require: a row requires its file of a project when
 * every key it names holds, the stage meeting `stages`, the tier meeting `tiers`, the folder
 * `folder` there in the project and the project lying under one of `folders`.
 */
export function requiredFiles(input: AuditInput, add: (f: Raised) => void): void {
    for (const project of input.projects) {
        if (isPersonal(project, input.rules)) continue;
        const folder = folderOnDisk(input.hub, project);
        for (const row of input.setting.requiredFiles) {
            if (!stageMeets(input, project, row.stages)) continue;
            if (!tierMeets(input, project, row.tiers)) continue;
            if (row.folder !== undefined && !isFolder(join(folder, row.folder))) continue;
            if (row.folders !== undefined && !underFolders(project, row.folders)) continue;
            if (existsSync(join(folder, row.file))) continue;
            add({
                scope: scopeOf(project),
                record: projectAbout(project),
                where: row.file,
                kind: 'conform',
                file: NO_FILE,
                ...sentence('audit.msg_required_file', row.file)
            });
        }
    }
}

/**
 * The value at a dotted key of a project's manifest as its `project.yml` writes it, undefined when
 * the file does not parse or holds nothing there.
 */
function manifestValue(input: AuditInput, project: Project, key: string): unknown {
    let node: unknown;
    try {
        node = parse(slurp(resolve(input.hub, project.file)));
    } catch {
        return undefined;
    }
    for (const step of key.split('.')) {
        if (!isMap(node) || !Object.hasOwn(node, step)) return undefined;
        node = node[step];
    }
    return node;
}

/** Whether a manifest value asks for a section: a list with an item, a text, a number or `true`. */
function hasValue(value: unknown): boolean {
    if (Array.isArray(value)) return value.length > 0;
    if (typeof value === 'string') return value !== '';
    return typeof value === 'number' || value === true;
}

/**
 * Whether a text holds a heading: a line of it, trimmed, is the heading or starts with the heading
 * and a space, which keeps the level, so `## Data + reproduction` holds `## Data` and neither
 * `## Database` nor `### Data notes` does.
 */
function holdsHeading(text: string, heading: string): boolean {
    return text.split('\n').some((line) => {
        const trimmed = line.trim();
        return trimmed === heading || trimmed.startsWith(`${heading} `);
    });
}

/**
 * The headings the hub's `required_sections` rows require: a row whose manifest key holds a value
 * for a project, the project under one of its `folders` when it names them, asks its file to hold
 * its heading. A manifest that does not parse asks for none; the manifest check reports it.
 */
export function requiredSections(input: AuditInput, add: (f: Raised) => void): void {
    for (const project of input.projects) {
        if (isPersonal(project, input.rules)) continue;
        const folder = folderOnDisk(input.hub, project);
        for (const row of input.setting.requiredSections) {
            if (row.folders !== undefined && !underFolders(project, row.folders)) continue;
            if (!hasValue(manifestValue(input, project, row.key))) continue;
            const path = join(folder, row.file);
            if (existsSync(path) && holdsHeading(slurp(path), row.heading)) continue;
            add({
                scope: scopeOf(project),
                record: projectAbout(project),
                where: row.file,
                kind: 'data',
                ...fileIn(input.hub, project, path),
                ...sentence('audit.msg_required_section', row.key, row.file, row.heading)
            });
        }
    }
}

/**
 * The folders the hub's `stage_folders` rows keep a project in: a project read from the hub's own
 * folders whose stage meets a row's `stages` and that lies under none of its `folders`, a project
 * with no stage meeting a block that names only `not_` lists. A project read from a repository is
 * held to no row, whose folders are the hub's.
 */
export function stageFolders(input: AuditInput, add: (f: Raised) => void): void {
    for (const project of input.projects) {
        if (isPersonal(project, input.rules) || project.workspaceFolder !== undefined) continue;
        const stage = project.stage ?? words(input.catalog, 'audit.no_stage');
        for (const row of input.setting.stageFolders) {
            if (!stageMeets(input, project, row.stages)) continue;
            if (underFolders(project, row.folders)) continue;
            add({
                scope: scopeOf(project),
                record: projectAbout(project),
                where: 'stage',
                kind: 'manifest',
                ...fileIn(input.hub, project, project.file),
                ...sentence('audit.msg_stage_folder', stage, printed(row.folders)),
                // A project with no stage is signed by none, so rewording "no stage" keeps a mute.
                signed: [project.stage ?? '', printed(row.folders)]
            });
        }
    }
}

/**
 * Every part of the hub's `audit:` setting that is not of its shape, named by its dotted key in the
 * hub's settings file; that part is off, and the rest of the setting runs.
 */
export function settingProblems(input: AuditInput, add: (f: Raised) => void): void {
    for (const key of input.setting.problems) {
        add({
            scope: HUB_FILE,
            where: key,
            kind: 'conform',
            file: fileOf(input.hub, join(input.hub, HUB_FILE)),
            ...sentence('audit.msg_setting_shape', HUB_FILE, key)
        });
    }
}

/**
 * The placement of a project on every tier: a manifest naming no lead; a project no board of
 * `boards:` takes, named by its tier, the user's role on it and its stage, each read as "no tier",
 * "no role" or "no stage" where it has none; a project in flight or an idea that no lane of its
 * hub's `focus_lanes` takes, named by its stage, which the Focus board shows nowhere; and a
 * project at a stage carrying `terminal` that carries a chip of a Focus chip lane, which the lane
 * does not hold.
 */
function placement(input: AuditInput, project: Project, add: (f: Raised) => void): void {
    const { rules, catalog } = input;
    const scope = scopeOf(project);
    const file = { ...fileIn(input.hub, project, project.file), record: projectAbout(project) };
    if (project.lead.length === 0) {
        add({ scope, where: 'lead', kind: 'manifest', ...file, ...sentence('audit.msg_no_lead') });
    }
    if (rules.boardsOf(project, input.self).length === 0) {
        const role = projectRole(project, rules.roles, input.self)?.key;
        add({
            scope,
            where: 'tier',
            kind: 'manifest',
            ...file,
            ...sentence(
                'audit.msg_no_board',
                project.tier ?? words(catalog, 'audit.no_tier'),
                role ?? words(catalog, 'audit.no_role'),
                project.stage ?? words(catalog, 'audit.no_stage')
            ),
            signed: [project.tier ?? '', role ?? '', project.stage ?? '']
        });
    }
    if (rules.onNoLane(project)) {
        const stage = project.stage ?? '';
        add({
            scope,
            where: 'stage',
            kind: 'manifest',
            ...file,
            ...sentence('audit.msg_no_lane', rules.stageLabel(stage)),
            signed: [stage]
        });
    }
    if (project.stage === undefined || !rules.terminalStages.has(project.stage)) return;
    for (const chip of project.chips.filter((one) => rules.laneChips.has(one))) {
        add({
            scope,
            where: 'status.chips',
            kind: 'manifest',
            ...file,
            ...sentence('audit.msg_terminal_lane_chip', project.stage, chip)
        });
    }
}

/**
 * The status guardrails: the placement of every project (`placement`), and the one field a live
 * project of a tier the research rules cover must fill in. They are soft: drift to clear, never a
 * bad value.
 */
export function guardrails(input: AuditInput, add: (f: Raised) => void): void {
    for (const project of input.projects) {
        placement(input, project, add);
        if (isPersonal(project, input.rules)) continue;
        const scope = scopeOf(project);
        if (
            project.stage !== undefined &&
            input.rules.liveStages.has(project.stage) &&
            (project.eli5 ?? '') === ''
        ) {
            add({
                scope,
                record: projectAbout(project),
                where: 'eli5',
                kind: 'manifest',
                ...fileIn(input.hub, project, project.file),
                ...sentence('audit.msg_missing')
            });
        }
    }
}

/** The manifest fields that are a glance, and how long each has grown. */
export function readability(input: AuditInput, add: (f: Raised) => void): void {
    const { rules } = input;
    for (const project of input.projects) {
        if (isPersonal(project, input.rules)) continue;
        const scope = scopeOf(project);
        const fields: [string, string | undefined][] = [
            ['status.line', project.statusLine],
            ['next', project.next],
            ['latest', project.latest],
            ['eli5', project.eli5]
        ];
        for (const [field, value] of fields) {
            const limit = byKey(rules.readLimits, field);
            if (limit === undefined) continue;
            const length = (value ?? '').length;
            if (length <= limit) continue;
            add({
                scope,
                record: projectAbout(project),
                where: field,
                kind: 'readability',
                ...fileIn(input.hub, project, project.file),
                ...sentence('audit.msg_too_long', length, limit)
            });
        }
        const limit = byKey(rules.readLimits, 'results');
        if (limit === undefined) continue;
        project.results.forEach((result, at) => {
            if (result.length <= limit) return;
            add({
                scope,
                record: projectAbout(project),
                where: `results[${at}]`,
                kind: 'readability',
                ...fileIn(input.hub, project, project.file),
                ...sentence('audit.msg_result_too_long', result.length, limit)
            });
        });
    }
}

/**
 * The fields of a collection entry the checks read. A scalar reads as the text it is written as and
 * as the empty text when it is any other value; `related` is one name or a list of names, and the
 * items of it that are not names are left out.
 */
const entryFieldsShape = z.object({
    status: scalarShape,
    when: scalarShape,
    related: namesShape
});

/**
 * The collection invariants: the file is there, for a collection the hub's settings name and that
 * names one, and every entry says what it is and where it is. A collection whose records are read
 * from their folders alone, the hubs collection, names no file.
 */
export function collections(input: AuditInput, add: (f: Raised) => void): void {
    const { rules } = input;
    for (const collection of input.collections) {
        const where = relative(input.hub, collection.file);
        if (collection.file !== '' && !existsSync(collection.file)) {
            if (input.unnamed(collection)) continue;
            add({
                scope: bareId(collection),
                where,
                kind: 'data',
                file: NO_FILE,
                ...sentence('audit.msg_collection_missing')
            });
            continue;
        }
        // A registry is a collection here too, and a venue or a dataset has no status to be
        // missing: the file's own `schema:` is what says whether its entries are tracked by one.
        const tracked = (collection.schema ?? []).some((field) => field.field === 'status');
        for (const entry of collection.entries) {
            const label = labelOf(entry.title, entry.index);
            if (entry.title === '') {
                add({
                    scope: bareId(collection),
                    ...entryAbout(collection, entry),
                    where: `entry #${entry.index + 1}`,
                    kind: 'data',
                    file: fileOf(input.hub, collection.file),
                    ...sentence('audit.msg_entry_no_title')
                });
            }
            const fields = entryFieldsShape.parse(entry.fields);
            const status = fields.status;
            if (status === '' && tracked) {
                add({
                    scope: bareId(collection),
                    ...entryAbout(collection, entry),
                    where: label,
                    kind: 'data',
                    file: fileOf(input.hub, collection.file),
                    ...sentence('audit.msg_entry_no_status')
                });
            } else if (rules.waitingStatus.has(status.toLowerCase()) && fields.when === '') {
                add({
                    scope: bareId(collection),
                    ...entryAbout(collection, entry),
                    where: label,
                    kind: 'data',
                    file: fileOf(input.hub, collection.file),
                    ...sentence('audit.msg_entry_no_date', status)
                });
            }
            for (const related of fields.related) {
                if (resolvedId(input.held, input.root, related) !== null) continue;
                add({
                    scope: bareId(collection),
                    ...entryAbout(collection, entry),
                    where: label,
                    kind: 'data',
                    file: fileOf(input.hub, collection.file),
                    ...sentence('audit.msg_entry_related', related)
                });
            }
        }
    }
}
