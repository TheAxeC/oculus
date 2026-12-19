// Layer 1, data. Session, project command and git records carried by runtime channels (the HPC
// records are machine/model-hpc.ts's, the usage records accounts/model-usage.ts's). This concern
// module keeps the live operational wire types separate from portfolio snapshots. The project
// commands of a repository are here as the server lists them and the page draws them: the command,
// where it was read from, what could not be read, the context the page sends with a run, and the
// diagnostics a task terminal's output gives.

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

/**
 * The most files a session record lists, the newest kept, and the most of a subagent's edited
 * files: the server's fold holds a session's files to it (server/sessions/record.ts) and the read
 * of a subagent's transcript an agent's, and a session's Changes section the files the session and
 * its agents edited together.
 */
export const MAX_SESSION_FILES = 200;

/** When a file was last touched, the empty text when no record said. */
function recency(file: SessionFile): string {
    return file.last ?? '';
}

/**
 * The files the newest first, by when each was last touched, the first MAX_SESSION_FILES of them:
 * the cap a session's files and an agent's are held to.
 */
export function newestFiles(files: readonly SessionFile[]): SessionFile[] {
    return [...files]
        .sort((a, b) => (recency(a) < recency(b) ? 1 : recency(a) > recency(b) ? -1 : 0))
        .slice(0, MAX_SESSION_FILES);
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
     * newest first: those in the session's repository, each once, at most MAX_SESSION_FILES, one
     * not on the disk when the record was read marked `gone`. Absent for an agent whose transcript
     * was not read or wrote no such file, and on a Codex record, whose agent's files are those of
     * its own session record.
     */
    files?: SessionFile[];
    /** How many of its files in the session's repository `files` leaves out past that cap. */
    filesLeftOut?: number;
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
 * What one tool call answered: its text (the text blocks of a list joined, an image left out), cut
 * at the cap a said turn is cut at with `cut` saying so, and the line count of the whole text.
 */
export type TurnResult = { text: string; lines: number; cut: boolean };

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
 * role and in an export, which writes `text`; `text` is capped and `cut` says the cap applied. A
 * `tool` turn carries `tool` and nothing in `text`. A `message` turn is what someone other than the
 * person sent into the session: `from` is `brief` for an agent's brief, `coordinator`, or the name
 * of the session that sent it; `from` is null on every other role.
 */
export type Turn = {
    at: string | null;
    role: 'user' | 'assistant' | 'tool' | 'message';
    text: string;
    html: string;
    cut: boolean;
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
    cwd: string | null;
    /** The working folder the session's first record names, which `listedUnder` is found from. */
    firstCwd: string | null;
    branch: string | null;
    title: string;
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
    files: SessionFile[];
    /** How many edited files the cap of `files`, MAX_SESSION_FILES, left out as the oldest. */
    filesLeftOut: number;
    agents: SessionAgent[];
    /** The newest turns for the Timeline, oldest first, each kept whole. */
    turns: SessionTurn[];
    /**
     * True while the record stands in for a file still being folded: one too large for the scan,
     * read from its first and last piece until the background pass has folded it whole.
     */
    truncated: boolean;
    /**
     * The latest Notification or Stop hook the session posted, or null before one arrives or after
     * server/sessions/stores/hooks.ts's HookStore has let it expire. A bare fold (finish() in
     * record.ts) always leaves this null; server/sessions/index.ts's sessions() is what merges the
     * store in.
     */
    hook: HookEvent | null;
    /**
     * Whether the session asked for permission or ended its turn since the reader last showed its
     * terminal with the page focused; merged in from the same store as `hook`, absent on a bare
     * read.
     */
    waiting?: boolean;
    /** Whether it ran in an oculus terminal since its event (same store), kept after it closes. */
    ranInTerminal?: boolean;
};

/** One entry of Claude Code's session registry, for a session whose process is running. */
export type LiveEntry = {
    /** Null for Codex, which keeps no registry and whose liveness comes from a process probe. */
    pid: number | null;
    status: string;
    name: string;
    kind: string;
    entrypoint: string;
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
     * Every tmux session oculus started and every agent in a pane of another, so a terminal appears
     * on the page as soon as it exists. Absent while the server has not yet read tmux's list, which
     * a page reads as saying nothing about any terminal rather than as every terminal having ended.
     */
    terminals?: Terminal[];
};

/**
 * Where grouping filed one session: what a grouped session adds to its record, with the record's
 * path and title.
 */
type PlacedSession = Omit<GroupedSession, keyof SessionRecord> &
    Pick<SessionRecord, 'path' | 'title'> & { top: boolean };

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
                top: session.top === true,
                title: session.title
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

// ------------------------------------------------------------------ git
// The read-only git state of a workspace, as server/core/git/state.ts produces it and the `git`
// channel carries it. JSON-safe like everything above.

/** One path git reported, with the line counts when the worktree diff has them. */
export type GitEntry = {
    path: string;
    /** git's own letter: `M`, `A`, `D`, `R`, `C`, or `?` for an untracked path. */
    status: string;
    /** Null where git reported a binary file, and 0 where no count applies. */
    added: number | null;
    deleted: number | null;
    /** The old path of a rename or a copy, which `path` is the new name of; absent otherwise. */
    from?: string;
};

/** One commit of a branch's newest history, as the log list draws it. */
export type GitCommit = {
    hash: string;
    /** The abbreviated hash, which is what the row shows. */
    short: string;
    subject: string;
    /** The author date, ISO 8601 with its offset, as git wrote it. */
    when: string;
};

/**
 * One commit of the history of a single file, as the Timeline lists it: the commit with its author,
 * the committer date git orders the list by, and the file's path in that commit. `from` is the path
 * the commit started from, which is `path` unless the commit renamed or copied the file. Both are
 * relative to the served root the log was read from.
 */
export type GitFileCommit = GitCommit & {
    author: string;
    email: string;
    /** The committer date, ISO 8601 with its offset, as git wrote it. */
    committed: string;
    path: string;
    from: string;
};

/** One page of a file's commits and whether the history holds commits older than the page's. */
export type GitFilePage = { commits: GitFileCommit[]; more: boolean };

/** One branch of a repository, its upstream and whether it is the checked-out one. */
export type GitBranch = { name: string; upstream: string; current: boolean };

/**
 * The code a refused Delete Branch carries when git calls the branch not fully merged, which is
 * how the page tells that refusal from every other without reading git's words.
 */
export const BRANCH_NOT_MERGED = 'not-merged';

/** One worktree of a repository. `main` is the checkout the others hang off. */
export type GitWorktree = {
    path: string;
    /** The branch checked out there, empty for a worktree with a detached HEAD. */
    branch: string;
    head: string;
    main: boolean;
};

/** One stash of a repository, newest first, as `stash list` names it. */
export type GitStash = {
    /** git's own name for it, `stash@{<n>}`, which every stash write is addressed by. */
    ref: string;
    hash: string;
    /** The line git wrote for it: the message given, or `WIP on <branch>: ...`. */
    message: string;
    /** When it was made, ISO 8601 with its offset. */
    when: string;
};

/** One tag of a repository and the commit it points at, whether it is annotated or not. */
export type GitTag = { name: string; commit: string; annotated: boolean; subject: string };

/**
 * What a repository is in the middle of: a merge that stopped on conflicts (MERGE_HEAD is there), a
 * rebase that did (a rebase folder is there), a cherry-pick that did (CHERRY_PICK_HEAD is there),
 * or nothing.
 */
export type GitSequence = 'merging' | 'rebasing' | 'cherry-picking' | '';

/**
 * One commit of the graph: its parents, which the lanes are drawn from, the branch and tag names
 * `%D` puts on it, and whether it is the checked-out branch's head.
 */
export type GitGraphCommit = GitCommit & {
    parents: string[];
    author: string;
    /** Branch and remote-branch names on this commit, `HEAD` itself left out. */
    refs: string[];
    tags: string[];
    head: boolean;
    /** The whole message, subject and body, which Copy Message copies. */
    message: string;
};

/** One page of the graph and, on the first page, the commits either side of the upstream. */
/**
 * The commits Incoming Changes and Outgoing Changes list the files between: the merge base of HEAD
 * and its upstream, the upstream's commit and HEAD's commit, each a full hash.
 */
export type GitGraphRange = { base: string; incoming: string; outgoing: string };

export type GitGraphPage = {
    /** The history of HEAD and its upstream together, each commit once. */
    commits: GitGraphCommit[];
    /** Whether the log goes on past this page. */
    more: boolean;
    /** What the upstream holds that HEAD does not, newest first; empty with no upstream. */
    incoming: GitGraphCommit[];
    /** What HEAD holds that the upstream does not, newest first; empty with no upstream. */
    outgoing: GitGraphCommit[];
    /** The span either side of the upstream, on the first page of a branch that has one. */
    range?: GitGraphRange;
    /**
     * The ref the checked-out branch is compared against by Compare with Merge Base, read the way
     * VS Code reads a branch's base; the empty string when there is none. Set on the first page.
     */
    base?: string;
};

/** One path a commit changed, git's letter first, and the old path of a rename or copy. */
export type GitCommitFile = { status: string; path: string; from: string };

/** One line of a blame, by the line it is in the file, counting from one. */
export type GitBlameLine = {
    line: number;
    hash: string;
    short: string;
    author: string;
    /** The author time, ISO 8601 in UTC. */
    when: string;
    subject: string;
    /** A line the worktree holds that no commit does yet. */
    uncommitted: boolean;
};

/** One change quick diff marks in the gutter, against the index, by the worktree's lines. */
export type GitLineMark = {
    kind: 'added' | 'modified' | 'deleted';
    /** The first line of the mark, counting from one; for a deletion, the line it sits before. */
    line: number;
    /** How many lines it spans; zero for a deletion. */
    count: number;
};

/**
 * The three versions a conflicted path has in the index: the base, ours and theirs, and which side
 * deleted the path, when one did: `ours` for a conflict git lists as DU, `theirs` for UD, `both`
 * for DD, and the empty string when both sides hold the path. A deleted side is the empty text.
 */
export type GitMergeSides = {
    base: string;
    ours: string;
    theirs: string;
    deleted: GitMergeDeleted;
};

/**
 * One change of a diff in the numbers Monaco's diff editor answers its line changes in: the first
 * and the last line of each side, from 1, and a side that holds no line named by the line before
 * where it would be, with an end of 0, which is how a hunk head of `git diff -U0` names it.
 */
export type GitLineChange = {
    originalStartLineNumber: number;
    originalEndLineNumber: number;
    modifiedStartLineNumber: number;
    modifiedEndLineNumber: number;
};

/**
 * One file of a diff as the diff pane reads it: its two paths (the same but for a rename), git's
 * head lines for it (from `diff --git` to the line before its first hunk, or its `Binary files`
 * line), which a patch cut from it repeats, whether git called it binary, whether both versions'
 * bytes are UTF-8, and the two whole texts. A side that does not hold the file, and a binary file,
 * has the empty string. A side that is not UTF-8 is decoded with U+FFFD for each byte it cannot
 * read, so its text is for reading only: no patch may be cut from it.
 *
 * `changes` are git's line changes of the file, one per hunk head of the `-U0` diff it was read
 * from, which the pane draws and builds its blocks on, so a block is the hunk `git add -p` offers.
 * They are absent where no git diff ran for the file (a comparison the page or the server makes of
 * two texts), for a binary file and a submodule, and for a file whose hunks do not match the two
 * texts read (the worktree written between the diff and the read): the pane then draws Monaco's
 * own diff. An empty list is git finding no hunk: a pure rename, a mode change, a new empty file.
 */
export type DiffSides = {
    oldPath: string;
    newPath: string;
    head: string[];
    binary: boolean;
    encoded: boolean;
    original: string;
    modified: string;
    changes?: GitLineChange[];
};

/**
 * What git says of converting one file's text: `check-attr`'s values for `filter`, `text`, `eol`,
 * `working-tree-encoding` and `ident` (`unspecified`, `unset`, `set` or a value), and
 * `core.autocrlf`, the empty string when it is not set. The diff pane withholds its partial
 * patches from a file git converts.
 */
export type DiffAttributes = {
    filter: string;
    text: string;
    eol: string;
    workingTreeEncoding: string;
    ident: string;
    autocrlf: string;
};

/** Which side of a conflict deleted the path, or the empty string when neither did. */
export type GitMergeDeleted = '' | 'ours' | 'theirs' | 'both';

/**
 * The last fetch of a repository that failed, the automatic one or the reader's Fetch: `line` the
 * line of git's or ssh's error output it is shown by, `kind` and `fix` the words of the hub's
 * `connections.failures` row whose `match` that line holds (absent when no row matches), and `at`
 * the moment it failed, as an ISO 8601 time.
 */
export type GitFetchFailure = { kind?: string; fix?: string; line: string; at: string };

/**
 * One workspace's git state. Every field is filled, `error` saying why when the rest is empty, and
 * `repository` saying whether the root is a repository whatever else failed; `fetchFailure` alone
 * is absent until a fetch fails, and again from the next fetch, pull or sync that succeeds.
 */
export type GitState = {
    /** The branch name, `HEAD` when nothing is checked out, empty when git said nothing. */
    branch: string;
    ahead: number;
    behind: number;
    /**
     * Whether the branch has a tracking branch, and null when that is not known. The rule a reader
     * applies is `upstream === null && error === null`: that pair, and only that pair, is a state
     * git has not answered for yet, and a control that would say "no upstream" says it is still
     * being looked up instead. Null with `error` set is a state git answered with a failure (a
     * directory that is not a repository, which `repository` tells apart, or a repository whose
     * read failed), and that is never pending. The upstream's own name comes from the branch
     * listing of /api/git, which arrives after this.
     */
    upstream?: boolean | null;
    /**
     * The commits of a branch that tracks nothing which no remote-tracking branch holds (`git
     * rev-list --count HEAD --not --remotes`), the commits Publish Branch would send. Read only
     * where Publish Branch is offered, a checked-out branch with no upstream in a repository with a
     * remote, and 0 everywhere else.
     */
    localCommits: number;
    detached: boolean;
    staged: GitEntry[];
    unstaged: GitEntry[];
    untracked: GitEntry[];
    /**
     * The paths git lists as unmerged, each with the two letters of its pair (`UU`, `AA`, `DD`,
     * `AU`, `UA`, `DU`, `UD`) as its status. A path here is in neither list above.
     */
    conflicted: GitEntry[];
    /**
     * How many rows each list held before it was cut to its first 200: `changes` is `unstaged`,
     * `merge` is `conflicted`. A list shorter than its count has rows that are not shown.
     */
    held: { staged: number; changes: number; untracked: number; merge: number };
    /**
     * The untracked paths as git lists them folder by folder (`--untracked-files=normal`: a folder
     * holding only untracked files is one `dir/` entry), cut to the first 200. Read only when
     * `untracked` was cut, and empty otherwise, so the Explorer marks the untracked files the cut
     * list leaves out.
     */
    untrackedByFolder: GitEntry[];
    /** What the repository is in the middle of, which Abort and Commit act on. */
    sequence: GitSequence;
    /** The message git prepared for the merge or cherry-pick in progress, comments left out. */
    mergeMessage: string;
    /** The repository's remotes by name, which Publish Branch offers. */
    remotes: string[];
    stashes: GitStash[];
    tags: GitTag[];
    /** The newest commits of the checked-out branch, newest first. */
    log: GitCommit[];
    branches: GitBranch[];
    /**
     * The top folder of the repository the root belongs to, as git prints it (`git rev-parse
     * --show-toplevel`, a real path with every link resolved), and the empty string for a root that
     * is no repository and for one whose read did not answer. Two roots with one top are one
     * repository: a folder inside a repository, and a root spelled through a link.
     */
    top: string;
    /**
     * Whether the root belongs to the workspace: it is a folder of the open workspace, a repository
     * found below one, a folder a project is cloned into or the always-watched root. False for a
     * root only a session names. The Repositories list holds the repositories of the workspace, and
     * a session's workspace is read for its own Changes and has no row.
     */
    inWorkspace: boolean;
    /** Every worktree of the repository, the checkout itself first. */
    worktrees: GitWorktree[];
    /**
     * The folder, relative to the repository, that holds the worktrees oculus makes: the
     * `git.worktrees_dir` the read was made under, and empty for a read that did not reach the
     * repository's worktrees.
     */
    worktreesDir: string;
    /** Whether the repository's .gitignore keeps the worktrees folder out of its history. */
    ignoresWorktrees: boolean;
    /**
     * Whether anything is at the root's path. False only for a path with no such name at it, gone
     * or never made, which is what tells a workspace folder that has gone from a folder that is no
     * repository: `repository` alone cannot, since both carry it false. It is read at the path
     * again when git answers that a root is no repository, so a folder that went away while the
     * read ran is not reported as one that was never a repository.
     *
     * True for everything else. A regular file at the path, a symbolic link whose target is gone
     * and a folder under a parent nothing may enter are all there, so each keeps it true and
     * carries git's own reason in `error` ("Not a directory", "No such file or directory" for the
     * link's target, "Permission denied"), which is what a reader needs to act on.
     */
    present: boolean;
    /**
     * Whether the root is taken for a repository. False in exactly three cases: the root is not a
     * directory (or does not exist), git ran `rev-parse --git-dir` to its end and answered that the
     * root is no repository, or the read threw before git answered. True otherwise, which includes
     * a repository with no commit yet, a repository whose later reads failed, and a root whose
     * check timed out or whose git would not start, each of the last two with `error` set.
     */
    repository: boolean;
    /**
     * Why a read failed, or null. Set on a repository as well, so it does not mean "no repository".
     */
    error: string | null;
    /** The last fetch that failed, until a fetch, a pull or a sync of the root succeeds. */
    fetchFailure?: GitFetchFailure;
};

/** The payload of the `git` channel: one state per workspace root. */
export type GitPayload = Record<string, GitState>;

/**
 * The payload of the `files` channel: what on the disk the file browser reads has just changed. A
 * message naming a root says a write landed somewhere under that root, so every file listing taken
 * under it may be stale. The portfolio snapshot does not say this: it is rebuilt only for a file
 * the config names, and a file written inside a project folder moves no version of it.
 *
 * `folders` names the folders of that root the writes landed in, each relative to the root and `''`
 * for the root's own top; a message without it concerns the whole root, and one whose list is empty
 * concerns nothing. A message with `bookmarks` is the reader's own bookmarks file, which lies under
 * no root and is watched on its own, and one with `workspaces` says the roots the file browser
 * serves may have changed (the open workspace file, the state file or the configuration moved);
 * both name no root, and the page reads the bookmarks or the workspaces again for them.
 */
export type FilesPayload = {
    root: string;
    folders?: string[];
    bookmarks?: boolean;
    workspaces?: boolean;
};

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

/**
 * What a `source:<root>/<path>` channel carries: the SHA-256 of the file's bytes as lower-case hex,
 * `stat:` and the SHA-256 of its stat signature for a file over the read limit, or null when
 * nothing readable is there (deleted, a folder, outside every root); and whether the name's root
 * key is among the served roots.
 */
export type OpenFileMessage = { hash: string | null; served: boolean };
