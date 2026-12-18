// Layer 2, server. The write bodies the endpoint knows, each as the type it is and the one
// function that reads a request body into it, or into null.
//
// Nothing here touches a file. A parser is pure over its one argument, which is what lets
// tests/routes/edit/write.test.ts cover every refusal without a request, and a body of the wrong
// shape is refused whole rather than having its bad field dropped quietly: the reader is told what
// was wrong. Each body kind is a zod schema beside its reader, and a list or a map the body carries
// for a writer to place is answered as the body holds it.
//
// server/edit/writes.ts is the route and re-exports everything here.

import { z } from 'zod';
import {
    LINE_PEOPLE,
    anyNumberShape,
    mapShape,
    readAs,
    unchanged
} from '../../../data/shapes/shapes.ts';
import type { RailEntry } from '../../../data/sources/config/rail.ts';
import type { SubtaskTarget } from './subtasks.ts';

/** A people field of a line, which a write sets to a list of person keys. */
export type PeopleAction = (typeof LINE_PEOPLE)[number];

/**
 * What one subtask button does to its line, besides setting its people: `done` and `reopen` tick
 * and clear it, `delete` takes it out, and `snooze`, `do` and `deadline` set that field to the
 * text given.
 */
const SUBTASK_TEXT_ACTIONS = ['done', 'reopen', 'snooze', 'delete', 'do', 'deadline'] as const;

/** One of the subtask actions that carry a text. */
export type SubtaskTextAction = (typeof SUBTASK_TEXT_ACTIONS)[number];

/**
 * What one follow-up button does to its note, besides setting its people: `done` marks it done and
 * `reopen` clears that, `delete` takes it out, and `do` and `after` set that field to the text
 * given.
 */
const FOLLOWUP_TEXT_ACTIONS = ['done', 'reopen', 'delete', 'do', 'after'] as const;

/** One of the follow-up actions that carry a text. */
export type FollowupTextAction = (typeof FOLLOWUP_TEXT_ACTIONS)[number];

/** The body a write carries. `kind` is the discriminator later writes are added on. */
export type ManifestWrite = { kind: 'manifest'; id: string; fields: Record<string, unknown> };

/**
 * The other body: one session dismissed from the rail or brought back to it, pinned to an area or
 * unpinned, renamed or given its own title back. A field the body does not name is not touched, and
 * a body naming none of the three is not a write.
 */
export type SessionWrite = {
    kind: 'session';
    id: string;
    hidden?: boolean;
    /** True pins the session to the top of its group in the sessions list, false unpins it. */
    top?: boolean;
    /** An absolute directory to pin the session to, or the empty string to unpin it. */
    area?: string;
    /** The title to show instead of the transcript's own, or the empty string to clear it. */
    title?: string;
};

/** One collection entry's fields set from the entry editor. */
export type EntryWrite = {
    kind: 'entry';
    collection: string;
    id: string;
    fields: Record<string, unknown>;
};

/**
 * An action on a line with the value it carries: a list of person keys for a people action, a
 * text for any other.
 */
type LineAct<Text extends string> =
    { action: Text; value?: string } | { action: PeopleAction; value: string[] };

/** One subtask line acted on: the host it hangs under, which line, and what the button does. */
export type SubtaskWrite = {
    kind: 'subtask';
    target: SubtaskTarget;
    key: string;
} & LineAct<SubtaskTextAction>;

/** One subtask line added to a host that may not have a block yet. */
export type SubtaskAddWrite = {
    kind: 'subtask-add';
    target: SubtaskTarget;
    fields: Record<string, unknown>;
};

/** One follow-up note acted on: the host it hangs under, which note, and what the button does. */
export type FollowupWrite = {
    kind: 'followup';
    target: SubtaskTarget;
    key: string;
} & LineAct<FollowupTextAction>;

/** One follow-up note added to a host that may not have a `followup:` block yet. */
export type FollowupAddWrite = {
    kind: 'followup-add';
    target: SubtaskTarget;
    fields: Record<string, unknown>;
};

/** Sections of the career file set from the career editor: the section and its new value. */
export type CareerWrite = { kind: 'career'; fields: Record<string, unknown> };

/**
 * A folder by the workspace folder that holds it (its name, absent for the hub's own folder) and
 * its path inside that folder.
 */
type FolderPlace = { root?: string; path: string };

/**
 * One new entry of one collection, a project included, in the hub `root` names (when it is absent,
 * the primary, else for the page the one hub of the workspace, `homeOf` of writes/hubs.ts): a row
 * of the collection's file, or with `folder` a folder of its own at that place holding its
 * `project.yml`.
 */
export type NewEntryWrite = {
    kind: 'new-entry';
    collection: string;
    fields: Record<string, unknown>;
    root?: string;
    folder?: FolderPlace;
};

/**
 * A record moved between its row and a folder of its own: Make Folder for Entry (`folder` the
 * place to make, the collection's place followed by its key when absent), Attach Folder to
 * Entry... (`folder` the folder there already) and Detach Folder. `id` is the record's id.
 */
export type FolderMoveWrite =
    | { kind: 'make-folder'; collection: string; id: string; folder?: FolderPlace }
    | { kind: 'attach-folder'; collection: string; id: string; folder: FolderPlace }
    | { kind: 'detach-folder'; collection: string; id: string };

/** One collection's entries in the order a drag left them: the identity values, all of them. */
export type ReorderWrite = { kind: 'reorder'; collection: string; order: string[] };

/** One entry of one collection taken out of its file, by the id the reader gave it. */
export type DeleteEntryWrite = { kind: 'delete-entry'; collection: string; id: string };

/**
 * One allowed scalar field of one generated feed entry, named by its internal id: its hub and the
 * field its file names it by (data/snapshot/hubs/feeds.ts).
 */
export type FeedFieldWrite = {
    kind: 'feed-field';
    feed: string;
    id: string;
    field: string;
    value: string | number | boolean | null;
};

/** One generated feed entry removed, named by its internal id. */
export type FeedDeleteWrite = { kind: 'feed-delete'; feed: string; id: string };

/** One position lead appended from the feed file's own form schema. */
export type LeadAddWrite = { kind: 'lead-add'; fields: Record<string, unknown> };

/**
 * One paper appended to the Lit Watch radar, from the literature search or Lit Watch's Add, in the
 * hub `root` names, or with none named in the hub a write naming none goes to.
 */
export type RadarAddWrite = { kind: 'radar-add'; fields: Record<string, unknown>; root?: string };

/** Where a paper saved to the Literature collection came from: its `source` field's options. */
const LITERATURE_SAVE_SOURCES = ['search', 'lit-watch', 'hand'] as const;

/**
 * One paper saved to the Literature collection of the hub `root` names, else of the primary when
 * an entry of its `collections:` names the `literature` registry, else, for the page, of the first
 * hub that does: the fields it carries, and where it came from. The server makes its key and its
 * `added` date.
 */
export type LiteratureSaveWrite = {
    kind: 'literature-save';
    source: (typeof LITERATURE_SAVE_SOURCES)[number];
    paper: Record<string, unknown>;
    root?: string;
};

/**
 * The lists of a deck's `present.yml` to write in one edit: the served root and the file's path
 * under it, each group's `slides:` as `{ group, base, slides }` (`base` is the list the page read,
 * which the file must hold, and `slides` the list to write), the `order:` list as `{ base,
 * entries }`, both the tokens of its entries, and each key the Present view's Overview sets as
 * `{ path, base, value }`, `value` null to take the key out. The body names at least one list or
 * key.
 */
export type DeckSlidesWrite = {
    kind: 'deck-slides';
    root: string;
    path: string;
    groups: { group: string; base: string[]; slides: string[] }[];
    order?: { base: string[]; entries: string[] };
    keys?: { path: string[]; base: unknown; value: unknown }[];
};

/**
 * One act on the files of a deck. `new` adds a slide file after the slide `after`; `duplicate`,
 * `delete` and `image` act on the slide `slide` of the deck's own files, whose file the page read
 * as `base`; `image` also names the file dropped and its bytes as base64; `create` makes a deck in
 * a folder of a served root, and `outline` makes one from a Markdown file.
 */
export type DeckEditWrite =
    | { kind: 'deck-edit'; act: 'new'; root: string; path: string; after?: string }
    | {
          kind: 'deck-edit';
          act: 'duplicate' | 'delete';
          root: string;
          path: string;
          slide: string;
          base: string;
      }
    | {
          kind: 'deck-edit';
          act: 'image';
          root: string;
          path: string;
          slide: string;
          base: string;
          name: string;
          data: string;
      }
    | { kind: 'deck-edit'; act: 'create'; root: string; folder: string; title: string }
    | { kind: 'deck-edit'; act: 'outline'; root: string; file: string };

/**
 * One LinkedIn idea stub and one idea promoted to a numbered post. The post names the idea by its
 * internal id: the hub whose LinkedIn folder holds it and its file's name.
 */
export type LinkedinIdeaWrite = { kind: 'linkedin-idea'; title: string; category: string };
export type LinkedinPostWrite = { kind: 'linkedin-post'; id: string };

/** One audit finding parked, or brought back, by the signature the scan gave it. */
export type AuditMuteWrite = { kind: 'audit-mute'; signature: string; muted: boolean };

/**
 * A folder added to the open workspace, by the path it was chosen as, a folder of the workspace
 * taken out by its name, or the workspace's folders put in the order the names give.
 */
export type RootsWrite =
    | { kind: 'roots'; action: 'add'; dir: string }
    | { kind: 'roots'; action: 'remove'; key: string }
    | { kind: 'roots'; action: 'order'; keys: string[] };

/**
 * The rail's whole list of pages, in order, each entry a label, a glyph name, a page key, and the
 * chord and heading glyph of its group in the view catalogue, each empty when it has none, and
 * whether its group takes the collection views whose entry names no group.
 */
export type RailWrite = {
    kind: 'rail';
    rail: RailEntry[];
};

/**
 * One option of a defaults file set to a value: the file's name, the dotted key path and the value,
 * which the writer checks against the option's control. `copy` adds the key to the file it is
 * written in even when the value is the one in force, which Edit in a file sends before it opens
 * the file at the key. `root` names the hub whose `.oculus/config.yml` a key of the hub list each
 * hub's own file is read for is written in (when it is absent, the primary).
 */
export type ConfigKeyWrite = {
    kind: 'config-key';
    file: string;
    key: string;
    value: unknown;
    copy?: true;
    root?: string;
};

/**
 * One option's value taken out of the file it was set in, so oculus's own value is in force again:
 * the defaults file's name, the dotted key path and the hub `root` names, as for a config-key
 * write.
 */
export type ConfigResetWrite = { kind: 'config-reset'; file: string; key: string; root?: string };

/**
 * One setting an app declares set to a value: the setting's whole key and the value, which the
 * writer checks against the declaration.
 */
export type AppSettingWrite = { kind: 'app-setting'; key: string; value: unknown };

/**
 * One list option or one family of a defaults file set to a whole value: the file's name, the
 * dotted key path, the value, and the value the page read there (`base`), which must still be the
 * value in force for the write to land. `copy` and `root` are as for a config-key write.
 */
export type ConfigValueWrite = {
    kind: 'config-value';
    file: string;
    key: string;
    value: unknown;
    base: unknown;
    copy?: true;
    root?: string;
};

/** A string that is not empty, which is what every id, name and key of a body is. */
const wordShape = z.string().min(1);

/** A list of words, which is what a deck write's two lists and a reorder are. */
const keysShape = unchanged(z.array(wordShape));

/** The `target` of a subtask body: `{ id }` for a manifest, `{ collection, id }` for an entry. */
const targetShape = z.object({
    id: wordShape,
    collection: wordShape.optional()
}) satisfies z.ZodType<SubtaskTarget>;

const manifestShape = z.object({
    kind: z.literal('manifest'),
    id: wordShape,
    fields: mapShape
}) satisfies z.ZodType<ManifestWrite>;

/** At least one of the four fields must be named, and each one named must be of its own type. */
const sessionShape = z
    .object({
        kind: z.literal('session'),
        id: wordShape,
        hidden: z.boolean().optional(),
        top: z.boolean().optional(),
        area: z.string().optional(),
        title: z.string().optional()
    })
    .refine(
        (write) =>
            write.hidden !== undefined ||
            write.top !== undefined ||
            write.area !== undefined ||
            write.title !== undefined
    ) satisfies z.ZodType<SessionWrite>;

const entryShape = z.object({
    kind: z.literal('entry'),
    collection: wordShape,
    id: wordShape,
    fields: mapShape
}) satisfies z.ZodType<EntryWrite>;

/** A text that is more than blanks. */
const filledShape = z.string().refine((one) => one.trim() !== '');

/** The keys a people action carries: a list of texts, each more than blanks. */
const peopleValueShape = z.array(filledShape);

/**
 * One action on a line of a block, after the `head` that names its kind, host and line: a text
 * action with an optional text value, or a people action with its list of keys. A people action
 * carrying anything else (a text, a number, a list holding a non-text or a blank key) is no write.
 * Each caller writes its kind as `kind: z.literal(...)` in the head, the form in which every body
 * of this file names the kind it is, which the list of recorded kinds is read from.
 */
function lineWriteShape<Head extends z.ZodRawShape, Text extends string>(
    head: Head,
    actions: readonly [Text, ...Text[]]
) {
    return z.union([
        z.object({ ...head, action: z.enum(actions), value: z.string().optional() }),
        z.object({ ...head, action: z.enum(LINE_PEOPLE), value: peopleValueShape })
    ]);
}

/**
 * The fields of a line add: a `do` that is more than blanks, and each people field, when given, a
 * list of filled keys.
 */
const lineAddFieldsShape = unchanged(
    z.looseObject({
        do: filledShape,
        lead: peopleValueShape.optional(),
        supervisors: peopleValueShape.optional(),
        collaborators: peopleValueShape.optional()
    })
);

const subtaskShape = lineWriteShape(
    { kind: z.literal('subtask'), target: targetShape, key: wordShape },
    SUBTASK_TEXT_ACTIONS
) satisfies z.ZodType<SubtaskWrite>;

const subtaskAddShape = z.object({
    kind: z.literal('subtask-add'),
    target: targetShape,
    fields: lineAddFieldsShape
}) satisfies z.ZodType<SubtaskAddWrite>;

const followupShape = lineWriteShape(
    { kind: z.literal('followup'), target: targetShape, key: wordShape },
    FOLLOWUP_TEXT_ACTIONS
) satisfies z.ZodType<FollowupWrite>;

const followupAddShape = z.object({
    kind: z.literal('followup-add'),
    target: targetShape,
    fields: lineAddFieldsShape
}) satisfies z.ZodType<FollowupAddWrite>;

const careerShape = z.object({
    kind: z.literal('career'),
    fields: mapShape
}) satisfies z.ZodType<CareerWrite>;

const folderPlaceShape = z.object({
    root: z.string().optional(),
    path: z.string()
}) satisfies z.ZodType<FolderPlace>;

const newEntryShape = z.object({
    kind: z.literal('new-entry'),
    collection: wordShape,
    fields: mapShape,
    root: z.string().optional(),
    folder: folderPlaceShape.optional()
}) satisfies z.ZodType<NewEntryWrite>;

const folderMoveShape = z.discriminatedUnion('kind', [
    z.object({
        kind: z.literal('make-folder'),
        collection: wordShape,
        id: wordShape,
        folder: folderPlaceShape.optional()
    }),
    z.object({
        kind: z.literal('attach-folder'),
        collection: wordShape,
        id: wordShape,
        folder: folderPlaceShape
    }),
    z.object({ kind: z.literal('detach-folder'), collection: wordShape, id: wordShape })
]) satisfies z.ZodType<FolderMoveWrite>;

const reorderShape = z.object({
    kind: z.literal('reorder'),
    collection: wordShape,
    order: keysShape
}) satisfies z.ZodType<ReorderWrite>;

const deleteEntryShape = z.object({
    kind: z.literal('delete-entry'),
    collection: wordShape,
    id: wordShape
}) satisfies z.ZodType<DeleteEntryWrite>;

/** The value a feed field takes: null to clear it, text, a number or a boolean. */
export const feedValueShape = z.union([z.null(), z.string(), anyNumberShape, z.boolean()]);

const feedFieldShape = z.object({
    kind: z.literal('feed-field'),
    feed: wordShape,
    id: wordShape,
    field: wordShape,
    value: feedValueShape
}) satisfies z.ZodType<FeedFieldWrite>;

const feedDeleteShape = z.object({
    kind: z.literal('feed-delete'),
    feed: wordShape,
    id: wordShape
}) satisfies z.ZodType<FeedDeleteWrite>;

const leadAddShape = z.object({
    kind: z.literal('lead-add'),
    fields: mapShape
}) satisfies z.ZodType<LeadAddWrite>;

const radarAddShape = z.object({
    kind: z.literal('radar-add'),
    fields: mapShape,
    root: z.string().optional()
}) satisfies z.ZodType<RadarAddWrite>;

const literatureSaveShape = z.object({
    kind: z.literal('literature-save'),
    source: z.enum(LITERATURE_SAVE_SOURCES),
    paper: mapShape,
    root: z.string().optional()
}) satisfies z.ZodType<LiteratureSaveWrite>;

/** A missing `category` is the empty category; a `category` that is not text refuses the body. */
const linkedinIdeaShape = z.object({
    kind: z.literal('linkedin-idea'),
    title: z.string(),
    category: z.string().default('')
}) satisfies z.ZodType<LinkedinIdeaWrite>;

const linkedinPostShape = z.object({
    kind: z.literal('linkedin-post'),
    id: wordShape
}) satisfies z.ZodType<LinkedinPostWrite>;

const deckSlidesShape = z
    .object({
        kind: z.literal('deck-slides'),
        root: wordShape,
        path: wordShape,
        groups: z.array(z.object({ group: wordShape, base: keysShape, slides: keysShape })),
        order: z.object({ base: keysShape, entries: keysShape }).optional(),
        keys: z
            .array(z.object({ path: keysShape, base: z.unknown(), value: z.unknown() }))
            .optional()
    })
    .refine(
        (body) => body.groups.length > 0 || body.order !== undefined || (body.keys ?? []).length > 0
    ) satisfies z.ZodType<DeckSlidesWrite>;

const deckEditShape = z.discriminatedUnion('act', [
    z.object({
        kind: z.literal('deck-edit'),
        act: z.literal('new'),
        root: wordShape,
        path: wordShape,
        after: z.string().optional()
    }),
    z.object({
        kind: z.literal('deck-edit'),
        act: z.enum(['duplicate', 'delete']),
        root: wordShape,
        path: wordShape,
        slide: wordShape,
        base: z.string()
    }),
    z.object({
        kind: z.literal('deck-edit'),
        act: z.literal('image'),
        root: wordShape,
        path: wordShape,
        slide: wordShape,
        base: z.string(),
        name: wordShape,
        data: z.string()
    }),
    z.object({
        kind: z.literal('deck-edit'),
        act: z.literal('create'),
        root: wordShape,
        folder: z.string(),
        title: z.string()
    }),
    z.object({
        kind: z.literal('deck-edit'),
        act: z.literal('outline'),
        root: wordShape,
        file: wordShape
    })
]) satisfies z.ZodType<DeckEditWrite>;

const undoShape = z.object({
    kind: z.literal('undo'),
    at: wordShape
}) satisfies z.ZodType<UndoWrite>;

const auditMuteShape = z.object({
    kind: z.literal('audit-mute'),
    signature: wordShape,
    muted: z.boolean()
}) satisfies z.ZodType<AuditMuteWrite>;

/**
 * A row of the rail keeps its five strings, the last two empty when not sent, and its two flags,
 * each false when not sent, and no other key.
 */
const railShape = z.object({
    kind: z.literal('rail'),
    rail: z.array(
        z.object({
            label: z.string(),
            glyph: z.string(),
            page: z.string(),
            chord: z.string().default(''),
            group_glyph: z.string().default(''),
            unplaced_collections: z.boolean().default(false),
            project_boards: z.boolean().default(false)
        })
    )
}) satisfies z.ZodType<RailWrite>;

const rootsShape = z.discriminatedUnion('action', [
    z.object({ kind: z.literal('roots'), action: z.literal('add'), dir: z.string() }),
    z.object({ kind: z.literal('roots'), action: z.literal('remove'), key: z.string() }),
    z.object({ kind: z.literal('roots'), action: z.literal('order'), keys: z.array(z.string()) })
]) satisfies z.ZodType<RootsWrite>;

/** The `value` key must be there, whatever it holds; an absent one is not a write. */
const configKeyShape = z.object({
    kind: z.literal('config-key'),
    file: wordShape,
    key: wordShape,
    value: z.unknown(),
    copy: z.literal(true).optional(),
    root: z.string().optional()
}) satisfies z.ZodType<ConfigKeyWrite>;

const configResetShape = z.object({
    kind: z.literal('config-reset'),
    file: wordShape,
    key: wordShape,
    root: z.string().optional()
}) satisfies z.ZodType<ConfigResetWrite>;

/** The `value` key must be there, whatever it holds; an absent one is not a write. */
const appSettingShape = z.object({
    kind: z.literal('app-setting'),
    key: wordShape,
    value: z.unknown()
}) satisfies z.ZodType<AppSettingWrite>;

/** Both `value` and `base` must be there, whatever they hold; an absent one is not a write. */
const configValueShape = z.object({
    kind: z.literal('config-value'),
    file: wordShape,
    key: wordShape,
    value: z.unknown(),
    base: z.unknown(),
    copy: z.literal(true).optional(),
    root: z.string().optional()
}) satisfies z.ZodType<ConfigValueWrite>;

/** The body as a manifest write, or null when it is not one. */
export function manifestWrite(body: unknown): ManifestWrite | null {
    return readAs(manifestShape, body);
}

/**
 * The body as a session write, or null when it is not one. A field of the wrong type makes the
 * whole body unknown rather than being dropped quietly, and a body carrying none of the four
 * fields is not a write either: there would be nothing to do and nothing to answer with.
 */
export function sessionWrite(body: unknown): SessionWrite | null {
    return readAs(sessionShape, body);
}

/** The body as an entry write, or null when it is not one. */
export function entryWrite(body: unknown): EntryWrite | null {
    return readAs(entryShape, body);
}

/** The body as a subtask write, or null when it is not one. */
export function subtaskWrite(body: unknown): SubtaskWrite | null {
    return readAs(subtaskShape, body);
}

/** The body as a subtask add, or null when it is not one. */
export function subtaskAdd(body: unknown): SubtaskAddWrite | null {
    return readAs(subtaskAddShape, body);
}

/** The body as a follow-up write, or null when it is not one. */
export function followupWrite(body: unknown): FollowupWrite | null {
    return readAs(followupShape, body);
}

/** The body as a follow-up add, or null when it is not one. */
export function followupAdd(body: unknown): FollowupAddWrite | null {
    return readAs(followupAddShape, body);
}

/** The body as a career write, or null when it is not one. */
export function careerWrite(body: unknown): CareerWrite | null {
    return readAs(careerShape, body);
}

/** The body as a new entry, or null when it is not one. */
export function newEntry(body: unknown): NewEntryWrite | null {
    return readAs(newEntryShape, body);
}

/**
 * The body as a reorder, or null when it is not one. An order of no values is a reorder of a file
 * with no entries in it and is answered by the writer, not refused here: what is refused here is a
 * body that is not the shape, an order that is not a list of words above all.
 */
export function reorderWrite(body: unknown): ReorderWrite | null {
    return readAs(reorderShape, body);
}

/** The body as an entry deletion, or null when it is not one. */
export function deleteEntryWrite(body: unknown): DeleteEntryWrite | null {
    return readAs(deleteEntryShape, body);
}

/** The body as one feed field write, including null to clear the field. */
export function feedFieldWrite(body: unknown): FeedFieldWrite | null {
    return readAs(feedFieldShape, body);
}

/** The body as one feed deletion. */
export function feedDeleteWrite(body: unknown): FeedDeleteWrite | null {
    return readAs(feedDeleteShape, body);
}

/** The body as one new position lead. */
export function leadAddWrite(body: unknown): LeadAddWrite | null {
    return readAs(leadAddShape, body);
}

/** The body as one new Lit Watch entry. */
export function radarAddWrite(body: unknown): RadarAddWrite | null {
    return readAs(radarAddShape, body);
}

/** The body as one paper saved to the Literature collection. */
export function literatureSaveWrite(body: unknown): LiteratureSaveWrite | null {
    return readAs(literatureSaveShape, body);
}

/** The body as one new LinkedIn idea. Empty titles reach the writer and become field refusals. */
export function linkedinIdeaWrite(body: unknown): LinkedinIdeaWrite | null {
    return readAs(linkedinIdeaShape, body);
}

/** The body as one LinkedIn idea filename to promote. */
export function linkedinPostWrite(body: unknown): LinkedinPostWrite | null {
    return readAs(linkedinPostShape, body);
}

/**
 * The body as a write of a deck's lists, or null when it is not one: a body that holds one `group`,
 * its `base` and `slides` at the top, with no `groups` list, is not one. A list that repeats a name
 * or names none the group knows is of the right shape and reaches the writer, which is where it is
 * refused: the refusal names what was wrong with it rather than the body being unknown to the
 * route.
 */
export function deckSlidesWrite(body: unknown): DeckSlidesWrite | null {
    return readAs(deckSlidesShape, body);
}

/** The body as an act on a deck's files, or null when it is not one. */
export function deckEditWrite(body: unknown): DeckEditWrite | null {
    return readAs(deckEditShape, body);
}

/** One recorded change taken back, addressed by the moment the log stamped it. */
export type UndoWrite = { kind: 'undo'; at: string };

/** The body as an undo, or null when it is not one. */
export function undoWrite(body: unknown): UndoWrite | null {
    return readAs(undoShape, body);
}

/** The body as a move of a record between its row and a folder, or null when it is not one. */
export function folderMoveWrite(body: unknown): FolderMoveWrite | null {
    return readAs(folderMoveShape, body);
}

/**
 * The body as a mute write, or null when it is not one. The signature itself is checked by the
 * writer.
 */
export function auditMuteWrite(body: unknown): AuditMuteWrite | null {
    return readAs(auditMuteShape, body);
}

/**
 * The body as a rail write, or null when it is not one: a list of maps of three strings. What the
 * strings may be is the writer's to check, against the file it writes.
 */
export function railWrite(body: unknown): RailWrite | null {
    return readAs(railShape, body);
}

/**
 * The body as a roots write, or null when it is not one. What the folder may be is the writer's.
 */
export function rootsWrite(body: unknown): RootsWrite | null {
    return readAs(rootsShape, body);
}

/**
 * The body as a config-key write, or null when it is not one: a file and a key that are non-empty
 * strings and a value that is present, whatever it is. Whether the file and the key name an option
 * and the value fits it is the writer's to say.
 */
export function configKeyWrite(body: unknown): ConfigKeyWrite | null {
    return readAs(configKeyShape, body);
}

/**
 * The body as a config-reset write, or null when it is not one: a file and a key that are non-empty
 * strings. Whether they name an option is the writer's to say.
 */
export function configResetWrite(body: unknown): ConfigResetWrite | null {
    return readAs(configResetShape, body);
}

/**
 * The body as an app-setting write, or null when it is not one: a non-empty key and a value that
 * is present, whatever it is. Whether the key is a declared setting and the value fits it is the
 * writer's to say.
 */
export function appSettingWrite(body: unknown): AppSettingWrite | null {
    return readAs(appSettingShape, body);
}

/**
 * The body as a config-value write, or null when it is not one: a file and a key that are non-empty
 * strings, and a value and a base that are present, whatever they are. Whether the file and the key
 * name a list or a family and the value fits it is the writer's to say.
 */
export function configValueWrite(body: unknown): ConfigValueWrite | null {
    return readAs(configValueShape, body);
}
