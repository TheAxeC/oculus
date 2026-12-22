// Layer 2, server. Claude Code's account file, `.claude.json`, of one account folder: where it
// stands, and the id of the account signed in to the folder. The usage reads take their figures
// from the same file (machine/usage/accounts.ts), and the sessions scan finds by the id which
// account a transcript names (sessions/folders.ts).

import { readFileSync, realpathSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { z } from 'zod';

/**
 * Whether a folder is Claude Code's default one, whose account file sits beside it in the home
 * folder.
 */
export function isDefaultClaudeDir(dir: string): boolean {
    try {
        return realpathSync(dir) === realpathSync(join(homedir(), '.claude'));
    } catch {
        // An unresolved folder has no established home-folder identity.
        return false;
    }
}

/** The account file of an account folder. */
export function claudeAccountFile(dir: string): string {
    return isDefaultClaudeDir(dir) ? join(homedir(), '.claude.json') : join(dir, '.claude.json');
}

/** The one field of the account file this module reads. */
const accountIdShape = z.object({ oauthAccount: z.object({ accountUuid: z.string().min(1) }) });

/**
 * The id of the account signed in to a folder, or null for a folder no account is signed in to and
 * for a file that is missing, is not JSON or names no id.
 */
export function claudeAccountId(dir: string): string | null {
    try {
        const file = JSON.parse(readFileSync(claudeAccountFile(dir), 'utf8')) as unknown;
        const read = accountIdShape.safeParse(file);
        return read.success ? read.data.oauthAccount.accountUuid : null;
    } catch {
        return null;
    }
}
