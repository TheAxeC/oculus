// Layer 1, data, pure. The settings that name a place (setting-place.ts) and where in
// each value the places are, one table for the merge, the finding passes and the Settings view. A
// value a hub's settings file or a workspace file's `settings:` writes names the workspace folder
// of each place by its `root`; only Oculus's own defaults, which cannot name a workspace folder,
// write a place as a text, the path inside the hub's own folder. So the merge takes a layer's value
// with the places it holds checked (`checkedPlaces`): a place written as a text, a map that is no
// place and a path that leaves its folder are each a finding and are not used, a row holding one
// left out of its list and a folder of a list left out of it, so Oculus's value or the rest of the
// list stands. A `root` naming no folder of the workspace is checked where the folders are known
// (`placeRootProblems`), and the reader of the setting reads Oculus's default in its place.

import { findingText, type TextCatalog } from '../findings/finding-text.ts';
import { isMap } from '../guards.ts';
import { placeForm, readPlace, type PlaceProblem } from './setting-place.ts';
import type { Finding } from '../../model/index.ts';

/**
 * Where a key's places are in its value: the value itself (`value`), a field of each row of a list
 * (`rows`, the field named), each item of a list field of each row (`row_lists`), or the `place`
 * of each member of a map, a member that is a map of members one level further (`members`).
 */
type Spot =
    | { at: 'value'; empty?: boolean }
    | { at: 'rows'; field: string }
    | { at: 'row_lists'; field: string }
    | { at: 'members'; field: string; nested: string };

/** The keys whose values hold places, each with where in the value they are. */
const PLACE_KEYS: Readonly<Record<string, Spot>> = {
    portfolio_deck: { at: 'value' },
    'website.folder': { at: 'value', empty: true },
    linkedin_dir: { at: 'value', empty: true },
    memories_dir: { at: 'value' },
    wallpaper_dir: { at: 'value' },
    career_file: { at: 'value' },
    secrets_dir: { at: 'value', empty: true },
    notes_dir: { at: 'value' },
    bookmarks: { at: 'value' },
    schedules: { at: 'value' },
    apps_dir: { at: 'value' },
    'status_bar.repository': { at: 'value', empty: true },
    docs: { at: 'rows', field: 'path' },
    collections: { at: 'rows', field: 'file' },
    new_entry_folders: { at: 'members', field: 'place', nested: 'projects' },
    'audit.required_files': { at: 'row_lists', field: 'folders' },
    'audit.required_sections': { at: 'row_lists', field: 'folders' },
    'audit.stage_folders': { at: 'row_lists', field: 'folders' }
};

/** Where the places of the key `key` are, or undefined for a key that names no place. */
function spotOf(key: string): Spot | undefined {
    return Object.hasOwn(PLACE_KEYS, key) ? PLACE_KEYS[key] : undefined;
}

/** One place of a layer's value that is not used: where it is, the value and what is wrong. */
export type PlaceIssue = { key: string; value: unknown; problem: PlaceProblem };

/**
 * What is wrong with a place a layer writes: not a place (`shape`), a text, which only Oculus's
 * defaults write (`no_root`), or a path that leaves its folder (`outside`); null for a place that
 * is used, and for the empty text of a key that takes it as no folder.
 */
function layerProblem(value: unknown, empty: boolean): PlaceProblem | null {
    if (empty && value === '') return null;
    if (typeof value === 'string') return 'no_root';
    const form = placeForm(value);
    if (form === null) return 'shape';
    return readPlace(value, '').problem;
}

/**
 * A layer's value of the key `key` with its places checked: the value with each place that is not
 * used taken out, or undefined when the key's own value is such a place, and an issue for each.
 * A key that names no place comes back as it is.
 */
export function checkedPlaces(
    key: string,
    value: unknown
): { value: unknown; issues: PlaceIssue[] } {
    const spot = spotOf(key);
    const issues: PlaceIssue[] = [];
    const check = (where: string, held: unknown, empty = false): boolean => {
        const problem = layerProblem(held, empty);
        if (problem !== null) issues.push({ key: where, value: held, problem });
        return problem === null;
    };
    if (spot === undefined || value === undefined) return { value, issues };
    if (spot.at === 'value') {
        return check(key, value, spot.empty === true)
            ? { value, issues }
            : { value: undefined, issues };
    }
    if (spot.at === 'rows' || spot.at === 'row_lists') {
        if (!Array.isArray(value)) return { value, issues };
        const kept = value.flatMap((row: unknown, at) => {
            if (!isMap(row) || !Object.hasOwn(row, spot.field)) return [row];
            const where = `${key}[${at}].${spot.field}`;
            if (spot.at === 'rows') return check(where, row[spot.field]) ? [row] : [];
            const folders = row[spot.field];
            if (!Array.isArray(folders)) return [row];
            const left = folders.filter((one: unknown, item) => check(`${where}[${item}]`, one));
            return [{ ...row, [spot.field]: left }];
        });
        return { value: kept, issues };
    }
    if (!isMap(value)) return { value, issues };
    const member = (where: string, held: unknown): boolean =>
        !isMap(held) ||
        !Object.hasOwn(held, spot.field) ||
        check(`${where}.${spot.field}`, held[spot.field]);
    const kept: Record<string, unknown> = {};
    for (const [name, held] of Object.entries(value)) {
        if (name === spot.nested && isMap(held)) {
            const inner = Object.entries(held).filter(([tier, one]) =>
                member(`${key}.${name}.${tier}`, one)
            );
            kept[name] = Object.fromEntries(inner);
        } else if (member(`${key}.${name}`, held)) kept[name] = held;
    }
    return { value: kept, issues };
}

/** The finding of a place a layer writes that is not used. */
export function placeIssueText(catalog: TextCatalog, issue: PlaceIssue): string {
    const shown = typeof issue.value === 'string' ? issue.value : JSON.stringify(issue.value);
    if (issue.problem === 'no_root') {
        return findingText(catalog, 'findings.config.place_no_root', issue.key, shown);
    }
    if (issue.problem === 'outside') {
        return findingText(catalog, 'findings.config.place_outside', issue.key, shown);
    }
    return findingText(catalog, 'findings.config.place_shape', issue.key, shown);
}

/**
 * Every place of the merged value of `key` whose `root` names no folder of `folders`, the names of
 * the workspace's folders, by where it is and the root it names.
 */
function placeRootProblems(
    key: string,
    value: unknown,
    folders: readonly string[]
): { key: string; root: string }[] {
    const spot = spotOf(key);
    const found: { key: string; root: string }[] = [];
    const look = (where: string, held: unknown): void => {
        const form = placeForm(held);
        if (form?.root !== undefined && !folders.includes(form.root)) {
            found.push({ key: where, root: form.root });
        }
    };
    if (spot === undefined) return found;
    if (spot.at === 'value') look(key, value);
    else if (spot.at === 'rows' || spot.at === 'row_lists') {
        if (!Array.isArray(value)) return found;
        value.forEach((row: unknown, at) => {
            if (!isMap(row)) return;
            const where = `${key}[${at}].${spot.field}`;
            const held = row[spot.field];
            if (spot.at === 'rows') look(where, held);
            else if (Array.isArray(held))
                held.forEach((one, item) => look(`${where}[${item}]`, one));
        });
    } else if (isMap(value)) {
        for (const [name, held] of Object.entries(value)) {
            const members =
                name === spot.nested && isMap(held) ? Object.entries(held) : [[name, held]];
            for (const [inner, one] of members) {
                const where =
                    name === spot.nested ? `${key}.${name}.${String(inner)}` : `${key}.${name}`;
                if (isMap(one)) look(`${where}.${spot.field}`, one[spot.field]);
            }
        }
    }
    return found;
}

/**
 * The findings of the places of a merged config whose `root` names no folder of `folders`, each
 * filed on the file its key's value came from (`fileOf`); the reader of each such place reads
 * Oculus's default in its place.
 */
export function placeRootFindings(
    merged: Readonly<Record<string, unknown>>,
    folders: readonly string[],
    fileOf: (key: string) => string,
    catalog: TextCatalog
): Finding[] {
    return Object.keys(PLACE_KEYS).flatMap((key) => {
        const value = key
            .split('.')
            .reduce<unknown>((held, part) => (isMap(held) ? held[part] : undefined), merged);
        return placeRootProblems(key, value, folders).map((one) => ({
            file: fileOf(key),
            key: one.key,
            message: findingText(catalog, 'findings.config.place_root', one.key, one.root)
        }));
    });
}
