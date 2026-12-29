// Layer 3, shared view helper. The words of a session's wait mark (WaitDot.svelte), drawn under the
// pointer and said after the name of the row that carries the mark.

import type { SessionWait } from '$lib/state/sessions/terminal/session/heading.svelte';
import { t } from '$lib/state/shared/words/text';

/** The words of what a session waits for. */
export function waitWords(wait: SessionWait): string {
    return wait === 'input' ? t('sessions.state_input') : t('sessions.wait_finished');
}

/** A row's accessible name: its name, then the words of its mark while it has one. */
export function markedLabel(name: string, wait: SessionWait | null): string {
    return wait === null ? name : `${name} ${waitWords(wait)}`;
}
