// Layer 2, server. One deck folder, found in a served root, read into the deck the Present view
// draws, and the source that read is made over.
//
// A read may be made over drafts: the text some editor holds unsaved for files, which the reader
// takes in place of what the disk holds. A draft is matched to a file by its real path, so the
// same file named under a second root key is read from its draft, and a draft whose root or path
// the roots do not serve names no file and is dropped.
//
// A read may be narrowed by the keys of the projects a filter keeps, each a project's key in the
// files of the hub the deck is read under, the key the reader holds as `DeckProject.id`. Since the
// reader holds the projects of that hub alone, a key names one project of it and never a project
// of another hub that has the same key. With no keys the read is the whole deck.
//
// The deck is read through the module the snapshot build reads its decks through
// (data/sources/documents/decks.ts), over the merged snapshot's projects, whose domains and other
// references the merge has resolved, and over the snapshot's records in the words of the hub the
// deck is read under, so a deck of a second hub draws that hub's words and a deck both read gives
// the same slides, projects, domains and facts; both read a group's folder globs through the store
// the server holds (data/sources/documents/folder-globs.ts). Neither read raises a finding on a
// project's domain: a key no hub holds is the finding of the manifest check
// (snapshot/schema/check.ts) on the manifest's `domain:` line, and the project's slides are drawn
// in the neutral tone.
//
// The roots are the folders of the open workspace, so a root that is not one of their names and a
// path that climbs out of a root or leaves it through a link is refused by the rule the file route
// answers by (`resolveRootPath`), ahead of any read. A folder inside a root that holds no deck is
// answered with the empty state of the deck, not refused: the view draws a sentence naming it. The
// write of a group's `slides:` (server/edit/writes/config/lists/deck/deck.ts) reads the group's
// members, candidates and missing names through the same function.

import { resolve, sep } from 'node:path';
import { deckReader } from '../../../data/sources/documents/decks.ts';
import type { FolderGlobs } from '../../../data/sources/documents/folder-globs.ts';
import type { Deck, PortfolioConfig, Project } from '../../../data/model/index.ts';
import { byKey, isMap } from '../../../data/helpers/guards.ts';
import type { FactRecordKind, FactWords } from '../../../data/shapes/project-facts.ts';
import { resolveRootPath, type Root } from '../../files/files.ts';
import type { HubTarget } from '../../files/roots.ts';

/**
 * What a deck is read over: the roots it may be in, the primary hub (null with none), its settings,
 * the portfolio's projects, the snapshot's records the projects' facts name, and the hubs other
 * than the primary. A deck in the folder of one of those hubs is read over that hub's folder,
 * settings and projects; a deck no such hub's folder holds is read over the primary.
 */
export type DeckSource = {
    roots: Root[];
    primary: { key: string; dir: string } | null;
    config: PortfolioConfig;
    projects: Project[];
    /** One entity map of the snapshot by internal id, or null while none was published. */
    entities: (kind: FactRecordKind) => Record<string, unknown> | null;
    hubs?: HubTarget[];
    /**
     * The store of folder-glob matches the deck's groups are read through: the server's
     * (`ServerContext.deckGlobs`), so a read walks a pattern only after a change dropped its key.
     */
    globs: FolderGlobs;
};

/** The text an editor holds unsaved for one file, named by a served root and a path under it. */
export type Draft = { root: string; path: string; text: string };

/** The drafts as text by real path; a draft of a path nothing serves is left out. */
function draftsOf(roots: Root[], drafts: Draft[]): Map<string, string> {
    const held = new Map<string, string>();
    for (const draft of drafts) {
        const found = resolveRootPath(roots, draft.root, draft.path);
        if ('error' in found) continue;
        held.set(found.path, draft.text);
    }
    return held;
}

/**
 * One deck, or the word saying why none was read: `outside` for a root nothing serves and a path
 * that leaves the root. A file the deck reads that a draft names is read from the draft. With
 * `keep`, every group of project decks draws only the members whose project's key it holds.
 */
export function readDeck(
    source: DeckSource,
    root: string,
    path: string,
    drafts: Draft[] = [],
    keep?: readonly string[]
): Deck | 'outside' {
    const found = resolveRootPath(source.roots, root, path);
    if ('error' in found && found.error === 'outside') return 'outside';
    const held = source.roots.find((one) => one.key === root);
    if (held === undefined) return 'outside';
    const owner = deckOwner(source, resolve(held.dir, path));
    const config = owner?.config ?? source.config;
    const hub =
        owner === null
            ? (source.primary ?? { key: held.key, dir: held.dir })
            : { key: owner.key, dir: owner.hub };
    const words: FactWords = {
        record: (kind, id) => {
            const held = byKey(source.entities(kind) ?? {}, id);
            return isMap(held) ? held : undefined;
        },
        vocab: config.merged
    };
    const reader = deckReader({
        hub: { key: hub.key, dir: hub.dir, config },
        projects: source.projects,
        words,
        drafts: draftsOf(source.roots, drafts),
        globs: source.globs,
        ...(keep === undefined ? {} : { keep: new Set(keep) })
    });
    const deck = reader.read({ key: held.key, dir: held.dir }, path);
    const inherited =
        config.unnamed?.deck === true &&
        config.portfolioDeck !== null &&
        resolve(held.dir, path) === resolve(hub.dir, config.portfolioDeck);
    return deck.state === 'missing' && inherited ? { ...deck, state: 'unnamed' } : deck;
}

/**
 * The hub other than the primary whose folder holds the deck folder `dir` most closely, a hub
 * nested in another's folder taking the decks under it; null for a deck no such hub holds, which
 * is read over the primary.
 */
function deckOwner(source: DeckSource, dir: string): HubTarget | null {
    let best: HubTarget | null = null;
    for (const one of source.hubs ?? []) {
        const base = resolve(one.hub);
        const holds = dir === base || dir.startsWith(`${base}${sep}`);
        if (holds && (best === null || base.length > resolve(best.hub).length)) best = one;
    }
    if (best === null || source.primary === null) return best;
    // The primary's folder may lie inside the other hub's and hold the deck more closely.
    const primary = resolve(source.primary.dir);
    const inPrimary = dir === primary || dir.startsWith(`${primary}${sep}`);
    return inPrimary && primary.length > resolve(best.hub).length ? null : best;
}
