// Layer 3, view helper of FocusFindings.svelte. The ticker lines of Focus's findings section, made
// as the command center's lines of Needs attention are (../command-lines.ts): one line per group
// that folds open to the group's findings, set in under it while its fold is open, closed until
// the reader opens it, the fold kept in the tab's state under `findings:<group>`
// (state/boards/focus/tab.ts `FoldKey`).
//
// A record's group reads "<n> findings on <record>", the count in the error colour and the
// record's name a link to its page; a hub's, Workspace's, Oculus's and a folder's group read
// "<n> findings in <name>"; the group of the muted findings reads "<n> muted" in the muted colour,
// and while no finding is muted one muted line says so. A finding's line is its message in the ink
// colour, then its place as a link that opens the file at the finding's line, or as muted words
// for a file no served root holds, and its mute control as the row's one button.
//
// The record groups stand under one caption and every other group under another, the muted group
// last. Each group is one block, which the section keeps in one column: its line is a run of its
// own, and the findings open under it follow as runs that end after each finding that offers the
// choice of a primary key, so the choice is drawn under its finding's line. A block is keyed by its
// group and a run by its group or its finding, so a group that goes, opens or closes leaves the
// lines and the choices of the others as they are, with the keyboard's place and a picked field.

import type { TickerRow } from '$lib/ui/display/ticker/ticker-rows';
import type { FoldKey } from '$lib/state/boards/focus';
import { findingSearch } from '$lib/state/system/findings/audit';
import type { FindingGroup } from '$lib/state/system/findings/groups';
import type { FindingRow } from '$lib/state/system/findings/findings.svelte';
import type { KeyChoice } from '$lib/state/system/findings/key-choice';
import { plural, t } from '$lib/state/shared/words/text';

/** One run of a caption's lines: its key, the block of the group it belongs to, and its lines. */
type FindingRun = { key: string; block: string; rows: TickerRow[] };

/** A group with the findings the search leaves in it. */
export type ShownGroup = { group: FindingGroup; rows: FindingRow[] };

/** The lines under the section's two captions, and what each line is about, by the line's id. */
export type FindingLines = {
    records: FindingRun[];
    places: FindingRun[];
    /** The fold key and the group of each group's line. */
    folds: Map<string, FoldKey>;
    groups: Map<string, FindingGroup>;
    /** The finding each finding's line draws. */
    findings: Map<string, FindingRow>;
    /** The choice of a primary key drawn at the end of a run, by the run's key. */
    choices: Map<string, KeyChoice>;
};

/** The fold key a group folds under. */
export function foldOf(group: FindingGroup): FoldKey {
    return `findings:${group.key}`;
}

/** The glyph of a group's line, by its kind. */
function glyphOf(group: FindingGroup): string {
    if (group.kind === 'record') return t('focus.findings.record_glyph');
    if (group.kind === 'hub') return t('focus.findings.hub_glyph');
    if (group.kind === 'workspace') return t('focus.findings.workspace_glyph');
    if (group.kind === 'oculus') return t('focus.findings.oculus_glyph');
    if (group.kind === 'folder') return t('focus.findings.folder_glyph');
    return t('focus.findings.muted_glyph');
}

/** The name a group is said in: the record's, the hub's or the folder's, else the section's. */
function nameOf(group: FindingGroup): string {
    if (group.kind === 'workspace') return t('focus.findings.group_workspace');
    if (group.kind === 'oculus') return t('focus.findings.group_oculus');
    return group.label;
}

/**
 * The findings a search keeps of a group: all of them when the name its line says holds the words,
 * case aside, else the ones that hold the words themselves (`findingSearch`).
 */
export function searchedRows(group: FindingGroup, search: string): FindingRow[] {
    const named = nameOf(group).toLowerCase().includes(search.trim().toLowerCase());
    return named ? [...group.rows] : findingSearch(group.rows, search);
}

/** A group's line, with how many findings the search leaves in it and whether it is open. */
function groupLine(group: FindingGroup, count: number, open: boolean): TickerRow {
    const id = `group:${group.key}`;
    const glyph = glyphOf(group);
    if (group.kind === 'muted') {
        return { id, glyph, label: '', detail: t('focus.findings.muted', count), fold: open };
    }
    const lead = plural('focus.findings.count', count, count);
    if (group.kind === 'record') {
        return {
            id,
            glyph,
            lead,
            tone: 'red',
            label: t('focus.findings.on_record'),
            link: group.label,
            linkTitle: t('focus.findings.record_tip', group.label),
            fold: open
        };
    }
    const label = t('focus.findings.in_place', nameOf(group));
    return { id, glyph, lead, tone: 'red', label, fold: open };
}

/** A finding's line, its mute control disabled while a mute of it is being written. */
function findingLine(row: FindingRow, busy: boolean): TickerRow {
    const place =
        row.place === ''
            ? {}
            : row.opens === null
              ? { detail: row.place }
              : { link: row.place, linkTitle: t('audit.open_place_tip', row.file) };
    return {
        id: `finding:${row.id}`,
        glyph: '',
        label: row.message,
        plain: true,
        under: true,
        ...place,
        actions: [
            {
                id: 'mute',
                label: row.muted ? t('audit.unmute') : t('audit.mute'),
                title: row.muted ? t('audit.unmute_tip') : t('audit.mute_tip'),
                disabled: busy
            }
        ]
    };
}

/**
 * The section's lines over the groups the search leaves: `isOpen` says whether a group's fold is
 * open, `busy` holds the signatures whose mute is being written, and `muted` says whether any
 * finding is muted, the search aside.
 */
export function findingLines(
    shown: readonly ShownGroup[],
    isOpen: (key: FoldKey) => boolean,
    busy: ReadonlySet<string>,
    muted: boolean
): FindingLines {
    const lines: FindingLines = {
        records: [],
        places: [],
        folds: new Map(),
        groups: new Map(),
        findings: new Map(),
        choices: new Map()
    };
    for (const { group, rows } of shown) {
        const runs = group.kind === 'record' ? lines.records : lines.places;
        const block = group.key;
        const fold = foldOf(group);
        const open = isOpen(fold);
        const line = groupLine(group, rows.length, open);
        lines.folds.set(line.id, fold);
        lines.groups.set(line.id, group);
        runs.push({ key: `line:${block}`, block, rows: [line] });
        if (!open) continue;
        let held: TickerRow[] = [];
        for (const row of rows) {
            const one = findingLine(row, busy.has(row.signature));
            lines.findings.set(one.id, row);
            held.push(one);
            if (row.choice === undefined) continue;
            const key = `choice:${row.id}`;
            lines.choices.set(key, row.choice);
            runs.push({ key, block, rows: held });
            held = [];
        }
        if (held.length > 0) runs.push({ key: `rest:${block}`, block, rows: held });
    }
    if (!muted) {
        const glyph = t('focus.findings.muted_glyph');
        const line = { id: '', glyph, label: '', detail: t('focus.findings.no_muted') };
        lines.places.push({ key: 'none', block: 'none', rows: [line] });
    }
    return lines;
}
