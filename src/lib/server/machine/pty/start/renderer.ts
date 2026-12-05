// Layer 2, server. Which renderer a Claude that a terminal runs draws in, the
// `terminal.claude_renderer` option of config/options/appearance.yml, read when a terminal starts.
// Claude Code draws in the classic renderer while `CLAUDE_CODE_DISABLE_ALTERNATE_SCREEN` is set,
// which scrolls in the terminal's normal buffer, so the grid and tmux keep its conversation as
// scrollback; without it Claude draws full screen in the alternate screen, with its own scrolling
// and mouse, and the grid keeps no scrollback of it. `classic` sets the variable on the terminal's
// session; `fullscreen` starts the terminal's command under `env -u`, so the program sees no such
// variable even when oculus's own environment or the tmux server's global environment holds it,
// which a session's `-e` pair cannot take away. A value that is neither word is `classic`. A
// terminal that is running keeps the environment it started with.

/** The variable that keeps Claude Code in its classic renderer while it is set. */
const RENDERER_VARIABLE = 'CLAUDE_CODE_DISABLE_ALTERNATE_SCREEN';

/** The two renderers of the option. */
export type ClaudeRenderer = 'classic' | 'fullscreen';

/** The option's value in a merged config: `fullscreen` when it says so, else `classic`. */
export function claudeRenderer(config: Record<string, unknown>): ClaudeRenderer {
    const terminal = config.terminal;
    if (typeof terminal !== 'object' || terminal === null) return 'classic';
    const value = (terminal as Record<string, unknown>).claude_renderer;
    return value === 'fullscreen' ? 'fullscreen' : 'classic';
}

/** The `NAME=value` pairs a terminal's session carries for its renderer. */
export function rendererEnv(renderer: ClaudeRenderer | undefined): string[] {
    return renderer === 'fullscreen' ? [] : [`${RENDERER_VARIABLE}=1`];
}

/**
 * The command a terminal runs under its renderer. Under `fullscreen` an argument vector runs after
 * `env -u <variable>`, and a shell command of one word, which tmux would run with `sh -c`, runs as
 * `sh -c` after it, so no shell reads anything more than it did; under `classic` the command is
 * the one given.
 */
export function rendererCommand(
    command: string | string[],
    renderer: ClaudeRenderer | undefined
): string | string[] {
    if (renderer !== 'fullscreen') return command;
    const unset = ['env', '-u', RENDERER_VARIABLE];
    return typeof command === 'string'
        ? [...unset, '/bin/sh', '-c', command]
        : [...unset, ...command];
}
