// Layer 2, client state. Refresh refusals belong to the usage payload current when the response
// arrives. A newer payload clears the visible refusal in every Usage view without an effect.
//
// The store also holds the accounts whose refresh the reader pressed, from each press until that
// press's own answer (the route answers once the refresh has run, or with its refusal), so the
// account's refresh control turns while it runs. A refresh the server runs on its own cadence is
// no press of the reader's and is held by nothing.
//
// The presses of the view's Remote Control section are a store of their own
// (remote-folders.svelte.ts), made here and handed on as `remote`.

import type { UsagePayload } from '../../../../data/model/index.ts';
import { byKey } from '../../../../data/helpers/guards.ts';
import { readJson } from '../../../../data/shapes/shapes.ts';
import type { EntitiesStore, WritesStore } from '../../../shared/stores/shapes.ts';
import { createWaiting } from '../../../shared/stores/waiting.svelte.ts';
import { t } from '../../../shared/words/text.ts';
import { createRemoteFolders, type RemoteFoldersStore } from './remote-folders.svelte.ts';
import { refusalText } from './usage-refusal.ts';

/** The presses of the usage view and why the last ones were refused, for one client. */
export type UsageRefreshStore = {
    /** The folders the reader connects to Remote Control and disconnects. */
    remote: RemoteFoldersStore;
    refreshRefusal: (label: string) => string;
    /** Whether a refresh of the account the reader pressed is still waiting for its answer. */
    refreshing: (label: string) => boolean;
    refreshUsageAccount: (label: string) => Promise<void>;
};

export function createUsageRefresh(
    entities: EntitiesStore,
    writes: WritesStore
): UsageRefreshStore {
    let refusals = $state.raw<Record<string, { payload: UsagePayload | null; reason: string }>>({});
    /** How many presses of each account's refresh wait for their answer. */
    const pressed = createWaiting();

    function refreshRefusal(label: string): string {
        const held = byKey(refusals, label);
        return held?.payload === entities.usage() ? t('usage.refresh_refused', held.reason) : '';
    }

    async function refreshUsageAccount(label: string): Promise<void> {
        let reason = '';
        pressed.hold(label, 1);
        try {
            const response = await fetch('/api/usage/refresh', {
                method: 'POST',
                headers: {
                    'content-type': 'application/json',
                    'x-oculus-token': writes.writeToken()
                },
                body: JSON.stringify({ account: label })
            });
            if (!response.ok) reason = refusalText(await readJson(response));
        } catch {
            reason = t('usage.refusal_failed');
        } finally {
            pressed.hold(label, -1);
        }
        if (reason !== '') {
            const payload = entities.usage();
            refusals = Object.fromEntries(
                Object.entries(refusals).filter(([, held]) => held.payload === payload)
            );
            refusals = { ...refusals, [label]: { payload, reason } };
        }
    }

    return {
        remote: createRemoteFolders(entities, writes),
        refreshRefusal,
        refreshing: (label) => pressed.count(label) > 0,
        refreshUsageAccount
    };
}
