// Layer 2, server. The mark of a remote folder's server: the tmux user option that tells the tmux
// session running `claude remote-control` in a folder from the reader's own terminals, and names
// what the session serves. The terminal list, the pane list and the keeper of the remote folders
// (machine/usage/remote/) read it.

import { z } from 'zod';

/** Holds the mark as JSON; unset on every other session. */
export const REMOTE_OPTION = '@oculus_remote';

const markShape = z.object({
    record: z.string(),
    account: z.string(),
    label: z.string(),
    folder: z.string()
});

/**
 * What a session serves: the folder, its account's folder and the account's label at the start, and
 * the file (`record`) that lists the folder, so a server of another state folder leaves the session
 * alone.
 */
export type RemoteMark = z.infer<typeof markShape>;

/** The option's value for a mark. */
export function remoteOption(mark: RemoteMark): string {
    return JSON.stringify(mark);
}

/** The mark an option's value holds, or null for a session that is no remote folder's. */
export function parseRemoteMark(value: string): RemoteMark | null {
    try {
        const read = markShape.safeParse(JSON.parse(value));
        return read.success ? read.data : null;
    } catch {
        return null;
    }
}
