// Layer 2, client state, pure. What the Search view holds for one instance, and what it draws each
// hit as.
//
// The answer arrives grouped by file, so nothing here regroups it; what it does is read the saved
// instance state back safely, since a page restored from storage carries whatever was written there
// (`SearchRecord`), and cut each hit's line into the three pieces a row draws: what is before the
// match, the match, and what follows. The view therefore emboldens without matching the pattern a
// second time, which is the only way a regular-expression hit can be drawn at all.
//
// A hit is one match, so a line holding two matches is two hits. It carries `at`, where the match
// starts in its whole line, which is what a replace names it by. `ran` is the query the answer was
// found by: a replace is made over what was searched, and not over what the boxes hold now. The
// answer itself is the page's and never in the saved state, which is written whole at every change
// of a tab and would carry every hit each time; `ran` is saved, so a page opened again can run the
// same query (`dueAgain`). The replace row, the replace text, Preserve Case and the last texts each
// box ran are the tab's own state beside the query. A hit the reader dismissed is kept as a place
// (`Dismissed`) beside the answer, so a replace that reads the written files' hits again leaves out
// the ones the reader had taken out. A tab a press on a tag opened holds the tag (`tag`), and its
// run keeps the hits the tag index holds and dismisses the others, so a replace's re-read leaves
// them out too; a change to the query, a toggle, the root or the scope drops the tag.

import { z } from 'zod';
import type { Reread, ReplaceQuery } from '../../../data/file-ops.ts';
import { ALL_ROOTS, emptyQuery, type SearchQuery } from '../../../data/helpers/search/query.ts';
import type {
    NamesRoot,
    SearchAnswer,
    SearchEnd,
    SearchFailure,
    SearchFile,
    SearchHit
} from '../../../data/model/index.ts';
import {
    anyNumberShape,
    mapOfShape,
    readAs,
    rowsShape,
    stringItemsShape
} from '../../../data/shapes/shapes.ts';

// The view layer reads the wire shapes and the all-roots key through this module: the
// boundary table lets a view import `state/` and not `data/`, so the one place that names both is
// here.
export { ALL_ROOTS };
export type { ReplaceQuery, SearchAnswer, SearchFile, SearchHit };

/** A hit the reader took out of the results: its file, the place it had and the length it took. */
export type Dismissed = { root: string; path: string; line: number; at: number; length: number };

/** The toggles of a query. */
export type SearchMode = 'word' | 'case' | 'regex';

/** What is saved of one Search tab: its query, its toggles and what its boxes ran. */
export type SearchRecord = SearchQuery & {
    /** What the last run failed with, or the empty string. */
    error: string;
    /** The query of the last run, or null for a tab that has run none or whose run was refused. */
    ran: ReplaceQuery | null;
    /** Whether the replace row is shown. */
    replacing: boolean;
    /** The replace text as typed. */
    replace: string;
    /** Whether Preserve Case is on. */
    preserve: boolean;
    /** The last texts the query box ran, newest first. */
    queries: string[];
    /** The last texts the replace box ran, newest first. */
    replaces: string[];
    /** The tag a press opened this search for, whose index the hits are kept to, or empty. */
    tag: string;
};

/** Everything one Search tab holds: what is saved of it, and the last answer it was given. */
export type SearchState = SearchRecord & {
    /** The last answer, and null while the page holds none. */
    answer: SearchAnswer | null;
    /** The hits of the answer the reader dismissed, which a replace's re-read leaves out. */
    dismissed: Dismissed[];
};

/** The state a Search tab opens with. */
function emptySearchRecord(): SearchRecord {
    return {
        ...emptyQuery(),
        error: '',
        ran: null,
        replacing: false,
        replace: '',
        preserve: false,
        queries: [],
        replaces: [],
        tag: ''
    };
}

/** The fields every hit carries: a line and its text, the rest with its defaults. */
const hitFields = z.object({
    line: anyNumberShape,
    column: anyNumberShape.catch(1),
    length: anyNumberShape.catch(0),
    text: z.string()
});

/** One hit out of fetched data: the fields of a hit, where it starts and its groups. */
const hitShape = hitFields.extend({
    at: anyNumberShape,
    groups: mapOfShape(z.string()).optional().catch(undefined)
}) satisfies z.ZodType<SearchHit>;

/** One file's hits out of fetched data: a root and a path, and the hits it can read. */
const fileShape = z.object({
    root: z.string(),
    path: z.string(),
    hits: rowsShape(hitShape).catch([]),
    rereadFailed: z.boolean().optional().catch(undefined)
}) satisfies z.ZodType<SearchFile>;

/** One hit of a written file read again: a hit, and the place it had before the write. */
const rereadHitShape = hitShape.extend({
    was: z
        .object({
            line: anyNumberShape,
            at: anyNumberShape,
            edited: z.literal(true).optional().catch(undefined)
        })
        .optional()
        .catch(undefined)
});

/** The files a replace read again, out of the answer it was sent in. */
const rereadsShape = rowsShape(
    z.object({
        root: z.string(),
        path: z.string(),
        hits: rowsShape(rereadHitShape).catch([]),
        failed: z.boolean().optional().catch(undefined)
    })
);

/** The files a replace answered with their hits read again, and none for anything else. */
export function rereadsOf(value: unknown): Reread[] {
    return readAs(rereadsShape, value) ?? [];
}

/** One failed root out of fetched data. */
const failureShape = z.object({
    root: z.string(),
    reason: z.string().catch('')
}) satisfies z.ZodType<SearchFailure>;

/** One file of a streamed search, and null for a value that is not one. */
export function streamedFile(value: unknown): SearchFile | null {
    return readAs(fileShape, value);
}

/** The end of a streamed search: the count, the time and the roots ripgrep could not run. */
const endShape = z.object({
    total: anyNumberShape.catch(0),
    ms: anyNumberShape.catch(0),
    failed: rowsShape(failureShape).catch([])
});

/** The end of a streamed search, and null for a value that is not one. */
export function streamedEnd(value: unknown): SearchEnd | null {
    return readAs(endShape, value);
}

/** The names of one root as a streamed list sends them. */
const namesRootShape = z.object({ root: z.string(), paths: stringItemsShape });

/** One part of a streamed list of names, and null for a value that is not one. */
export function namesOf(value: unknown): NamesRoot | null {
    return readAs(namesRootShape, value);
}

/** The roots a streamed list of names ended with as failed, and none for anything else. */
export function failedRootsOf(value: unknown): string[] {
    return readAs(z.object({ failed: stringItemsShape }), value)?.failed ?? [];
}

/**
 * Read a streamed answer, one JSON value a line, handing each value to `onValue` as its line
 * arrives, so a long answer is drawn while the rest is read. A line that does not parse is passed
 * over. The promise settles when the answer has ended, or rejects when the read is aborted.
 */
export async function streamedLines(
    response: Response,
    onValue: (value: unknown) => void
): Promise<void> {
    const reader = response.body?.getReader();
    if (reader === undefined) return;
    const decoder = new TextDecoder();
    // The parts of the line that has not ended, joined once when it does.
    let rest: string[] = [];
    const take = (line: string): void => {
        if (line.trim() === '') return;
        try {
            onValue(JSON.parse(line) as unknown);
        } catch {
            return;
        }
    };
    for (let part = await reader.read(); !part.done; part = await reader.read()) {
        const lines = decoder.decode(part.value, { stream: true }).split('\n');
        const last = lines.pop() ?? '';
        for (const line of lines) {
            take([...rest, line].join(''));
            rest = [];
        }
        rest.push(last);
    }
    take([...rest, decoder.decode()].join(''));
}

/** What a tab's saved state is read for. */
const searchStateShape = z.object({
    q: z.string().catch(''),
    root: z.string().optional().catch(''),
    word: z.boolean().catch(false),
    case: z.boolean().catch(false),
    regex: z.boolean().catch(false),
    error: z.string().catch(''),
    under: z.string().catch(''),
    ran: z
        .object({
            q: z.string(),
            word: z.boolean().catch(false),
            case: z.boolean().catch(false),
            regex: z.boolean().catch(false),
            under: z.string().catch('')
        })
        .nullable()
        .catch(null),
    replacing: z.boolean().catch(false),
    replace: z.string().catch(''),
    preserve: z.boolean().catch(false),
    queries: z.array(z.string()).catch([]),
    replaces: z.array(z.string()).catch([]),
    tag: z.string().catch('')
});

/** One instance's saved state, read back safely from whatever the store holds. */
export function parseSearchState(value: unknown): SearchRecord {
    const held = readAs(searchStateShape, value);
    if (held === null) return emptySearchRecord();
    return {
        q: held.q,
        root: held.root ?? ALL_ROOTS,
        word: held.word,
        case: held.case,
        regex: held.regex,
        under: held.under,
        error: held.error,
        ran: held.ran,
        replacing: held.replacing,
        replace: held.replace,
        preserve: held.preserve,
        queries: held.queries,
        replaces: held.replaces,
        tag: held.tag
    };
}

/**
 * The texts of a box after it ran `text`: the text first and any earlier copy of it taken out. An
 * empty text is not remembered.
 */
export function remembered(texts: string[], text: string): string[] {
    if (text === '') return texts;
    return [text, ...texts.filter((one) => one !== text)];
}

/** The query half of a tab's state, which is what a run sends. */
export function queryOf(state: SearchRecord): SearchQuery {
    return {
        q: state.q,
        root: state.root,
        word: state.word,
        case: state.case,
        regex: state.regex,
        under: state.under
    };
}

/** The query a run was made with, which a replace and its preview name the matches by. */
export function ranOf(query: SearchQuery): ReplaceQuery {
    return {
        q: query.q,
        word: query.word,
        case: query.case,
        regex: query.regex,
        under: query.under
    };
}

/** Whether two runs were made with one query. */
export function sameRun(one: ReplaceQuery | null, other: ReplaceQuery | null): boolean {
    if (one === null || other === null) return one === other;
    return (
        one.q === other.q &&
        one.word === other.word &&
        one.case === other.case &&
        one.regex === other.regex &&
        one.under === other.under
    );
}

/**
 * Whether a tab ran the query it shows and the page holds no answer to it, as a page opened again
 * does, so its search is due again.
 */
export function dueAgain(state: SearchState): boolean {
    return state.answer === null && state.ran !== null && sameRun(state.ran, ranOf(queryOf(state)));
}

/** One hit's line cut into what precedes the match, the match, and what follows it. */
export function hitParts(hit: SearchHit): { before: string; match: string; after: string } {
    const start = Math.max(0, Math.min(hit.column - 1, hit.text.length));
    const end = Math.max(start, Math.min(start + hit.length, hit.text.length));
    return {
        before: hit.text.slice(0, start),
        match: hit.text.slice(start, end),
        after: hit.text.slice(end)
    };
}

/**
 * The text a hit matched. The hit's line is cut to a window, so a match longer than the window is
 * read from group 0, which the run reports for it.
 */
export function matchOf(hit: SearchHit): string {
    return hit.groups?.['0'] ?? hitParts(hit).match;
}

/** The line a file heading opens at: its first hit's, and one for a file with no hit. */
export function firstLine(file: SearchFile): number {
    return file.hits.at(0)?.line ?? 1;
}
