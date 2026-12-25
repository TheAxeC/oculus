// Layer 1, data. The deposits of this machine as the server hands them to the page, declared once
// here and re-exported by data/model/index.ts: a deposit's mirror as GET and POST /api/deposit
// answer it (server/git/deposit/), what the deposit check and the reproduction check found for
// each project with a deposit, as the server keeps them in this machine's results file, and the
// tag and the change count of each row of the Deposits view, both handed to the page on the
// `deposits` channel (server/git/deposit/compare/), for the audit, the Deposits view, its tab's
// count and a project card.
//
// The deposit check compares the tree the project's code folder would ship with the tree of the
// deposit's `origin/main`; the reproduction check compares the commit a dated run names in
// `reproduced.commit` with `origin/main`. Each answer is a verdict or the reason it was not
// checked, so a project never reads up to date when nothing was compared.

/**
 * One path two trees differ in, with git's letter read from the first tree to the second: `A` a
 * path only the second holds, `D` one only the first holds, `M` a path whose content or mode
 * differs. The checks read it from `origin/main` to the other tree, and the Changes group of the
 * Deposits view from the mirror's index to the code folder's tree.
 */
export type CheckedPath = { path: string; letter: string };

/**
 * What the Changes group of the Deposits view lists for one deposit, as GET
 * /api/deposit?changes=1 answers it.
 */
export type DepositChanges = {
    /** Whether the project's code folder is on the disk; without one there is no group. */
    folder: boolean;
    /** The files the code folder's tree and the mirror's index differ in, read from the index. */
    code: CheckedPath[];
};

/**
 * One row of the Deposits view's list, as GET /api/deposit?list=1 answers it: a project, of any
 * tier, whose folder holds its code folder, whatever its status and whether its mirror is made.
 */
export type DepositRow = {
    id: string;
    /** The key of the hub the project is read from. */
    hub: string;
    /** The manifest's `title`, the empty text for none. */
    title: string;
    /** The manifest's `short`, the project's short name, the empty text for none. */
    short: string;
    repo: string;
    /** The manifest's `code_availability.status` as written, the empty text for none. */
    status: string;
    /** The mirror's folder, the key of its state on the `mirrors` channel. */
    mirror: string;
    /** Whether the mirror is made: its folder holds a `.git`. */
    made: boolean;
    /** Whether the mirror has a remote, `origin`. */
    remote: boolean;
    /** Whether that remote's web address has the host github.com. */
    github: boolean;
    /** The project's code folder, whose writes on the `files` channel read its changes again. */
    code: string;
};

/**
 * The tags a row of the Deposits view draws, in the order the first that applies is drawn: a
 * remote never fetched, changes not committed, commits not pushed, a reproduction behind.
 */
export type DepositTag = 'never_fetched' | 'uncommitted' | 'unpushed' | 'reproduction';

/**
 * What the run of the deposit checks read of one made mirror of a row: the one tag it draws, or
 * none, the number of files its Changes would list, staged and not, and the number of its commits
 * not pushed (`ahead`), none for a mirror whose remote was never fetched. The Deposits view tags
 * its rows by it, and Focus's At a glance names a deposit's work not pushed by `changes` and
 * `ahead` (state/workbench/rail-badges/rail-badges.svelte.ts `depositLines`).
 */
export type DepositMark = { tag: DepositTag | null; changes: number; ahead: number };

/** Where the mirror is and what state it is in. */
export type MirrorState = {
    id: string;
    repo: string;
    mirror: string;
    exists: boolean;
    branch: string;
    /** The address of `origin` as a reader sees it (data/places/git-address.ts), empty for none. */
    remote: string;
    /**
     * Whether `HEAD` reaches the commit the manifest's `reproduced.commit` names, the history the
     * Graph reads; false with no such commit in the mirror or no hash in the manifest.
     */
    reproduced: boolean;
};

/** Why a check gave no verdict. */
export const UNCHECKED_REASONS = [
    /**
     * The mirror has a remote it never read: neither `.git/FETCH_HEAD` nor a remote-tracking ref of
     * `origin`.
     */
    'never_fetched',
    /** The last fetch of the mirror failed; its error is kept. */
    'fetch_failed',
    /** Another git of this machine held the mirror's lock for the whole wait. */
    'mirror_busy',
    /** The project's code folder is not on disk. */
    'no_code',
    /** A git command of the comparison or a read of the code folder failed; its error is kept. */
    'compare_failed'
] as const;

type UncheckedReason = (typeof UNCHECKED_REASONS)[number];

/** A check with no verdict, with the reason and, for a failed git, what git said. */
export type Unchecked = { state: 'unchecked'; reason: UncheckedReason; error?: string };

/**
 * The deposit check: the code folder would ship the tree of `origin/main` (`current`), or the paths
 * it would ship otherwise (`behind`), or no verdict.
 */
export type DepositFreshness =
    { state: 'current' } | { state: 'behind'; paths: CheckedPath[] } | Unchecked;

/**
 * The reproduction check: the commit is `origin/main` or holds its tree (`current`); the manifest
 * names no commit (`no_commit`), a value that is no commit hash (`not_a_hash`, the value as
 * written) or a short hash several commits of the mirror begin with (`ambiguous`); `origin/main`
 * does not reach the commit (`not_held`); or the commit is `count` commits behind `origin/main`
 * with other files (`older`). `commit` is the full hash the value resolved to.
 */
export type ReproductionFreshness =
    | { state: 'current'; commit: string }
    | { state: 'no_commit' }
    | { state: 'not_a_hash'; value: string }
    | { state: 'ambiguous'; value: string }
    | { state: 'not_held'; commit: string }
    | { state: 'older'; commit: string; count: number; paths: CheckedPath[] }
    | Unchecked;

/**
 * The reproduction verdicts of a run that is not at the deposit: a run older, a commit the deposit
 * does not hold, no commit named, a value that is no hash, a short hash several commits begin with.
 * The audit raises a finding for each but the first. A row of the Deposits view draws its
 * reproduction behind tag for them, and a project card its Reproduced tag.
 */
export const REPRODUCTION_FINDINGS: readonly string[] = [
    'older',
    'not_held',
    'no_commit',
    'not_a_hash',
    'ambiguous'
];

/** The two checks of one project, as the last run left them. */
export type DepositCheck = {
    /** When the comparison ran, as an ISO time. */
    at: string;
    /** When the mirror was last fetched (the time of `.git/FETCH_HEAD`), absent with none. */
    fetched?: string;
    deposit: DepositFreshness;
    /** The reproduction check, absent for a project whose reproduced status carries no `dated`. */
    reproduction?: ReproductionFreshness;
    /**
     * The manifest's `reproduced.commit` the reproduction check read, as text, the empty text for
     * none: a verdict is shown only while the manifest still holds this value.
     */
    commit: string;
};

/**
 * The `deposits` channel: every checked project's checks by its id (`<hub>:<key>`), the mark of
 * every row whose mirror is made by the same id, and whether a run of the checks is in flight.
 */
export type DepositChecksPayload = {
    checks: Record<string, DepositCheck>;
    marks: Record<string, DepositMark>;
    running: boolean;
};
