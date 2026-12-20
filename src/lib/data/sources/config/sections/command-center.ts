// Layer 1, data. The `command_center` map of config/defaults/layout.yml: the lines of three groups
// of the Focus board's command center, each group's list in drawing order. Needs attention and At a
// glance name views, each drawing the lines its view's registration hands the board; To fix names
// kinds of the audit's open findings, each kind the catalog keys of the findings it stands for
// (`FIX_KINDS`). The words Needs attention and At a glance may hold are the options of the group's
// field in config/options/layout.yml, so the vocabulary is written in config once and nothing in
// code orders the lines.
//
// The page reads the groups through `commandCenter` (views/boards/focus/CommandCenter.svelte) and
// the config check words what is wrong with the map through `commandCenterFindings`, both from the
// one reading, so the two read the map one way. A word that names no line of its group and a word
// named twice (across Needs attention and At a glance, which both draw views) are findings and are
// passed over, the rest drawn once each; a group that is no list is a finding and draws oculus's
// list, the entry's default; a group name that is none of the three is a finding and is not read;
// a value that is no map is a finding and every group draws oculus's list. A group the map leaves
// out draws no line. The key is a workspace key: a workspace file's `settings:` sets the map whole
// (its options entry is a record of the three groups, which merge/workspace-layer.ts `familyKind`
// lays over oculus's whole), so a group the file leaves out draws no line, and a hub's
// `.oculus/config.yml` that sets it gets the unknown-key finding.

import { findingText, type TextCatalog } from '../../../helpers/findings/finding-text.ts';
import { isMap } from '../../../helpers/guards.ts';
import type { Finding } from '../../../model/index.ts';
import { catalogOf, type CatalogEntry } from '../catalog/options.ts';

/** The top-level key of config/defaults/layout.yml the groups live under. */
export const COMMAND_CENTER = 'command_center';

/** The three groups, in the order the command center draws them. */
const COMMAND_GROUPS = ['needs_attention', 'to_fix', 'at_a_glance'] as const;

/** One of the three groups. */
type CommandGroup = (typeof COMMAND_GROUPS)[number];

/**
 * The kinds of To fix, each by whether a finding's catalog key is of it: a deposit behind its code
 * folder, a reproduced run whose commit is not the deposit's, and a finding of the website's CV
 * check, an entry the CV leaves out.
 */
export const FIX_KINDS: Readonly<Record<string, (key: string) => boolean>> = {
    deposit_behind: (key) => key === 'audit.msg_deposit_behind',
    reproduction_behind: (key) => key.startsWith('audit.msg_reproduction_'),
    cv_left_out: (key) => key.startsWith('audit.msg_cv_')
};

/** What is wrong with one word of a group: one it may not hold, or one named again. */
type WordProblem = { group: CommandGroup; word: string };

/**
 * The groups as the map gives them, each list of words in drawing order, each word once; and what
 * is wrong with the map: `notMap`, a value that is no map; `notList`, each group that is no list;
 * `strange`, each group name that is none of the three; `unknown`, each word that names no line of
 * its group; `twice`, each word named again after its first place.
 */
export type CommandCenter = {
    groups: Record<CommandGroup, string[]>;
    notMap: boolean;
    notList: CommandGroup[];
    strange: string[];
    unknown: WordProblem[];
    twice: WordProblem[];
};

/** The entry of the options catalog that describes the map. */
function entryOf(config: Record<string, unknown>): CatalogEntry | undefined {
    const catalog = catalogOf(config);
    const entries = Object.hasOwn(catalog, 'layout.yml') ? catalog['layout.yml'] : {};
    return Object.hasOwn(entries, COMMAND_CENTER) ? entries[COMMAND_CENTER] : undefined;
}

/** The words a group may hold: the fix kinds for To fix, the options of its field for the rest. */
function wordsOf(entry: CatalogEntry | undefined, group: CommandGroup): readonly string[] {
    if (group === 'to_fix') return Object.keys(FIX_KINDS);
    const fields = entry?.fields ?? {};
    return Object.hasOwn(fields, group) ? (fields[group].options ?? []) : [];
}

/** oculus's list of one group, the entry's default; none when the default holds none. */
function shippedOf(entry: CatalogEntry | undefined, group: CommandGroup): unknown[] {
    const shipped = entry?.default;
    const list = isMap(shipped) ? shipped[group] : undefined;
    return Array.isArray(list) ? list : [];
}

/** Whether a name is one of the three groups. */
function isGroup(name: string): name is CommandGroup {
    return (COMMAND_GROUPS as readonly string[]).includes(name);
}

/** The command center's groups and what is wrong with the map, read from the merged config. */
export function commandCenter(config: Record<string, unknown>): CommandCenter {
    const entry = entryOf(config);
    const held = config[COMMAND_CENTER];
    const read: CommandCenter = {
        groups: { needs_attention: [], to_fix: [], at_a_glance: [] },
        notMap: held !== undefined && !isMap(held),
        notList: [],
        strange: [],
        unknown: [],
        twice: []
    };
    const value: Record<string, unknown> = isMap(held)
        ? held
        : Object.fromEntries(COMMAND_GROUPS.map((group) => [group, shippedOf(entry, group)]));
    read.strange = Object.keys(value).filter((name) => !isGroup(name));
    const views = new Set<string>();
    for (const group of COMMAND_GROUPS) {
        if (!Object.hasOwn(value, group)) continue;
        const given = value[group];
        const listed = Array.isArray(given);
        if (!listed) read.notList.push(group);
        const words: unknown[] = listed ? given : shippedOf(entry, group);
        const known = wordsOf(entry, group);
        const seen = group === 'to_fix' ? new Set<string>() : views;
        for (const word of words) {
            if (typeof word !== 'string' || !known.includes(word)) {
                if (listed) read.unknown.push({ group, word: String(word) });
            } else if (seen.has(word)) {
                if (listed) read.twice.push({ group, word });
            } else {
                seen.add(word);
                read.groups[group].push(word);
            }
        }
    }
    return read;
}

/**
 * One finding for each problem `commandCenter` reads in the map, each naming the file the map was
 * read from and saying what is drawn in its place.
 */
export function commandCenterFindings(
    config: Record<string, unknown>,
    file: string,
    catalog: TextCatalog
): Finding[] {
    const read = commandCenter(config);
    const note = (key: string, message: string): Finding => ({ file, key, message });
    const at = (group: string): string => `${COMMAND_CENTER}.${group}`;
    if (read.notMap) {
        return [note(COMMAND_CENTER, findingText(catalog, 'findings.config.command_center_map'))];
    }
    return [
        ...read.strange.map((name) =>
            note(at(name), findingText(catalog, 'findings.config.command_center_group', at(name)))
        ),
        ...read.notList.map((group) =>
            note(at(group), findingText(catalog, 'findings.config.command_center_list', at(group)))
        ),
        ...read.unknown.map(({ group, word }) =>
            note(
                at(group),
                findingText(catalog, 'findings.config.command_center_unknown', at(group), word)
            )
        ),
        ...read.twice.map(({ group, word }) =>
            note(
                at(group),
                findingText(catalog, 'findings.config.command_center_twice', at(group), word)
            )
        )
    ];
}
