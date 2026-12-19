// Layer 1, data. Reads one Markdown document, and reports which documents a project folder has.
// Server side only: it reads the filesystem and no client module may import it.
//
// The long documents stay out of the snapshot: the snapshot is a few
// hundred kilobytes because the READMEs are not in it, and a view that opens one asks the server
// for that one file. readDoc is what that request calls, and the hub-level documents, the files of
// the `docs:` list of config/defaults/layout.yml, go through it like any other.
// projectDocs is the cheap existence check a project card shows, and it opens no file. The build
// reads no document of a project's folder but its manifest and the slide files of its deck folder
// (its `paths.deck_dir`, else the hub's `deck_dir`, places.ts), which sources/deck/ reads.

import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { findingText, type TextCatalog } from '../../helpers/findings/finding-text.ts';
import { FRONT_MATTER } from '../../prose/markdown/front-matter.ts';
import type { DocPresence, Finding } from '../../model/index.ts';
import { mapShape, readAs } from '../../shapes/shapes.ts';
import { errorAt } from '../yaml-file.ts';
import type { ProjectDoc } from '../config/settings/hub-rows.ts';

/** One Markdown document: its body, and the leading YAML block when it had one. */
export type Doc = {
    /** The document with any frontmatter block removed. */
    text: string;
    frontmatter: Record<string, unknown> | null;
};

/** What readDoc gives back: the document, or the one problem that stopped it being read. */
export type DocRead = Doc | Finding;

/** Narrow a readDoc result. A Finding carries a message; a Doc carries text. */
export function isFinding(result: DocRead): result is Finding {
    return 'message' in result;
}

/** The document marks follow labels: a future NOTES or DIARY is a document the reader owns. */
function marks(label: string): { human: boolean } {
    return { human: label === 'NOTES' || label === 'DIARY' };
}

/**
 * One document split in two: the frontmatter block as it was written, null when the file opens with
 * no block, and everything after it. The block is matched by the pattern every reader of a
 * Markdown file matches with (data/prose/markdown/front-matter.ts, which names the texts the
 * readers part on). Text only, so a reader that wants the body of a file whose block does not
 * parse still has it.
 */
export function splitFrontmatter(text: string): { block: string | null; body: string } {
    // A string's own method, where the other readers call `FRONT_MATTER.exec`: the write diagram
    // (utils/diagrams/writes.mjs) draws a call of a method of an imported value in its group of
    // what is not placed, and `text.match` keeps the write diagram as it is.
    const match = text.match(FRONT_MATTER);
    if (match === null) return { block: null, body: text };
    return { block: match[1], body: text.slice(match[0].length) };
}

/** Whether the path is a file, and when it was last written; 0 for anything that is not one. */
function fileStat(path: string): { present: boolean; mtime: number } {
    try {
        const stat = statSync(path);
        return stat.isFile()
            ? { present: true, mtime: stat.mtimeMs }
            : { present: false, mtime: 0 };
    } catch {
        return { present: false, mtime: 0 };
    }
}

/**
 * Read one Markdown file and split a leading YAML frontmatter block when it has one. A file with
 * no block, which is every project README on the hub today, comes back whole with a null
 * frontmatter. A file that cannot be read, or whose block does not parse or does not parse to a
 * map, is a Finding; nothing here throws and nothing is repaired.
 */
export function readDoc(path: string, catalog: TextCatalog): DocRead {
    let text: string;
    try {
        text = readFileSync(path, 'utf8');
    } catch {
        return { file: path, key: '', message: findingText(catalog, 'findings.docs.missing') };
    }

    const { block, body } = splitFrontmatter(text);
    if (block === null) return { text, frontmatter: null };

    const read = readFrontmatter(block, path, catalog);
    if ('message' in read) return read;
    return { text: body, frontmatter: read.frontmatter };
}

/** One frontmatter block read: the map it holds, or the one way it failed to be one. */
export type FrontmatterRead =
    | { frontmatter: Record<string, unknown> }
    | { problem: 'parse'; line: string }
    | { problem: 'map' };

/**
 * One frontmatter block as the map it holds, or the one problem that stopped it being read. An
 * empty block is no keys, the same as readLocal (config/local.ts) reads an empty file. The
 * documents of a project and the slides of a deck read their blocks through this one rule.
 */
export function parseFrontmatter(block: string): FrontmatterRead {
    let parsed: unknown;
    try {
        parsed = parse(block) ?? {};
    } catch (error) {
        return { problem: 'parse', line: errorAt(error) };
    }
    const frontmatter = readAs(mapShape, parsed);
    return frontmatter === null ? { problem: 'map' } : { frontmatter };
}

/** One frontmatter block as the map it holds, or the Finding that names why it is not one. */
function readFrontmatter(
    block: string,
    path: string,
    catalog: TextCatalog
): { frontmatter: Record<string, unknown> } | Finding {
    const read = parseFrontmatter(block);
    if ('frontmatter' in read) return read;
    const key = 'frontmatter';
    return read.problem === 'parse'
        ? {
              file: path,
              key,
              // The block starts on the file's second line, under its opening `---`.
              message: findingText(
                  catalog,
                  'findings.file.does_not_parse',
                  read.line === '?' ? '?' : String(Number(read.line) + 1)
              )
          }
        : { file: path, key, message: findingText(catalog, 'findings.file.not_a_map') };
}

/**
 * Which of the documents `docs` names the folder has (the project's places of the hub's
 * `project_docs` rows, each a path inside the project folder, places.ts), one record per name in
 * that order, whether present or not, and when each was last written. No file is opened: it is the
 * one stat per name the presence check already made, so this stays cheap enough to run over every
 * project on a rebuild. A directory named like a document counts as absent. The mtime is what
 * normalise reads a project's staleness from: a document written after the project.yml is a
 * manifest that is behind its own folder.
 */
export function projectDocs(folder: string, docs: readonly ProjectDoc[]): DocPresence[] {
    return docs.map(({ name, label }) => {
        const path = join(folder, name);
        const stat = fileStat(path);
        return { name, label, path, present: stat.present, mtime: stat.mtime, ...marks(label) };
    });
}
