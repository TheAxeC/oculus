// Layer 1, data. The usage records of the agent accounts, carried by the `usage` channel: each
// account a hub's `local.yml` names, its rate-limit windows, the live sessions it runs, the
// refresher that keeps its file current, and the tokens spent per day and model.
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
     * `refreshing` while a tick runs, `running` after a good one, `down` after a failed one, and
     * `logged_out` after a tick whose Claude Code says at its start that it is not logged in, which
     * sends no `/usage`; a later tick checks again, so a login made since is seen.
     */
    state: 'running' | 'refreshing' | 'down' | 'logged_out';
    since: string;
    reason: string;
    lastRefresh: string;
    /**
     * Whether the last refresh moved the account file; Claude Code renews it only after five
     * minutes.
     */
    renewed: boolean;
};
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
export type UsagePayload = { accounts: UsageAccount[]; days: UsageDay[]; builtAt: string };
