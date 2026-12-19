// Layer 2, client state, pure. Which open finding the Apps view draws under which row. The apps
// watcher's finding about one app folder carries that folder (`FindingRow.appFolder`, set where the
// server raises it, server/machine/apps/read/scan.ts). A finding whose folder is the folder of an
// app the apps store holds is drawn under that app's row, and so is any other finding whose file
// lies in that app's folder. A finding whose folder no app holds is about a folder the watcher
// refused as an app (too large, a manifest that does not read, an id another app took, a second
// path to a folder already read) and is drawn under a row of its own for that folder, named by the
// folder's name and, as an app's row is, by the workspace folder that holds it, since the folder is
// no app and two roots can each hold a refused folder of one name. A finding about an apps folder
// itself, a root's or the machine's, carries no folder and is about no app candidate: the Apps view
// draws no row for it, and Focus's findings section draws it with every other finding.

import {
    fileUnder,
    nameOf,
    pathUnder,
    type RootFolder
} from '../../../data/helpers/files/paths.ts';
import { addRow } from './audit.ts';
import type { FindingRow } from './findings.svelte.ts';

/** A folder the apps watcher refused, with the findings that say why. */
type NoApp = {
    /** The folder's whole path, as the finding carries it. */
    folder: string;
    /** The folder's own name, which its row is labelled with. */
    name: string;
    /** The workspace folder that holds it, the empty text for the machine's apps folder. */
    root: string;
    findings: FindingRow[];
};

/** The findings of the Apps view: under each app by its folder, and the refused folders. */
export type AppFindings = {
    /** By the folder of the app, its whole path. */
    apps: ReadonlyMap<string, FindingRow[]>;
    /** The folders that are no app, in the order their first finding comes. */
    folders: NoApp[];
};

/** The open findings by the app or refused folder each is about; `roots`, the workspace folders. */
export function appFindings(
    findings: readonly FindingRow[],
    apps: readonly { folder: string }[],
    roots: readonly RootFolder[]
): AppFindings {
    const known = new Set(apps.map((one) => one.folder));
    const byApp = new Map<string, FindingRow[]>();
    const refused = new Map<string, FindingRow[]>();
    for (const finding of findings) {
        if (finding.audit !== undefined) continue;
        const folder = finding.appFolder;
        if (folder !== undefined) {
            addRow(known.has(folder) ? byApp : refused, folder, finding);
            continue;
        }
        const app =
            finding.file === ''
                ? undefined
                : apps.find((one) => (pathUnder(one.folder, finding.file) ?? '') !== '');
        if (app !== undefined) addRow(byApp, app.folder, finding);
    }
    const folders = [...refused].map(([folder, rows]) => ({
        folder,
        name: nameOf(folder),
        root: fileUnder(folder, roots, null)?.root ?? '',
        findings: rows
    }));
    return { apps: byApp, folders };
}
