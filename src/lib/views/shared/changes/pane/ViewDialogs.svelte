<script lang="ts">
    // Layer 3, shared view part of views/sources/repositories/Repositories.svelte and
    // views/boards/deposits/Deposits.svelte. The dialogs of the view: the quick pick of Reopen
    // Closed Repositories (ui/forms/choice/QuickPick.svelte) while it is open, one row per closed
    // row of the tab by the name the view hands for it and All Repositories after the rule when
    // more than one is closed (refs/repo-menu.ts `closedChoices`), and the view's confirm and
    // prompt (views/shared/writes/WriteDialogs.svelte).

    import QuickPick from '$lib/ui/forms/choice/QuickPick.svelte';
    import type { PromptRequest } from '$lib/ui/forms/prompt';
    import WriteDialogs from '$lib/views/shared/writes/WriteDialogs.svelte';
    import type { Ask } from '$lib/views/shared/writes/ask';
    import { closedChoices } from '$lib/views/shared/changes/refs/repo-menu';
    import { t } from '$lib/state/shared/words/text';

    type Props = {
        /** Whether the quick pick of Reopen Closed Repositories is open. */
        reopening: boolean;
        /** The ids of the rows the tab closed. */
        closed: readonly string[];
        /** The name of each row, by its id. */
        names: Record<string, string>;
        /** A row of the quick pick was picked, by its id. */
        onreopen: (id: string) => void;
        /** The quick pick was closed with no pick. */
        oncancel: () => void;
        asking: Ask | null;
        prompting: PromptRequest | null;
        onask: () => void;
        onprompt: () => void;
    };

    let {
        reopening,
        closed,
        names,
        onreopen,
        oncancel,
        asking,
        prompting,
        onask,
        onprompt
    }: Props = $props();
</script>

{#if reopening}
    <QuickPick
        title={t('repositories.reopen_title')}
        placeholder={t('repositories.reopen_placeholder')}
        choices={closedChoices(closed, names, t)}
        onpick={onreopen}
        onclose={oncancel}
    />
{/if}

<WriteDialogs {asking} {prompting} {onask} {onprompt} />
