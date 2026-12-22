<script lang="ts">
    // Layer 3, shared view partial, drawn by the explorer tree's views. The questions a file
    // operation asks, in VS Code's words (tree/menu/row-ops.ts's `askedWords`): whether to delete
    // one row or several (moving to the Trash, with the names listed and the unsaved-changes detail
    // when a tab holds text that is not saved), whether to move what a drag dropped, whether to
    // undo a delete, whether to delete for good once the Trash failed, whether to replace a name
    // that is taken, and whether to merge a folder dropped from Finder into the folder of its name
    // or replace it, whose Replace is a button beside Merge. The delete to the Trash carries the
    // "Do not ask me again" box, whose state the answer hands on. It holds nothing of its own: the
    // view that asked draws it while it has a question and stops when the answer has come back.

    import Confirm from '$lib/ui/controls/confirm/Confirm.svelte';
    import { t } from '$lib/state/shared/words/text';
    import { askedWords, type AskedQuestion } from './tree/menu/row-ops';

    type Props = {
        question: AskedQuestion;
        /**
         * Whether the question was confirmed, whether its box was ticked, and whether its further
         * answer was the one pressed.
         */
        onanswer: (confirmed: boolean, forget: boolean, other?: boolean) => void;
    };

    let { question, onanswer }: Props = $props();

    const words = $derived(askedWords(question, t));
</script>

<Confirm
    message={words.message}
    detail={words.detail}
    confirm={words.confirm}
    cancel={t('ui.confirm_cancel')}
    others={words.others ?? []}
    onother={() => onanswer(false, false, true)}
    option={words.forgettable ? t('files.forget_question') : ''}
    onconfirm={(checked: boolean) => onanswer(true, checked)}
    oncancel={() => onanswer(false, false)}
/>
