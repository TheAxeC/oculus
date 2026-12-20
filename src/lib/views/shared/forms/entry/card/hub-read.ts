// Layer 3, view helper of HubLines.svelte and EntryCard.svelte beside it and of the entry page
// (views/boards/entry/Entry.svelte). What the card and the page of a hub read of the client for
// it, a hub being a record of the hubs collection: the hub as the workspace serves it, its
// `collections:` list, and the open findings that are its own by their files
// (state/boards/collection/hub-card.ts `hubOwnRows`), the website's files for the primary alone,
// which the record's findings mark and section draw beside the findings about its record. Called
// inside a `$derived`, so each read it makes of the client is followed.

import type { ClientState } from '$lib/state/client/context';
import { hubOwnRows, hubWebsite, type HubAt } from '$lib/state/boards/collection/hub-card';
import type { ListedCollection } from '$lib/state/boards/collection';
import type { FindingRow } from '$lib/state/system/findings/findings.svelte';

/** A hub as its card reads it: where it is, what it lists, and its own findings. */
export type HubRead = { at: HubAt | null; listed: ListedCollection[]; found: FindingRow[] };

/** The hub of the key `key`; a hub the workspace does not serve has no place and no finding. */
export function hubRead(client: ClientState, key: string): HubRead {
    const { hubs, primary, roots } = client.fs;
    const { configMap, hubVocabs } = client.selectors;
    const at = hubs().find((one) => one.key === key) ?? null;
    const listed = hubVocabs()?.lists[key]?.collections ?? [];
    if (at === null) return { at, listed, found: [] };
    const website = primary() === key ? hubWebsite(configMap()) : null;
    return { at, listed, found: hubOwnRows(at, listed, website, roots(), client.findings.open()) };
}
