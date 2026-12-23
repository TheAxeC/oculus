// Layer 2, server. Claude Code's account file, `.claude.json`, of one account folder: where it
// stands, the id of the account signed in to the folder, and the folders the account trusts. The
// usage reads take their figures from the same file (machine/usage/accounts.ts), the sessions scan
// finds by the id which account a transcript names (sessions/folders.ts), and a usage check starts
// in a folder the account trusts (machine/usage/start-folder.ts).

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

/** The JSON of an account file, or null for one that is missing or is not JSON. */
function accountJson(dir: string): unknown {
    try {
        return JSON.parse(readFileSync(claudeAccountFile(dir), 'utf8')) as unknown;
    } catch {
        return null;
    }
}

/** The one field of the signed-in account this module reads. */
const accountIdShape = z.object({ oauthAccount: z.object({ accountUuid: z.string().min(1) }) });

/**
 * The id of the account signed in to a folder, or null for a folder no account is signed in to and
 * for a file that is missing, is not JSON or names no id.
 */
export function claudeAccountId(dir: string): string | null {
    const read = accountIdShape.safeParse(accountJson(dir));
    return read.success ? read.data.oauthAccount.accountUuid : null;
}

/** The records Claude keeps by the path of a folder it was started in. */
const projectsShape = z.object({ projects: z.record(z.string(), z.unknown()) });

/** The one field of a folder's record this module reads: that the reader trusted the folder. */
const trustedShape = z.object({ hasTrustDialogAccepted: z.literal(true) });

/**
 * The folders the account's file records as trusted, as it writes them. A file that is missing or
 * holds anything else records none, and neither does a record with no such field.
 */
export function trustedFolders(dir: string): string[] {
    const read = projectsShape.safeParse(accountJson(dir));
    if (!read.success) return [];
    return Object.entries(read.data.projects).flatMap(([folder, record]) =>
        trustedShape.safeParse(record).success ? [folder] : []
    );
}
