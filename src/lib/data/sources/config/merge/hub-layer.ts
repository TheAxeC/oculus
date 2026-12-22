// Layer 1, data. The hub's settings file, `<hub>/.oculus/config.yml`, laid over Oculus's values:
// the keys of the hub list (data/shapes/hub-keys.ts), which describe the hub rather than the
// reader. A key of config/catalogs/vocab.yml is laid over Oculus's value by its shape
// (in-place.ts): a map by its words in Oculus's place, `categories` by its rows' `key`, and the
// lists whose order is their meaning whole, Oculus's list standing when a row is of the wrong kind
// or two rows name one key, save `focus_clusters`, which its reader takes row by row. A key of the
// hub's own `deck_order` that no row of the merged `categories:` holds is a finding and is not
// read. A word the hub's values no longer give, taken out with `<word>: null` or by a list replaced
// whole, also leaves every word list that names it, each option and each field of an option's rows
// the options catalog describes with a `from` naming that list: in Oculus's own values, a row left
// with no word stays, a board's one-word `tier` or `role` becomes an empty list and a Focus lane's
// `move_writes` loses the word; in a list or row the hub wrote, each such word is one finding
// naming the hub's file at the word's place there. The options' defaults lose the word the same
// way. The lists of service rows Oculus ships (`literature.sources`, `recover.sources`, `links`,
// `sign_in` and `connections.failures`, in-place.ts's `ROW_SHAPES`) are laid over Oculus's row by
// row, with the same findings as `categories`. Every other key replaces Oculus's value whole. A
// place the file writes (data/helpers/keys/place-keys.ts) names its workspace folder; one written
// as a text, which only Oculus's defaults write, is a finding and is not used.

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { findingText } from '../../../helpers/findings/finding-text.ts';
import { isMap } from '../../../helpers/guards.ts';
import { HUB_FILE } from '../../../helpers/hub-names.ts';
import { hubFileOf, hubKeys, primaryOnly } from '../../../shapes/hub-keys.ts';
import { issueText, shapeIssues } from '../../../shapes/shape-issues.ts';
import { readAs } from '../../../shapes/shapes.ts';
import { SOURCES, type Source } from '../../../shapes/catalog-files/words.ts';
import { configItems } from '../catalog/options.ts';
import {
    VOCAB_SHAPES,
    hubShapeOf,
    layInPlace,
    problemFinding,
    toldApart,
    wrongKindFinding,
    type InPlace
} from './in-place.ts';
import { categoriesOf } from '../../../shapes/boards/categories.ts';
import { LOCAL_NAME } from '../local.ts';
import { keysShape, notAMap, unparsed, type PendingFinding } from './text.ts';
import { setAt, valueAt } from './tree.ts';
import { checkedPlaces, placeIssueText } from '../../../helpers/keys/place-keys.ts';

/**
 * A value the hub's settings file holds for a key of Oculus's vocabulary or a list of its service
 * rows, laid over Oculus's by the key's shape (`hubShapeOf`), with the finding of each part that
 * cannot be applied, Oculus's entry standing for it; a value of the wrong kind, and a list replaced
 * whole two of whose rows name one key, leave Oculus's value whole, the second marked `refused` so
 * its rows are still read for their kind. Undefined for a key merged whole.
 */
function vocabValue(
    path: string,
    oculus: unknown,
    value: unknown,
    file: string,
    pending: PendingFinding[]
): { value: unknown; wrong?: true; refused?: true } | undefined {
    const shape = hubShapeOf(path);
    if (shape === undefined) return undefined;
    const laid = layInPlace(shape, oculus, value);
    if ('wrong' in laid) {
        pending.push(wrongKindFinding(file, path, path, laid.wrong));
        return { value: oculus, wrong: true };
    }
    for (const problem of laid.problems) {
        const key = shape.kind === 'map' ? `${path}.${problem.entry}` : path;
        pending.push(problemFinding(file, key, path, problem));
    }
    if (laid.problems.some((problem) => problem.kind === 'repeated_row')) {
        return { value: laid.value, wrong: true, refused: true };
    }
    return { value: laid.value };
}

/** The shape of a value the hub's file writes whole. */
const WHOLE_LIST: InPlace = { kind: 'whole' };

/** The lists of a word block that name words; its `flags` and `not_flags` name flags. */
const BLOCK_WORDS = ['words', 'not_words'] as const;

/** The words each source of the options catalog gives under the merged config `config`. */
function sourceWords(config: Record<string, unknown>): Map<Source, Set<string>> {
    const words = new Map<Source, Set<string>>();
    for (const source of SOURCES) {
        const items = configItems(source, config);
        if (items !== null) words.set(source, new Set(items));
    }
    return words;
}

/**
 * The words each source gave before the hub's values were laid and gives no longer: those the
 * hub's file takes out with `<word>: null`, and those a list it replaces whole leaves out.
 */
function gone(
    before: ReadonlyMap<Source, ReadonlySet<string>>,
    after: ReadonlyMap<Source, ReadonlySet<string>>
): Map<Source, Set<string>> {
    const out = new Map<Source, Set<string>>();
    for (const [source, words] of before) {
        const left = after.get(source);
        const lost = [...words].filter((word) => left?.has(word) !== true);
        if (lost.length > 0) out.set(source, new Set(lost));
    }
    return out;
}

/**
 * The sources a field of an options family names its words from, for the row `row`: its `from` as
 * one source, a list of them, or the source its row's `field` picks.
 */
function fieldSources(spec: unknown, row: Record<string, unknown>): Source[] {
    if (!isMap(spec)) return [];
    const from = spec.from;
    let named: unknown[] = [];
    if (typeof from === 'string') named = [from];
    else if (Array.isArray(from)) named = from;
    else if (isMap(from) && isMap(from.sources) && typeof from.field === 'string') {
        const picked = row[from.field];
        named = typeof picked === 'string' ? [from.sources[picked]] : [];
    }
    return SOURCES.filter((source) => named.includes(source));
}

/** Whether the spec `spec` takes a word or a list of words (`control: multi`). */
function takesList(spec: unknown): boolean {
    return isMap(spec) && spec.control === 'multi';
}

/**
 * A field's value without the words of `lost`: a list of words, a word block's word lists, and,
 * for a field that takes a word or a list (`list`), its one word, which leaves an empty list.
 */
function withoutWords(value: unknown, lost: ReadonlySet<string>, list = false): unknown {
    if (typeof value === 'string') return list && lost.has(value) ? [] : value;
    if (Array.isArray(value)) {
        return value.filter((word) => typeof word !== 'string' || !lost.has(word));
    }
    if (!isMap(value)) return value;
    const kept = { ...value };
    for (const list of BLOCK_WORDS) {
        if (Array.isArray(kept[list])) kept[list] = withoutWords(kept[list], lost);
    }
    return kept;
}

/** The words of `lost` that the spec `spec` names its words from for the row `row`. */
function lostOf(
    spec: unknown,
    row: Record<string, unknown>,
    lost: ReadonlyMap<Source, ReadonlySet<string>>
): Set<string> {
    return new Set(fieldSources(spec, row).flatMap((source) => [...(lost.get(source) ?? [])]));
}

/**
 * The fields of a row, by the option that holds the rows, whose record (`holds: record`) loses a
 * word the hub's values no longer give: a Focus lane's `move_writes`, so a lane of Oculus's whose
 * word is gone takes no move rather than a move its lane does not list. A collection's `ticker`
 * keeps its word, which the collections reader words as a category the hub's words do not hold.
 */
const WORD_RECORDS: ReadonlyMap<string, string> = new Map([['focus_lanes', 'move_writes']]);

/**
 * A Focus lane's `move_writes` (`WORD_RECORDS`) without the words of `lost` its fields name: a
 * field that takes one word and holds a lost word is left out of the record, and every other field
 * is taken as `fieldWithout` takes a row's.
 */
function recordWithout(
    fields: Record<string, unknown>,
    record: Record<string, unknown>,
    lost: ReadonlyMap<Source, ReadonlySet<string>>
): Record<string, unknown> {
    let kept = { ...record };
    for (const [name, spec] of Object.entries(fields)) {
        if (!Object.hasOwn(kept, name)) continue;
        const one = kept[name];
        if (typeof one === 'string' && !takesList(spec) && lostOf(spec, kept, lost).has(one)) {
            kept = Object.fromEntries(Object.entries(kept).filter(([key]) => key !== name));
        } else {
            kept[name] = fieldWithout(spec, kept, name, lost);
        }
    }
    return kept;
}

/**
 * The value of the field `field` of the row `row` without the words of `lost` its spec names: a
 * list of words or a word block when the spec has a `from`, and, for a field described as a map
 * of `key` to `value` (a board's word block, keyed by `words`, `not_words`, `flags` and
 * `not_flags`), each entry's list without the words the `value` spec names for that key.
 */
function fieldWithout(
    spec: unknown,
    row: Record<string, unknown>,
    field: string,
    lost: ReadonlyMap<Source, ReadonlySet<string>>
): unknown {
    const value = row[field];
    const gone = lostOf(spec, row, lost);
    if (gone.size > 0) return withoutWords(value, gone, takesList(spec));
    const inner = isMap(spec) && isMap(spec.fields) ? spec.fields.value : undefined;
    if (inner === undefined || !isMap(value)) return value;
    const entries = Object.entries(value).map(([key, words]) => {
        const named = lostOf(inner, { key, value: words }, lost);
        return [key, named.size > 0 ? withoutWords(words, named, takesList(inner)) : words];
    });
    return Object.fromEntries(entries);
}

/**
 * Whether the hub's file wrote the row `row` (named `name` in a map) of the value `written` it
 * holds for a key of the shape `shape`: a word of a map, or a row of a keyed list by its field.
 */
function hubWrote(shape: InPlace, written: unknown, name: string, row: unknown): boolean {
    if (written === undefined) return false;
    if (shape.kind === 'map') return isMap(written) && Object.hasOwn(written, name);
    if (shape.kind !== 'rows') return true;
    const field = shape.field;
    return (
        Array.isArray(written) &&
        written.some((one) => isMap(one) && isMap(row) && one[field] === row[field])
    );
}

/** The texts a value holds: itself, each item of a list, and those of each entry of a map. */
function textsOf(value: unknown): string[] {
    if (typeof value === 'string') return [value];
    if (Array.isArray(value)) return value.flatMap(textsOf);
    return isMap(value) ? Object.values(value).flatMap(textsOf) : [];
}

/**
 * Words a value of the hub's file lost, said at `key`, the place of that value in the hub's file:
 * one finding for each text `before` holds and `after` does not, said at the entry of a map that
 * holds it (`stages.words` of a word block).
 */
type Say = (key: string, before: unknown, after: unknown) => void;

/**
 * The place in the hub's file of the row at `index` of the list `value` the merged config holds
 * at `path`, or null for a row of Oculus's: every row of a list the hub's file wrote whole, and a
 * row of a keyed list the hub's file names by its field, at its index there.
 */
function rowPlace(
    path: string,
    shape: InPlace,
    written: unknown,
    row: unknown,
    index: number
): string | null {
    if (written === undefined || !Array.isArray(written)) return null;
    if (shape.kind !== 'rows') return `${path}[${index}]`;
    const field = shape.field;
    const at = written.findIndex((one) => isMap(one) && isMap(row) && one[field] === row[field]);
    return at < 0 ? null : `${path}[${at}]`;
}

/**
 * The value `value` an option `entry` at `path` describes without the words of `lost`, as
 * `dropRemovedWords` says. `written` is the hub's file's value at `path`, and `say`, when given,
 * words each word taken out of a list or a row the hub's file wrote, at its place there; without
 * `say` no part of the value is the hub's (Oculus's default of the option).
 */
function prunedValue(
    path: string,
    value: unknown,
    entry: Record<string, unknown>,
    written: unknown,
    lost: ReadonlyMap<Source, ReadonlySet<string>>,
    say: Say | null
): unknown {
    const shape = hubShapeOf(path) ?? WHOLE_LIST;
    const hub = say !== null && written !== undefined;
    const words = lostOf(entry, {}, lost);
    if (words.size > 0 && (Array.isArray(value) || typeof value === 'string')) {
        const next = withoutWords(value, words, takesList(entry));
        if (hub) say(path, value, next);
        return next;
    }
    const fields = isMap(entry.fields) ? entry.fields : {};
    const prune = (row: unknown, name: string, place: string | null): unknown => {
        if (!isMap(row)) {
            const spec = fields.value;
            if (spec === undefined) return row;
            const next = withoutWords(
                row,
                lostOf(spec, { key: name, value: row }, lost),
                takesList(spec)
            );
            if (place !== null) say?.(place, row, next);
            return next;
        }
        const kept = { ...row };
        for (const [field, spec] of Object.entries(fields)) {
            if (!Object.hasOwn(kept, field)) continue;
            const one = kept[field];
            const record = WORD_RECORDS.get(path) === field && isMap(spec) ? spec.fields : null;
            const next =
                isMap(record) && isMap(one)
                    ? recordWithout(record, one, lost)
                    : fieldWithout(spec, kept, field, lost);
            if (place !== null) say?.(`${place}.${field}`, kept[field], next);
            kept[field] = next;
        }
        return kept;
    };
    if (Array.isArray(value)) {
        return value.map((row, index) =>
            prune(row, '', hub ? rowPlace(path, shape, written, row, index) : null)
        );
    }
    if (!isMap(value)) return value;
    const rows = Object.entries(value).map(([name, row]) => {
        const place = hub && hubWrote(shape, written, name, row) ? `${path}.${name}` : null;
        return [name, prune(row, name, place)];
    });
    return Object.fromEntries(rows);
}

/**
 * The words a hub's values no longer give, taken out of every word list that names words of that
 * list: each option, and each field of an option's rows, that the options catalog (config/options/)
 * describes with a `from` naming the list, the vocabulary's own rows among them
 * (config/options/catalogs/vocab.yml). A field that takes a word or a list of words (`control:
 * multi`, a board's `tier` or `role`) and holds the one word taken out is left an empty list, a
 * field of a Focus lane's `move_writes` (`WORD_RECORDS`) that takes one word is taken out of the
 * record, and any other field that takes one word alone is left as it is. A row of Oculus's left
 * with no word stays with its other fields. A word taken out of a list or a row the hub's file
 * wrote is one finding naming the hub's file `file` and the word's place there, so no reader words
 * it again at the merged place. `hub` holds the values of the hub's file the merge applied. Each
 * option's `default` loses the words the same way, so the Settings view compares a value with
 * Oculus's as this hub reads it. The machine's own options (local.yml) hold no value of the merge
 * and are not read.
 */
function dropRemovedWords(
    config: Record<string, unknown>,
    hub: Record<string, unknown>,
    lost: ReadonlyMap<Source, ReadonlySet<string>>,
    file: string,
    pending: PendingFinding[]
): void {
    const say: Say = (key, before, after) => {
        if (isMap(before) && isMap(after)) {
            for (const [step, one] of Object.entries(before))
                say(`${key}.${step}`, one, after[step]);
            return;
        }
        const left = new Set(textsOf(after));
        for (const word of new Set(textsOf(before))) {
            if (left.has(word)) continue;
            pending.push({
                file,
                key,
                words: (catalog) => findingText(catalog, 'findings.config.hub_word_gone', key, word)
            });
        }
    };
    const options = isMap(config.options) ? config.options : {};
    const described: Record<string, unknown> = {};
    for (const [name, entries] of Object.entries(options)) {
        if (name === LOCAL_NAME || !isMap(entries)) {
            described[name] = entries;
            continue;
        }
        const kept: Record<string, unknown> = {};
        for (const [path, entry] of Object.entries(entries)) {
            kept[path] = entry;
            if (!isMap(entry)) continue;
            const value = valueAt(config, path);
            if (value !== undefined) {
                setAt(config, path, prunedValue(path, value, entry, valueAt(hub, path), lost, say));
            }
            if (Object.hasOwn(entry, 'default')) {
                const shipped = prunedValue(path, entry.default, entry, undefined, lost, null);
                kept[path] = { ...entry, default: shipped };
            }
        }
        described[name] = kept;
    }
    config.options = described;
}

/** The key of the order a deck places the categories in. */
const DECK_ORDER = 'deck_order';

/**
 * The hub's own `deck_order` held to the rows of `categories:` in `config`, with the hub's own
 * values laid in: a key no row holds is a finding naming the hub's file and the key's place in the
 * list (`deck_order.1`), and is taken out of the list.
 */
function orderNamingRows(
    order: unknown,
    config: Record<string, unknown>,
    file: string,
    pending: PendingFinding[]
): unknown[] {
    const keys = new Set(categoriesOf(config).map((category) => category.key));
    const listed = Array.isArray(order) ? order : [];
    return listed.filter((key, index) => {
        if (typeof key !== 'string' || keys.has(key)) return true;
        const at = `${DECK_ORDER}.${index}`;
        pending.push({
            file,
            key: at,
            words: (catalog) => findingText(catalog, 'findings.config.deck_order_unknown', at, key)
        });
        return false;
    });
}

/**
 * The hub's settings file, read after Oculus's config. A value the file holds at a path of the hub
 * list is laid over Oculus's value at that path: a key of the vocabulary by its shape, any other
 * key whole. A map is walked only while its path is a strict prefix of a listed path, so
 * `slurm: { resource: x, poll_min: 3 }` applies `slurm.resource` and names `slurm.poll_min`. A key
 * outside the list is a finding that names the hub's file and the key, and nothing of it is
 * applied; a file that is empty, is no map or does not parse (a key twice included) is a finding
 * and Oculus's values stand. The file is not required, and a hub without it adds nothing. The
 * merged values are checked against the shape of Oculus's file their key belongs to, and a list of
 * the vocabulary replaced whole holding a row that shape refuses is not applied, Oculus's list
 * standing, save `focus_clusters`, which its reader takes row by row. A key of the hub's own
 * `deck_order` that no row of the merged `categories:` holds is taken out once the hub's values are
 * laid in, with a finding. `from` names the hub's file for every key it set, and for a map of the
 * vocabulary, Oculus's file for each of Oculus's words the merged map holds and the hub did not
 * write. `text` is the file's text to read instead of the disk, null for the file removed. `other`
 * is the hub's key when it is not the workspace's primary: a key the primary hub alone is read for
 * (`primaryOnly`) is then a finding naming the hub, its file and the key, and is not applied.
 */
export function mergeHub(
    hub: string,
    text: string | null | undefined,
    config: Record<string, unknown>,
    from: Record<string, string>,
    pending: PendingFinding[],
    other?: string
): void {
    const file = join(hub, HUB_FILE);
    const listed = hubKeys();
    let parsed: unknown;
    if (text === null) return;
    try {
        parsed = parse(text ?? readFileSync(file, 'utf8'));
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') return;
        pending.push(unparsed(file, error));
        return;
    }
    const top = readAs(keysShape, parsed);
    if (top === null) {
        pending.push(notAMap(file));
        return;
    }
    const written: Record<string, unknown> = {};
    const walk = (node: Record<string, unknown>, prefix: string): void => {
        for (const [key, value] of Object.entries(node)) {
            const path = prefix === '' ? key : `${prefix}.${key}`;
            if (listed.includes(path) && other !== undefined && primaryOnly(path)) {
                pending.push({
                    file,
                    key: path,
                    words: (catalog) =>
                        findingText(catalog, 'findings.config.hub_key_primary', path)
                });
            } else if (listed.includes(path)) {
                setAt(written, path, value);
            } else if (listed.some((one) => one.startsWith(`${path}.`))) {
                if (isMap(value)) walk(value, path);
                else {
                    pending.push({
                        file,
                        key: path,
                        words: (catalog) =>
                            findingText(catalog, 'findings.config.hub_key_not_map', path)
                    });
                }
            } else {
                pending.push({
                    file,
                    key: path,
                    words: (catalog) =>
                        findingText(catalog, 'findings.config.hub_key_unknown', path)
                });
            }
        }
    };
    walk(top, '');
    const applied: Record<string, unknown> = {};
    const hubValues: Record<string, unknown> = {};
    const refused: Record<string, unknown> = {};
    for (const path of listed) {
        const checked = checkedPlaces(path, valueAt(written, path));
        for (const issue of checked.issues) {
            pending.push({
                file,
                key: issue.key,
                words: (catalog) => placeIssueText(catalog, issue)
            });
        }
        const value = checked.value;
        if (value === undefined) continue;
        const oculus = valueAt(config, path);
        const laid = vocabValue(path, oculus, value, file, pending) ?? { value };
        setAt(applied, path, laid.value);
        if (laid.wrong === undefined) setAt(hubValues, path, value);
        if (laid.refused !== undefined) setAt(refused, path, value);
    }
    const files = [...new Set(listed.map((key) => hubFileOf(key) ?? ''))];
    for (const name of files) {
        const own: Record<string, unknown> = {};
        for (const key of listed.filter((one) => hubFileOf(one) === name)) {
            const head = key.split('.')[0];
            if (head in refused) own[head] = refused[head];
            else if (head in applied) own[head] = applied[head];
        }
        for (const issue of shapeIssues(name, own)) {
            pending.push({ file, key: issue.key, words: (catalog) => issueText(catalog, issue) });
            const head = issue.key.split('.')[0];
            if (!Object.hasOwn(VOCAB_SHAPES, head) || !Object.hasOwn(hubValues, head)) continue;
            if (!toldApart(VOCAB_SHAPES[head])) continue;
            applied[head] = valueAt(config, head);
            Reflect.deleteProperty(hubValues, head);
        }
    }
    const before = sourceWords(config);
    for (const path of listed) {
        const value = valueAt(applied, path);
        if (value === undefined) continue;
        const earlier = Object.hasOwn(from, path) ? from[path] : undefined;
        const oculus = valueAt(config, path);
        setAt(config, path, value);
        from[path] = HUB_FILE;
        if (!Object.hasOwn(VOCAB_SHAPES, path) || !isMap(value) || !isMap(oculus)) continue;
        const own = valueAt(hubValues, path);
        for (const word of Object.keys(value)) {
            const kept = !isMap(own) || !Object.hasOwn(own, word);
            if (kept && earlier !== undefined) from[`${path}.${word}`] = earlier;
        }
    }
    const lost = gone(before, sourceWords(config));
    if (lost.size > 0) dropRemovedWords(config, hubValues, lost, file, pending);
    if (Object.hasOwn(hubValues, DECK_ORDER)) {
        config[DECK_ORDER] = orderNamingRows(config[DECK_ORDER], config, file, pending);
    }
}
