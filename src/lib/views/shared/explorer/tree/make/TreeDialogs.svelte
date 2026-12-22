<script lang="ts">
    // Layer 3, shared view partial, drawn by the explorer tree (../Tree.svelte). The dialogs the
    // tree's picks open over it, each while it has something to show: the question a file
    // operation asks (../../Questions.svelte, which ../control/asking.svelte.ts holds), the folder
    // Fix All of the writing rules (../../WritingFixDialog.svelte), the make dialogs
    // (MakeDialog.svelte), the quick pick of Attach Folder to Entry..., and the question of Detach
    // Folder, the one a card asks (../../../forms/entry/FolderMoveAsk.svelte).

    import QuickPick from '$lib/ui/forms/choice/QuickPick.svelte';
    import { t } from '$lib/state/shared/words/text';
    import Questions from '../../Questions.svelte';
    import WritingFixDialog from '../../WritingFixDialog.svelte';
    import FolderMoveAsk from '../../../forms/entry/FolderMoveAsk.svelte';
    import MakeDialog from './MakeDialog.svelte';
    import type { Asking } from '../control/asking.svelte';
    import type { Picks } from '../control/picks.svelte';

    type Props = { picks: Picks; asking: Asking };

    let { picks, asking }: Props = $props();

    const question = $derived(asking.asked());
    const fix = $derived(picks.fixing.view());
    const make = $derived(picks.making.view());
    const attaching = $derived(picks.making.attaching());
    const detaching = $derived(picks.making.detaching());
</script>

{#if question !== null}
    <Questions {question} onanswer={asking.answered} />
{/if}

{#if fix !== null}
    <WritingFixDialog
        view={fix}
        ontick={picks.fixing.tick}
        onconfirm={() => void picks.fixing.confirm()}
        oncancel={picks.fixing.cancel}
    />
{/if}

{#if make !== null}
    <MakeDialog
        view={make}
        ontick={picks.making.tick}
        onkey={picks.making.keyed}
        onconfirm={() => void picks.making.confirm()}
        oncancel={picks.making.cancel}
    />
{/if}

{#if attaching !== null}
    <QuickPick
        title={t('files.attach_title', attaching.label)}
        placeholder={t('files.attach_placeholder')}
        choices={picks.making.attachChoices()}
        empty={t('files.attach_empty')}
        onpick={(id: string) => void picks.making.attach(id)}
        onclose={picks.making.cancelAttach}
    />
{/if}

<FolderMoveAsk
    move={detaching}
    onsaid={picks.making.detached}
    onclose={picks.making.cancelDetach}
/>
