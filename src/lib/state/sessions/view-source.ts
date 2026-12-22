// Layer 2, client state. Which file of the primary hub a view is drawn from: one of the three feeds
// by its kind, the career file, one of the five registry views with a pane of its own, or one
// collection by its key. The registries' and the leads and radar feeds' files are the files of the
// entries of the `collections:` list whose `registry:` names them.
// All of them are read from the merged configuration the config channel carries, so every view that
// offers the file shares one rule and one answer.
//
// It reads the configuration and nothing else. A kind the config names no path for is null, which
// is the view drawing no control rather than a control that opens nothing, and a path that names a
// folder rather than a file is answered as it is written: whether a folder can be opened as one
// file is the view's own question, not this rule's.

import { z } from 'zod';
import { hubFileName, type HubPlaceRef } from '../../data/helpers/files/paths.ts';
import { REGISTRY_WORDS, collectionFiles } from '../../data/helpers/hub-names.ts';
import { placeForm, placeName, type SettingPlace } from '../../data/helpers/keys/setting-place.ts';
import { readAs } from '../../data/shapes/shapes.ts';
import type { CollectionEntry, FeedKind } from '../../data/model/index.ts';
import type { ReadMemo } from '../shared/stores/shapes.ts';

/** One file of the hub, addressed the way the source tab addresses it. */
export type ViewSource = { root: string; path: string };

/**
 * What a view is drawn from: one of the three feeds, one of the five registries, or a collection.
 */
export type ViewSourceKind = FeedKind | 'collection' | 'career' | RegistryKind;

/** The registry views drawn from a file of their own, each by its registry word. */
export type RegistryKind = 'people' | 'venues' | 'datasets' | 'pillars' | 'domains';

/** The kinds whose file the `collections:` list names: the registry views and the YAML feeds. */
type ListedKind = RegistryKind | 'leads' | 'radar';

/** The configuration key the LinkedIn folder's and the career's path is written under. */
const FILE_KEYS: Record<Exclude<ViewSourceKind, 'collection' | ListedKind>, string> = {
    linkedin: 'linkedin_dir',
    career: 'career_file'
};

/** Whether a kind is one whose file the `collections:` list names, by a registry word. */
function isListedKind(kind: ViewSourceKind): kind is ListedKind {
    return (REGISTRY_WORDS as readonly string[]).includes(kind);
}

/** A configured path: a string with something in it once trimmed, answered trimmed. */
const pathShape = z.string().trim().min(1);

/**
 * The entries of a `collections:` list. Every card asks for its file over the same merged config,
 * which a new config message replaces with a new one, so with the client's memo (`reads`) a list
 * is read once and let go with the config that held it.
 */
function listedFiles(value: unknown, reads?: ReadMemo): CollectionEntry[] {
    const read = (): CollectionEntry[] => collectionFiles(value);
    if (reads === undefined || typeof value !== 'object' || value === null) return read();
    return reads.held(value, 'collection files', read);
}

/**
 * The place of the first entry of the config's `collections:` list the test takes: the one that
 * carries a key, or the one that names a registry; its `file:` under its `root:`, or in the hub's
 * folder for an entry of Oculus's that names no `root:`.
 */
function collectionPlace(
    config: Record<string, unknown>,
    test: (entry: CollectionEntry) => boolean,
    reads?: ReadMemo
): SettingPlace | null {
    const held = listedFiles(config.collections, reads).find(test);
    const path = held === undefined ? null : readAs(pathShape, held.file);
    if (held === undefined || path === null) return null;
    return held.root === undefined ? { path } : { root: held.root, path };
}

/** The place a key of the configuration names, or null when it names none. */
function keyPlace(value: unknown): SettingPlace | null {
    const place = placeForm(value);
    return place === null || readAs(pathShape, place.path) === null ? null : place;
}

/**
 * The file one view of the hub `hub` (the primary, as `fs.primaryHub` gives it) draws, named under
 * the workspace folder that holds it, and null when the configuration names none for it and when
 * the workspace has no primary. `reads` is the client's
 * memo, which reads the `collections:` list once for every card that asks.
 */
export function viewSourceFile(
    kind: ViewSourceKind,
    config: Record<string, unknown>,
    hub: HubPlaceRef | null,
    collection?: string,
    reads?: ReadMemo
): ViewSource | null {
    if (hub === null) return null;
    const place =
        kind === 'collection'
            ? collection === undefined
                ? null
                : collectionPlace(config, (entry) => entry.key === collection, reads)
            : isListedKind(kind)
              ? collectionPlace(config, (entry) => entry.registry === kind, reads)
              : keyPlace(config[FILE_KEYS[kind]]);
    if (place === null) return null;
    return place.root === undefined
        ? hubFileName([hub], hub.key, place.path)
        : placeName(place, hub);
}
