// Layer 2, client state, pure. What a view reads of one hub's lists, the `lists` of the hub
// vocabularies the snapshot carries (`HubVocabs` of data/model, which `hubVocabs()` of the
// selectors gives): the collections the hub lists that are no feed's file, the file of one
// collection, the key it lists its projects under, the setting of the place a new entry's folder is
// made in, the hub's tiers, and the projects collection of each hub as an Add writes to it. The
// readers live in the data layer, which the layer table lets a view reach only through state, so
// the Add box, New project, Make Folder for Entry, Detach Folder, the Attach picker and the
// Settings section New entries read them here, by one rule.

import { byKey } from '../../../data/helpers/guards.ts';
import { PROJECTS_TARGET, hubId, projectsKeyIn } from '../../../data/helpers/hub-names.ts';
import {
    newEntryFolder,
    primaryKeyOf,
    type Collection,
    type HubVocab,
    type HubVocabs,
    type ListedCollection,
    type NewEntryFolder,
    type SchemaField
} from '../../../data/model/index.ts';
import { vocabKeys } from '../../../data/shapes/vocab-keys.ts';
import { vocabOf } from '../words/tones.ts';

/** The vocabularies of every hub, as the selectors give them, null before the snapshot. */
type Vocabs = HubVocabs | null;

/** The lists of the hub `hub`, or undefined for a hub the snapshot carries none of. */
function listsOf(vocabs: Vocabs, hub: string): HubVocab | undefined {
    return byKey(vocabs?.lists ?? {}, hub);
}

/** Whether the registry word `registry` names a feed's file in the hub `hub`. */
export function isFeedIn(vocabs: Vocabs, hub: string, registry?: string): boolean {
    const feeds: readonly string[] = listsOf(vocabs, hub)?.feeds ?? [];
    return registry !== undefined && feeds.includes(registry);
}

/** The entries of the hub's `collections:` list that are no feed's file, in the list's order. */
export function collectionsIn(vocabs: Vocabs, hub: string): ListedCollection[] {
    return (listsOf(vocabs, hub)?.collections ?? []).filter(
        (one) => !isFeedIn(vocabs, hub, one.registry)
    );
}

/** The file of the collection `collection` in the hub, by its path in the hub, else its key. */
export function collectionFileIn(vocabs: Vocabs, hub: string, collection: string): string {
    const entry = listsOf(vocabs, hub)?.collections.find((one) => one.key === collection);
    return entry?.file ?? collection;
}

/**
 * The key the hub lists its projects collection under, the key the server writes a new project of
 * that hub under (`projectsKeyIn`, the one rule both read).
 */
export function projectsKeyOf(vocabs: Vocabs, hub: string): string {
    return projectsKeyIn(listsOf(vocabs, hub)?.collections ?? []);
}

/**
 * The setting of the new entries of `collection` in the hub, of the tier `tier` for a project: the
 * place their folder is made in and whether the box "Give it a folder" starts ticked.
 */
export function entryFolderSetting(
    vocabs: Vocabs,
    hub: string,
    collection: string,
    tier?: string
): NewEntryFolder {
    const held = listsOf(vocabs, hub)?.new_entry_folders ?? { collections: {}, projects: {} };
    return newEntryFolder(held, collection, projectsKeyOf(vocabs, hub), tier);
}

/** The tiers of the hub's words, in their order. */
export function tiersIn(hub: string): string[] {
    return vocabKeys(vocabOf(hub).tiers);
}

/**
 * A hub's collection as an Add writes to it: its id, its hub, its key field, its registry and its
 * schema.
 */
export type AddHolder = Pick<Collection, 'id' | 'root' | 'primary_key' | 'registry' | 'schema'>;

/**
 * The projects collection of each hub of `hubs`, as an Add writes to it: named by the key the hub
 * lists it under (`projectsKeyOf`), with the registry word of its entry and the schema of its
 * projects in that hub (`schemaOf`, Oculus's projects schema with the fields the hub adds), keyed
 * by that schema's primary key.
 */
export function projectHolders(
    vocabs: Vocabs,
    hubs: readonly string[],
    schemaOf: (hub: string) => SchemaField[]
): AddHolder[] {
    return hubs.map((hub) => {
        const schema = schemaOf(hub);
        const key = primaryKeyOf(schema);
        return {
            id: hubId(hub, projectsKeyOf(vocabs, hub)),
            root: hub,
            registry: PROJECTS_TARGET,
            schema,
            ...(key === null ? {} : { primary_key: key })
        };
    });
}
