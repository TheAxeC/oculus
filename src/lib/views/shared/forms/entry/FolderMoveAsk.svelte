<script lang="ts">
    // Layer 3, shared view partial. The question a card or a page asks before it moves an entry
    // between its row and a folder of its own, and the move once it is answered: Make Folder for
    // Entry is the box "Make Folder for {title}" with the Folder and Create (entry-folder.ts
    // `makeFolderAsk`), and Detach Folder asks "Detach the folder {path} from {title}?", saying
    // the entry goes back into its collection file, the folder and its files stay and its
    // project.yml goes to the Trash. Each move is one History record whose Undo takes back both
    // files. A refusal of Make Folder is shown in its box; a refusal of Detach Folder is handed to
    // `onsaid` as a sentence. With no move it draws nothing.

    import Confirm from '$lib/ui/controls/confirm/Confirm.svelte';
    import AddAsk from './AddAsk.svelte';
    import { collectionFileIn } from '$lib/state/shared/page/hub-lists';
    import { makeFolderAsk, type FolderMoveOf } from './entry-folder';
    import { refusalWords } from '../answer-words';
    import { t } from '$lib/state/shared/words/text';
    import { useState } from '$lib/state/client/use';

    const client = useState();

    type Props = {
        move: FolderMoveOf | null;
        onsaid: (said: string) => void;
        onclose: () => void;
    };

    let { move, onsaid, onclose }: Props = $props();

    /** The box of Make Folder for Entry, while that is the move asked. */
    const ask = $derived(move?.kind === 'make' ? makeFolderAsk(client, move) : null);

    /** The collection file the entry goes back into, by its path in its hub. */
    const file = $derived(
        move === null
            ? ''
            : collectionFileIn(client.selectors.hubVocabs(), move.hub, move.collection)
    );

    async function detach(): Promise<void> {
        const held = move;
        onclose();
        if (held === null) return;
        const answer = await client.writes.folderMove({
            kind: 'detach-folder',
            collection: held.collection,
            id: held.id
        });
        onsaid(refusalWords(answer));
    }
</script>

{#if move?.kind === 'detach'}
    <Confirm
        message={t('entry_form.detach_folder_ask', move.folder ?? '', move.title, file)}
        confirm={t('entry_form.detach_folder_verb')}
        cancel={t('ui.confirm_cancel')}
        onconfirm={detach}
        oncancel={onclose}
    />
{:else}
    <AddAsk {ask} {onclose} />
{/if}
