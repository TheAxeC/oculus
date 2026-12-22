// Layer 2, client state, pure. Where the Settings view draws each open finding of the scope on
// screen: under the row of the setting it is about, else under the line of the file it is in.
//
// A finding is in the scope's file when its file is the file a row of the scope reads its value
// from (the row's place: a hub's settings file, the workspace file, a hub's `local.yml`, a
// repository's `.oculus/settings.yml`), or when it is Oculus's own defaults file, catalog or
// schema file the row's default is read from, which every scope draws a row's default from. Among
// the rows of that file the finding goes under the one whose key is the longest that is the
// finding's key or begins it up to a `.` or a `[`, so a finding about `latex.recipes[2].name` goes
// under the row `latex.recipes`. A finding of Oculus's own file that no row's key covers goes under
// the first line, in the view's order, of the file whose defaults that file holds; any other
// finding of a file the Catalogs, Schemas or Texts group lists goes under that file's row. A
// finding of the user's file the scope's rows read their values from that no row's key covers (a
// workspace file's `folders:`) goes under that file's line in the scope bar, so Settings never
// shows a file that holds a finding as clean. Focus's findings section draws every finding.

import { pathUnder } from '../../../../data/helpers/files/paths.ts';
import { addRow } from '../../findings/audit.ts';
import type { FindingRow } from '../../findings/findings.svelte.ts';
import { defaultsOf } from '../config-files.ts';
import type { Group } from '../groups.ts';
import type { ConfigRow } from '../rows.ts';

/** Where the files a finding is matched to are read from. */
export type SettingsPlaces = {
    /** Where the file a row reads its value from opens, as a finding's place names it. */
    target: (row: ConfigRow) => { root: string; path: string } | null;
    /** The absolute path of Oculus's own `config/` folder, the empty text while it is not known. */
    config: string;
};

/** The findings the view draws, under each row by its id and under each file line. */
export type SettingsFindings = {
    rows: ReadonlyMap<string, FindingRow[]>;
    /** By `lineKey` of the group and the line's file. */
    lines: ReadonlyMap<string, FindingRow[]>;
    /** The findings of the scope's own file that no row's key covers, drawn in the scope bar. */
    file: FindingRow[];
};

/** The key a file's line is found under in `SettingsFindings.lines`. */
export function lineKey(group: string, file: string): string {
    return `${group}:${file}`;
}

/** Whether a finding's key is the row's key or begins with it up to a `.` or a `[`. */
function covers(rowKey: string, key: string): boolean {
    return key === rowKey || key.startsWith(`${rowKey}.`) || key.startsWith(`${rowKey}[`);
}

/** The finding's file under Oculus's `config/` folder, null for a file outside it. */
function underConfig(finding: FindingRow, config: string): string | null {
    return config === '' || finding.file === '' ? null : pathUnder(config, finding.file);
}

/** Whether a finding is in the user's file a row reads its value from. */
function inUserFile(finding: FindingRow, row: ConfigRow, places: SettingsPlaces): boolean {
    const target = places.target(row);
    return (
        target !== null &&
        finding.opens !== null &&
        finding.opens.root === target.root &&
        finding.opens.path === target.path
    );
}

/** Whether a finding is in the file a row reads its value or its default from. */
function inRowFile(finding: FindingRow, row: ConfigRow, places: SettingsPlaces): boolean {
    const own = underConfig(finding, places.config);
    return (own !== null && own === defaultsOf(row.file)) || inUserFile(finding, row, places);
}

/** Where every open finding of the scope is drawn; a finding is drawn in one place at most. */
export function settingsFindings(
    findings: readonly FindingRow[],
    groups: readonly Group[],
    places: SettingsPlaces
): SettingsFindings {
    const rows = new Map<string, FindingRow[]>();
    const lines = new Map<string, FindingRow[]>();
    const file: FindingRow[] = [];
    const every = groups.flatMap((group) => group.sections.flatMap((section) => section.rows));
    const configRows = every.filter((row): row is ConfigRow => row.kind === 'config');
    for (const finding of findings) {
        if (finding.audit !== undefined) continue;
        const own = underConfig(finding, places.config);
        const best = configRows
            .filter((row) => inRowFile(finding, row, places))
            .filter((row) => covers(row.key, finding.key))
            .reduce<ConfigRow | null>(
                (longest, row) =>
                    longest === null || row.key.length > longest.key.length ? row : longest,
                null
            );
        if (best !== null) {
            addRow(rows, best.id, finding);
            continue;
        }
        if (own === null) {
            if (configRows.some((row) => inUserFile(finding, row, places))) file.push(finding);
            continue;
        }
        const group = groups.find((one) => one.lines.some((line) => ownLine(line.file, own)));
        const line = group?.lines.find((one) => ownLine(one.file, own));
        if (group !== undefined && line !== undefined) {
            addRow(lines, lineKey(group.id, line.file), finding);
            continue;
        }
        const listed = every.find((row) => row.kind === 'file' && row.file === own);
        if (listed !== undefined) addRow(rows, listed.id, finding);
    }
    return { rows, lines, file };
}

/** Whether a file line's defaults file is the file under Oculus's `config/` folder. */
function ownLine(file: string, own: string): boolean {
    return defaultsOf(file) === own;
}
