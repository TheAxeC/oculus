// Layer 1, data. The usage records of the agent accounts, carried by the `usage` channel: each
// account a hub's `local.yml` names, its rate-limit windows, the live sessions it runs, the
// refresher that keeps its file current, the folders it serves to Remote Control, and the tokens
// spent per day and model.
//
// It is a concern module of its own in the accounts folder, reached through the index.ts facade
// alone, because usage changes for the accounts' reasons and not for the sessions'.

export type UsageTool = 'claude' | 'codex';
/**
 * One account row of a hub's `local.yml`; `hub` names the workspace folder whose file holds it, and
 * is absent on a default row no file holds.
 */
export type UsageAccountConfig = { tool: UsageTool; dir: string; label: string; hub?: string };
export type UsageWindow = {
    name: 'five_hour' | 'seven_day' | 'weekly_model' | 'primary' | 'secondary';
    usedPercent: number;
    resetsAt: number;
    windowMinutes: number;
    model?: string;
    severity?: 'normal' | 'warning' | 'critical';
    active?: boolean;
    observedAt: string;
};
export type UsageLiveSession = {
    sessionId: string;
    model: string;
    contextPercent: number | null;
    costUsd: number | null;
    updatedAt: string;
    cwd: string;
};
export type UsageRefresher = {
    /**
     * `refreshing` while a tick runs, `asking` while its Claude Code waits for the answer to a
     * question it asks at its start, `running` after a good one, `down` after a failed one, and
     * `logged_out` after a tick whose Claude Code says at its start that it is not logged in, which
     * sends no `/usage`; a later tick checks again, so a login made since is seen.
     */
    state: 'running' | 'refreshing' | 'asking' | 'down' | 'logged_out';
    since: string;
    reason: string;
    lastRefresh: string;
    /** While `asking`, the terminal whose screen shows the question. */
    terminal?: string;
    /**
     * Whether the last refresh moved the account file; Claude Code renews it only after five
     * minutes.
     */
    renewed: boolean;
};
/**
 * Why a folder is not connected: Claude has no login, the folder is gone, Claude did not start,
 * nothing runs for the folder and nothing says why, or `said`, the last line Claude printed.
 */
type RemoteWhy = 'login' | 'folder_gone' | 'not_started' | 'not_running' | 'said';
/**
 * How a folder stands on this computer. `asking` is a question of Claude's own, which the reader
 * answers on Claude's screen; `said` holds Claude's words for the reason of that name, and is empty
 * for any other. `sessions` is null while Claude's screen does not say how many run.
 */
export type RemoteState =
    | { state: 'connected'; sessions: number | null }
    | { state: 'connecting' }
    | { state: 'asking' }
    | { state: 'ended'; why: RemoteWhy; said: string };
/**
 * A folder the reader connected to Remote Control, as an absolute path, in which Claude's apps can
 * start sessions of the account; `terminal` is the id of the terminal its server runs in.
 */
export type RemoteFolder = { folder: string; terminal: string } & RemoteState;
/**
 * The folders connected to Remote Control for a Claude account the open workspace does not have,
 * `label` the name the settings gave the account when they last held it and `dir` its folder.
 */
export type RemoteAccount = { label: string; dir: string; folders: RemoteFolder[] };
export type UsageAccount = {
    tool: UsageTool;
    label: string;
    /** The hub whose `.oculus/local.yml` holds the account, absent for a default account. */
    hub?: string;
    dir: string;
    email: string;
    organisation: string;
    tier: string;
    tierLabel: string;
    billing: string;
    fetchedAt?: string;
    windows: UsageWindow[];
    live: UsageLiveSession[];
    refresher?: UsageRefresher;
    /** The folders the reader connected to Remote Control for a Claude account, in their order. */
    remote?: RemoteFolder[];
};
export type UsageDay = {
    tool: UsageTool;
    account: string;
    day: string;
    model: string;
    input: number;
    output: number;
    cacheRead: number;
    cacheCreation: number;
};
/**
 * The `usage` channel's payload. `remote` holds the accounts with a connected folder that are not
 * among `accounts`, which are those of the open workspace: a folder stays connected whichever
 * workspace is open, and these have no figures.
 */
export type UsagePayload = {
    accounts: UsageAccount[];
    days: UsageDay[];
    remote: RemoteAccount[];
    builtAt: string;
};
