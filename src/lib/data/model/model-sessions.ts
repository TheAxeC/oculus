// Layer 1, data. Session and project command records carried by runtime channels (the git records
// are files/model-git.ts's, the HPC records machine/model-hpc.ts's, the usage records
// accounts/model-usage.ts's). This concern module keeps the live operational wire types separate
// from portfolio snapshots. The project commands of a repository are here as the server lists them
// and the page draws them: the command, where it was read from, what could not be read, the context
// the page sends with a run, and the diagnostics a task terminal's output gives.

import type { Id } from './entities/model-entities.ts';
import type { AppTaskRef } from './apps/model-apps-tools.ts';
import type { Terminal } from './machine/model-machine.ts';

export type SessionTool = 'claude' | 'codex';

/** One file the session touched, with the tool that last touched it and when. */
export type SessionFile = {
    path: string;
    /** The name of the tool that last touched the path, `Edit` or `FileChange`. */
    tool: string;
    count: number;
    last: string | null;
    /** Whether an edit tool wrote it (Claude's edit tools, Codex's `FileChange`), not a read. */
    edited: boolean;
    /**
     * The path with every link of its folder resolved, as git's top is written, read when an edit
     * tool first wrote it; the empty text for a file only read.
     */
    real: string;
    /**
     * Set on a Claude subagent's file, and on an edited file of a Codex record (which may be a
     * Codex agent's own), that was not on the disk when the record was read: a session's Changes
     * section lists an agent's such file while git holds a change of it, a deletion included, and
     * never under "Touched, no change now". The session's own files keep their rows as without it.
     */
    gone?: boolean;
};

/** When a file was last touched, the empty text when no record said. */
function recency(file: SessionFile): string {
    return file.last ?? '';
}

/**
 * Every file, the newest first by when each was last touched: the order a session record lists
 * its files in (server/sessions/record.ts), and a session's Changes section the files the session
 * and its agents edited together.
 */
export function newestFiles(files: readonly SessionFile[]): SessionFile[] {
    return [...files].sort((a, b) =>
        recency(a) < recency(b) ? 1 : recency(a) > recency(b) ? -1 : 0
    );
}

/** One subagent the session dispatched. */
export type SessionAgent = {
    /** The tool-use id on a Claude transcript, the agent's path on a Codex rollout. */
    id: string;
    /**
     * Where the agent's own transcript is found: on a Claude transcript the agent id the Agent
     * call's result names, whose file is `<session>/subagents/agent-<agentId>.jsonl` beside the
     * session's; on a Codex rollout the thread id of the agent's own rollout, which is a session
     * record of its own. Empty when nothing named one, and on a Claude record when that file is
     * not there.
     */
    agentId: string;
    description: string;
    subagentType: string;
    model: string | null;
    started: string | null;
    ended: string | null;
    /**
     * `running`, `done`, `stopped` (a background subagent killed before it finished) or `error`.
     */
    status: string;
    /**
     * On a Claude record, the files the agent's edit tools wrote, read from its own transcript, the
     * newest first: every one in the session's repository, each once, one not on the disk when
     * the record was read marked `gone`. Absent for an agent whose transcript was not read or wrote
     * no such file, and on a Codex record, whose agent's files are those of its own session record.
     */
    files?: SessionFile[];
};

/**
 * The tokens one model spent in a turn of the Timeline, by kind. `input` is the input read neither
 * from nor into the prompt cache; `cacheWrite` is every token written to the cache and
 * `cacheWrite1h` the part of it written for an hour.
 */
export type TurnUsage = {
    model: string;
    input: number;
    output: number;
    cacheRead: number;
    cacheWrite: number;
    cacheWrite1h: number;
};

/**
 * One turn of a session for the Timeline: from a prompt a person wrote to the next one, or the
 * records before the first prompt (`prompt` null). `ms` is the length: the sum of the turn's own
 * durations, or from its start to its last record while it has none. `files` are the paths it
 * edited, each once. `rewrites` counts the prompt cache rewritten and the tokens written again.
 * `cost` is the list price in dollars of its tokens, null while a model with usage in it is one
 * the price list does not know, or while it has no usage.
 */
export type SessionTurn = {
    prompt: string | null;
    start: string | null;
    ms: number;
    tools: number;
    files: string[];
    usage: TurnUsage[];
    rewrites: { count: number; tokens: number };
    cost: number | null;
};

/**
 * What one tool call answered: its whole text (the text blocks of a list joined, an image left
 * out) and the lines it holds.
 */
export type TurnResult = { text: string; lines: number };

/**
 * The call one `tool` turn is about. `id` is the transcript's own `tool_use_id`, which is what
 * pairs the call with its result; the result may be read in a later tail read, so the id travels
 * with the turn rather than being resolved away on the server. `ok` and `result` are null while
 * the call is still out.
 */
export type TurnTool = {
    id: string;
    name: string;
    summary: string;
    ok: boolean | null;
    result: TurnResult | null;
};

/**
 * One turn of a session's conversation, as a Terminal tab's transcript body draws it. `html` is the
 * rendered Markdown of an assistant turn the route answers, and the empty string on every other
 * role and in an export, which writes `text`; `text` is the whole of what was said. A
 * `tool` turn carries `tool` and nothing in `text`. A `message` turn is what someone other than the
 * person sent into the session: `from` is `brief` for an agent's brief, `coordinator`, or the name
 * of the session that sent it; `from` is null on every other role.
 */
export type Turn = {
    at: string | null;
    role: 'user' | 'assistant' | 'tool' | 'message';
    text: string;
    html: string;
    tool: TurnTool | null;
    from: string | null;
};

/** Lifetime token sums over the whole transcript. Never the context occupancy. */
export type SessionTokens = {
    input: number;
    output: number;
    cacheRead: number;
    cacheCreation: number;
    thinking: number;
};

/**
 * The prompt cache's window: its TTL, when it was last written and read, and how often it broke.
 */
export type SessionCache = {
    ttl: string | null;
    lastCreation: string | null;
    lastRead: string | null;
    busts: number;
};

/**
 * One event a `Notification` or `Stop` hook posted for a session. `kind` is Claude Code's
 * `notification_type` (`permission_prompt`, `idle_prompt`, ...) and is absent on a Stop event; `at`
 * is when the server received it, not a timestamp Claude Code sent.
 */
export type HookEvent = {
    session: string;
    event: 'notification' | 'stop';
    kind?: string;
    message?: string;
    title?: string;
    cwd?: string;
    at: string;
};

/**
 * One session, folded from one transcript. The live fields (`live`, `liveStatus`, `pid`,
 * `registryName`, `hidden`, and `state` when the registry has an opinion) come from the registry
 * or the process probe, not from the file; a bare read leaves them at the not-live defaults.
 */
export type SessionRecord = {
    id: Id;
    /** Absolute path of the transcript or rollout. */
    path: string;
    /**
     * The store folder the file sits in: the project slug for Claude, the date folder for Codex.
     */
    slug: string;
    tool: SessionTool;
    /**
     * The label of the account the session ran under, as the `accounts` rows of the hubs'
     * `.oculus/local.yml` files give it; null when no listed account is known to have run it, on a
     * bare read of one file too (server/sessions/folders.ts `sessionNamer` names it in a scan).
     */
    account: string | null;
    cwd: string | null;
    /** The working folder the session's first record names, which `listedUnder` is found from. */
    firstCwd: string | null;
    branch: string | null;
    /**
     * The name every view draws: the one given in Claude or in Oculus that is in force
     * (server/sessions/names/name-rule.ts), else `ownTitle`, which is all a bare read has.
     */
    title: string;
    /** The title the transcript gives it: Claude's automatic one, else its first prompt or id. */
    ownTitle: string;
    lastPrompt: string;
    /**
     * The first prompt a person wrote, whole, or null when there is none or it is longer than
     * server/sessions/record.ts FIRST_PROMPT_CHARS: the Sessions list tells an update task's
     * session by it, the sentence a task starts with being short, and a long prompt stays off the
     * wire.
     */
    firstPrompt: string | null;
    model: string | null;
    effort: string | null;
    permissionMode: string | null;
    version: string | null;
    entrypoint: string | null;
    started: string | null;
    lastActivity: string | null;
    /** `working`, `idle`, `ended`, `unknown`, or whatever else the registry reports. */
    state: string;
    live: boolean;
    liveStatus: string | null;
    pid: number | null;
    registryName: string | null;
    /**
     * Whether the program that runs it is one of Claude's Remote Control, started for Claude's apps
     * with no terminal; false for a session that does not run.
     */
    remote: boolean;
    hidden: boolean;
    prompts: number;
    messages: number;
    tokens: SessionTokens;
    /** What the model carried on the last turn, which is what a context meter measures. */
    contextTokens: number;
    /**
     * The cache read of that same last turn. The share of the window that came out of the cache is
     * this over contextTokens; the lifetime sum in `tokens.cacheRead` is a different measurement
     * and divides into a percentage in the tens of thousands.
     */
    lastCacheRead: number;
    /** The model's context window when the transcript states it; Codex does, Claude does not. */
    contextWindow: number | null;
    cache: SessionCache;
    /** Tool name to the number of times it was called. */
    tools: Record<string, number>;
    /** Every file the session touched, the newest first. */
    files: SessionFile[];
    /** Every subagent the session dispatched, the newest first. */
    agents: SessionAgent[];
    /** Every turn of the Timeline, oldest first, each kept whole. */
    turns: SessionTurn[];
    /**
     * True while the record stands in for a file still being read: one outside the window, read
     * from its cache entry or its first piece, and its last piece, until the background pass has
     * folded it whole.
     */
    truncated: boolean;
    /**
     * The latest Notification or Stop hook the session posted, or null before one arrives or after
     * server/sessions/stores/hooks.ts's HookStore has let it expire. A bare fold (finish() in
     * record.ts) always leaves this null; server/sessions/index.ts's sessionBatches() is what
     * merges the store in.
     */
    hook: HookEvent | null;
    /**
     * Whether the session asked for permission or ended its turn since the reader last showed its
     * terminal with the page focused; merged in from the same store as `hook`, absent on a bare
     * read.
     */
    waiting?: boolean;
    /** Whether it ran in an Oculus terminal since its event (same store), kept after it closes. */
    ranInTerminal?: boolean;
};

/** One entry of Claude Code's session registry, for a session whose process is running. */
export type LiveEntry = {
    /** Null for Codex, which keeps no registry and whose liveness comes from a process probe. */
    pid: number | null;
    status: string;
    name: string;
    /** Where the name came from, in the registry's word (`user`, `auto`, `derived`), else ''. */
    nameSource: string;
    kind: string;
    entrypoint: string;
    /** Whether Remote Control runs it for Claude's apps, with no terminal. */
    remote: boolean;
    cwd: string;
    startedAt: number;
};

/** One area a session also scored on, below the one it was filed under. */
export type SecondaryArea = {
    key: string;
    short: string;
};

/** A session as grouping files it: the record, plus where it landed and how it got there. */
export type GroupedSession = SessionRecord & {
    /** Absolute path of the workspace the session works in now, empty for a record with no cwd. */
    workspace: string;
    /** The workspace's real path, links resolved: `workspace` itself when it does not resolve. */
    workspaceReal: string;
    /**
     * Absolute path of the workspace the Sessions list and the session picker list the session
     * under: the one its first working folder is in, so a session that moves into another checkout
     * keeps its place; empty with `workspace`.
     */
    listedUnder: string;
    /** Absolute path of the area, or `<workspace>/(general)` when nothing scored. */
    area: string;
    secondaryAreas: SecondaryArea[];
    /** True when an override pinned the area rather than the score choosing it. */
    pinned: boolean;
};

/** One area inside a workspace: the project the sessions in it are working on. */
export type Area = {
    /** Absolute path of the area. */
    key: string;
    /** The area's path relative to its workspace, which is what a label shows. */
    short: string;
    /** The project's title when the area is a known project folder, the short label otherwise. */
    full: string;
    known: boolean;
    lastActivity: string | null;
    sessions: GroupedSession[];
};

/** One workspace: the checkout the sessions in it are sitting in. */
export type Workspace = {
    /** Absolute path of the workspace, empty for the unknown workspace. */
    key: string;
    name: string;
    lastActivity: string | null;
    areas: Area[];
};

/** The payload of the `sessions` channel: every record, the tree they group into, the terminals. */
export type SessionsPayload = {
    records: SessionRecord[];
    workspaces: Workspace[];
    /**
     * Every tmux session Oculus started and every agent in a pane of another, so a terminal appears
     * on the page as soon as it exists. Absent while the server has not yet read tmux's list, which
     * a page reads as saying nothing about any terminal rather than as every terminal having ended.
     */
    terminals?: Terminal[];
    /**
     * The last write, in milliseconds, of the newest session file the payload leaves unread whose
     * session is not archived, which the next batch reads; absent when none is left.
     */
    older?: number;
    /**
     * True when the payload holds every archived session, whatever its age; absent while the
     * archived sessions older than what is read are not read.
     */
    archivedRead?: true;
};

/**
 * What a page asks the server to read besides what it holds (POST /api/older-sessions): every
 * session file written since `since`, in milliseconds, every archived session with `archived`, and
 * with neither the next batch of older ones, no archived one among them.
 */
export type OlderAsk = { since?: number; archived?: true };

/**
 * Where grouping filed one session: what a grouped session adds to its record, with the record's
 * path.
 */
type PlacedSession = Omit<GroupedSession, keyof SessionRecord> &
    Pick<SessionRecord, 'path'> & { top: boolean };

/**
 * One workspace of the tree with its sessions as their placements alone. An area and a workspace
 * carry no last activity, which is the newest of the sessions under it.
 */
export type PlacedWorkspace = Omit<Workspace, 'lastActivity' | 'areas'> & {
    areas: (Omit<Area, 'lastActivity' | 'sessions'> & { sessions: PlacedSession[] })[];
};

/**
 * What a message of the `sessions` channel carries in place of the whole payload for a page that
 * holds one: what changed since the message of version `base`, the one the page was last sent. A
 * record is named by its path, since two stores can hold one id.
 */
export type SessionsDifference = {
    base: number;
    /** The path of every record, in the payload's order. */
    order: string[];
    /** The records that are new or differ, whole. */
    records: SessionRecord[];
    /** The tree as placements, when it differs. */
    placed?: PlacedWorkspace[];
    /** The terminals, when they differ. */
    terminals?: Terminal[];
    /** The payload's `older` when it differs, and null when the payload's has gone. */
    older?: number | null;
    /** Whether the payload holds every archived session, when that differs. */
    archivedRead?: boolean;
};

/** The newest last activity among the items, or null when none has one. */
export function newestActivity(items: { lastActivity?: string | null }[]): string | null {
    let best = '';
    for (const { lastActivity } of items) {
        if (typeof lastActivity === 'string' && lastActivity > best) best = lastActivity;
    }
    return best || null;
}

/** The placements of a payload's tree. */
export function placedOf(workspaces: Workspace[]): PlacedWorkspace[] {
    return workspaces.map(({ key, name, areas }) => ({
        key,
        name,
        areas: areas.map((area) => ({
            key: area.key,
            short: area.short,
            full: area.full,
            known: area.known,
            sessions: area.sessions.map((session: GroupedSession & { top?: boolean }) => ({
                path: session.path,
                workspace: session.workspace,
                workspaceReal: session.workspaceReal,
                listedUnder: session.listedUnder,
                area: session.area,
                secondaryAreas: session.secondaryAreas,
                pinned: session.pinned,
                top: session.top === true
            }))
        }))
    }));
}

/**
 * The tree of a payload, joined from its records and the placements: each session is its record
 * with its placement on it, and each area and workspace has the newest activity of its sessions, as
 * server/sessions/group.ts builds them. A placement whose record is not among the records is left
 * out. Both ends of the `sessions` channel join by this function, so a page's tree is the server's.
 */
export function joinSessions(records: SessionRecord[], placed: PlacedWorkspace[]): Workspace[] {
    const byPath = new Map(records.map((record) => [record.path, record]));
    return placed.map(({ key, name, areas }) => {
        const joined: Area[] = areas.map(({ key: area, short, full, known, sessions }) => {
            const listed = sessions.flatMap(({ path, ...place }) => {
                const record = byPath.get(path);
                return record === undefined ? [] : [{ ...record, ...place }];
            });
            const lastActivity = newestActivity(listed);
            return { key: area, short, full, known, lastActivity, sessions: listed };
        });
        return { key, name, lastActivity: newestActivity(joined), areas: joined };
    });
}

/** Where a command was read from, in the order they are listed. */
export type CommandSource = 'file' | 'found' | 'app';

/** The two roles a command may hold for a repository, each on a key. */
export type CommandDefault = 'build' | 'test';

/** One project command. `cwd` is absolute and inside the repository. */
export type ProjectCommand = {
    name: string;
    /** The shell line, with its placeholders as written. */
    run: string;
    cwd: string;
    /** Names of the commands that run before this one. */
    depends_on: string[];
    /** Present when the command is the repository's default build or default test. */
    default?: CommandDefault;
    source: CommandSource;
    /** The file and line the command is written at, for a file and a found command. */
    entry?: { file: string; line: number };
    /** Present when an app's host runs the command: a task of the app, not a shell line. */
    task?: AppTaskRef;
    /** The problem matchers (`$name`) the command's output is read with. */
    matchers?: string[];
};

/**
 * One command of a chain as the reader approves it: its folder relative to the repository (`.` for
 * the repository itself) and its line as written, before any placeholder is replaced.
 */
export type ChainLine = { folder: string; run: string };

/** Something a source holds that could not be read as a command, with where it is. */
export type CommandFinding = {
    file: string;
    /** The path of the field inside the file, such as `commands[2].run`. */
    field: string;
    message: string;
};

/** The answer of `GET /api/commands`: a repository's commands and what could not be read. */
export type CommandsAnswer = {
    commands: ProjectCommand[];
    findings: CommandFinding[];
};

/**
 * What the page knows when it asks for a run, for the placeholders of the line: the active source
 * tab's absolute file, the line the cursor is on and the selected text. A field the page has no
 * value for is absent.
 */
export type CommandContext = {
    file?: string;
    line?: number;
    selectedText?: string;
};

/** The severities a task terminal's output is read for. */
export type CommandSeverity = 'error' | 'warning' | 'info';

/** One problem a task terminal's output holds: an error line or a problem matcher's. */
export type CommandDiagnostic = {
    /** The repository the command belongs to. */
    root: string;
    /** The file the line names: a path inside the repository, or the absolute path. */
    file: string;
    line: number;
    column?: number;
    severity: CommandSeverity;
    message: string;
    /** `command:<name>`, or the `source` a problem matcher declares. */
    source: string;
    /** The end of the range a problem matcher gave, 0 when it gave none. */
    endLine?: number;
    endColumn?: number;
    code?: string;
    /** The problem matcher (`$name`) that read the line, absent for the default reading. */
    matcher?: string;
};
