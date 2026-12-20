// Layer 2, server. The places that name a workspace folder by its name, rewritten when the folder
// is renamed: every `{ root, path }` whose `root:` is the old name, in every hub's settings file
// (`.oculus/config.yml`) and under the `settings:` key of the open workspace file, takes the new
// name in the same Save as the rename, so no place is left naming a folder the workspace no longer
// has. A rename taken back runs the same rewrite the other way.
//
// Each file is edited over its bytes: only the text of each such `root:` value changes, every other
// byte is kept, and the result is read back and compared with the original read with those roots
// renamed before it is written. A file that does not parse, or whose rewrite would read as anything
// else, is left as it is.

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { isMap as isYamlMap, isScalar, parse, parseDocument, visit } from 'yaml';
import { HUB_FILE } from '../../../../../data/helpers/hub-names.ts';
import { isMap } from '../../../../../data/helpers/guards.ts';
import { writeTextAtomic } from '../../../../core/json.ts';
import { scalarText } from '../../../../files/workspace/folders.ts';
import type { OpenWorkspace } from '../../../../files/workspace/open.ts';

/** The top-level key of a workspace file that holds its settings. */
const SETTINGS = 'settings';

/** A file the rewrite wrote, with the text it held before. */
export type Rewritten = { file: string; before: string };

/** Whether a value is a place: a map of exactly `root` and `path`. */
function isPlace(value: unknown): value is { root: unknown; path: unknown } {
    if (!isMap(value)) return false;
    const keys = Object.keys(value).sort();
    return keys.length === 2 && keys[0] === 'path' && keys[1] === 'root';
}

/** A value with each place whose root is `from` naming `to`, everything else as it is. */
function renamedValue(value: unknown, from: string, to: string): unknown {
    if (Array.isArray(value)) return value.map((one) => renamedValue(one, from, to));
    if (!isMap(value)) return value;
    if (isPlace(value) && value.root === from) return { ...value, root: to };
    return Object.fromEntries(
        Object.entries(value).map(([key, one]) => [key, renamedValue(one, from, to)])
    );
}

/**
 * The text with every place's `root:` that is `from` written as `to`, inside the top-level key
 * `within` when it is given, else in the whole text; null when the text does not parse or holds
 * no such root.
 */
function renamedRoots(source: string, from: string, to: string, within?: string): string | null {
    const doc = parseDocument(source);
    if (doc.errors.length > 0) return null;
    const top = doc.contents;
    const start = within === undefined ? top : isYamlMap(top) ? top.get(within, true) : null;
    if (start === null || start === undefined) return null;
    const spans: [number, number][] = [];
    visit(start, {
        Map(_key, node) {
            const held: unknown = node.toJSON();
            if (!isPlace(held) || held.root !== from) return;
            const pair = node.items.find((one) => isScalar(one.key) && one.key.value === 'root');
            const range = isScalar(pair?.value) ? pair.value.range : null;
            if (range !== null && range !== undefined) spans.push([range[0], range[1]]);
        }
    });
    if (spans.length === 0) return null;
    let edited = source;
    for (const [begin, end] of spans.sort((a, b) => b[0] - a[0])) {
        edited = edited.slice(0, begin) + scalarText(to) + edited.slice(end);
    }
    const read = (text: string): unknown => {
        try {
            return parse(text) as unknown;
        } catch {
            return undefined;
        }
    };
    const was = read(source);
    const wanted =
        within === undefined
            ? renamedValue(was, from, to)
            : isMap(was)
              ? { ...was, [within]: renamedValue(was[within], from, to) }
              : was;
    return isDeepStrictEqual(read(edited), wanted) ? edited : null;
}

/** Rewrite one file's roots, and say what it held before when it wrote. */
function rewrite(file: string, from: string, to: string, within?: string): Rewritten | null {
    let before: string;
    try {
        before = readFileSync(file, 'utf8');
    } catch {
        return null;
    }
    const edited = renamedRoots(before, from, to, within);
    if (edited === null || edited === before) return null;
    writeTextAtomic(file, edited);
    return { file, before };
}

/**
 * Rename the root `from` to `to` in every hub's settings file of the open workspace and in its
 * workspace file's `settings:`; the files written, each with the text it held before.
 */
export function renameRootsIn(open: OpenWorkspace, from: string, to: string): Rewritten[] {
    const hubs = open.hubs.map((one) => rewrite(join(one.dir, HUB_FILE), from, to));
    const own = open.file === null ? null : rewrite(open.file, from, to, SETTINGS);
    return [...hubs, own].flatMap((one) => (one === null ? [] : [one]));
}

/** Put back the files a rewrite wrote, for a Save refused after it. */
export function putBackRoots(written: readonly Rewritten[]): void {
    for (const one of written) writeTextAtomic(one.file, one.before);
}
