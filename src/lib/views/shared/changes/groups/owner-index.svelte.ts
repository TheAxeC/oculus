// Layer 3, view state. The records Group by Owner groups one repository's changes under
// (state/sources/repositories/changes/owners.ts), read from the client's stores: the snapshot's
// projects and collections, the hubs' `collections:` lists and feed words of the config payload,
// the workspace's folders and hubs, every repository the `git` channel carries and the view
// catalogue. The records are placed once per snapshot, and the repository's index is built from
// them once per snapshot and repository, so a change of the git state alone builds nothing again.
// Null until the snapshot is read, and for a repository that holds no record, which draws its
// changes ungrouped and offers no toggle.

import { useState } from '$lib/state/client/use';
import { folderOf } from '$lib/state/client/selectors.svelte';
import {
    ownerIndex,
    ownerRecords,
    type OwnerIndex,
    type Owners
} from '$lib/state/sources/repositories/changes/owners';
import { ownerInput, realHubs } from './owner-input';

/** The index of the repository whose real top folder `top` gives, read while it is drawn. */
export function useOwnerIndex(top: () => string): { readonly index: OwnerIndex | null } {
    const {
        entities: { portfolio, config },
        fs: { workspaces },
        registry: { views },
        selectors: { repositories }
    } = useState();

    const owners = $derived.by((): Owners | null => {
        const snapshot = portfolio();
        if (snapshot === null) return null;
        return ownerRecords(
            ownerInput({
                projects: Object.values(snapshot.entities.projects),
                collections: Object.values(snapshot.entities.collections),
                folderOf,
                folders: workspaces().folders,
                hubs: workspaces().hubs,
                views: views(),
                config: config()?.config,
                vocabs: config()?.hubs ?? null
            })
        );
    });
    const tops = $derived(repositories('all').map((one) => one.top));
    const index = $derived.by((): OwnerIndex | null => {
        const here = top();
        if (owners === null || here === '') return null;
        const { folders, hubs, primary } = workspaces();
        return ownerIndex(owners, here, tops, realHubs(folders, hubs), primary ?? '');
    });

    return {
        get index() {
            return index;
        }
    };
}
