// Layer 1, data. The reader of single settings out of the merged map, which every typed reader of
// this folder reads through. Each reads a key by the rule of its entry in the options catalog
// (catalog/value-rule.ts), the same rule the Settings view and the server's write refuse a value
// by: a key that is missing is the entry's `default`, and a key whose value the rule refuses is the
// `default` too and comes back as a problem naming the key, so a typo costs one setting and the
// server starts. The rows of a list of records are read the same way field by field, a row a
// field of which the rule refuses left out (checkedRows). A reader throws only when the catalog
// holds no rule for a key it reads, or no default that reads, since without one no value can be
// read.

import { byKey } from '../../../helpers/guards.ts';
import { mapShape, readAs } from '../../../shapes/shapes.ts';
import {
    catalogOf,
    flaggedItems,
    sourcedItems,
    type Catalog,
    type CatalogEntry
} from '../catalog/options.ts';
import { valueProblem, type RuleLists, type ValueProblem } from '../catalog/value-rule.ts';
import { placeForm, type SettingPlace } from '../../../helpers/keys/setting-place.ts';
import type { RowIssue } from './rows/check.ts';

/**
 * A setting the rule refuses, by the dotted key it was written at. `value` is a key whose default
 * is used, `entry` a member of a family that is not read, `field` a field of a record that is not
 * read; `spec` is the entry or field that holds the rule. `block` is a block that is not a map,
 * whose keys all take their defaults, `family` a family that is not a map, none of whose entries is
 * read, and `list` a list of records that is not a list, none of whose rows is read; each of the
 * three carries the value it refused, which its finding names beside the key. `repeat` is a row of
 * a list of records whose name an earlier row already took, and `unnamed` a row with no name;
 * neither is read. `this-mac` is a list of cluster keys holding the key that names this Mac, which
 * is left out. `row` is a reader row or a `links` row of the key with what is wrong in it
 * (rows/check.ts).
 */
export type SettingProblem =
    | { key: string; where: 'block' | 'family' | 'list'; value: unknown }
    | { key: string; where: 'this-mac' }
    | { key: string; where: 'row'; issue: RowIssue }
    | { key: string; where: 'repeat'; name: string }
    /** A row whose `name` is a word the setting keeps for a purpose of its own. */
    | { key: string; where: 'reserved'; name: string }
    | { key: string; where: 'unnamed' }
    | {
          key: string;
          where: 'value' | 'entry' | 'field';
          problem: ValueProblem;
          spec: CatalogEntry;
          /** The value the rule refused, which the finding names beside the key. */
          value: unknown;
          /** Set on a field whose refusal leaves its whole row of a list unread. */
          row?: true;
      };

/** The value at a key of the merged map, if the file holds one. */
type Held = { present: false } | { present: true; value: unknown };

/** What a setting reader asks of the catalog and the map. */
export type SettingReader = {
    number: (key: string) => number;
    flag: (key: string) => boolean;
    text: (key: string) => string;
    /** The items of a list option, as the file holds them or the entry's default. */
    strings: (key: string) => string[];
    /** The members of a family that the entry's fields accept, as key and value. */
    family: (key: string) => [string, unknown][];
    /**
     * The place a folder or file option names (data/helpers/keys/setting-place.ts), or null for the
     * empty text of an option that takes it as no place.
     */
    place: (key: string) => SettingPlace | null;
};

/** The file the settings of the merged map are read from unless a reader names another. */
export const BEHAVIOR = 'behavior.yml';

/**
 * The throw for a key the catalog gives no rule for, or no default that reads, naming the options
 * file that describes `file`.
 */
export function noRule(key: string, file: string = BEHAVIOR): Error {
    return new Error(
        `config/options/${file} holds no entry, or no default that reads, for ${key}, so ${key} cannot be read`
    );
}

/**
 * The items of the sources the entry names, together, and the flags a word block drawn from them
 * takes; each null while one of its sources is not held.
 */
function listsOf(entry: CatalogEntry, config: Record<string, unknown>): RuleLists {
    return { sourced: sourcedItems(entry, config), flagged: flaggedItems(entry, config) };
}

/**
 * The value a dotted key holds in the merged map. A block that is null or missing holds nothing; a
 * block that is not a map holds nothing and is a problem of its own, named once.
 */
export function heldAt(
    config: Record<string, unknown>,
    key: string,
    problems: SettingProblem[]
): Held {
    // A key is read down the blocks its dotted parts name, `deposit.zenodo.address` through two.
    const parts = key.split('.');
    let block: Record<string, unknown> = config;
    for (const [at, part] of parts.entries()) {
        const raw = Object.hasOwn(block, part) ? block[part] : undefined;
        if (at === parts.length - 1) {
            return raw === undefined ? { present: false } : { present: true, value: raw };
        }
        if (raw === undefined || raw === null) return { present: false };
        const inner = readAs(mapShape, raw);
        if (inner === null) {
            const name = parts.slice(0, at + 1).join('.');
            if (!problems.some((one) => one.key === name && one.where === 'block')) {
                problems.push({ key: name, where: 'block', value: raw });
            }
            return { present: false };
        }
        block = inner;
    }
    return { present: false };
}

/** A row of a list of records whose every field the entry's rule takes, with its dotted place. */
export type CheckedRow = { at: string; row: Record<string, unknown> };

/**
 * The rows of a list of records of `file` (behavior.yml unless the caller names another), each
 * read by the entry's own fields: a list that is missing or null holds none, a value that is no
 * list is a problem and holds none, and a row that is no map, or a field of which the rule refuses,
 * is not read and comes back as a problem at `<key>[<index>]`. A field a row leaves out is not
 * checked when its spec sets `empty`, so such a field is optional. `lenient` names the fields whose
 * refusal costs the field alone: the problem is pushed and the row is read without that field. The
 * rows are handed one at a time, each after its own problems are pushed, so a caller's problems of
 * a row follow the row's field problems in the file's order.
 */
export function* checkedRows(
    config: Record<string, unknown>,
    key: string,
    problems: SettingProblem[],
    lenient: readonly string[] = [],
    file: string = BEHAVIOR
): Generator<CheckedRow> {
    const entry = settingEntry(config, key, file);
    const held = heldAt(config, key, problems);
    if (!held.present || held.value === null) return;
    if (!Array.isArray(held.value)) {
        problems.push({ key, where: 'list', value: held.value });
        return;
    }
    for (const [index, raw] of held.value.entries()) {
        const at = `${key}[${index}]`;
        const read = readAs(mapShape, raw);
        if (read === null) {
            problems.push({
                key: at,
                where: 'entry',
                problem: { kind: 'record' },
                spec: entry,
                value: raw
            });
            continue;
        }
        const dropped = new Set<string>();
        let refused = false;
        for (const [name, spec] of Object.entries(entry.fields ?? {})) {
            if (read[name] === undefined && spec.empty !== undefined) continue;
            const problem = valueProblem(spec, read[name]);
            if (problem === null) continue;
            const kept = lenient.includes(name);
            problems.push({
                key: `${at}.${name}`,
                where: 'field',
                problem,
                spec,
                value: read[name],
                ...(kept ? {} : { row: true as const })
            });
            if (!kept) {
                refused = true;
                break;
            }
            dropped.add(name);
        }
        const row = Object.fromEntries(Object.entries(read).filter(([name]) => !dropped.has(name)));
        if (!refused) yield { at, row };
    }
}

/**
 * The entry of a key of `file` (behavior.yml unless the caller names another) in the merged map's
 * catalog; throws without one. A caller that already holds the catalog of `config` hands it in as
 * `catalog`, so the options are not read again; without it they are read here.
 */
export function settingEntry(
    config: Record<string, unknown>,
    key: string,
    file: string = BEHAVIOR,
    catalog: Catalog = catalogOf(config)
): CatalogEntry {
    const entries = byKey(catalog, file);
    const entry = entries === undefined ? undefined : byKey(entries, key);
    if (entry === undefined) throw noRule(key, file);
    return entry;
}

/**
 * A reader over the merged map, pushing what it finds wrong to `problems`. It reads the entries of
 * `file` in the options catalog, behavior.yml unless the caller names another: the `catalog` a
 * caller holds of `config`, else the one read here.
 */
export function settingReader(
    config: Record<string, unknown>,
    problems: SettingProblem[] = [],
    file: string = BEHAVIOR,
    catalog: Catalog = catalogOf(config)
): SettingReader {
    const entries = byKey(catalog, file);
    const entryOf = (key: string): CatalogEntry => {
        const entry = entries === undefined ? undefined : byKey(entries, key);
        if (entry === undefined) throw noRule(key, file);
        return entry;
    };
    /** The entry's default, which must read by the entry's own rule. */
    const defaultOf = (entry: CatalogEntry, key: string): unknown => {
        if (!Object.hasOwn(entry, 'default')) throw noRule(key, file);
        const wrong = valueProblem(entry, entry.default, listsOf(entry, config));
        if (wrong !== null) throw noRule(key, file);
        return entry.default;
    };
    const leaf = (key: string): unknown => {
        const entry = entryOf(key);
        const held = heldAt(config, key, problems);
        if (!held.present) return defaultOf(entry, key);
        const problem = valueProblem(entry, held.value, listsOf(entry, config));
        if (problem === null) return held.value;
        problems.push({ key, where: 'value', problem, spec: entry, value: held.value });
        return defaultOf(entry, key);
    };
    const family = (key: string): [string, unknown][] => {
        const entry = entryOf(key);
        const keySpec = entry.fields === undefined ? undefined : byKey(entry.fields, 'key');
        const valueSpec = entry.fields === undefined ? undefined : byKey(entry.fields, 'value');
        if (keySpec === undefined || valueSpec === undefined) throw noRule(key, file);
        const held = heldAt(config, key, problems);
        if (!held.present || held.value === null) return [];
        const map = readAs(mapShape, held.value);
        if (map === null) {
            problems.push({ key, where: 'family', value: held.value });
            return [];
        }
        const members: [string, unknown][] = [];
        for (const [name, value] of Object.entries(map)) {
            const wrongKey = valueProblem(keySpec, name);
            const wrongValue = wrongKey === null ? valueProblem(valueSpec, value) : null;
            const problem = wrongKey ?? wrongValue;
            if (problem === null) {
                members.push([name, value]);
                continue;
            }
            const spec = wrongKey === null ? valueSpec : keySpec;
            const refused = wrongKey === null ? value : name;
            problems.push({ key: `${key}.${name}`, where: 'entry', problem, spec, value: refused });
        }
        return members;
    };
    return {
        number: (key) => {
            const value = leaf(key);
            if (typeof value !== 'number') throw noRule(key, file);
            return value;
        },
        flag: (key) => {
            const value = leaf(key);
            if (typeof value !== 'boolean') throw noRule(key, file);
            return value;
        },
        text: (key) => {
            const value = leaf(key);
            if (typeof value !== 'string') throw noRule(key, file);
            return value;
        },
        strings: (key) => {
            const value = leaf(key);
            if (!Array.isArray(value) || !value.every((one) => typeof one === 'string')) {
                throw noRule(key, file);
            }
            return value;
        },
        family,
        place: (key) => {
            const value = leaf(key);
            if (value === '') return null;
            const form = placeForm(value);
            if (form === null) throw noRule(key, file);
            return form;
        }
    };
}
