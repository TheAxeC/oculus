// Layer 3, view partial of tree/Tree.svelte. The four make items of a folder's menu: Make Folder
// a Hub..., Make Folder a Project, Make Folder a Git Repository and Add Repository
// Configuration.... It says what the folder a menu was opened on offers, holds the state of the
// two dialogs (../make/MakeDialog.svelte draws both), and posts each make (POST
// /api/folders/make).
//
// The menu draws the items as it opens, from what the page holds: each folder of a listing and
// each folder of the workspace carries what it holds that the items are offered by (its marks,
// server/files/fs.ts), and the offer is state/sources/explorer/view/place.ts's `heldOffer` over the
// marks of the folder and of the folders above it in the tree, the rule the server applies. The
// press of an item with a dialog reads the folder's offer, which holds the collections a new hub
// may keep, each with every field its template line sets, and which repository configuration files
// are there, and opens the dialog on it; the server asks the offer again before it writes and
// refuses a file that is there already, so what the page holds decides only what is drawn. A
// folder whose marks a program outside Oculus changed is listed again by the git watcher
// (server/root/watch/git.ts).
//
// The hub dialog asks the hub's key, starting at the folder's name, and a key the route refuses is
// said under its box, the dialog kept open. It has two groups: the hub files (the hubs record, the
// folder's `project.yml`, and `config.yml`, always written and drawn with no box; `local.yml` with
// its `.gitignore`; `schedules.yml`) and the collections, every box ticked to begin with; a folder
// that holds `config.yml` already has the hubs record alone, `config.yml` drawn as there. The
// repository dialog has one group of the four configuration files, a file that is there drawn as
// there with no box and each missing one ticked. A refused make of a dialog is said in the dialog,
// which stays open; a refused make of a project or a git repository, and an item the folder no
// longer offers, are said on the tree's refusal line. A made folder shows itself: every listing and
// the workspaces are read again, so each menu offers what it offers now.
//
// Attach Folder to Entry... sits in the same group, on a folder that is no record's own folder, no
// hub's folder and lies inside no record's folder (`heldAttach`). It opens a picker, "Pick the
// entry to give this folder", of every entry with no folder of its own, grouped under its
// collection's rail name, a feed's entries left out, and "Every entry has a folder" when there are
// none; the pick posts the move (`folderMove`, `attach-folder`), and a refusal is said on the
// tree's line. Detach Folder sits there too, on a record's own folder (`folderOwnerAt`): it asks
// the question a card asks (FolderMoveAsk.svelte), and a refusal is said on the tree's line.

import { z } from 'zod';
import type { ClientState } from '$lib/state/client/context';
import { refusalSentence, unreachableAnswer } from '$lib/state/shared/answers/answers';
import { t } from '$lib/state/shared/words/text';
import {
    HUB_CHOICES,
    HUB_FILE,
    HUB_RECORD,
    heldAttach,
    heldOffer,
    type ListingShown,
    type MakeItems,
    type TreeRow
} from '$lib/state/sources/fs';
import {
    attachables,
    folderOwnerAt,
    type FolderOwner
} from '$lib/state/sources/explorer/view/owned';
import type { FolderMoveOf } from '$lib/views/shared/forms/entry/entry-folder';
import { registrationLabel } from '$lib/state/workbench/navigation/registry';
import { refusalWords } from '$lib/views/shared/forms/answer-words';
import { isFeedIn, projectsKeyOf } from '$lib/state/shared/page/hub-lists';
import { PROJECTS_TARGET, rootOf } from '$lib/state/shared/page/hubs';
import type { Collection } from '$lib/state/boards/collection';
import type { Choice } from '$lib/ui/forms/choice/quick-pick';

/** The route of every make item. */
const MAKE_PATH = '/api/folders/make';

const offerShape = z.object({
    ok: z.literal(true),
    hub: z.boolean(),
    project: z.boolean(),
    git: z.boolean(),
    repository: z.boolean(),
    collections: z.array(
        z.looseObject({ key: z.string(), file: z.string(), about: z.string().optional() })
    ),
    configs: z.array(z.object({ name: z.string(), file: z.string(), there: z.boolean() })),
    settings: z.boolean()
});

/** What a folder offers, as the server answered. */
type MakeOffer = z.infer<typeof offerShape>;

const madeShape = z.object({ ok: z.literal(true), written: z.array(z.string()) });

const refusedShape = z.object({
    error: z.string(),
    path: z.string().optional(),
    written: z.string().optional(),
    said: z.string().optional()
});

/** The make a dialog or an item posts. */
type MakeAction = 'hub' | 'project' | 'git' | 'repository';

/**
 * One row of a dialog: the name of a file choice or a collection, the paths it writes, whether it
 * is ticked, and whether it is drawn with no box: `fixed` for a file every make writes, `there`
 * for a file the folder holds already, which the make does not offer. A collection's row carries
 * the word its template line's `about:` names, which is its line in the dialog.
 */
export type MakeRow = {
    key: string;
    paths: readonly string[];
    ticked: boolean;
    fixed: boolean;
    there: boolean;
    about?: string;
};

/** A group of a dialog's rows, by the id its words are found by. */
export type MakeGroup = { id: 'hub-files' | 'collections' | 'repository'; rows: MakeRow[] };

/** What a make dialog draws. */
export type MakeView = {
    kind: 'hub' | 'repository';
    root: string;
    path: string;
    /** The folder's name, the root's name for a root. */
    label: string;
    groups: MakeGroup[];
    /** The make is in flight, so the buttons wait. */
    writing: boolean;
    /** The sentence of a refused make, or the empty text. */
    reason: string;
    /** The key a hub is made with, as typed; it starts as the folder's name. */
    key: string;
    /** Why the route refused the key, drawn under its box, or the empty text. */
    keyReason: string;
};

/** A row that may be ticked, ticked to begin with. */
function row(key: string, paths: readonly string[], there = false): MakeRow {
    return { key, paths, ticked: !there, fixed: false, there };
}

/**
 * The groups of the hub dialog, over the collections a new hub may keep: the hubs record, always
 * written, then the settings file and the choices; a folder that holds its settings file already
 * gets the record alone, its settings file drawn as there.
 */
function hubGroups(offered: MakeOffer): MakeGroup[] {
    const record = { key: 'record', paths: [HUB_RECORD], ticked: true, fixed: true, there: false };
    if (offered.settings) {
        const kept = { key: 'config', paths: [HUB_FILE], ticked: false, fixed: false, there: true };
        return [{ id: 'hub-files', rows: [record, kept] }];
    }
    return [
        {
            id: 'hub-files',
            rows: [
                record,
                { key: 'config', paths: [HUB_FILE], ticked: true, fixed: true, there: false },
                ...HUB_CHOICES.map(([key, paths]) => row(key, paths))
            ]
        },
        {
            id: 'collections',
            rows: offered.collections.map((one) => ({
                ...row(one.key, [one.file]),
                about: one.about
            }))
        }
    ];
}

/** The sentence of an item the folder does not offer, by the item. */
function notOffered(action: MakeAction): string {
    if (action === 'git') return t('files.make_refused_offer_git');
    if (action === 'repository') return t('files.make_refused_offer_repository');
    return t('files.make_refused_offer');
}

/** The sentence of a refused make, from the route's answer. */
function makeRefusal(body: unknown, failed: string, action: MakeAction): string {
    if (failed !== '') return unreachableAnswer();
    const refused = refusedShape.safeParse(body);
    if (!refused.success) return unreachableAnswer();
    switch (refused.data.error) {
        case 'outside':
        case 'missing':
            return refusalSentence(refused.data.error);
        case 'exists':
            return t('files.make_refused_exists', refused.data.path ?? '');
        case 'not-offered':
            return notOffered(action);
        case 'no-template':
        case 'unknown-collection':
        case 'unknown-file':
            return t('files.make_refused_template');
        case 'id':
            return refused.data.said ?? unreachableAnswer();
        case 'git':
            return t('files.make_refused_git', refused.data.said ?? '');
        default:
            return t('files.make_refused_failed', refused.data.written ?? '');
    }
}

/** The controls over the client's writes, saying a refused item on the tree's line. */
export function createMaking(client: ClientState, say: (note: string) => void) {
    let view = $state<MakeView | null>(null);
    /** The offer of a folder as the server answers it, or null when it could not be read. */
    async function offer(root: string, path: string): Promise<MakeOffer | null> {
        const posted = await client.writes.postCommand(MAKE_PATH, { action: 'offer', root, path });
        if (posted.failed !== '') return null;
        const read = offerShape.safeParse(posted.body);
        return read.success ? read.data : null;
    }

    /**
     * What a folder or root offers of the make items, from the marks the page holds of it and of
     * the folders above it in its root, with no request: null when a listing on the way to it is
     * not held, which leaves every item out. The listings are those of the tree's toggles.
     */
    function offerAt(row: TreeRow, shown: ListingShown): MakeItems | null {
        const root = client.fs.roots().find((one) => one.key === row.root);
        if (root === undefined) return null;
        return heldOffer(root, row.path, (path) => client.fs.heldEntries(row.root, path, shown));
    }

    /**
     * Open the dialog of an item on a folder once the folder's offer is read; a folder that offers
     * the item no more is said on the tree's line.
     */
    async function start(kind: 'hub' | 'repository', at: TreeRow, label: string): Promise<void> {
        const offered = await offer(at.root, at.path);
        if (!offered?.[kind]) {
            say(offered === null ? unreachableAnswer() : notOffered(kind));
            return;
        }
        const groups: MakeGroup[] =
            kind === 'hub'
                ? hubGroups(offered)
                : [
                      {
                          id: 'repository',
                          rows: offered.configs.map((one) => row(one.name, [one.file], one.there))
                      }
                  ];
        view = {
            kind,
            root: at.root,
            path: at.path,
            label,
            groups,
            writing: false,
            reason: '',
            key: label,
            keyReason: ''
        };
    }

    /** Hold the key typed in the hub dialog's box, which clears the sentence under it. */
    function keyed(text: string): void {
        if (view === null) return;
        view.key = text;
        view.keyReason = '';
    }

    function tick(group: MakeGroup['id'], key: string, on: boolean): void {
        if (view === null) return;
        view.groups = view.groups.map((one) =>
            one.id !== group
                ? one
                : {
                      ...one,
                      rows: one.rows.map((r) => (r.key === key ? { ...r, ticked: on } : r))
                  }
        );
    }

    /** The keys of a group's ticked rows that a make writes. */
    function chosen(asked: MakeView, group: MakeGroup['id']): string[] {
        const rows = asked.groups.find((one) => one.id === group)?.rows ?? [];
        return rows.filter((one) => one.ticked && !one.fixed && !one.there).map((one) => one.key);
    }

    /** Make the dialog's folder a hub, or add its ticked repository files. */
    async function confirm(): Promise<void> {
        if (view === null || view.writing) return;
        const asked = view;
        asked.writing = true;
        const body =
            asked.kind === 'hub'
                ? {
                      keys: chosen(asked, 'collections'),
                      files: chosen(asked, 'hub-files'),
                      key: asked.key.trim()
                  }
                : { files: chosen(asked, 'repository') };
        const posted = await client.writes.postCommand(MAKE_PATH, {
            action: asked.kind,
            root: asked.root,
            path: asked.path,
            ...body
        });
        if (view !== asked) return;
        asked.writing = false;
        if (!madeShape.safeParse(posted.body).success) {
            const refused = refusedShape.safeParse(posted.body);
            if (refused.success && refused.data.error === 'key') {
                asked.keyReason = refused.data.said ?? unreachableAnswer();
                return;
            }
            asked.reason = makeRefusal(posted.body, posted.failed, asked.kind);
            return;
        }
        view = null;
        client.fs.invalidate();
    }

    /** Make a folder a project or a git repository, saying a refusal on the tree's line. */
    async function direct(action: 'project' | 'git', at: TreeRow): Promise<void> {
        const posted = await client.writes.postCommand(MAKE_PATH, {
            action,
            root: at.root,
            path: at.path
        });
        if (!madeShape.safeParse(posted.body).success) {
            say(makeRefusal(posted.body, posted.failed, action));
            return;
        }
        client.fs.invalidate();
    }

    /** The folder Attach Folder to Entry... was picked on, while its picker is open. */
    let attaching = $state<{ root: string; path: string; label: string } | null>(null);

    /** The name a collection's view is drawn by on the rail, its key for a view not registered. */
    function railName(key: string): string {
        const shown = client.registry.viewFor(key);
        return shown === undefined ? key : registrationLabel(shown);
    }

    /**
     * The picker's rows: every entry with no folder of its own, grouped under its collection's
     * rail name, a feed's entries left out, then the projects that are rows of the projects file.
     */
    function attachChoices(): Choice[] {
        const entities = client.entities.portfolio()?.entities;
        if (entities === undefined) return [];
        const vocabs = client.selectors.hubVocabs();
        const kept = (collection: Collection) =>
            !isFeedIn(vocabs, rootOf(collection), collection.registry);
        return attachables(
            Object.values(entities.collections),
            Object.values(entities.projects),
            kept,
            {
                collection: railName,
                project: '',
                projects: railName(PROJECTS_TARGET),
                projectsKey: (hub) => projectsKeyOf(vocabs, hub)
            }
        ).map((one) => ({
            id: `${one.collection}\n${one.id}`,
            label: one.title,
            group: one.group
        }));
    }

    /** Attach the picker's folder to the entry picked, saying a refusal on the tree's line. */
    async function attach(picked: string): Promise<void> {
        const at = attaching;
        attaching = null;
        if (at === null) return;
        const cut = picked.indexOf('\n');
        const answer = await client.writes.folderMove({
            kind: 'attach-folder',
            collection: picked.slice(0, cut),
            id: picked.slice(cut + 1),
            folder: { root: at.root, path: at.path }
        });
        const said = refusalWords(answer);
        if (said !== '') say(said);
        client.fs.invalidate();
    }

    /** The record whose own folder a folder is, or null for none. */
    function ownerAt(row: TreeRow): FolderOwner | null {
        const entities = client.entities.portfolio()?.entities;
        if (entities === undefined) return null;
        const vocabs = client.selectors.hubVocabs();
        return folderOwnerAt(
            Object.values(entities.collections),
            Object.values(entities.projects),
            row.root,
            row.path,
            (hub) => projectsKeyOf(vocabs, hub)
        );
    }

    /** The move Detach Folder asks about, while its question is open. */
    let detaching = $state<FolderMoveOf | null>(null);

    return {
        view: () => view,
        offerAt,
        /** Whether a folder offers Attach Folder to Entry..., as `offerAt` reads the make items. */
        attachAt: (row: TreeRow, shown: ListingShown): boolean | null => {
            const root = client.fs.roots().find((one) => one.key === row.root);
            if (root === undefined) return null;
            return heldAttach(root, row.path, (path) =>
                client.fs.heldEntries(row.root, path, shown)
            );
        },
        attaching: () => attaching,
        attachChoices,
        startAttach: (at: TreeRow, label: string) => {
            attaching = { root: at.root, path: at.path, label };
        },
        attach,
        cancelAttach: () => {
            attaching = null;
        },
        /** Whether a folder offers Detach Folder: it is a record's own folder. */
        detachAt: (row: TreeRow): boolean => ownerAt(row) !== null,
        detaching: () => detaching,
        startDetach: (at: TreeRow) => {
            const owner = ownerAt(at);
            detaching = owner === null ? null : { kind: 'detach', ...owner };
        },
        /** Say the refusal of a Detach Folder answered, if any, and read the listings again. */
        detached: (said: string) => {
            if (said !== '') say(said);
            client.fs.invalidate();
        },
        cancelDetach: () => {
            detaching = null;
        },
        startHub: (at: TreeRow, label: string) => start('hub', at, label),
        startRepository: (at: TreeRow, label: string) => start('repository', at, label),
        tick,
        keyed,
        confirm,
        project: (at: TreeRow) => direct('project', at),
        git: (at: TreeRow) => direct('git', at),
        cancel: () => {
            view = null;
        }
    };
}
