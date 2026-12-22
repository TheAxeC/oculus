// Layer 2, server. The reader of a hub's `audit:` setting, the conventions the audit holds the
// hub's projects to: the files a project must hold (`required_files`), the headings a file must
// hold while a manifest key has a value (`required_sections`) and the folders a project at a stage
// is kept under (`stage_folders`). Each is off unless the hub sets it. The switch
// `deposit_freshness`, whether the deposit check and the reproduction check of
// server/git/deposit/compare/ run over the hub's projects, is the hub's value when it sets one and
// otherwise the value of the merged configuration, which config/defaults/behavior.yml ships as
// true, so the default lives in that file and nowhere here. The setting's three single values, the
// open markers (`markers`), the mark of a result that is not final (`provisional_mark`) and the
// folders the audit's events leave out (`skip_folders`), are read with the hub's layout
// (`hubLayout`, data/sources/config/settings/hub-rows.ts), whose reader names a value the options
// refuse.
//
// The value is read from the hub's own `.oculus/config.yml`, where the setting lives: the merge of
// the hub's file (data/sources/config/merge/hub-layer.ts) applies only the keys of the hub list, so
// a key of `audit:` the setting does not take never reaches the merged configuration, and the audit
// is to name it. The keys the hub list holds are read the same in both. Every part that is not of
// its shape is a problem named by its dotted key down to the field (`audit.required_files.0.file`):
// that part is off and the rest of the setting runs. The audit words each problem as a finding of
// the hub (projects.ts), so a hub other than the primary, whose settings no reader of the config
// channel checks, is covered.

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { z } from 'zod';
import { isMap } from '../../../data/helpers/guards.ts';
import { folderOf, HUB_FILE } from '../../../data/helpers/hub-names.ts';
import { hubRelative, placeForm, type PlacesIn } from '../../../data/helpers/keys/setting-place.ts';
import type { WordBlock } from '../../../data/shapes/boards/words.ts';
import { wordBlock } from '../../../data/shapes/catalog-files/vocab.ts';
import { engineDir, loadConfig } from '../../../data/sources/config.ts';

/**
 * A row of `required_files`: the file, and the stage, tier, project folder and hub folders it
 * needs.
 */
type RequiredFile = {
    file: string;
    stages?: WordBlock;
    tiers?: WordBlock;
    folder?: string;
    folders?: string[];
};

/** A row of `required_sections`: the file, the heading it holds, the manifest key asking for it. */
type RequiredSection = { file: string; heading: string; key: string; folders?: string[] };

/** A row of `stage_folders`: the stages, and the hub folders a project at them lies under. */
type StageFolders = { stages: WordBlock; folders: string[] };

/** A hub's `audit:` as read: the rows of each part that are of their shape, and the problems. */
export type AuditSetting = {
    requiredFiles: RequiredFile[];
    requiredSections: RequiredSection[];
    stageFolders: StageFolders[];
    /**
     * `deposit_freshness`: whether the deposit check and the reproduction check run over the hub's
     * projects and say what they found (server/git/deposit/compare/). The hub's boolean when it
     * sets one; otherwise, a value that is no boolean (a problem) included, the merged
     * configuration's `audit.deposit_freshness`, which config/defaults/behavior.yml ships as true.
     */
    depositFreshness: boolean;
    /** The dotted key of every part of `audit:` that is not of its shape, in the file's order. */
    problems: string[];
};

/**
 * The setting of a hub that names none of the checks, made anew for each caller, the deposit
 * checks at their shipped value `shipped`.
 */
function noSetting(shipped: boolean): AuditSetting {
    return {
        requiredFiles: [],
        requiredSections: [],
        stageFolders: [],
        depositFreshness: shipped,
        problems: []
    };
}

/** The part `audit:` takes as a switch, at the configuration's value unless the hub sets it. */
const FRESHNESS = 'deposit_freshness';

/** The key the setting is written under in the hub's settings file. */
const AUDIT = 'audit';

/** The value of `audit.deposit_freshness` in the configuration `config`, as it is written. */
function freshnessIn(config: Readonly<Record<string, unknown>>): unknown {
    const audit = config[AUDIT];
    return isMap(audit) ? audit[FRESHNESS] : undefined;
}

/**
 * Whether the deposit checks run over a hub whose own settings file sets no boolean for them: the
 * value of `audit.deposit_freshness` in the hub's merged configuration `config`, which is
 * config/defaults/behavior.yml's, since the key is a setting of the hub that a workspace's
 * `settings:` cannot set. A hub that sets a value that is no boolean has that value in its merged
 * configuration; it is then the value of Oculus's own configuration, read again without the hub's
 * file. Only the boolean true turns them on.
 */
function shippedFreshness(config: Readonly<Record<string, unknown>>): boolean {
    const merged = freshnessIn(config);
    if (typeof merged === 'boolean') return merged;
    return freshnessIn(loadConfig(engineDir()).config) === true;
}

/** The parts `audit:` takes as rows, each read here. */
const PARTS = ['required_files', 'required_sections', 'stage_folders'];

/**
 * The parts `audit:` takes as one value each: the markers, the provisional mark and the folders the
 * audit's events leave out. They are read, and a value the options refuse is named, by the hub's
 * layout (`hubLayout`, data/sources/config/settings/hub-rows.ts), so this reader only takes them
 * as parts.
 */
const VALUES = ['markers', 'provisional_mark', 'skip_folders'];

/** A text with a character in it. */
const filledShape = z.string().min(1);

/**
 * A list of folders, each a place of the workspace with its `root` (data/helpers/keys/
 * setting-place.ts), read as a path against the hub's folder (`hubRelative`) as the scan writes a
 * folder: no leading `./`, no trailing `/`. A folder with no `root`, a `root` naming no folder of
 * `where` and a path leaving its folder make the list not of its shape.
 */
function foldersShape(where: PlacesIn | undefined): z.ZodType<string[]> {
    return z.array(z.unknown()).transform((all, context) => {
        const read = all.map((one) =>
            placeForm(one)?.root === undefined ? null : hubRelative(one, where)
        );
        if (read.some((one) => one === null || one === '')) {
            context.addIssue({ code: 'custom', message: 'place' });
            return z.NEVER;
        }
        return read.map((one) => folderOf(one ?? ''));
    });
}

/** The fields of a row, as one row of a part reads them. */
type Fields = Record<string, z.ZodType>;

/**
 * The rows of one part, each kept only when every field it holds is of its shape and it holds the
 * fields it needs; every field that is not, and every field the part does not take, is a problem
 * of its own.
 */
function rowsOf(
    value: unknown,
    at: string,
    fields: Fields,
    needed: readonly string[],
    problems: string[]
): Record<string, unknown>[] {
    if (!Array.isArray(value)) {
        problems.push(at);
        return [];
    }
    const kept: Record<string, unknown>[] = [];
    value.forEach((row: unknown, index) => {
        const place = `${at}.${index}`;
        if (!isMap(row)) {
            problems.push(place);
            return;
        }
        const read: Record<string, unknown> = {};
        let whole = true;
        for (const [name, held] of Object.entries(row)) {
            const shape = Object.hasOwn(fields, name) ? fields[name] : undefined;
            const parsed = shape?.safeParse(held);
            if (parsed?.success === true) read[name] = parsed.data;
            else {
                problems.push(`${place}.${name}`);
                whole = false;
            }
        }
        for (const name of needed) {
            if (Object.hasOwn(row, name)) continue;
            problems.push(`${place}.${name}`);
            whole = false;
        }
        if (whole) kept.push(read);
    });
    return kept;
}

/**
 * A word block of the tiers: `words` and `not_words`. `FLAG_SOURCES` names no list of flags for
 * `tiers`, so the form offers no flag on such a block and the config check refuses one
 * (schemas/options.ts), and a block naming flags is not of this shape.
 */
const tiersBlock = wordBlock.omit({ flags: true, not_flags: true });

/** The fields of a row of `required_files`, its folders read in `where`. */
const fileFields = (where: PlacesIn | undefined): Fields => ({
    file: filledShape,
    stages: wordBlock,
    tiers: tiersBlock,
    folder: filledShape.transform(folderOf),
    folders: foldersShape(where)
});

/** The fields of a row of `required_sections`, its folders read in `where`. */
const sectionFields = (where: PlacesIn | undefined): Fields => ({
    file: filledShape,
    heading: filledShape,
    key: filledShape,
    folders: foldersShape(where)
});

/** The fields of a row of `stage_folders`, its folders read in `where`. */
const stageFields = (where: PlacesIn | undefined): Fields => ({
    stages: wordBlock,
    folders: foldersShape(where)
});

/**
 * A hub's `audit:` value read into its checks, each part not of its shape named and left off, the
 * deposit checks at `shipped` when the hub does not set them, the rows' folders read in `where`.
 */
function auditSetting(value: unknown, shipped: boolean, where: PlacesIn | undefined): AuditSetting {
    if (value === undefined) return noSetting(shipped);
    const problems: string[] = [];
    if (!isMap(value)) return { ...noSetting(shipped), problems: [AUDIT] };
    for (const key of Object.keys(value)) {
        if (!PARTS.includes(key) && !VALUES.includes(key) && key !== FRESHNESS) {
            problems.push(`${AUDIT}.${key}`);
        }
    }
    const freshness = Object.hasOwn(value, FRESHNESS) ? value[FRESHNESS] : shipped;
    if (typeof freshness !== 'boolean') problems.push(`${AUDIT}.${FRESHNESS}`);
    const part = <T>(key: string, fields: Fields, needed: string[]): T[] =>
        Object.hasOwn(value, key)
            ? (rowsOf(value[key], `${AUDIT}.${key}`, fields, needed, problems) as T[])
            : [];
    const requiredFiles = part<RequiredFile>('required_files', fileFields(where), ['file']);
    const requiredSections = part<RequiredSection>('required_sections', sectionFields(where), [
        'file',
        'heading',
        'key'
    ]);
    const stageFolders = part<StageFolders>('stage_folders', stageFields(where), [
        'stages',
        'folders'
    ]);
    const depositFreshness = typeof freshness === 'boolean' ? freshness : shipped;
    return { requiredFiles, requiredSections, stageFolders, depositFreshness, problems };
}

/**
 * The `audit:` value of the hub's own settings file, undefined when the file is not there, does not
 * parse, is no map or sets none; the merge of the file reports a file that does not read.
 */
function hubAuditValue(hub: string): unknown {
    let parsed: unknown;
    try {
        parsed = parse(readFileSync(join(hub, HUB_FILE), 'utf8'));
    } catch {
        return undefined;
    }
    return isMap(parsed) && Object.hasOwn(parsed, AUDIT) ? parsed[AUDIT] : undefined;
}

/**
 * The setting of a hub, read from its own settings file, with the deposit checks at the value of
 * the hub's merged configuration `config` when the file does not set them; the folders its rows
 * name are read against the workspace's folders `folders`, none when not given.
 */
export function hubAuditSetting(
    hub: string,
    config: Readonly<Record<string, unknown>>,
    folders: readonly { key: string; dir: string }[] = []
): AuditSetting {
    return auditSetting(hubAuditValue(hub), shippedFreshness(config), { hub, folders });
}
