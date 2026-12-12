// Layer 1, data. What the deposit check and the reproduction check found for each project with a
// deposit, as the server keeps them in this machine's results file and hands them to the page on
// the `deposits` channel (server/git/deposit/compare/), declared once here and re-exported by
// data/model/index.ts for the audit, the Deposit view and a project card.
//
// The deposit check compares the tree the project's code folder would ship with the tree of the
// deposit's `origin/main`; the reproduction check compares the commit a dated run names in
// `reproduced.commit` with `origin/main`. Each answer is a verdict or the reason it was not
// checked, so a project never reads up to date when nothing was compared.

/** Why a check gave no verdict. */
export const UNCHECKED_REASONS = [
    /** The mirror has never been fetched: no `.git/FETCH_HEAD`. */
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
 * One path two trees differ in, with git's letter of `diff --name-status` read from `origin/main`
 * to the other tree: `A` a path only the other tree holds, `D` one only `origin/main` holds, `M` a
 * path whose content or mode differs.
 */
export type CheckedPath = { path: string; letter: string };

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

/** The two checks of one project, as the last run left them. */
export type DepositCheck = {
    /** When the comparison ran, as an ISO time. */
    at: string;
    /** When the mirror was last fetched (the time of `.git/FETCH_HEAD`), absent when never. */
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
 * The `deposits` channel: every checked project's checks by its id (`<hub>:<key>`), and whether a
 * run of the checks is in flight.
 */
export type DepositChecksPayload = { checks: Record<string, DepositCheck>; running: boolean };
