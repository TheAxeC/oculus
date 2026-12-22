// Layer 1, data. The status bar's items by their ids, in the order the bar draws them, and the
// `status_groups` list of config/defaults/behavior.yml that gathers some of them into one item
// each: a group's name, the glyph its item draws, and its members, the ids of the items it stands
// for, in the order its menu lists them. The ids live here, beside the list that names them, so the
// config check and the bar read one list; the shell draws them (shell/status/).
//
// The page reads the groups through `statusGroups` and the config check words what is wrong with
// the list through `statusGroupsFindings`, both from the one reading. A wrong entry is a finding
// naming `status_groups` and the entry, and the rest of the list is drawn: an entry that is no map,
// or whose name is empty or missing, is passed over; a group named as an earlier one is passed
// over; a group with no members is passed over; a member that is no item of the bar (an app's item
// among them) or that the group names again is left out of it; a member an earlier group holds
// stays with that group; a glyph the glyph catalog does not hold leaves the group's item with no
// glyph. A value that is no list is a finding and the shipped groups are drawn, the entry's
// default. The empty list draws every item in its own place. The key is a workspace key: a
// workspace file's `settings:` sets the list whole (its options entry is a family with no `key:`
// field, which merge/workspace-layer.ts `familyKind` lays over Oculus's whole), and a hub's
// `.oculus/config.yml` that sets it gets the unknown-key finding.

import { findingText, type TextCatalog } from '../../../helpers/findings/finding-text.ts';
import { isMap } from '../../../helpers/guards.ts';
import type { Finding } from '../../../model/index.ts';
import { catalogOf } from '../catalog/options.ts';
import { glyphNames } from '../rail.ts';

/** The top-level key of config/defaults/behavior.yml the groups live under. */
export const STATUS_GROUPS = 'status_groups';

/** The left group of the bar, in the order it is drawn. */
export const LEFT_ITEMS = [
    'repository',
    'branch',
    'sync',
    'problems',
    'findings',
    'debug',
    'host',
    'hpc',
    'usage',
    'server',
    'latex'
] as const;

/** The right group of the bar, in the order it is drawn, the bell against the window's edge. */
const RIGHT_ITEMS = [
    'blame',
    'caret',
    'indent',
    'encoding',
    'line_ending',
    'language_server',
    'interpreter',
    'compile_database',
    'svelte_config',
    'linter',
    'language',
    'sessions',
    'unsaved',
    'bell'
] as const;

/** One item's id, which is its `data-status` and what a hidden one is kept under. */
export type StatusItem = (typeof LEFT_ITEMS)[number] | (typeof RIGHT_ITEMS)[number];

/** Every item, the left group first: the bar's order. */
export const STATUS_ITEMS: readonly StatusItem[] = [...LEFT_ITEMS, ...RIGHT_ITEMS];

/** Whether an id is one of the bar's own items. */
function isStatusItem(id: string): id is StatusItem {
    return (STATUS_ITEMS as readonly string[]).includes(id);
}

/** One group as the bar draws it: its name, its item's glyph (empty for none), its members. */
export type StatusGroup = { name: string; glyph: string; members: StatusItem[] };

/**
 * What is wrong with the list: a value that is no list; an entry, by its place counted from 1, that
 * is no map or has no name; a group named again, one with no members; a member of a group that is
 * no item, that the group names again or that an earlier group holds; a glyph the catalog lacks.
 */
type GroupProblem =
    | { kind: 'list' }
    | { kind: 'entry' | 'name'; at: number }
    | { kind: 'same' | 'empty'; name: string }
    | { kind: 'member' | 'twice'; name: string; member: string }
    | { kind: 'taken'; name: string; member: string; first: string }
    | { kind: 'glyph'; name: string; glyph: string };

/** The groups the list gives, in its order, and what is wrong with it. */
export type StatusGroups = { groups: StatusGroup[]; problems: GroupProblem[] };

/** The shipped list, the default of the setting's options entry; none when it holds none. */
function shippedOf(config: Record<string, unknown>): unknown[] {
    const catalog = catalogOf(config);
    const entries = Object.hasOwn(catalog, 'behavior.yml') ? catalog['behavior.yml'] : {};
    const shipped = Object.hasOwn(entries, STATUS_GROUPS)
        ? entries[STATUS_GROUPS].default
        : undefined;
    return Array.isArray(shipped) ? shipped : [];
}

/** A value of the list as a finding words it: a text as itself, anything else as its JSON. */
function worded(value: unknown): string {
    return typeof value === 'string' ? value : JSON.stringify(value);
}

/** The members of one group as it gives them, each problem of them added to `problems`. */
function membersOf(
    name: string,
    given: unknown,
    holder: Map<string, string>,
    problems: GroupProblem[]
): StatusItem[] {
    const members: StatusItem[] = [];
    for (const member of Array.isArray(given) ? given : []) {
        const word = worded(member);
        const first = holder.get(word);
        if (typeof member !== 'string' || !isStatusItem(member)) {
            problems.push({ kind: 'member', name, member: word });
        } else if (members.includes(member)) {
            problems.push({ kind: 'twice', name, member });
        } else if (first !== undefined) {
            problems.push({ kind: 'taken', name, member, first });
        } else {
            members.push(member);
        }
    }
    return members;
}

/** The groups of the status bar and what is wrong with the list, read from the merged config. */
export function statusGroups(config: Record<string, unknown>): StatusGroups {
    const held = config[STATUS_GROUPS];
    const problems: GroupProblem[] = [];
    if (held !== undefined && !Array.isArray(held)) problems.push({ kind: 'list' });
    const list: unknown[] = Array.isArray(held) ? held : shippedOf(config);
    const glyphs = glyphNames(config);
    const groups: StatusGroup[] = [];
    /** The group that holds each member, by the member's id. */
    const holder = new Map<string, string>();
    for (const [index, entry] of list.entries()) {
        const at = index + 1;
        if (!isMap(entry)) {
            problems.push({ kind: 'entry', at });
            continue;
        }
        const name = typeof entry.name === 'string' ? entry.name.trim() : '';
        if (name === '') {
            problems.push({ kind: 'name', at });
            continue;
        }
        if (groups.some((one) => one.name === name)) {
            problems.push({ kind: 'same', name });
            continue;
        }
        if (!Array.isArray(entry.members) || entry.members.length === 0) {
            problems.push({ kind: 'empty', name });
            continue;
        }
        const members = membersOf(name, entry.members, holder, problems);
        for (const member of members) holder.set(member, name);
        const named = entry.glyph === undefined ? '' : worded(entry.glyph);
        const known = named === '' || glyphs === undefined || glyphs.includes(named);
        if (!known) problems.push({ kind: 'glyph', name, glyph: named });
        groups.push({ name, glyph: known ? named : '', members });
    }
    return { groups, problems };
}

/** The sentence of one problem, from the text catalog. */
function problemText(catalog: TextCatalog, problem: GroupProblem): string {
    switch (problem.kind) {
        case 'list':
            return findingText(catalog, 'findings.config.status_groups_list');
        case 'entry':
            return findingText(catalog, 'findings.config.status_groups_entry', String(problem.at));
        case 'name':
            return findingText(catalog, 'findings.config.status_groups_name', String(problem.at));
        case 'same':
            return findingText(catalog, 'findings.config.status_groups_same', problem.name);
        case 'empty':
            return findingText(catalog, 'findings.config.status_groups_empty', problem.name);
        case 'member':
            return findingText(
                catalog,
                'findings.config.status_groups_member',
                problem.name,
                problem.member
            );
        case 'twice':
            return findingText(
                catalog,
                'findings.config.status_groups_twice',
                problem.name,
                problem.member
            );
        case 'taken':
            return findingText(
                catalog,
                'findings.config.status_groups_taken',
                problem.name,
                problem.member,
                problem.first
            );
        case 'glyph':
            return findingText(
                catalog,
                'findings.config.status_groups_glyph',
                problem.name,
                problem.glyph
            );
    }
}

/**
 * One finding for each problem `statusGroups` reads in the list, each naming the file the list was
 * read from, the key `status_groups` and the entry.
 */
export function statusGroupsFindings(
    config: Record<string, unknown>,
    file: string,
    catalog: TextCatalog
): Finding[] {
    return statusGroups(config).problems.map((problem) => ({
        file,
        key: STATUS_GROUPS,
        message: problemText(catalog, problem)
    }));
}
