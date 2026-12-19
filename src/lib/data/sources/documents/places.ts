// Layer 1, data. The places of one project: the folder that holds its code, the folder that holds
// its deck and each document of the hub's `project_docs`, each the value of the project's own
// `paths:` block when the manifest sets one that reads (`paths.code_dir`, `paths.deck_dir` and
// `paths.<label>` for the document of that label), else the hub's (`code_dir`, `deck_dir`, the
// row's `name`). Every reader of a project's code folder, deck folder or documents reads them
// here, so a project that keeps its code in `src` is read there by the deposit, Submit, a chat,
// the audit and the card alike.
//
// A value is a path inside the project folder, `./` and a trailing `/` dropped. A value that is not
// text, is empty, is absolute, or resolves outside the project folder, links followed, is a
// problem of the manifest naming the key, and the hub's value is read in its place; so is a
// `paths` that is not a map, and a key of `paths` that names no place (`cluster`, read by Submit,
// is one). A document that lies in the hub's code folder (CODE, `code/README.md`) follows the
// project's code folder unless the project names that document itself. Server side: it reads the
// filesystem to follow links.

import { realpathSync, statSync } from 'node:fs';
import { isAbsolute, join, posix, relative, sep } from 'node:path';
import { findingText, type TextCatalog } from '../../helpers/findings/finding-text.ts';
import { isMap } from '../../helpers/guards.ts';
import type {
    DocPresence,
    Finding,
    HubLayout,
    Id,
    ProjectPlaces,
    RawManifest
} from '../../model/index.ts';
import { PLACE_KEYS, projectDocList, type ProjectDoc } from '../config/settings/hub-rows.ts';
import { manifestDir } from '../records/manifests.ts';
import { projectRecord } from '../../snapshot/validate.ts';
import { projectDocs } from './docs.ts';

/**
 * The keys of `paths` naming the cluster folder Submit reads (validate.ts checks its form), the
 * code folder and the deck folder, in PLACE_KEYS' order.
 */
const [CLUSTER_KEY, CODE_KEY, DECK_KEY] = PLACE_KEYS;

/** The places a hub gives every project that sets none of its own. */
export type HubPlaces = { codeDir: string; deckDir: string; docs: readonly ProjectDoc[] };

/**
 * The places of the hub whose layout is `layout` and whose merged settings are `merged`: its
 * `code_dir`, its `deck_dir` and the rows of its `project_docs` the rule takes.
 */
export function hubPlaces(
    layout: Pick<HubLayout, 'codeDir' | 'deckDir'>,
    merged: Record<string, unknown>
): HubPlaces {
    return { codeDir: layout.codeDir, deckDir: layout.deckDir, docs: projectDocList(merged) };
}

/**
 * What is wrong with a project's `paths`: the block is not a map (`not_map`), a value is not text
 * (`not_text`), empty (`empty`), absolute (`absolute`) or outside the project folder (`outside`),
 * or a key names no place (`unknown`). `key` is the dotted key the finding names.
 */
export type PlaceProblem = {
    key: string;
    kind: 'not_map' | 'not_text' | 'empty' | 'absolute' | 'outside' | 'unknown';
    value: unknown;
};

/** A value of `paths` as a path against the project folder, or what is wrong with it. */
function readValue(
    folder: string,
    value: unknown
): { path: string } | { kind: PlaceProblem['kind'] } {
    if (typeof value !== 'string') return { kind: 'not_text' };
    if (isAbsolute(value) || value.startsWith('~')) return { kind: 'absolute' };
    const path = posix.normalize(value.split(sep).join('/')).replace(/\/+$/, '');
    if (path === '' || path === '.') return { kind: 'empty' };
    if (path === '..' || path.startsWith('../')) return { kind: 'outside' };
    return outside(folder, path) ? { kind: 'outside' } : { path };
}

/**
 * Whether `path` against `folder` resolves outside it once links are followed. The longest part
 * of the path that exists is resolved, so a value naming a file not made yet inside a linked
 * folder is judged by where that folder leads.
 */
function outside(folder: string, path: string): boolean {
    let base: string;
    try {
        base = realpathSync(folder);
    } catch {
        return false;
    }
    const parts = path.split('/');
    for (let at = parts.length; at > 0; at--) {
        let real: string;
        try {
            real = realpathSync(join(folder, ...parts.slice(0, at)));
        } catch {
            continue;
        }
        const rest = relative(base, real);
        return rest === '..' || rest.startsWith(`..${sep}`) || isAbsolute(rest);
    }
    return false;
}

/** A document of the hub as the project reads it, its code folder replaced when it lies in it. */
function followed(doc: ProjectDoc, hub: HubPlaces, codeDir: string): ProjectDoc {
    const prefix = `${hub.codeDir}/`;
    if (codeDir === hub.codeDir || !doc.name.startsWith(prefix)) return doc;
    return { ...doc, name: `${codeDir}/${doc.name.slice(prefix.length)}` };
}

/**
 * The places of the project whose folder is `folder` and whose manifest's `paths` is `paths`, over
 * the hub's places `hub`, with what is wrong with `paths`, in the block's own order.
 */
export function projectPlaces(
    folder: string,
    paths: unknown,
    hub: HubPlaces
): { places: ProjectPlaces; problems: PlaceProblem[] } {
    const problems: PlaceProblem[] = [];
    const own = new Map<string, string>();
    if (paths !== undefined && paths !== null) {
        if (!isMap(paths)) {
            problems.push({ key: 'paths', kind: 'not_map', value: paths });
        } else {
            const labels = hub.docs.map((doc) => doc.label);
            for (const [key, value] of Object.entries(paths)) {
                if (key === CLUSTER_KEY) continue;
                if (key !== CODE_KEY && key !== DECK_KEY && !labels.includes(key)) {
                    problems.push({ key: `paths.${key}`, kind: 'unknown', value });
                    continue;
                }
                const read = readValue(folder, value);
                if ('kind' in read) problems.push({ key: `paths.${key}`, kind: read.kind, value });
                else own.set(key, read.path);
            }
        }
    }
    const codeDir = own.get(CODE_KEY) ?? hub.codeDir;
    const docs = hub.docs.map((doc) => {
        const named = own.get(doc.label);
        return named === undefined ? followed(doc, hub, codeDir) : { ...doc, name: named };
    });
    return { places: { codeDir, deckDir: own.get(DECK_KEY) ?? hub.deckDir, docs }, problems };
}

/** Whether the project folder `folder` holds its code folder, a link to a folder counting. */
export function holdsCodeFolder(folder: string, places: ProjectPlaces): boolean {
    try {
        return statSync(join(folder, places.codeDir)).isDirectory();
    } catch {
        return false;
    }
}

/**
 * The findings of a manifest's `paths` problems, each on the manifest's file, naming its key and
 * the manifest's project, worded from `catalog`.
 */
function placeFindings(
    manifest: Pick<RawManifest, 'file' | 'id'>,
    problems: readonly PlaceProblem[],
    catalog: TextCatalog
): Finding[] {
    return problems.map((problem) => ({
        file: manifest.file,
        record: projectRecord(manifest),
        key: problem.key,
        message: PLACE_SENTENCES[problem.kind](catalog, problem.key)
    }));
}

/** The finding sentence of each kind of `paths` problem, worded with the key. */
const PLACE_SENTENCES: Record<PlaceProblem['kind'], (catalog: TextCatalog, key: string) => string> =
    {
        not_map: (catalog) => findingText(catalog, 'findings.places.not_map'),
        not_text: (catalog, key) => findingText(catalog, 'findings.places.not_text', key),
        empty: (catalog, key) => findingText(catalog, 'findings.places.empty', key),
        absolute: (catalog, key) => findingText(catalog, 'findings.places.absolute', key),
        outside: (catalog, key) => findingText(catalog, 'findings.places.outside', key),
        unknown: (catalog, key) => findingText(catalog, 'findings.places.unknown', key)
    };

/**
 * The manifests of one hub with their places and which of their documents each project folder
 * holds, by project id, and the findings of their `paths`.
 */
export type PlacedManifests = {
    /** The manifests, each whose project folder holds its code folder marked `codeFolder`. */
    manifests: RawManifest[];
    places: Record<Id, ProjectPlaces>;
    docs: Record<Id, DocPresence[]>;
    findings: Finding[];
};

/**
 * The places of each manifest of the hub at `dir` (the empty text for the project folders that
 * are no hub), over the hub's places `hub`, with the findings of each manifest's `paths` worded
 * from `catalog`. A manifest whose project folder holds its code folder is marked `codeFolder`,
 * which is what gives it a deposit. Which documents a folder holds is existence only, one `stat`
 * call per document, so it runs on every rebuild beside the manifests themselves.
 */
export function withPlaces(
    dir: string,
    manifests: readonly RawManifest[],
    hub: HubPlaces,
    catalog: TextCatalog
): PlacedManifests {
    const places: Record<Id, ProjectPlaces> = {};
    const docs: Record<Id, DocPresence[]> = {};
    const findings: Finding[] = [];
    const marked = manifests.map((manifest): RawManifest => {
        const folder = manifestDir(dir, manifest);
        // A project that is a row of the projects file has no folder, so no places and no
        // documents.
        if (folder === null) {
            docs[manifest.id] = [];
            return manifest;
        }
        const read = projectPlaces(folder, manifest.paths, hub);
        places[manifest.id] = read.places;
        docs[manifest.id] = projectDocs(folder, read.places.docs);
        findings.push(...placeFindings(manifest, read.problems, catalog));
        if (!holdsCodeFolder(folder, read.places)) return manifest;
        return { ...manifest, codeFolder: true };
    });
    return { manifests: marked, places, docs, findings };
}
