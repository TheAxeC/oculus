<script lang="ts">
    // Layer 3, shared view partial. The two dialogs a view opens before a write: the question it
    // asks (AskConfirm.svelte beside it) and the form that asks for words, such as a stash's
    // message or a tag's name (ui/forms/Prompt.svelte), each drawn while the view holds one.

    import Prompt from '$lib/ui/forms/Prompt.svelte';
    import type { PromptRequest } from '$lib/ui/forms/prompt';
    import { t } from '$lib/state/shared/words/text';
    import AskConfirm from './AskConfirm.svelte';
    import type { Ask } from './ask';

    type Props = {
        /** The question held, or null while none is. */
        asking: Ask | null;
        /** The form held, or null while none is. */
        prompting: PromptRequest | null;
        /** Let the question go, which a yes and a cancel both do. */
        onask: () => void;
        /** Let the form go, which its cancel does. */
        onprompt: () => void;
    };

    let { asking, prompting, onask, onprompt }: Props = $props();
</script>

<AskConfirm {asking} onclose={onask} />

{#if prompting !== null}
    <Prompt request={prompting} cancel={t('ui.confirm_cancel')} oncancel={onprompt} />
{/if}
