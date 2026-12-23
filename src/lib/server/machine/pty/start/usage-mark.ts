// Layer 2, server. The mark of a usage session: the tmux user option that tells the tmux session a
// usage check runs Claude in from the reader's own terminals, and names the account, the usage
// refresher and the Oculus server it is of. The terminal list and the pane list read whether a
// session has one, whichever server it is of, and the usage refresher (machine/usage/refresh.ts)
// which sessions it may end.

import { z } from 'zod';

/** Holds the mark as JSON; unset on every other session. */
export const USAGE_OPTION = '@oculus_usage';

const markShape = z.object({
    account: z.string(),
    refresher: z.string(),
    server: z.number().int().positive()
});

/**
 * Whose a usage session is: the folder of its account, the identity of the refresher that started
 * it and the process id of the server the refresher runs in.
 */
export type UsageMark = z.infer<typeof markShape>;

/** The option's value for a mark. */
export function usageOption(mark: UsageMark): string {
    return JSON.stringify(mark);
}

/** The mark an option's value holds, or null for a session no usage check started. */
export function parseUsageMark(value: string): UsageMark | null {
    try {
        const read = markShape.safeParse(JSON.parse(value));
        return read.success ? read.data : null;
    } catch {
        return null;
    }
}
