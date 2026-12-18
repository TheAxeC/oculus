// Layer 2, client state. What a new entry is made of before it is written: the fields the Add box
// of a collection asks for, the task that `:task-add <title>` writes, in the tasks collection of
// the hub chosen, or with none chosen of the hub the hub rule gives (`chosenHub` of
// state/shared/page/hubs.ts: the one hub holding tasks, else the primary when it holds them, else
// none), and the person a person picker's Add person writes. A task and a person get their key from
// their words by one rule (`freeKey`). Pure, so the rules are tested without a browser; the
// refusals of a value the file holds and of a value that is empty are the server's
// (server/edit/writes/entries.ts), and are shown as it words them.

import { slugOf } from '../../data/helpers/guards.ts';
import { VOCAB_PREFIX, bareId, keyOf, rootOf } from '../../data/helpers/hub-names.ts';
import { chosenHub, hubsTaking, writingTargets, type WritingTarget } from '../shared/page/hubs.ts';
import { oneWordWith, type WordsOf } from '../../data/shapes/vocab-keys.ts';
import { displayFields } from '../../data/model/index.ts';

export { targetWords, type WritingTarget } from '../shared/page/hubs.ts';
import type { Collection, SchemaField } from '../../data/model/index.ts';
import { t } from '../shared/words/text.ts';
import type { WriteAnswer } from '../shared/stores/shapes.ts';

/** The longest key a task or a person is given, however long its words. */
const TASK_KEY_MAX = 80;

/**
 * The people fields an Add box asks whether or not the schema marks them required, by their
 * literal names as ruled, whatever the rows of `roles:` name.
 */
const ASKED_PEOPLE = ['lead', 'supervisors', 'collaborators'];

/**
 * The fields an Add box asks for when it adds to a collection, each once, in the schema's order:
 * the file's primary key `primaryKey`, every field the schema marks required, always or under a
 * condition (events' `link`, required while `role` is `present`, which the box asks as an optional
 * field), and the people fields `lead`, `supervisors` and `collaborators` (a venue: its id and its
 * name; a task: its key, title and status, its lead, its collaborators and its supervisors). How
 * each is asked, a typed line, a pick or a multi-pick, is the box's
 * (views/shared/forms/entry/entry-add.ts). A primary key the schema does not name, the one a file
 * with no schema names on its `collections:` entry, is asked first as text; a file with no primary
 * key is asked its other fields, and the write that follows is refused with the sentence that says
 * why.
 */
export function askFields(
    schema: SchemaField[] | undefined,
    primaryKey: string | null
): SchemaField[] {
    const own = schema ?? [];
    const asked = own.filter(
        (one) =>
            one.field === primaryKey ||
            one.required === true ||
            typeof one.required === 'object' ||
            ASKED_PEOPLE.includes(one.field)
    );
    const named = primaryKey !== null && !own.some((one) => one.field === primaryKey);
    return named ? [{ field: primaryKey, type: 'text' }, ...asked] : asked;
}

/** The flag of a vocabulary word that marks the word a new entry's field starts at. */
const START_FLAG = 'new_idea';

/**
 * The fields a new entry starts at without its Add box asking them: each field of `schema` whose
 * `foreign_key` names one vocab list (`vocab.<key>`) of which exactly one word carries `new_idea`,
 * at that word, read from the words `config` of the hub the entry is written to. The projects
 * schema's `stage` names `vocab.stages`, so a new project starts at the stage carrying it.
 */
export function startWords(
    schema: readonly SchemaField[] | undefined,
    config: Record<string, unknown>
): Record<string, string> {
    const start: Record<string, string> = {};
    for (const one of schema ?? []) {
        const keys = Array.isArray(one.foreign_key) ? one.foreign_key : [];
        const [list] = keys;
        if (keys.length !== 1 || !list.startsWith(VOCAB_PREFIX)) continue;
        const word = oneWordWith(config, list.slice(VOCAB_PREFIX.length), START_FLAG);
        if (word !== undefined) start[one.field] = word;
    }
    return start;
}

/**
 * The key `words` make that `taken` does not hold: the words as lowercase ASCII words joined by
 * hyphens, accents taken off and cut to `TASK_KEY_MAX`, and `-2`, `-3` and on, inside the same
 * length, while `taken` holds it. Words with no ASCII letter or digit after the accents are taken
 * off give the empty text, which is no key.
 */
function freeKey(words: string, taken: ReadonlySet<string>): string {
    let key = slugOf(words, TASK_KEY_MAX);
    if (key === '') return '';
    for (let n = 2; taken.has(key); n += 1) {
        const suffix = `-${n}`;
        key = `${slugOf(words, TASK_KEY_MAX - suffix.length)}${suffix}`;
    }
    return key;
}

/** The values of the primary key the entries of a collection hold, which are their ids' keys. */
function takenKeys(collection: Collection): Set<string> {
    return new Set(collection.entries.map((entry) => bareId(entry)));
}

/**
 * The fields of a new entry of `home` made from `words` and the key `key` they give: the key under
 * the file's primary key, and the words under the field of the schema ranked `display: 1`, the
 * field a reference to the entry shows. A file with no primary key gets no key, and the write is
 * refused with the sentence that says why; a schema that ranks no field gets no words.
 */
function madeFields(home: Collection, key: string, words: string): Record<string, unknown> {
    const shown = displayFields(home.schema).at(0);
    return {
        ...(home.primary_key === undefined ? {} : { [home.primary_key]: key }),
        ...(shown === undefined ? {} : { [shown]: words })
    };
}

/**
 * What `:task-add` makes of a title: the fields of the task, the name of the hub it is added to and
 * that hub's key of the collection, or why it adds nothing.
 */
type TaskFields =
    { fields: Record<string, unknown>; hub: string; collection: string } | { refusal: Refusal };

/** Why a title adds no task: its words, its key, no tasks collection, or no hub chosen. */
type Refusal = 'title' | 'key' | 'collection' | 'hub';

/**
 * The task a title makes in `home`, the collection flagged `tasks` of the hub it is added to. The
 * key is the title as lowercase ASCII words joined by hyphens, accents taken off and cut to
 * `TASK_KEY_MAX`; a key the file holds already gets `-2`, `-3` and on, inside the same length. The
 * key and the title are written as `madeFields` places them. An empty title, a title that gives no
 * key (no ASCII letter or digit after the accents are taken off) and no tasks collection give a
 * refusal and no fields. The task's status is the word of `statuses` carrying `default_task` in
 * `config`, the words of the hub it is added to, and none when no word or more than one does
 * (`oneWordWith`).
 */
function taskFields(
    title: string,
    home: Collection | undefined,
    config: Record<string, unknown>
): TaskFields {
    const words = title.trim();
    if (words === '') return { refusal: 'title' };
    if (home?.schema === undefined) return { refusal: 'collection' };
    const key = freeKey(words, takenKeys(home));
    if (key === '') return { refusal: 'key' };
    const status = oneWordWith(config, 'statuses', 'default_task');
    return {
        fields: { ...madeFields(home, key, words), ...(status === undefined ? {} : { status }) },
        hub: rootOf(home),
        collection: bareId(home)
    };
}

/** The sentence that says why a title adds no task. */
function refusalWords(refusal: Refusal): string {
    if (refusal === 'title') return t('app.palette.task_add_title');
    if (refusal === 'key') return t('app.palette.task_add_key');
    if (refusal === 'hub') return t('app.palette.task_add_which_hub');
    return t('app.palette.task_add_collection');
}

/**
 * The sentence that says why a title adds no task whichever hub takes it, its words or its key
 * refused, or the empty text when it makes one: what Add Task says before it asks the hub.
 */
export function taskTitleRefusal(title: string): string {
    const words = title.trim();
    if (words === '') return refusalWords('title');
    return slugOf(words, TASK_KEY_MAX) === '' ? refusalWords('key') : '';
}

/**
 * The tasks collections a task can be added to, each with its hub: in the hubs' order, the primary
 * first and then the workspace's (`writingTargets`), a hub holding two offering each. The palette's
 * list of `:task-add` reads it, and words each by `targetWords`.
 */
export function taskTargets(
    collections: readonly Collection[],
    primary: string | null
): WritingTarget[] {
    return writingTargets(collections, primary);
}

/** The collections of `collections` whose key in their hub is `key`. */
export function collectionsKeyed(collections: readonly Collection[], key: string): Collection[] {
    return collections.filter((one) => bareId(one) === key);
}

/**
 * What `:task-add` did: the id in the portfolio of the task written, which the write answers with,
 * and the key in its hub of the collection it went to, or the sentence saying why it wrote none.
 */
export type TaskAdded =
    | { id: string; label: string; collection: string; said: '' }
    | { id: ''; label: ''; collection: ''; said: string };

/** What `:task-add` answers when it writes no task, with the sentence saying why. */
function noTask(said: string): TaskAdded {
    return { id: '', label: '', collection: '', said };
}

/**
 * Add the task a title makes (`taskFields`) with `write`, which is the `new-entry` write of the
 * tasks collection of the hub it names. `collections` are the tasks collections of the hubs, each
 * carrying its hub's name in `root`; the task goes to the hub `hub` names, or, with none named, to
 * the hub `chosenHub` gives: the one hub holding tasks, else the primary when it holds them. A
 * refusal of the title, of the key or of the collection, and a refusal of the write, come back as
 * the sentence to say; a hub named that holds no tasks collection is said by its name, no hub
 * holding one by the workspace, and several holding one with none chosen by asking which. A hub
 * holding two tasks collections takes the task in the one `collection` names (its key in the
 * hub); with none named it is asked which, so the second is never passed over. The status is read
 * in the words of that hub, given as `wordsOf`, and in `config` without it.
 */
export async function addTask(
    title: string,
    collections: readonly Collection[],
    primary: string | null,
    config: Record<string, unknown>,
    write: (
        collection: string,
        fields: Record<string, unknown>,
        root: string
    ) => Promise<WriteAnswer>,
    hub?: string,
    wordsOf?: WordsOf,
    collection?: string
): Promise<TaskAdded> {
    const offered = hubsTaking(collections, primary);
    const chosen = hub ?? chosenHub(offered, primary);
    if (chosen === undefined && offered.length > 1) return noTask(refusalWords('hub'));
    const held = collections.filter((one) => rootOf(one) === chosen);
    if (collection === undefined && held.length > 1) {
        return noTask(t('app.palette.task_add_which_collection', chosen ?? ''));
    }
    const home =
        collection === undefined ? held.at(0) : held.find((one) => bareId(one) === collection);
    const words = home === undefined ? config : (wordsOf?.(rootOf(home)) ?? config);
    const made = taskFields(title, home, words);
    if ('refusal' in made) {
        const said =
            made.refusal === 'collection' && hub !== undefined
                ? t('app.palette.task_hub_collection', hub)
                : refusalWords(made.refusal);
        return noTask(said);
    }
    const answer = await write(made.collection, made.fields, made.hub);
    if (!answer.ok) return noTask(answer.error ?? t('editor.failed', ''));
    const refused = answer.refused.map((one) => one.reason).join('; ');
    if (refused !== '' || answer.id === undefined) return noTask(refused);
    return { id: answer.id, label: title.trim(), collection: made.collection, said: '' };
}

/**
 * The words a person picker offers to add as a new person, and the empty text when it offers none:
 * the typed text trimmed, when it gives a key (`freeKey`) and is, compared without case, the name
 * or the key of no person among `people`, the field's choices with those already chosen included. A
 * partial match offers the Add as well, so a person whose name holds another's can be added.
 */
export function personToAdd(
    typed: string,
    people: readonly { id: string; label: string }[]
): string {
    const words = typed.trim();
    if (freeKey(words, new Set()) === '') return '';
    const needle = words.toLowerCase();
    const named = people.some(
        (one) => one.id.toLowerCase() === needle || one.label.toLowerCase() === needle
    );
    return named ? '' : words;
}

/**
 * What an Add person did: the key of the person written, which the field picks, or the sentence
 * saying why it wrote none.
 */
export type PersonAdded = { key: string; said: '' } | { key: ''; said: string };

/**
 * Add the person `name` names to the people registry of the hub `hub`, the hub of the record being
 * edited, with `write`, the `new-entry` write of that hub's people collection. With `hub` null the
 * registry is the one hub's when one hub holds a people collection, and none when several do, since
 * no primary names one of them. `name` is the words `personToAdd` offered, which give a key. The
 * key is made from the name as a task's is from its title (`freeKey`), `-2` and on while that
 * registry holds it, and written under the file's primary key; the words trimmed are written under
 * the field its schema ranks `display: 1` (`madeFields`). A hub with no people collection, several
 * with none named, and a refusal of the write come back as the sentence to say.
 */
export async function addPerson(
    name: string,
    collections: readonly Collection[],
    hub: string | null,
    write: (
        collection: string,
        fields: Record<string, unknown>,
        root: string
    ) => Promise<WriteAnswer>
): Promise<PersonAdded> {
    const words = name.trim();
    const offered = hubsTaking(collections, null);
    const named = hub ?? chosenHub(offered, null);
    if (named === undefined && offered.length > 1) {
        return { key: '', said: t('editor.add_person_which_hub') };
    }
    const home = collections.find((one) => rootOf(one) === named);
    if (home?.schema === undefined) {
        return { key: '', said: t('editor.add_person_collection') };
    }
    const key = freeKey(words, takenKeys(home));
    const answer = await write(bareId(home), madeFields(home, key, words), rootOf(home));
    if (!answer.ok) return { key: '', said: answer.error ?? t('editor.failed', '') };
    const refused = answer.refused.map((one) => one.reason).join('; ');
    if (refused !== '' || answer.id === undefined) return { key: '', said: refused };
    return { key: keyOf(answer.id), said: '' };
}

/**
 * An Add person of a form that a Revert or a Discard can undo: `reverts` counts the form's Reverts
 * (or Discards), read as the write is sent and again as it answers, and an answer that comes after
 * a later one is taken as no key and no sentence, so the field stays as the Revert left it. The
 * person stays written in the registry.
 */
export function unlessReverted(
    add: (name: string) => Promise<PersonAdded>,
    reverts: () => number
): (name: string) => Promise<PersonAdded> {
    return async (name) => {
        const sent = reverts();
        const done = await add(name);
        return reverts() === sent ? done : { key: '', said: '' };
    };
}
