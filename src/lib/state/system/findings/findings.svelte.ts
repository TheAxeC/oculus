// Layer 2, client state. Every finding the page knows of, as rows every place that draws a finding
// reads: Focus's findings section, a record's card and page, a setting's line in Settings, an
// app's line in Apps, a slide's tile, a collection's view and the Career pane. The status bar
// counts the open rows, so every place and the count read one list.
//
// The list is the portfolio's file findings, the configuration's, the apps', the page's own (the
// registry's refused views and the slides drawn taller than their frame) and the audit's, in that
// order. Each row carries its owner (owner.ts), its signature (the audit's own, or
// data/helpers/findings/signature.ts for every other finding) and whether `audit_ignore:` parks
// it. A muted row is left out of every count and every place but the muted group of Focus's
// findings section, which reads the whole list.

import {
    fileUnder,
    type HubPlaceRef,
    type PrimaryPlace
} from '../../../data/helpers/files/paths.ts';
import {
    findingSignature,
    type SignaturePlaces,
    type SignedFinding
} from '../../../data/helpers/findings/signature.ts';
import { rootOf } from '../../../data/helpers/hub-names.ts';
import type {
    AuditFinding,
    Collection,
    Finding,
    FindingRecord
} from '../../../data/model/index.ts';
import { fieldItemsShape, readOr } from '../../../data/shapes/shapes.ts';
import type { EntitiesStore } from '../../shared/stores/shapes.ts';
import type { FsRoot } from '../../sources/explorer/view/place.ts';
import type { WorkspacesState } from '../../sources/fs-transport.ts';
import type { AuditStore } from './audit.svelte.ts';
import { addRow, cardIds, muteMessage, type MuteAnswer } from './audit.ts';
import { keyChoicesOf, type KeyChoice } from './key-choice.ts';
import {
    auditOwner,
    findingOwner,
    recordKey,
    type FindingOwner,
    type OwnerPlaces
} from './owner.ts';

export type { FindingRecord };

/** Where a row's file opens: the served root, the path under it and the line, if any. */
type FindingPlace = { root: string; path: string; line?: number };

/** One finding as every place draws it. */
export type FindingRow = {
    /** The row's own id among every row, its card id (audit.ts `cardIds`). */
    id: string;
    /** What a mute writes into `audit_ignore:`. */
    signature: string;
    /** Whether `audit_ignore:` parks the row. */
    muted: boolean;
    owner: FindingOwner;
    message: string;
    /**
     * The words that name the row's place: a file finding's file under the root that holds it,
     * with its line, else its whole path; an audit finding's place.
     */
    place: string;
    /** The file finding's whole path, or the audit finding's path under its root. */
    file: string;
    /** The key a file finding is about; empty for the whole file and for an audit finding. */
    key: string;
    /** Where a press opens the file, null for a file no served root holds and for none. */
    opens: FindingPlace | null;
    /** The choice of a primary key the finding offers (key-choice.ts), once for each file. */
    choice?: KeyChoice;
    /** The app folder, or the folder refused as one, an apps finding is about. */
    appFolder?: string;
    /** The audit finding the row is, absent for a file finding. */
    audit?: AuditFinding;
};

/** The client's findings, read by every place that draws one. */
export type FindingsStore = {
    /** Every row, muted ones included, in the list's order. */
    rows: () => FindingRow[];
    /** The rows `audit_ignore:` does not park. */
    open: () => FindingRow[];
    /** How many rows are open, the status bar's count. */
    openCount: () => number;
    /** The open rows about one record, in the list's order. */
    ofRecord: (record: FindingRecord) => FindingRow[];
    /**
     * The signature a finding of the page is drawn under, read as every row's is
     * (data/helpers/findings/signature.ts), so a place that holds a finding finds its row.
     */
    signatureOf: (finding: SignedFinding) => string;
    /**
     * Park one finding, or bring it back, by its signature; answers the sentence of a refusal,
     * the empty text for a mute that was written.
     */
    mute: (signature: string, muted: boolean) => Promise<string>;
};

/** What the store reads of the page's sources. */
export type FindingsSources = {
    entities: Pick<EntitiesStore, 'portfolio' | 'config' | 'apps'>;
    audit: AuditStore;
    pageFindings: () => Finding[];
    roots: () => FsRoot[];
    /** The open workspace's hubs, each by its key and its place in a workspace folder. */
    hubs: () => readonly HubPlaceRef[];
    /** The primary hub's place, null when the workspace names none. */
    primaryHub: () => PrimaryPlace | null;
    workspaces: () => Pick<WorkspacesState, 'home' | 'open' | 'config'>;
    muteFinding: (signature: string, muted: boolean) => Promise<MuteAnswer>;
};

/** The hub each collection's data file belongs to, by the file's absolute path. */
function hubFiles(collections: readonly Collection[]): Map<string, string> {
    const files = new Map<string, string>();
    for (const one of collections) {
        if (one.file !== '' && rootOf(one) !== '') files.set(one.file, rootOf(one));
    }
    return files;
}

export function createFindings(sources: FindingsSources): FindingsStore {
    const { entities } = sources;

    /** The signatures the merged config's `audit_ignore:` parks, the audit's own list beside. */
    const muted = $derived(
        new Set([
            ...sources.audit.muted(),
            ...readOr(fieldItemsShape, entities.config()?.config.audit_ignore, [])
        ])
    );

    /** Every file finding, in the order the list holds them. */
    const found = $derived([
        ...(entities.portfolio()?.findings ?? []),
        ...(entities.config()?.findings ?? []),
        ...(entities.apps()?.findings ?? []),
        ...sources.pageFindings()
    ]);

    /** The folders a file finding's signature names its file under. */
    const signed = $derived.by((): SignaturePlaces => {
        const saved = sources.workspaces();
        return {
            roots: sources.roots(),
            primary: sources.primaryHub(),
            home: saved.home,
            config: saved.config
        };
    });

    const rows = $derived.by((): FindingRow[] => {
        const collections = Object.values(entities.portfolio()?.entities.collections ?? {});
        const roots = sources.roots();
        const primary = sources.primaryHub();
        const saved = sources.workspaces();
        const open = saved.open;
        const places: OwnerPlaces = {
            folders: roots,
            hubs: sources.hubs(),
            hubFiles: hubFiles(collections),
            workspace: open === null ? [] : [open.path, open.real],
            config: saved.config
        };
        const choices = keyChoicesOf(found, collections);
        const files = found.map((finding, at): Omit<FindingRow, 'id'> => {
            const under = finding.file === '' ? null : fileUnder(finding.file, roots, primary);
            const path = under?.path ?? finding.file;
            const choice = choices.get(at);
            const signature = findingSignature(finding, signed);
            return {
                signature,
                muted: muted.has(signature),
                owner: findingOwner(finding, places),
                message: finding.message,
                place: finding.line === undefined ? path : `${path}:${String(finding.line)}`,
                file: finding.file,
                key: finding.key,
                opens:
                    under === null
                        ? null
                        : {
                              ...under,
                              ...(finding.line === undefined ? {} : { line: finding.line })
                          },
                ...(choice === undefined ? {} : { choice }),
                ...(finding.appFolder === undefined ? {} : { appFolder: finding.appFolder })
            };
        });
        const audits = sources.audit.findings().map((finding): Omit<FindingRow, 'id'> => ({
            signature: finding.signature,
            muted: muted.has(finding.signature),
            owner: auditOwner(finding),
            message: finding.message,
            place: finding.where,
            file: finding.file,
            key: '',
            opens: finding.file === '' ? null : { root: rootOf(finding), path: finding.file },
            audit: finding
        }));
        const every = [...files, ...audits];
        const ids = cardIds(every);
        return every.map((row, at) => ({ ...row, id: ids[at] }));
    });

    const open = $derived(rows.filter((row) => !row.muted));

    /** The open rows by the record each is about. */
    const byRecord = $derived.by(() => {
        const held = new Map<string, FindingRow[]>();
        for (const row of open) {
            if (row.owner.kind !== 'record') continue;
            addRow(held, recordKey(row.owner.record), row);
        }
        return held;
    });

    return {
        rows: () => rows,
        open: () => open,
        openCount: () => open.length,
        ofRecord: (record) => byRecord.get(recordKey(record)) ?? [],
        signatureOf: (finding) => findingSignature(finding, signed),
        mute: async (signature, next) => muteMessage(await sources.muteFinding(signature, next))
    };
}
