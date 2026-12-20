// Layer 3, view helper of views/shared/forms/entry/entry-add.ts. The two fields every Add of a
// collection asks after the schema's: the box "Give it a folder", ticked to begin with by the
// `folder_by_default` of the collection's setting (of the tier's for a project) in the hub the Add
// writes to, and the Folder, asked only while the box is ticked, a pick of the workspace folder
// (the one holding the hub first, or the one the setting names) and the path inside it, starting
// with the setting's path, the hub's own path in front for a setting of no folder, followed by the
// key typed, as the server makes it when no folder is named
// (state/system/config/other-rows/entry-folder-rows.ts holds the same setting in Settings). The
// write is sent the place only while the box is ticked; with it clear the entry is a row of its
// collection file. The box of Make Folder for Entry asks the same Folder for an entry that is a
// row (`makeFolderAsk`).

import type { PromptField } from '$lib/ui/forms/prompt';
import type { ClientState } from '$lib/state/client/context';
import type { EntryPlace } from '$lib/state/shared/stores/shapes';
import { entryFolderSetting } from '$lib/state/shared/page/hub-lists';
import { keyOf } from '$lib/state/shared/page/hubs';
import { t } from '$lib/state/shared/words/text';
import { refusalWords } from '../answer-words';
import type { Ask } from './entry-add';

/** Where the two fields are asked and what the Folder follows. */
export type FolderWhere = {
    /** The hub the entry is written to, whose setting the fields start from. */
    hub: string;
    /** The collection's key, `projects` for a project. */
    collection: string;
    /** The tier of a new project, whose setting it starts from. */
    tier?: string;
    /** The place of the key field among the box's fields, none when the key is not asked. */
    keyAt?: number;
    /**
     * Whether every record of the collection is a folder, a hub being one: the box is ticked and
     * cannot be cleared.
     */
    always?: boolean;
    /** The place among the box's fields of the first of the two. */
    at: number;
};

/** The two fields, and the place their answers give, undefined while the box is clear. */
export type FolderAsk = {
    fields: PromptField[];
    placeOf: (values: readonly string[], roots: readonly string[]) => EntryPlace | undefined;
};

/**
 * The setting of new entries of a collection in a hub, its place named by the workspace folder
 * (`root`) and the path inside it (`prefix`), a place of no folder being the hub's own, and the
 * workspace folders, the one holding the hub first.
 */
function settingIn(client: ClientState, hub: string, collection: string, tier?: string) {
    const setting = entryFolderSetting(client.selectors.hubVocabs(), hub, collection, tier);
    const at = client.fs.hubs().find((one) => one.key === hub);
    const own = at === undefined ? { root: hub, path: '' } : { root: at.root, path: at.path };
    const names = client.fs.roots().map((one) => one.key);
    const roots = [own.root, ...names.filter((name) => name !== own.root)];
    const inside = setting.place.path.replace(/\/+$/, '');
    const root = setting.place.root ?? own.root;
    const prefix =
        setting.place.root !== undefined || own.path === ''
            ? inside
            : inside === ''
              ? own.path
              : `${own.path}/${inside}`;
    return { setting, roots, root, prefix };
}

/** A place picked in a Folder, by its workspace folder and the path inside it. */
function placeIn(fallback: string, root: string, path: string): EntryPlace {
    return { root: root === '' ? fallback : root, path: path.trim() };
}

/** What Make Folder for Entry is asked for: the entry, its words, its hub and its tier. */
export type MakeFolderOf = {
    collection: string;
    /** The entry's id in the portfolio. */
    id: string;
    title: string;
    hub: string;
    tier?: string;
};

/** A move a card asks: its kind, the entry, and for Detach Folder the folder it is read from. */
export type FolderMoveOf = MakeFolderOf & { kind: 'make' | 'detach'; folder?: string };

/**
 * The box of Make Folder for Entry: titled "Make Folder for {title}", its one field the Folder,
 * starting at the place of the collection's new entries in the hub followed by the entry's key,
 * and its yes Create, which moves the entry from its row into a folder of its own there.
 */
export function makeFolderAsk(client: ClientState, of: MakeFolderOf): Ask {
    const { roots, root, prefix } = settingIn(client, of.hub, of.collection, of.tier);
    const key = keyOf(of.id);
    return {
        message: t('entry_form.make_folder_ask', of.title),
        verb: t('entry_form.make_folder_verb'),
        fields: [
            {
                label: t('entry_form.folder'),
                value: prefix === '' ? key : `${prefix}/${key}`,
                required: true,
                roots: roots.map((name) => ({ id: name, label: name })),
                root
            }
        ],
        submit: async ([path], _picked, picked = []) => {
            const answer = await client.writes.folderMove({
                kind: 'make-folder',
                collection: of.collection,
                id: of.id,
                folder: placeIn(root, picked[0] ?? '', path)
            });
            return refusalWords(answer);
        }
    };
}

/** The box "Give it a folder" and the Folder of an Add writing to `where.hub`. */
export function folderAsk(client: ClientState, where: FolderWhere): FolderAsk {
    const { setting, roots, root, prefix } = settingIn(
        client,
        where.hub,
        where.collection,
        where.tier
    );
    const box: PromptField = {
        label: t('entry_form.give_folder'),
        value: setting.folderByDefault || where.always === true ? 'true' : '',
        check: true,
        ...(where.always === true ? { locked: true as const } : {})
    };
    const folder: PromptField = {
        label: t('entry_form.folder'),
        value: prefix,
        placeholder: t('entry_form.folder_path_none'),
        when: where.at,
        required: true,
        roots: roots.map((name) => ({ id: name, label: name })),
        root,
        ...(where.keyAt === undefined ? {} : { follows: { at: where.keyAt, prefix } })
    };
    return {
        fields: [box, folder],
        placeOf: (values, picked) =>
            values[where.at] === 'true'
                ? placeIn(root, picked[where.at + 1] ?? '', values[where.at + 1] ?? '')
                : undefined
    };
}
