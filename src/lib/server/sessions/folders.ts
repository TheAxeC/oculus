// Layer 2, server. The folders the three session stores read, one per account the
// `.oculus/local.yml` files of the workspace's hubs name, and which of those accounts a session ran
// under (`sessionNamer`).
//
// Every `tool: claude` account keeps its registry in `<dir>/sessions` and its transcripts in
// `<dir>/projects`, and every `tool: codex` account keeps its rollouts in `<dir>/sessions`. The
// stores take these lists as options and hold no home path of their own, so a second account's
// running session is read as live and a test reads nothing but its fixture folders.
//
// Two accounts can resolve to one real folder (one account's `projects` a symlink to another's), so
// every list is reduced by real path before a scan: a transcript is then listed once, under the
// path of the account that named its folder first. That path therefore says nothing of the account
// the session ran under, which the transcript itself names by the account's id. The id stays on
// the server: a session's record carries the account's label alone.

import { realpathSync } from 'node:fs';
import { join, resolve } from 'node:path';
import type { UsageAccountConfig } from '../../data/model/index.ts';
import { claudeAccountId } from '../transcripts/account-file.ts';

/** The folders each store reads, every list already reduced to one folder per real path. */
export type SessionFolders = {
    /** The Claude transcript folders, `<dir>/projects` of every Claude account. */
    stores: string[];
    /** The Claude session registries, `<dir>/sessions` of every Claude account. */
    registries: string[];
    /** The Codex rollout folders, `<dir>/sessions` of every Codex account. */
    codexStores: string[];
    /** The accounts themselves, in the order they are listed. */
    accounts: SessionAccount[];
};

/** An account as a scan names a session by it: its tool, its folder and its label. */
export type SessionAccount = Pick<UsageAccountConfig, 'tool' | 'dir' | 'label'>;

/** A folder's real path, or its absolute path when it does not resolve (it is not there yet). */
export function realFolder(folder: string): string {
    try {
        return realpathSync(folder);
    } catch {
        return resolve(folder);
    }
}

/**
 * One folder per real path, each under the absolute path it was first named by, in that order. An
 * empty entry is dropped, and a folder that does not exist is kept, so a store made after the start
 * is read by the next scan.
 */
export function distinctFolders(folders: readonly string[]): string[] {
    const kept = new Map<string, string>();
    for (const folder of folders) {
        if (typeof folder !== 'string' || folder === '') continue;
        const real = realFolder(folder);
        if (!kept.has(real)) kept.set(real, resolve(folder));
    }
    return [...kept.values()];
}

/** The folder an account's transcripts or rollouts are in. */
function storeOf(account: SessionAccount): string {
    return join(account.dir, account.tool === 'claude' ? 'projects' : 'sessions');
}

/** The folder a Claude account's registry is in. */
function registryOf(account: SessionAccount): string {
    return join(account.dir, 'sessions');
}

/** The three stores' folders for these accounts, and the accounts a session is named by. */
export function sessionFolders(accounts: readonly UsageAccountConfig[]): SessionFolders {
    const claude = accounts.filter((account) => account.tool === 'claude');
    const codex = accounts.filter((account) => account.tool === 'codex');
    return {
        stores: distinctFolders(claude.map(storeOf)),
        registries: distinctFolders(claude.map(registryOf)),
        codexStores: distinctFolders(codex.map(storeOf)),
        accounts: accounts.map(({ tool, dir, label }) => ({ tool, dir, label }))
    };
}

/** What a scan knows of a session when it names the account it ran under. */
type Ran = {
    /** The account id the last owner line read of its transcript names, null for no such line. */
    owner: string | null;
    /** Whether the whole transcript was read, so that no owner line can stand in a part left. */
    whole: boolean;
    /** The registry folders that hold it while it is live. */
    registries: readonly string[];
    /** The store folder it was found in. */
    store: string;
};

/** Each account's label under the real path of its folder; a folder of several holds them all. */
function labelsByFolder(
    accounts: readonly SessionAccount[],
    folderOf: (account: SessionAccount) => string
): Map<string, Set<string>> {
    const labels = new Map<string, Set<string>>();
    for (const account of accounts) {
        const folder = realFolder(folderOf(account));
        labels.set(folder, (labels.get(folder) ?? new Set()).add(account.label));
    }
    return labels;
}

/** The label of every folder given when they all are one account's alone, else null. */
function onlyLabel(labels: Map<string, Set<string>>, folders: readonly string[]): string | null {
    const found = new Set(folders.flatMap((folder) => [...(labels.get(realFolder(folder)) ?? [])]));
    const [label] = found;
    return found.size === 1 ? label : null;
}

/**
 * How one scan names the account a session ran under, by its label. Claude Code writes the id of
 * the account into the transcript, so the last owner line read decides, and an id no listed account
 * holds names none; of two accounts with one id the first listed is named. A session whose whole
 * transcript holds no such line is named by the registry that holds it while it is live, else by
 * the folder it is in, each only when that real folder is one account's alone. Anything else names
 * no account. The accounts' files are read once, when the first owner line asks for them.
 */
export function sessionNamer(accounts: readonly SessionAccount[]): (session: Ran) => string | null {
    const claude = accounts.filter((account) => account.tool === 'claude');
    const stores = labelsByFolder(accounts, storeOf);
    const registries = labelsByFolder(claude, registryOf);
    let ids: Map<string, string> | null = null;
    const signedIn = (): Map<string, string> => {
        const read = new Map<string, string>();
        for (const { dir, label } of claude) {
            const id = claudeAccountId(dir);
            if (id !== null && !read.has(id)) read.set(id, label);
        }
        return read;
    };
    return ({ owner, whole, registries: holding, store }) => {
        if (owner !== null) {
            ids ??= signedIn();
            return ids.get(owner) ?? null;
        }
        if (!whole) return null;
        return onlyLabel(registries, holding) ?? onlyLabel(stores, [store]);
    };
}
