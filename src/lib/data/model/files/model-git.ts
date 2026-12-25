// Layer 1, data. The read-only git state of a workspace root, as server/core/git/state.ts produces
// it and the `git` and `mirrors` channels carry it, and what the on-demand reads of GET /api/git
// answer: the graph's pages, a commit's files, the blame, the gutter marks, a conflict's versions
// and the files of a diff. Every type is JSON-safe.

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

/**
 * One remote of a repository. Every address is one a reader may see: the server takes a user name,
 * a password and a token out of it before it leaves (data/places/git-address.ts), the user of an
 * ssh address staying in `copy` alone, since git connects as that user.
 */
export type GitRemote = {
    name: string;
    /** The address it fetches from as a reader sees it, empty for a remote with none. */
    address: string;
    /** The same address as Copy URL copies it. */
    copy: string;
    /** The web page of the address, null when it has none. */
    web: string | null;
    /** The addresses it pushes to as a reader sees them, empty where that is `address` alone. */
    push: string[];
    /** Whether its configuration forces the push that publishes the checked-out branch to it. */
    publishForced: boolean;
};

/**
 * The remote a push goes to: a remote's name, or, where git is configured with an address in its
 * place, that address as a reader sees it, with `address` true.
 */
export type GitPushRemote = { name: string; address: boolean };

/** One branch of a repository, its upstream and whether it is the checked-out one. */
export type GitBranch = {
    name: string;
    upstream: string;
    current: boolean;
    /**
     * The remote the upstream is on: `.` for a local branch, empty with no upstream, and the
     * address as a reader sees it where git is configured with one in place of a name.
     */
    upstreamRemote: string;
    /**
     * The place a push of it goes to, empty where git names none: `<remote>/<branch>`,
     * `<remote>/<ref>` for a ref that is no branch, or the remote's name alone where its
     * configuration sends more than this branch, or none of it.
     */
    push: string;
    /** The remote a push of it goes to, null where git is configured with none. */
    pushRemote: GitPushRemote | null;
    /** Whether the configuration of that remote forces the push. */
    pushForced: boolean;
};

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

/**
 * The commits Incoming Changes and Outgoing Changes list the files between: the merge base of HEAD
 * and its upstream, the upstream's commit and HEAD's commit, each a full hash.
 */
export type GitGraphRange = { base: string; incoming: string; outgoing: string };

/** One page of the graph and, on the first page, the commits either side of the upstream. */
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
 * `repository` saying whether the root is a repository whatever else failed; `fetchFailure` is
 * absent until a fetch fails, and again from the next fetch, pull or sync that succeeds, and
 * `publishRemote` is on a deposit's mirror alone.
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
    /** What the repository is in the middle of, which Abort and Commit act on. */
    sequence: GitSequence;
    /** The message git prepared for the merge or cherry-pick in progress, comments left out. */
    mergeMessage: string;
    /**
     * Every remote of the repository, in git's order, whatever is checked out. A remote whose name
     * is an address is left out: git writes such a section for itself when it fetches from an
     * address with a filter, and no tracking branch can be named under it.
     */
    remotes: GitRemote[];
    /**
     * The remote git is configured to push to where no branch of the listing is checked out, which
     * is where the tags go there: `remote.pushDefault` on a detached HEAD, and on a branch with no
     * commit its `pushRemote`, `remote.pushDefault` or its `remote`, in that order. Null where git
     * is configured with none, and while a listed branch is checked out, whose own row has it.
     */
    configuredPush: GitPushRemote | null;
    /**
     * The one remote Publish Branch and Push Tags of a deposit's mirror go to, whatever other
     * remotes the mirror has; absent for every other root.
     */
    publishRemote?: string;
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
     * The folder, relative to the repository, that holds the worktrees Oculus makes: the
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
