// Layer 2, client state. The presses of the Usage view's Remote Control section: a folder of an
// account connected, one picked in the system's folder panel connected, and one disconnected. How
// each folder stands comes with the `usage` payload; the store holds the presses that wait for
// their answer and why the last one was refused, so every Usage view shows the same.
//
// A refusal is held per account until the next press in that account's section. A refused
// Disconnect is said in the folder's row in the place of its state, so it stands only while the
// folder stands as it did at the refusal: a new state is what the reader needs then.
//
// The view may draw two accounts of one label, one of the open workspace and one it does not have,
// so an account is told apart by its own folder and a remote folder by the terminal its server
// runs in, never by the label.

import type { RemoteFolder, UsageAccount } from '../../../../data/model/index.ts';
import { byKey } from '../../../../data/helpers/guards.ts';
import type { EntitiesStore, WritesStore } from '../../../shared/stores/shapes.ts';
import { createWaiting } from '../../../shared/stores/waiting.svelte.ts';
import { t } from '../../../shared/words/text.ts';
import { pickOne } from '../../../sources/explorer/acts/folders.ts';
import { refusalText } from './usage-refusal.ts';

/** A Claude account with remote folders: its label, and its folder `dir`, which tells it apart. */
export type RemoteOwner = Pick<UsageAccount, 'label' | 'dir'>;

/** The remote folders' presses for one client. */
export type RemoteFoldersStore = {
    /** Why the last Disconnect of a folder was refused, or the empty text. */
    endRefusal: (account: RemoteOwner, folder: RemoteFolder) => string;
    /** Why the last folder was not added, or the empty text. */
    addRefusal: (account: RemoteOwner) => string;
    /** Whether a folder of the account is being added. */
    adding: (account: RemoteOwner) => boolean;
    /** Whether the folder is being disconnected. */
    ending: (folder: RemoteFolder) => boolean;
    /** Connect a folder; answers whether it was refused. */
    connect: (account: RemoteOwner, folder: string) => Promise<boolean>;
    /** Connect the folder the reader picks in the panel; true when the panel or it was refused. */
    connectOther: (account: RemoteOwner) => Promise<boolean>;
    /** Disconnect the folder whose server runs in the terminal of this id. */
    disconnect: (account: RemoteOwner, terminal: string) => Promise<void>;
};

/** The last refusal of an account's section: of a Disconnect with its terminal, else of an Add. */
type Refusal = { words: string; terminal?: string; state?: RemoteFolder['state'] };

export function createRemoteFolders(
    entities: Pick<EntitiesStore, 'usage'>,
    writes: Pick<WritesStore, 'postCommand'>
): RemoteFoldersStore {
    /** The refusals by the folder of their account. */
    let refusals = $state.raw<Record<string, Refusal>>({});
    /** The Adds that wait by their account's folder, and the Disconnects by their terminal. */
    const adds = createWaiting();
    const ends = createWaiting();

    function hold({ dir }: RemoteOwner, refusal: Refusal): void {
        refusals = { ...refusals, [dir]: refusal };
    }

    /** How a folder stands in the payload the page holds, whichever account it is of. */
    function stateNow(terminal: string): RemoteFolder['state'] | undefined {
        const held = entities.usage();
        return [
            ...(held?.accounts ?? []).flatMap((one) => one.remote ?? []),
            ...(held?.remote ?? []).flatMap((one) => one.folders)
        ].find((one) => one.terminal === terminal)?.state;
    }

    /** Post one press; answers why it was refused, or the empty text. */
    async function post(press: Record<string, unknown>): Promise<string> {
        const answer = await writes.postCommand('/api/usage/remote', press);
        return answer.ok ? '' : refusalText(answer.body);
    }

    async function connected({ label }: RemoteOwner, folder: string): Promise<string> {
        const refused = await post({ connect: true, account: label, folder });
        return refused === '' ? '' : t('usage.remote_not_added', refused);
    }

    /** Run one Add while it counts as waiting; `work` answers why nothing was added. */
    async function add(account: RemoteOwner, work: () => Promise<string>): Promise<boolean> {
        adds.hold(account.dir, 1);
        try {
            hold(account, { words: '' });
            const words = await work();
            hold(account, { words });
            return words !== '';
        } finally {
            adds.hold(account.dir, -1);
        }
    }

    return {
        endRefusal: (account, folder) => {
            const held = byKey(refusals, account.dir);
            return held?.terminal === folder.terminal && held.state === folder.state
                ? held.words
                : '';
        },
        addRefusal: (account) => {
            const held = byKey(refusals, account.dir);
            return held?.terminal === undefined ? (held?.words ?? '') : '';
        },
        adding: (account) => adds.count(account.dir) > 0,
        ending: (folder) => ends.count(folder.terminal) > 0,
        connect: (account, folder) => add(account, () => connected(account, folder)),
        connectOther: (account) =>
            add(account, async () => {
                const picked = await pickOne(writes.postCommand, '');
                if (!picked.ok) return picked.line;
                return picked.path === null ? '' : connected(account, picked.path);
            }),
        async disconnect(account, terminal) {
            ends.hold(terminal, 1);
            try {
                hold(account, { words: '' });
                const refused = await post({ connect: false, terminal });
                if (refused === '') return;
                hold(account, {
                    words: t('usage.remote_not_ended', refused),
                    terminal,
                    state: stateNow(terminal)
                });
            } finally {
                ends.hold(terminal, -1);
            }
        }
    };
}
