// Layer 2, server. The plan of a folder's Fix All: which files under a folder the writing rules can
// fix, and the edits that fix them. The plan writes nothing; the page shows it, the reader ticks
// the files, and POST /api/ops `writing-fix` (server/files/fs/lsp-edit.ts) writes the ticked ones.
//
// The walk starts at a folder of a served root and lists the files the writing rules take. It does
// not follow a link, enter a folder `files.hidden_folders` names or a folder whose name starts with
// a dot, or enter the folder of secrets of every hub (its `secrets_dir`, which the roots carry) or
// `~/.oculus`, and a plan that starts in one of those, or under one, is refused with a sentence
// before any file is listed. The walk leaves out the files `lint.writing_skip` skips, and lists
// every other file the rules take, however many the folder holds.
//
// Each file is read by the same reader a tab's lint runs (writing.ts). Its edits are the first
// `kind: 'fix'` fix of each row, a fix whose edits cross an edit already taken left out, as Fix All
// in a tab takes them. The edits are applied to the text and the result is checked before the file
// is answered: a YAML file must parse to the value it has, and a Markdown file must lex to the same
// blocks. A file whose result fails the check is answered with no edits and the sentence that says
// so, and so are a file that could not be read and a file whose comments could not be read. A file
// with no fix is left out. Every file is given to the reader, whatever its size. The answer's edits
// are in the protocol's positions.

import { readdirSync, readFileSync, type Dirent } from 'node:fs';
import { extname, join, relative, sep } from 'node:path';
import { homedir } from 'node:os';
import { privateFolders } from '../../../../../data/helpers/files/private-folders.ts';
import { isWholeText } from '../../../../../data/helpers/files/text-kind.ts';
import {
    lintersOf,
    type LintFolderAnswer,
    type LintFolderFile,
    type LintRow
} from '../../../../../data/model/index.ts';
import type { LintSettings } from '../../../../../data/sources/config.ts';
import { applyTextEdits, type TextEdit } from '../../../../../data/prose/text-edits.ts';
import { hashOf, splitMark } from '../../../../core/files/file-bytes.ts';
import { realPath, under } from '../../../../core/paths.ts';
import { words } from '../../../../core/words.ts';
import type { Root } from '../../../../files/files.ts';
import { splitFrontmatter } from '../../../../../data/sources/documents/docs.ts';
import { shapeOfText } from './markdown-blocks.ts';
import { isSkipped, runWriting, type WritingOptions } from './writing.ts';
import { sameValue } from './yaml.ts';

/**
 * What a plan runs over: the roots, the settings, the comment thread, the words and the names of
 * the folders `files.hidden_folders` gives, which the walk never enters.
 */
export type FolderScope = {
    roots: Root[];
    settings: LintSettings;
    comments: WritingOptions['comments'];
    catalog: Record<string, string>;
    hiddenFolders: readonly string[];
};

/** Whether a position of the editor is before another. */
function before(a: { line: number; column: number }, b: { line: number; column: number }): boolean {
    return a.line < b.line || (a.line === b.line && a.column < b.column);
}

/** The edits Fix All takes from a file's rows, and how many fixes they make. */
function editsOf(rows: readonly LintRow[]): { edits: TextEdit[]; count: number } {
    const taken: LintRow['fixes'][number]['edits'] = [];
    const edits: TextEdit[] = [];
    let count = 0;
    for (const row of rows) {
        const fix = row.fixes.find((one) => one.kind === 'fix');
        if (fix === undefined) continue;
        const crosses = fix.edits.some((edit) =>
            taken.some(
                (held) =>
                    before(edit, { line: held.endLine, column: held.endColumn }) &&
                    before(
                        { line: held.line, column: held.column },
                        { line: edit.endLine, column: edit.endColumn }
                    )
            )
        );
        if (crosses) continue;
        taken.push(...fix.edits);
        count += 1;
        for (const edit of fix.edits) {
            edits.push({
                range: {
                    start: { line: edit.line - 1, character: edit.column - 1 },
                    end: { line: edit.endLine - 1, character: edit.endColumn - 1 }
                },
                newText: edit.text
            });
        }
    }
    return { edits, count };
}

/** The sentence for a file whose result is not the file it was, or null when the result holds. */
function checkedResult(
    path: string,
    text: string,
    edits: TextEdit[],
    catalog: Record<string, string>
): string | null {
    const result = applyTextEdits(text, edits);
    if (!result.ok) return words(catalog, 'lint.writing_folder_unapplied');
    const extension = extname(path).toLowerCase();
    if (extension === '.yml' || extension === '.yaml') {
        return sameValue(text, result.text) ? null : words(catalog, 'lint.writing_folder_unparsed');
    }
    if (['.md', '.markdown', '.mkdown', '.mkd'].includes(extension)) {
        const same =
            shapeOfText(splitFrontmatter(text).body) ===
            shapeOfText(splitFrontmatter(result.text).body);
        return same ? null : words(catalog, 'lint.writing_folder_blocks');
    }
    return null;
}

/**
 * The files under a folder, links not followed and the folders the walk never enters left out:
 * a dot folder, a folder `hidden` names and a folder under one of `withheld`.
 */
function filesUnder(
    folder: string,
    withheld: readonly string[],
    hidden: readonly string[]
): string[] {
    const found: string[] = [];
    let entries: Dirent[];
    try {
        entries = readdirSync(folder, { withFileTypes: true }).sort((a, b) =>
            a.name.localeCompare(b.name)
        );
    } catch {
        return found;
    }
    for (const entry of entries) {
        const full = join(folder, entry.name);
        if (entry.isSymbolicLink()) continue;
        if (entry.isFile()) found.push(full);
        else if (
            entry.isDirectory() &&
            !hidden.includes(entry.name) &&
            !entry.name.startsWith('.') &&
            !under(full, withheld)
        ) {
            found.push(...filesUnder(full, withheld, hidden));
        }
    }
    return found;
}

/** One file's entry of the plan, or null when the file has nothing to fix. */
async function entryOf(
    path: string,
    real: string,
    scope: FolderScope,
    signal: AbortSignal
): Promise<LintFolderFile | null> {
    const refusal = (reason: string, hash: string): LintFolderFile => ({
        path,
        hash,
        count: 0,
        edits: [],
        reason
    });
    let bytes: Buffer;
    let content: string;
    try {
        bytes = readFileSync(real);
        content = bytes.toString('utf8');
    } catch {
        return refusal(words(scope.catalog, 'lint.writing_folder_unread'), '');
    }
    if (!isWholeText(bytes)) return null;
    const ran = await runWriting(path, content, { ...scope, signal });
    if (!ran.ok) return ran.state === 'failed' ? refusal(ran.reason ?? '', hashOf(bytes)) : null;
    const { edits, count } = editsOf(ran.rows);
    if (count === 0) return null;
    const text = splitMark(bytes).body.toString('utf8');
    const failure = checkedResult(path, text, edits, scope.catalog);
    return failure === null
        ? { path, hash: hashOf(bytes), count, edits }
        : refusal(failure, hashOf(bytes));
}

/**
 * The plan of a folder: the files under it the writing rules can fix. `real` is the folder's real
 * path and `rootReal` its root's.
 */
export async function planFolder(
    scope: FolderScope,
    folder: { real: string; rootReal: string },
    signal: AbortSignal
): Promise<LintFolderAnswer> {
    const placed = (dir: string): string => realPath(dir) ?? dir;
    const withheld = privateFolders(
        scope.roots.map((one) => ({ dir: placed(one.dir), secrets: one.secrets })),
        homedir()
    );
    if (under(folder.real, withheld)) {
        return { ok: false, reason: words(scope.catalog, 'lint.writing_folder_private') };
    }
    const taken = filesUnder(folder.real, withheld, scope.hiddenFolders).flatMap((real) => {
        const path = relative(folder.rootReal, real).split(sep).join('/');
        const takes = lintersOf(path).includes('writing') && !isSkipped(path, scope.settings);
        return takes ? [{ path, real }] : [];
    });
    const files: LintFolderFile[] = [];
    for (const one of taken) {
        if (signal.aborted)
            return { ok: false, reason: words(scope.catalog, 'lint.writing_folder_stopped') };
        await new Promise<void>((resolve) => setImmediate(resolve));
        const entry = await entryOf(one.path, one.real, scope, signal);
        if (entry !== null) files.push(entry);
    }
    return { ok: true, files };
}
