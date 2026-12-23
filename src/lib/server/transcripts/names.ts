// Layer 2, server. The names Oculus gives the agent sessions it starts. A tmux session of Oculus
// carries `PREFIX`; the Claude a usage check starts is given a name with `USAGE_PREFIX` (its
// `--name`), which the transcript and the status-line file it leaves hold, so their readers know a
// usage run by one constant. Its tmux session is known by a mark (machine/pty/start/usage-mark.ts).

/** Every tmux session Oculus owns carries this prefix and nothing else does. */
export const PREFIX = 'oculus-';

/** The name Claude is given for a usage check begins with this. */
export const USAGE_PREFIX = `${PREFIX}usage-`;
