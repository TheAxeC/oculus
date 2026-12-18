// Layer 2, client state. The thing an entry form edits, whichever kind it is: an entry of a
// collection file, an entry of a generated feed (a lead, a Lit Watch paper) or the career file. An
// editor tab holds one, the page of an entry reads its title and values from one, and the form
// draft judges the unsaved edits of all three kinds through it.
//
// A page entry names its schema, its saved values by field, the fields the form never writes and
// the id a write names it by. The three kinds are written by different endpoints (`entry`,
// `feed-field` one field at a time, `career`), which entry-save.ts picks by `kind`.
//
// An entry with a key, of a collection or a feed whose file has no `schema:` list that reads, has a
// page all the same, with no schema: there is nothing to build a form from, so that page is
// read-only, and a view tells it by `PageEntry.schema` being undefined. A feed entry with no key
// has no page. The career file has no page without a schema.
//
// A page is found again from its name: `<hub>:<collection>:<key>` for an entry of a collection or
// a feed, the hub and the key being the entry's (the key a feed entry has is the identity the feed
// views give it, state/shared/page/idents.ts), and `career` for the career file. That is what lets
// the draft of a tab that is not on screen be judged against the snapshot now. A tab on a page
// names the entry by its hub and its key, two fields of its state (`entryPageState`), and never by
// its internal id.
//
// The view and the state that open an entry's page are `pageView`'s. A view that names an entry by
// its internal id, as a project card's tag, a Focus line or a band card does, finds that page
// through `entryPage`, or `venuePage` for a venue, in the collection of the id's own hub, so every
// such press opens the same page through one lookup and none opens a collection in its place.

import {
    addressOfId,
    bareId,
    collectionsOf,
    hubId,
    keyOf,
    rootOf,
    type RegistryWord
} from '../../data/helpers/hub-names.ts';
import type {
    Career,
    Collection,
    Entry,
    FeedData,
    FeedKind,
    FeedsPayload,
    Id,
    SchemaField,
    Snapshot,
    Venue
} from '../../data/model/index.ts';
import { entryIdOf, entryTitleOf, primaryKeyOf } from '../../data/model/index.ts';
import { feedEntryId, feedEntryOf, feedIdents, feedRoot } from '../shared/page/idents.ts';
import type { ReadMemo } from '../shared/stores/shapes.ts';
import type { DraftTarget } from './form-draft.ts';
import { fixedFields, formFieldsOf } from './record-fields.ts';
import { fieldDiffers, hasWords } from './record-values.ts';
import type { FormField } from './schema.ts';
import type { SettledStore } from './settled.svelte.ts';

/** The name of the career file's page and of its draft. */
export const CAREER = 'career';

/** The feeds whose entries have a page of their own. */
export const PAGE_FEEDS: FeedKind[] = ['leads', 'radar'];

/**
 * The schema of the feed's file in the hub `root`, or, in a feed not merged across hubs, of its one
 * file; undefined for a file with no schema.
 */
export function feedSchemaOf(
    feed: Pick<FeedData, 'schema'> & { hubSchemas?: Record<string, SchemaField[]> },
    root: string
): SchemaField[] | undefined {
    const held = feed.hubSchemas;
    if (held === undefined) return feed.schema;
    return Object.hasOwn(held, root) ? held[root] : undefined;
}

/** Whether a name is a feed whose entries have a page of their own. */
export function isPageFeed(name: string): name is 'leads' | 'radar' {
    return PAGE_FEEDS.some((kind) => kind === name);
}

export type PageEntry = {
    kind: 'collection' | 'feed' | 'career';
    /** The collection key, the feed kind, or `career`. */
    collection: string;
    /** The entry the page is for: an entry's internal id, a feed entry's identity. */
    key: string;
    /** What the page is for: `<hub>:<collection>:<key>`, and `career` for the career file. */
    name: string;
    /** The id a write names the entry by: its internal id; the empty text for the career file. */
    writeId: string;
    /** The name of the hub the entry is of; the empty text for the career file. */
    root: string;
    title: string;
    /** The file's schema; undefined for a file with no `schema:` list that reads. */
    schema: SchemaField[] | undefined;
    /** The saved values by field name. */
    values: Record<string, unknown>;
    /** The fields the form shows and never writes. */
    fixed: string[];
    /** The other entries' values, whose shape a field this entry lacks follows. */
    peers: Record<string, unknown>[];
};

/** The name of the page of the entry of the internal id `id` of `collection`. */
function pageName(collection: string, id: string): string {
    const { hub, key } = addressOfId(id);
    return hubId(hub, `${collection}:${key}`);
}

/**
 * The state an entry's page is opened with, for the entry of the internal id `id`: its collection,
 * its hub and its key. The three are what make one entry one tab (`stateId` of
 * state/workbench/layout/instance.ts): the same entry asked for again activates its tab, another
 * entry of the collection gets its own, and the same key in another collection or another hub is
 * another entry.
 */
export function entryPageState(
    collection: string,
    id: string,
    label: string
): { collection: string; hub: string; key: string; label: string } {
    return { collection, ...addressOfId(id), label };
}

/**
 * The state a collection or feed view is given to reveal the entry of the internal id `id`: the
 * entry by its hub and its key, and the group the entry may sit behind opened where that group
 * folds by a flag of its own (Expired, Dismissed), since a card hidden in a folded group cannot be
 * scrolled to. A group that folds by its key under `folded` (a Lit Watch bucket, a Venues section)
 * is opened by the view itself when it is asked to reveal a card inside it.
 */
export function revealState(collection: string, id: string): Record<string, unknown> {
    const reveal = addressOfId(id);
    if (collection === 'leads') return { reveal, expiredOpen: true };
    if (collection === 'radar') return { reveal, dismissedOpen: true };
    return { reveal };
}

/** The view that is the page of a record of a registry word that has a view of its own. */
const RECORD_VIEWS: Partial<Record<RegistryWord, string>> = {
    people: 'person',
    projects: 'project'
};

/**
 * The view that is the page of the entry of the internal id `id` and the state it is opened with:
 * the Person view for a person and the Project view for a project, an entry of the collection
 * whose entry names the `people` or the `projects` registry (`registry`, the registry the
 * collection's entry names), and the `entry` view for every other entry of a collection or a
 * feed. Either state names the entry by its hub and its key.
 */
export function pageView(
    collection: string,
    id: string,
    label: string,
    registry?: RegistryWord
): EntryPage {
    const view = registry === undefined ? undefined : RECORD_VIEWS[registry];
    return view === undefined
        ? { view: 'entry', state: entryPageState(collection, id, label) }
        : { view, state: { ...addressOfId(id), label } };
}

/** A view to open and the state it is opened with: the page of one entry. */
export type EntryPage = { view: string; state: Record<string, string> };

/** The collections of every hub under one key, which an entry's page is resolved among. */
type CollectionsOf = (key: string) => Collection[];

/**
 * What `pageLookup` reads of a client: its collections by key, the key a hub gives a registry, and
 * the portfolio that holds the venues. It is the client's shape written out, since the forms state
 * sits below the client's folder and imports nothing of it.
 */
type LookupSource = {
    selectors: {
        collectionsOfKey: CollectionsOf;
        registryKey: (registry: RegistryWord, hub?: string) => string;
    };
    entities: { portfolio: () => Snapshot | null };
};

/** What the page of an entry a view names is read from: the collections, the venue registry. */
export type PageLookup = {
    collections: CollectionsOf;
    /** The key the hub `hub` gives the venues registry, the empty text when it names none. */
    venuesKey: (hub: string) => string;
    venues: Record<Id, Venue>;
};

/** The lookup of a client: its collections by key, its venue registry and its venues. */
export function pageLookup(client: LookupSource): PageLookup {
    return {
        collections: client.selectors.collectionsOfKey,
        venuesKey: (hub) => client.selectors.registryKey('venues', hub),
        venues: client.entities.portfolio()?.entities.venues ?? {}
    };
}

/**
 * The page of the entry `id` of the collection of the key `key` in the hub `root`, as a card's
 * title opens it (views/boards/collection/Collection.svelte `pageOpener`): the person page for an
 * entry of the `people` registry, the entry page otherwise, named by the entry's title or by its
 * id when it has none. Null when that hub holds no collection of the key or the collection no such
 * entry, the entry being found by its key in its hub, and for an entry with no key, which has no
 * page.
 */
export function entryPage(
    key: string,
    root: string,
    id: string,
    collections: CollectionsOf
): EntryPage | null {
    const home = collections(key).find((one) => rootOf(one) === root);
    const wanted = bareId({ id, root });
    const entry = home?.entries.find((one) => bareId(one) === wanted);
    if (home === undefined || entry === undefined || wanted === '') return null;
    return pageView(key, entry.id, entry.title === '' ? entry.id : entry.title, home.registry);
}

/**
 * The page of the venue of the registry id `id`: its entry of the venues registry of its own hub,
 * named by the venue's name. Null when no venue has the id or its hub names no venues registry.
 */
export function venuePage(id: string, lookup: PageLookup): EntryPage | null {
    const venue = Object.hasOwn(lookup.venues, id) ? lookup.venues[id] : undefined;
    if (venue === undefined) return null;
    const key = lookup.venuesKey(rootOf(venue));
    return key === '' ? null : pageView(key, venue.id, venue.name === '' ? venue.id : venue.name);
}

/**
 * The page of the entry `id` written into one of `collections`: `pageView` under the key and the
 * registry of the collection of the entry's hub, and under no key when none of them is of that hub.
 */
export function writtenPage(
    collections: readonly Collection[],
    id: string,
    label: string
): EntryPage {
    const home = collections.find((one) => rootOf(one) === addressOfId(id).hub);
    return pageView(home === undefined ? '' : bareId(home), id, label, home?.registry);
}

/** The key a page of an entry of a collection is held under in the settled writes. */
function entryKey(collection: string, id: string): string {
    return `page:${collection}:${id}`;
}

/**
 * The page of an entry of a collection file whose primary key is `primaryKey` (null for a file
 * with none), over `values`: the entry's fields with the writes the server took and the snapshot
 * has not shown yet put over them. A write that changed the entry's key gives the page the key the
 * entry has now.
 */
function collectionPage(
    key: string,
    schema: SchemaField[] | undefined,
    primaryKey: string | null,
    entry: Entry,
    others: readonly Entry[],
    values: Record<string, unknown>
): PageEntry {
    const own = values === entry.fields;
    const id = own ? entry.id : hubId(rootOf(entry), entryIdOf(values, primaryKey));
    const title = own ? entry.title : entryTitleOf(values, schema, primaryKey);
    return {
        kind: 'collection',
        collection: key,
        key: id,
        name: pageName(key, id),
        writeId: id,
        root: rootOf(entry),
        title: title === '' ? keyOf(id) : title,
        schema,
        values,
        fixed: fixedFields(primaryKey),
        peers: others.filter((one) => one !== entry).map((one) => one.fields)
    };
}

/**
 * The page of a feed entry, `ident` being the identity the feed views give it, over the schema of
 * the file of the entry's hub: the schema the merged feed holds for that hub, or, in a feed not
 * merged across hubs, the one file's, and undefined for a file with no schema. The page shows the
 * field that schema flags as the primary key and never writes it, and its title is the entry's
 * display, else its value of that key. A file with no schema has its primary key from its
 * `collections:` entry, which the feed holds for that hub (`hubPrimaryKeys`) in the same way. An
 * entry with no key has no page, the position `ident` carries being no name for a tab to hold. The
 * entry is found through the identities of the feed's list of entries, which the client's memo
 * (`reads`) builds once for that list and shares among the pages of all its cards
 * (state/shared/page/idents.ts), and the page's peers are listed when they are first read, so
 * finding one card's page does not walk the whole feed.
 */
function feedPage(
    kind: FeedKind,
    feed: Pick<FeedData, 'entries' | 'schema' | 'primary_key'> & {
        hubSchemas?: Record<string, SchemaField[]>;
        hubPrimaryKeys?: Record<string, string>;
    },
    ident: string,
    settled: SettledStore,
    reads?: ReadMemo
): PageEntry | null {
    const found = feedEntryOf(kind, feed.entries, ident, reads);
    const entry = found ?? (settled.pending(entryKey(kind, ident)) ? {} : undefined);
    if (entry === undefined || (found !== undefined && feedEntryId(found) === '')) return null;
    const root = found === undefined ? addressOfId(ident).hub : feedRoot(found);
    const schema = feedSchemaOf(feed, root);
    const keys = feed.hubPrimaryKeys;
    const named =
        keys === undefined ? feed.primary_key : Object.hasOwn(keys, root) ? keys[root] : undefined;
    const values = settled.overlay(entryKey(kind, ident), entry);
    const primaryKey = schema === undefined ? (named ?? null) : primaryKeyOf(schema);
    const title = entryTitleOf(values, schema, primaryKey);
    let peers: Record<string, unknown>[] | undefined;
    return {
        kind: 'feed',
        collection: kind,
        key: ident,
        name: pageName(kind, ident),
        writeId: feedEntryId(entry),
        root,
        title: title === '' ? keyOf(ident) : title,
        schema,
        values,
        fixed: fixedFields(primaryKey),
        get peers() {
            peers ??= feed.entries.filter((one) => one !== found);
            return peers;
        }
    };
}

/** The page of the career file; null while the hub holds none or the file has no schema. */
function careerPage(career: Career | null, settled: SettledStore): PageEntry | null {
    if (career?.schema === undefined) return null;
    return {
        kind: 'career',
        collection: CAREER,
        key: CAREER,
        name: CAREER,
        writeId: '',
        root: '',
        title: career.title,
        schema: career.schema,
        values: settled.overlay(CAREER, career.sections),
        fixed: [],
        peers: []
    };
}

/** The form fields of a page, for the values it has now (a field's choices may depend on them). */
export function pageFields(page: PageEntry): FormField[] {
    return formFieldsOf(page.schema, page.values);
}

/** The first value of a field among the other entries, which decides a `records` shape. */
export function sampleOf(page: PageEntry, field: string): unknown {
    return page.peers.map((one) => one[field]).find((one) => one !== undefined && one !== null);
}

/**
 * Where pages are found: the snapshot and the feeds as they stand now, and the client's memo of
 * reads over them, which a feed entry's page is found through when it is given.
 */
export type PageSources = {
    snapshot: () => Snapshot | null;
    feeds: () => FeedsPayload | null;
    reads?: ReadMemo;
};

/**
 * What a write the server took tells the pages, so they show it before the snapshot does: the
 * sink the page's writes are handed. `begin` stamps a write when it is sent; the others hold what
 * its answer said was written, by the number `begin` gave.
 */
export type Settle = {
    begin: () => number;
    /** Fields set on an entry of a collection file; a changed key moves the page to the new one. */
    entry: (collection: string, id: string, saved: Record<string, unknown>, seq: number) => void;
    /** An entry added to a collection file. */
    added: (collection: string, id: string, saved: Record<string, unknown>, seq: number) => void;
    /**
     * An entry removed from a collection file, by its id in the portfolio, held until the portfolio
     * build the answer names (`build`, undefined for an answer that names none).
     */
    removed: (collection: string, id: string, seq: number, build: number | undefined) => void;
    /** Fields set on an entry of a feed, found by its internal id. */
    feed: (kind: FeedKind, id: string, saved: Record<string, unknown>, seq: number) => void;
    /** Sections set on the career file. */
    career: (saved: Record<string, unknown>, seq: number) => void;
};

/** The pages, found by name or by collection and key. */
export type Pages = {
    pageOf: (collection: string, key: string) => PageEntry | null;
    pageNamed: (name: string) => PageEntry | null;
    settle: Settle;
    /**
     * Whether a write removed the entry `id` (its id in the portfolio, so the hub is named) of a
     * collection, which a list leaves out: until the portfolio build its answer named or later
     * arrives, whether or not that snapshot holds the entry (state/forms/settled.svelte.ts).
     */
    removed: (collection: string, id: string) => boolean;
};

/**
 * The pages of one client, over the snapshot and the feeds and the writes `settled` holds. A page
 * of an entry the snapshot does not hold yet but a write added is made from the write's fields.
 */
export function createPages(sources: PageSources, settled: SettledStore): Pages {
    /** The collection file that holds the entry, with the entry; the files of the key in order. */
    function find(
        snapshot: Snapshot,
        collection: string,
        ids: readonly (string | undefined)[]
    ): { held: Collection; entry: Entry } | null {
        for (const held of collectionsOf(snapshot.entities.collections, collection)) {
            for (const id of ids) {
                const entry = held.entries.find((one) => one.id === id);
                if (entry !== undefined) return { held, entry };
            }
        }
        return null;
    }

    function pageOf(collection: string, key: string): PageEntry | null {
        const feed = PAGE_FEEDS.find((kind) => kind === collection);
        if (feed !== undefined) {
            const held = sources.feeds()?.[feed];
            return held === undefined ? null : feedPage(feed, held, key, settled, sources.reads);
        }
        const snapshot = sources.snapshot();
        if (snapshot === null) return null;
        const prefix = entryKey(collection, '');
        const found = find(snapshot, collection, [key, settled.renamedFrom(prefix, key)]);
        if (found !== null) {
            const { held, entry } = found;
            const values = settled.overlay(entryKey(collection, entry.id), entry.fields);
            const primaryKey = held.primary_key ?? null;
            return collectionPage(collection, held.schema, primaryKey, entry, held.entries, values);
        }
        if (!settled.pending(entryKey(collection, key))) return null;
        // An entry a write added is of the hub its id names, whose file the write went to.
        const { hub } = addressOfId(key);
        const home = collectionsOf(snapshot.entities.collections, collection).find(
            (one) => rootOf(one) === hub
        );
        if (home === undefined) return null;
        const values = settled.overlay(entryKey(collection, key), {});
        const primaryKey = home.primary_key ?? null;
        const added: Entry = {
            id: key,
            title: entryTitleOf(values, home.schema, primaryKey),
            fields: values,
            file: home.file,
            index: home.entries.length,
            root: hub
        };
        return collectionPage(collection, home.schema, primaryKey, added, home.entries, values);
    }

    function pageNamed(name: string): PageEntry | null {
        if (name === CAREER) {
            return careerPage(sources.snapshot()?.entities.career ?? null, settled);
        }
        const { hub, key: rest } = addressOfId(name);
        const at = rest.indexOf(':');
        return at < 1 ? null : pageOf(rest.slice(0, at), hubId(hub, rest.slice(at + 1)));
    }

    const settle: Settle = {
        begin: settled.begin,
        entry(collection, id, saved, seq) {
            const snapshot = sources.snapshot();
            const found = snapshot === null ? null : find(snapshot, collection, [id]);
            if (found === null) return;
            const primaryKey = found.held.primary_key ?? null;
            const now = hubId(
                rootOf(found.entry),
                entryIdOf({ ...found.entry.fields, ...saved }, primaryKey)
            );
            settled.record(
                entryKey(collection, found.entry.id),
                saved,
                found.entry.fields,
                seq,
                now === found.entry.id ? {} : { to: now }
            );
        },
        added(collection, id, saved, seq) {
            settled.record(entryKey(collection, id), saved, null, seq, { created: true });
        },
        removed(collection, id, seq, build) {
            settled.remove(entryKey(collection, id), seq, build);
        },
        feed(kind, id, saved, seq) {
            const entries = sources.feeds()?.[kind].entries ?? [];
            const entry = entries.find((one) => feedEntryId(one) === id);
            if (entry === undefined) return;
            const ident = feedIdents(kind, entries, sources.reads)(entry);
            settled.record(entryKey(kind, ident), saved, entry, seq);
        },
        career(saved, seq) {
            const career = sources.snapshot()?.entities.career ?? null;
            if (career !== null) settled.record(CAREER, saved, career.sections, seq);
        }
    };

    return {
        pageOf,
        pageNamed,
        settle,
        removed: (collection, id) => settled.removed(entryKey(collection, id))
    };
}

/**
 * What the draft of an entry form is judged by: the page's saved values now, the payload rule of
 * the field's type (record-values.ts), and the fields the form writes. A page the snapshot no
 * longer holds is compared with nothing, so any edit with words in it is unsaved.
 */
export function pageDraftTarget(pages: Pages): DraftTarget {
    return {
        values: (name) => pages.pageNamed(name)?.values ?? null,
        differs: (name, field, edit, value) => {
            const page = pages.pageNamed(name);
            const form =
                page === null ? undefined : pageFields(page).find((one) => one.field === field);
            if (page === null || form === undefined) return hasWords(edit);
            return fieldDiffers(form, edit, value, sampleOf(page, field));
        },
        writable: (name, field) => !(pages.pageNamed(name)?.fixed ?? []).includes(field),
        current: (name) => pages.pageNamed(name)?.name ?? name
    };
}
