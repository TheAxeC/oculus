// Layer 3, primitive helper of diff/git-provider.ts. Which diff a diff editor draws for its two
// models. Git's line changes are read with no whitespace option, so a line whose only change is
// spaces or tabs at its start or end is one of them; they are drawn while the editor shows such
// changes and the file carries them. While the editor hides them (Monaco's `ignoreTrimWhitespace`),
// the diff is Monaco's own, which compares the lines with that whitespace trimmed, and so is the
// diff of a file that carries no git changes. It reads no Monaco value, so node imports it.

/** The diff drawn: git's line changes, or Monaco's own. */
export type DiffSource = 'git' | 'monaco';

/**
 * The diff a diff editor draws: git's while the file carries git's changes (`held`) and the editor
 * shows whitespace changes at a line's start or end, Monaco's own otherwise.
 */
export function diffSource(held: boolean, ignoreTrimWhitespace: boolean): DiffSource {
    return held && !ignoreTrimWhitespace ? 'git' : 'monaco';
}
