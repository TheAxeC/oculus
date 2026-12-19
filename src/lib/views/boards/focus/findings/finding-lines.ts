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
// The record groups make the left column and every other group the right one, the muted group
// last. A column's lines are cut into runs after each finding that offers the choice of a primary
// key, so the choice is drawn under its finding's line at the end of the run.

import type { TickerRow } from '$lib/ui/display/ticker/ticker-rows';
import type { FoldKey } from '$lib/state/boards/focus';
import type { FindingGroup } from '$lib/state/system/findings/groups';
import type { FindingRow } from '$lib/state/system/findings/findings.svelte';
import type { KeyChoice } from '$lib/state/system/findings/key-choice';
import { plural, t } from '$lib/state/shared/words/text';

/** One run of a column: its key and its lines. */
type FindingRun = { key: string; rows: TickerRow[] };

/** A group with the findings the search leaves in it. */
export type ShownGroup = { group: FindingGroup; rows: FindingRow[] };

/** The section's two columns, and what each line is about, by the line's id. */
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
    const held: Record<'records' | 'places', TickerRow[]> = { records: [], places: [] };
    /** End a column's run, the choice of a primary key, if any, drawn after it. */
    const end = (column: 'records' | 'places', choice?: KeyChoice): void => {
        if (held[column].length === 0) return;
        const key = `${column}:${String(lines[column].length)}`;
        lines[column].push({ key, rows: held[column] });
        held[column] = [];
        if (choice !== undefined) lines.choices.set(key, choice);
    };
    for (const { group, rows } of shown) {
        const column = group.kind === 'record' ? 'records' : 'places';
        const fold = foldOf(group);
        const open = isOpen(fold);
        const line = groupLine(group, rows.length, open);
        lines.folds.set(line.id, fold);
        lines.groups.set(line.id, group);
        held[column].push(line);
        if (!open) continue;
        for (const row of rows) {
            const one = findingLine(row, busy.has(row.signature));
            lines.findings.set(one.id, row);
            held[column].push(one);
            if (row.choice !== undefined) end(column, row.choice);
        }
    }
    if (!muted) {
        const label = '';
        const detail = t('focus.findings.no_muted');
        held.places.push({ id: '', glyph: t('focus.findings.muted_glyph'), label, detail });
    }
    end('records');
    end('places');
    return lines;
}
