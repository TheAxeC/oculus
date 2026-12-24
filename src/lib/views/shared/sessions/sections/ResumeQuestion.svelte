<script lang="ts">
    // Layer 3, view partial. The question before a session that Remote Control runs for Claude's
    // apps goes on in a terminal, since the program that runs it now ends: the Sessions list's menu
    // and the Details section ask it alike. Its detail line says that Claude's work stops when it
    // works, and that the apps list the session as a new entry. Nothing is drawn while there is no
    // session to ask about.

    import CloseQuestion from '$lib/ui/controls/confirm/CloseQuestion.svelte';
    import type { GroupedSession } from '$lib/state/client/selectors.svelte';
    import { t } from '$lib/state/shared/words/text';

    type Props = {
        /** The session asked about, or null to ask nothing. */
        session: GroupedSession | null;
        onconfirm: () => void;
        oncancel: () => void;
    };

    let { session, onconfirm, oncancel }: Props = $props();

    const detail = $derived(
        session?.state === 'working'
            ? t('sessions.resume_remote_working')
            : t('sessions.resume_remote_entry')
    );
</script>

<CloseQuestion
    message={session === null ? null : t('sessions.resume_remote', session.title)}
    {detail}
    {onconfirm}
    {oncancel}
/>
