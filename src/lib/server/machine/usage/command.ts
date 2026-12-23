// Layer 2, server. The shell line that runs Claude Code as one account: the account's environment,
// then the program and its words. The usage session (usage/refresh.ts) and the server of a remote
// folder (usage/remote/sessions.ts) are started with it.

import { isDefaultClaudeDir } from '../../transcripts/account-file.ts';
import { shellWord } from '../pty/shell-word.ts';

/**
 * `claudeBin` with `args`, run as the account whose folder is `dir`, each word quoted for the shell
 * tmux hands it to.
 */
export function accountCommand(dir: string, claudeBin: string, args: readonly string[]): string {
    // Claude Code reads the default folder's account file from the home folder only when the
    // variable is unset; naming that folder through it starts first-run onboarding instead.
    const environment = isDefaultClaudeDir(dir)
        ? ['env', '-u', 'CLAUDE_CONFIG_DIR']
        : ['env', `CLAUDE_CONFIG_DIR=${dir}`];
    return [...environment, claudeBin, ...args].map(shellWord).join(' ');
}
