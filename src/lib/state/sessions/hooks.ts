// Layer 2, client state. The Claude Code hooks block Oculus asks to be installed, as data: a pure
// function over the address the page was served on, with no rune and no other module behind it;
// and the reading of a session's last hook that says it waits on a permission prompt, which the
// notifications (workbench/navigation/notice-sources.ts) and the browser tab's heading
// (terminal/session/heading.svelte.ts) both take from here.
//
// The block is a settings fragment, so it is built here as data: the shape is what Claude Code
// reads, and its one variable is the origin the hook posts to. `-m 1` caps the transfer at a second
// and `timeout: 1` caps the hook the runner waits for, so a session whose Oculus is down costs a
// second at most; `|| true` keeps a refused post from failing the session. What a UserPromptSubmit
// hook prints is read by Claude Code, which takes the session's new name from it
// (server/root/hooks.ts), so its command prints the server's answer, and with `-f` nothing when the
// server refuses the post or fails; the other two print nothing.

/** One command hook as Claude Code's settings file holds it. */
type CommandHook = { type: string; timeout: number; command: string };

/** The three events Oculus listens for, each a matcher carrying one command hook. */
type Block = { hooks: Record<string, { hooks: CommandHook[] }[]> };

/** How long the runner waits for the hook, in seconds, and how long curl waits for the transfer. */
const SECONDS = 1;

/**
 * The hooks block for the top level of ~/.claude/settings.json, posting to `origin`, the page's own
 * (`location.origin`: scheme, host and port as served), so the block a reader copies reaches the
 * server that printed it whatever port or scheme it was served on.
 */
export function hooksSnippet(origin: string): string {
    const post = `-m ${SECONDS} -X POST ${origin}/api/hook -H 'Content-Type: application/json' -d @-`;
    const hook = (command: string): CommandHook => ({
        type: 'command',
        timeout: SECONDS,
        command
    });
    const told = hook(`curl -s ${post} >/dev/null 2>&1 || true`);
    const asks = hook(`curl -s -f ${post} 2>/dev/null || true`);
    const block: Block = {
        hooks: {
            Notification: [{ hooks: [told] }],
            Stop: [{ hooks: [told] }],
            UserPromptSubmit: [{ hooks: [asks] }]
        }
    };
    return JSON.stringify(block, null, 2);
}

/** The words of a hook that say what it is: what happened and what kind of notification. */
type HookWords = { event: string; kind?: string };

/**
 * Whether a session's last hook leaves it waiting on a permission prompt, Claude Code's
 * `permission_prompt`. The browser tab's heading counts a session that runs in no Oculus terminal
 * by it; a session of an Oculus terminal it counts by the server's `waiting`, which a Stop sets too
 * (terminal/session/heading.svelte.ts).
 */
export function waitsOnReader(hook: HookWords | null | undefined): boolean {
    return hook?.event === 'notification' && hook.kind === 'permission_prompt';
}
