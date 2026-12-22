// Layer 2, server. A search across the files of the served roots, run by ripgrep.
//
// The binary is the one `@vscode/ripgrep` carries, never the machine's own PATH: a machine with no
// `rg` searches all the same, and which version answers is the lockfile's rather than whatever the
// account happens to have installed.
//
// This module has one subprocess call site, as server/core/git/run.ts does: one list argument
// vector, never a shell string, and a read folded as it arrives, so a pattern the reader typed can
// never be read as syntax. A run goes on to its end, however long the roots take, and is ended only
// when the request that asked for it is gone (`signal`). The arguments and every refusal come from
// data/helpers/search/query.ts, which the page runs too, so the two sides cannot disagree about
// what a query is. The replace of the Search view (server/files/fs/operations/replace.ts) runs
// ripgrep through `runRipgrep` as well, which is why it is exported: this module stays the one
// place a process is started.
//
// A search answers every hit there is. The child's output is read as it arrives, line by line, and
// each file is handed to `onFile` with all its hits the moment ripgrep has ended it, so the route
// sends the files to the page as they are found and the page draws them as they come.
//
// Nothing is searched outside a served root: the roots come in as the list the route composed, and
// a key that is not one of them is refused before any process starts. A search leaves out the
// machine's private folders inside each root, as the names do, and reads each hub's notes folder
// (its `notes_dir`, which the route marks the hub with) beside the rest of the hub (query.ts's
// rootSearchArgs); a root that lies in a private folder is not searched.
//
// The names of the files of the served roots (`runNames`) are listed by the same call site with
// `--files`, one run for each root and all of them at once, and each name is handed to `onNames` as
// it is read. A request for all roots answers a name once: a file under two roots (one lies inside
// the other) is listed under the root whose folder is deeper. A request for one root answers every
// path listed under it, the files of a root nested inside it included. The machine's private
// folders are left out by a glob for each one inside a root, and a root that lies inside one is not
// listed at all. A repository inside a root (one of `repositories`, the list the git watcher keeps)
// is listed by a run of its own in its folder, so its files are listed under its own ignore rules:
// the root's run leaves the repository out whenever the root's ignore rules name it, as a hub's
// exclude file names every repository inside the hub, and its files are then answered from the
// repository's run alone. A repository that lies under a folder the repository holding it ignores
// (a worktree under an ignored `.agents/`) gets no run of its own and is left to the root's run,
// which leaves it out: git check-ignore is asked about each folder between the two, the
// repository's own path not counted.

import { spawn } from 'node:child_process';
import { statSync } from 'node:fs';
import { relative, sep } from 'node:path';
import { rgPath } from '@vscode/ripgrep';
import { z } from 'zod';
import {
    ALL_ROOTS,
    namesArgs,
    namesRefusal,
    pathIn,
    rootSearchArgs,
    rootsOf,
    searchQuery,
    trimAround,
    HIT_WIDTH,
    type SearchQuery,
    type QueryRefusal
} from '../../../data/helpers/search/query.ts';
import { groupsFrom } from '../../../data/helpers/search/replace.ts';
import type {
    NamesAnswer,
    NamesRoot,
    SearchAnswer,
    SearchFailure,
    SearchFile,
    SearchHit
} from '../../../data/model/index.ts';
import { notesMarks } from '../../../data/helpers/files/private-folders.ts';
import { joinPath } from '../../../data/helpers/files/paths.ts';
import { anyNumberShape } from '../../../data/shapes/shapes.ts';
import { gitCredentials, type GitCredentials } from '../../core/git/credentials.ts';
import { ignoredIn } from '../../core/git/files.ts';
import { below, realPath, under } from '../../core/paths.ts';
import { expandHome, resolveRootPath, type Root } from '../files.ts';
import { notesFolderState } from '../fs/notes.ts';

/** What one run of the binary answered. `code` is ripgrep's own exit status. */
export type RunOutcome = {
    code: number;
    stderr: string;
    /** Whether the child was killed before it finished, by its reader or by the signal. */
    stopped: boolean;
};

/** One line of ripgrep's JSON stream, handed over as it arrives. `false` stops the run. */
export type OnLine = (line: string) => boolean;

/** How one root is searched. A test hands in its own so no case has to start a process. */
export type SearchRunner = (
    dir: string,
    args: string[],
    onLine: OnLine,
    signal: AbortSignal
) => Promise<RunOutcome>;

export type SearchOptions = {
    /** How one root is searched; the real binary when absent. */
    run?: SearchRunner;
    /** The names of the folders no search descends into, `search.skip_folders`. */
    skipFolders: readonly string[];
    /** The clock the elapsed time is read from, so a test can hold it still. */
    now?: () => number;
    /**
     * The folders no hit is answered from (`privateFolders`), as absolute paths; none by default.
     */
    withheld?: string[];
    /** Fires when the search is no longer wanted, which ends the run of the root it is on. */
    signal?: AbortSignal;
    /** Each file with all its hits, as soon as ripgrep has ended it. */
    onFile?: (file: SearchFile) => void;
};

/** What a search answers: the files, or the reason it did not run. */
export type SearchOutcome =
    | { ok: true; answer: SearchAnswer }
    | { ok: false; refused: QueryRefusal }
    | { ok: false; error: string };

/** ripgrep's exit status for a run that failed rather than one that found nothing. */
const FAILED = 2;

/** A signal that never fires, for a run nothing ends from outside. */
const NEVER = new AbortController().signal;

/**
 * The one subprocess call site. A list, never a shell; a read the caller stops; and the signal that
 * ends the child when the run is no longer wanted. The child's own input is closed, so ripgrep
 * reads the directory it was given rather than waiting on a pipe nobody writes to. A failure to
 * start comes back as an outcome rather than as a throw, so every caller above reads one shape.
 */
export function runRipgrep(
    dir: string,
    args: string[],
    onLine: OnLine,
    signal: AbortSignal = NEVER
): Promise<RunOutcome> {
    return new Promise((settle) => {
        const child = spawn(rgPath, args, { cwd: dir, stdio: ['ignore', 'pipe', 'pipe'] });
        let rest = '';
        let stderr = '';
        let stopped = false;
        let settled = false;
        const stop = (): void => {
            stopped = true;
            child.kill('SIGKILL');
        };
        const finish = (code: number): void => {
            if (settled) return;
            settled = true;
            signal.removeEventListener('abort', stop);
            settle({ code, stderr, stopped });
        };
        if (signal.aborted) stop();
        else signal.addEventListener('abort', stop, { once: true });
        child.stdout.setEncoding('utf8');
        child.stdout.on('data', (chunk: string) => {
            if (stopped) return;
            rest += chunk;
            let at = rest.indexOf('\n');
            while (at !== -1) {
                const line = rest.slice(0, at);
                rest = rest.slice(at + 1);
                if (!onLine(line)) {
                    stop();
                    return;
                }
                at = rest.indexOf('\n');
            }
        });
        child.stderr.setEncoding('utf8');
        child.stderr.on('data', (chunk: string) => {
            stderr += chunk;
        });
        child.on('error', (error: Error) => {
            if (stderr === '') stderr = error.message;
            finish(FAILED);
        });
        child.on('close', (code: number | null) => {
            if (!stopped && rest.trim() !== '') onLine(rest);
            finish(typeof code === 'number' ? code : FAILED);
        });
    });
}

/** ripgrep's reason for a failure: the last line it wrote on its error stream, whole. */
function reasonOf(stderr: string): string {
    return stderr.trimEnd().split('\n').at(-1)?.trim() ?? '';
}

/** A `{ text }` field of ripgrep's output; one that carried bytes instead reads as absent. */
const textFieldShape = z.object({ text: z.string() }).optional().catch(undefined);

/**
 * One submatch of a match record: the text it matched, the byte offset it starts at and, when
 * ripgrep was given a replacement, the text it replaces the match with.
 */
const submatchShape = z.object({
    match: textFieldShape,
    replacement: textFieldShape,
    start: anyNumberShape.optional().catch(undefined),
    end: anyNumberShape.optional().catch(undefined)
});

/**
 * One record of `rg --json` this fold reads, by its type: the start of a file, the end of one with
 * ripgrep's own count of its matching lines, and a match. A record of another type, and one whose
 * `data` is no map, is refused; a field of a record that is odd reads as absent.
 */
const ripgrepLineShape = z.discriminatedUnion('type', [
    z.object({ type: z.literal('begin'), data: z.object({ path: textFieldShape }) }),
    z.object({
        type: z.literal('end'),
        data: z.object({
            stats: z
                .object({ matched_lines: anyNumberShape.optional().catch(undefined) })
                .optional()
                .catch(undefined)
        })
    }),
    z.object({
        type: z.literal('match'),
        data: z.object({
            line_number: anyNumberShape.optional().catch(undefined),
            absolute_offset: anyNumberShape.optional().catch(undefined),
            lines: textFieldShape,
            submatches: z.array(z.unknown()).optional().catch(undefined)
        })
    })
]);

type RipgrepLine = z.output<typeof ripgrepLineShape>;

/** The data of a match record of `rg --json`. */
type MatchData = Extract<RipgrepLine, { type: 'match' }>['data'];

/** One line of `rg --json` as a record this module reads, or null for a line that is not one. */
export function ripgrepRecord(line: string): RipgrepLine | null {
    if (line.trim() === '') return null;
    let held: unknown;
    try {
        held = JSON.parse(line);
    } catch {
        return null;
    }
    const parsed = ripgrepLineShape.safeParse(held);
    return parsed.success ? parsed.data : null;
}

/**
 * The characters before byte `bytes` of a line, counted in UTF-16 units and never past the end of
 * the line. A line whose bytes are as many as its characters is ASCII, where the two counts are
 * one.
 */
function charactersBefore(line: Buffer, text: string, bytes: number): number {
    if (bytes <= 0) return 0;
    if (line.length === text.length) return Math.min(bytes, text.length);
    return line.subarray(0, bytes).toString('utf8').length;
}

/**
 * One match of a line as ripgrep reported it: the line, the place the match starts at in
 * characters and in bytes, the text it matched and, when ripgrep was given a replacement, the text
 * it replaces the match with. `offset` is the byte at which the line starts in its file.
 */
export type LineMatch = {
    line: number;
    /** The whole line, with its line end. */
    text: string;
    /** Where the match starts in the line, in UTF-16 units counted from zero. */
    at: number;
    /** Where the match starts and ends in the line, in bytes. */
    start: number;
    end: number;
    offset: number;
    matched: string | undefined;
    replacement: string | undefined;
};

/**
 * The matches of one match record, one per submatch that can be read. ripgrep counts its submatch
 * offsets in bytes of the line, and the line is read back as characters, so each offset is turned
 * into a character place through the same bytes.
 */
export function lineMatches(data: MatchData): LineMatch[] {
    const line = data.line_number;
    const text = data.lines?.text;
    if (line === undefined || text === undefined) return [];
    const bytes = Buffer.from(text, 'utf8');
    return (data.submatches ?? []).flatMap((one) => {
        const parsed = submatchShape.safeParse(one);
        if (!parsed.success) return [];
        const start = parsed.data.start ?? 0;
        return [
            {
                line,
                text,
                at: charactersBefore(bytes, text, start),
                start,
                end: parsed.data.end ?? start,
                offset: data.absolute_offset ?? 0,
                matched: parsed.data.match?.text,
                replacement: parsed.data.replacement?.text
            }
        ];
    });
}

/**
 * One match as a hit. In regular-expression mode the replacement ripgrep reported holds the text
 * of every group, which is split back into `groups`.
 */
export function hitOf(found: LineMatch, pattern: string | undefined): SearchHit {
    const length = found.matched === undefined ? 0 : found.matched.length;
    const cut = trimAround(found.text, found.at + 1, length);
    const hit: SearchHit = {
        line: found.line,
        column: cut.column,
        length,
        text: cut.text,
        at: found.at
    };
    if (pattern !== undefined && found.replacement !== undefined) {
        const groups = groupsFrom(found.replacement, pattern);
        if (groups !== null) hit.groups = groups;
    }
    // A match longer than the window is cut in `text`, so the whole of it travels as group 0.
    if (length > HIT_WIDTH && found.matched !== undefined) {
        hit.groups = { ...hit.groups, '0': found.matched };
    }
    return hit;
}

/**
 * The hits of one match record, one per match. A record with no match that can be read is one hit
 * at the start of its line, so a line ripgrep matched is never left out of the answer.
 */
function hitsOf(data: MatchData, pattern: string | undefined): SearchHit[] {
    const found = lineMatches(data);
    if (found.length > 0) return found.map((one) => hitOf(one, pattern));
    const line = data.line_number;
    const text = data.lines?.text;
    if (line === undefined || text === undefined) return [];
    return [{ line, column: 1, length: 0, text: trimAround(text, 1, 0).text, at: 0 }];
}

/** One root's stream folded into files as its lines arrive. */
type Fold = {
    /** Take one line of the stream. */
    line: (text: string) => void;
    /** The files and the hits they hold, once the stream has ended. */
    done: () => { files: SearchFile[]; total: number };
};

/**
 * The fold over one root's JSON stream, keeping every hit. A line holding two matches is two hits.
 * `pattern` is the query's pattern in regular-expression mode, which is what the groups of each hit
 * are split out of the replacement ripgrep reported, and absent for a literal search. Each file is
 * handed to `onFile` when ripgrep ends it, or when the stream ends inside it.
 */
function createFold(root: string, onFile: (file: SearchFile) => void, pattern?: string): Fold {
    const files: SearchFile[] = [];
    let held: SearchFile | null = null;
    let total = 0;

    function close(): void {
        if (held !== null && held.hits.length > 0) {
            files.push(held);
            onFile(held);
        }
        held = null;
    }

    return {
        line(text: string): void {
            const record = ripgrepRecord(text);
            if (record === null) return;
            if (record.type === 'begin') {
                close();
                const path = record.data.path?.text;
                held = path === undefined ? null : { root, path: pathIn(path), hits: [] };
                return;
            }
            if (record.type === 'end') {
                close();
                return;
            }
            if (held === null) return;
            const hits = hitsOf(record.data, pattern);
            held.hits.push(...hits);
            total += hits.length;
        },
        done(): { files: SearchFile[]; total: number } {
            close();
            return { files, total };
        }
    };
}

/**
 * Why the folder a query is scoped to cannot be searched, or null. It is resolved by real path
 * under the root it names, so a link to a folder outside the root is `outside`, and a folder that
 * is not there, or a path that is a file, is `missing`. A search of every root scoped to the notes
 * (`NOTES_SCOPE`) is read per root, as each hub's notes folder is there or not.
 */
function scopeRefusal(roots: Root[], query: SearchQuery): 'outside' | 'missing' | null {
    if (query.under === '' || query.root === ALL_ROOTS) return null;
    const found = resolveRootPath(roots, query.root, query.under);
    if ('error' in found) return found.error;
    try {
        return statSync(found.path).isDirectory() ? null : 'missing';
    } catch {
        return 'missing';
    }
}

/**
 * Why a query is refused before any process starts, or null: the query's own refusal, then the
 * folder it is scoped to.
 */
export function searchRefused(
    roots: Root[],
    query: SearchQuery,
    skipFolders: readonly string[]
): QueryRefusal | null {
    const plan = searchQuery(
        query,
        roots.map((one) => one.key),
        skipFolders
    );
    if (!plan.ok) return plan.refused;
    return scopeRefusal(roots, query);
}

/**
 * The query over one root or every one of them, every hit of each. Each root is searched in turn,
 * to its end, and each file goes to `onFile` as its hits are read. A search whose signal fires ends
 * the run it is on and opens no further root.
 *
 * A root ripgrep could not read is not an error for the whole search: it is named in `failed` with
 * its own reason, and that reason is the answer only when no root answered anything, since one
 * missing directory must not take away the hits of the others.
 */
export async function runSearch(
    roots: Root[],
    query: SearchQuery,
    options: SearchOptions
): Promise<SearchOutcome> {
    const refused = searchRefused(roots, query, options.skipFolders);
    if (refused !== null) return { ok: false, refused };
    const run = options.run ?? runRipgrep;
    const clock = options.now ?? Date.now;
    const started = clock();
    const signal = options.signal ?? NEVER;
    const files: SearchFile[] = [];
    const failed: SearchFailure[] = [];
    let total = 0;
    const places = namesPlans(roots, options.withheld ?? [], false, []);
    for (const root of rootsOf(query, roots)) {
        if (signal.aborted) break;
        const place = places.find((one) => one.key === root.key);
        if (place?.private === true) continue;
        const top = expandHome(root.dir);
        const notes = notesMarks(root).filter(
            (own) => notesFolderState(joinPath(top, own), top).state === 'ok'
        );
        const args = rootSearchArgs(query, {
            withheld: place?.withheld ?? [],
            notes,
            skipped: options.skipFolders
        });
        if (args === null) continue;
        const fold = createFold(
            root.key,
            options.onFile ?? (() => undefined),
            query.regex ? query.q : undefined
        );
        const outcome = await run(
            root.dir,
            args,
            (line) => {
                fold.line(line);
                return true;
            },
            signal
        );
        const folded = fold.done();
        files.push(...folded.files);
        total += folded.total;
        if (!outcome.stopped && outcome.code >= FAILED) {
            failed.push({ root: root.key, reason: reasonOf(outcome.stderr) });
        }
    }
    if (total === 0 && failed.length > 0) return { ok: false, error: failed[0].reason };
    return { ok: true, answer: { files, total, ms: clock() - started, failed } };
}

/** How the names are listed: the process, the folders kept private, and where each name goes. */
export type NamesOptions = {
    /** How one root is listed; the real binary when absent. */
    run?: SearchRunner;
    /** Fires when the list is no longer wanted, which ends every run of it. */
    signal?: AbortSignal;
    /** The names of one root as a run reads them, each name once. */
    onNames?: (root: string, paths: string[]) => void;
    /** The names of the folders no list descends into, `search.skip_folders`. */
    skipFolders: readonly string[];
    /** The folders no name is answered from (`privateFolders`), as absolute paths. */
    withheld: string[];
    /** The repositories of the workspace as the git watcher last found them, as absolute paths. */
    repositories?: readonly string[];
    /**
     * The git credentials the server hands every git it starts, for the check of the folders
     * between a root and a repository inside it; a git with no sign-in when absent, which that
     * check needs none of.
     */
    credentials?: GitCredentials;
};

/** What a names request answers: the roots' names, or the reason it did not run. */
export type NamesOutcome =
    { ok: true; answer: NamesAnswer } | { ok: false; refused: 'unknown_root' };

/** One root as a listing sees it. */
type NamesPlan = {
    key: string;
    dir: string;
    /** The paths inside this root that a deeper root lists, so it does not; none for one root. */
    deeper: string[];
    /** The private folders inside this root, as paths inside it. */
    withheld: string[];
    /** Whether the root is a private folder or lies in one, which lists nothing. */
    private: boolean;
    /**
     * The repositories inside this root that no deeper root holds, each listed by its own run: its
     * folder, its path inside the root, and the private folders inside it as paths inside it.
     */
    nested: { dir: string; path: string; withheld: string[] }[];
};

/** A path inside a root written with `/`, whatever the platform separates with. */
function slashed(path: string): string {
    return sep === '/' ? path : path.split(sep).join('/');
}

/**
 * Each root with what a listing of it leaves out: the folders of the deeper roots inside it, when
 * every root is listed (`shared`), so that a file is listed once, under the deepest root holding
 * it, and the private folders inside it. A listing of one root leaves out no deeper root's folder:
 * it answers every path ripgrep lists under that root. Roots and folders are compared by their real
 * paths in the file system's own spelling, so a link names the same place as its target and a
 * private folder written in another letter case is excluded by the name it has on disk. A root with
 * no directory on this machine is listed as it is and fails there.
 */
function namesPlans(
    roots: Root[],
    withheld: string[],
    shared: boolean,
    repositories: readonly string[]
): NamesPlan[] {
    const dirs = roots.map((root) => {
        const dir = expandHome(root.dir);
        return { key: root.key, dir, real: realPath(dir, true) ?? dir };
    });
    const folders = withheld.map(
        (folder) => realPath(expandHome(folder), true) ?? expandHome(folder)
    );
    const repos = repositories.map((dir) => realPath(dir, true) ?? dir);
    return dirs.map((root) => {
        const deeper = shared
            ? dirs
                  .filter((other) => other.key !== root.key && below(other.real, root.real))
                  .map((other) => slashed(relative(root.real, other.real)))
            : [];
        const inside = (path: string): string[] =>
            folders
                .filter((folder) => below(folder, path))
                .map((one) => slashed(relative(path, one)));
        return {
            key: root.key,
            dir: root.dir,
            deeper,
            withheld: inside(root.real),
            private: under(root.real, folders),
            nested: repos
                .filter((repo) => below(repo, root.real) && !under(repo, folders))
                .map((repo) => ({
                    dir: repo,
                    path: slashed(relative(root.real, repo)),
                    withheld: inside(repo)
                }))
                .filter((repo) => !deeper.some((folder) => atOrBelow(repo.path, folder)))
        };
    });
}

/** Whether a path is the folder or lies below it, both written with `/`. */
function atOrBelow(path: string, folder: string): boolean {
    return path === folder || path.startsWith(`${folder}/`);
}

/** A repository inside a root as a listing plans it. */
type NestedRepo = NamesPlan['nested'][number];

/**
 * The plan without the repositories that lie under a folder the repository holding them ignores.
 * The repository holding one is the deepest other repository of the plan it lies in, else the
 * root's; the folders asked about are those between that repository and this one, this one's own
 * path not counted, so a hub repository its hub's exclude file names by its path is kept and a
 * worktree under an ignored `.agents/` is not. A repository inside one left out is left out too.
 * The root's own run then lists the folder under the root's ignore rules, which leave it out. A
 * check that did not run answers that nothing is ignored, so the repository stays in the plan.
 */
async function unignored(plan: NamesPlan, credentials: GitCredentials): Promise<NamesPlan> {
    if (plan.private || plan.nested.length === 0) return plan;
    const holder = (repo: NestedRepo): NestedRepo | undefined =>
        plan.nested
            .filter((other) => other !== repo && atOrBelow(repo.path, other.path))
            .toSorted((a, b) => b.path.length - a.path.length)
            .at(0);
    const asks = new Map<string, Set<string>>();
    const between = plan.nested.map((repo) => {
        const outer = holder(repo);
        const inner = outer === undefined ? repo.path : repo.path.slice(outer.path.length + 1);
        const steps = inner.split('/').slice(0, -1);
        const folders = steps.map((_, at) => steps.slice(0, at + 1).join('/'));
        const dir = outer?.dir ?? expandHome(plan.dir);
        const asked = asks.get(dir) ?? new Set<string>();
        for (const folder of folders) asked.add(folder);
        asks.set(dir, asked);
        return { repo, outer, dir, folders };
    });
    const answers = new Map(
        await Promise.all(
            [...asks].map(
                async ([dir, folders]) =>
                    [dir, await ignoredIn(credentials, dir, [...folders])] as const
            )
        )
    );
    const dropped = new Set<NestedRepo>();
    const outward = between.toSorted((a, b) => a.repo.path.length - b.repo.path.length);
    for (const one of outward) {
        const ignored = answers.get(one.dir);
        const hidden = one.folders.some((folder) => ignored?.has(folder) === true);
        if (hidden || (one.outer !== undefined && dropped.has(one.outer))) dropped.add(one.repo);
    }
    return { ...plan, nested: plan.nested.filter((repo) => !dropped.has(repo)) };
}

/** What one run of a listing read: the paths and how the run ended. */
type Listed = { paths: string[]; outcome: RunOutcome };

/**
 * The names one run lists in `dir`, every one, each written as a path inside the root `key` by
 * `prefix`. A path `skip` refuses is not listed. The names a piece of ripgrep's output holds go to
 * `onNames` together, once the piece is read.
 */
async function listOne(
    key: string,
    dir: string,
    withheld: string[],
    prefix: string,
    skip: (path: string) => boolean,
    options: NamesOptions
): Promise<Listed> {
    const paths: string[] = [];
    let pending: string[] = [];
    const flush = (): void => {
        if (pending.length > 0) options.onNames?.(key, pending);
        pending = [];
    };
    const run = options.run ?? runRipgrep;
    const outcome = await run(
        dir,
        namesArgs(withheld, options.skipFolders),
        (line) => {
            const found = pathIn(line);
            const path = found === '' || prefix === '' ? found : `${prefix}/${found}`;
            if (found === '' || skip(path)) return true;
            paths.push(path);
            if (pending.length === 0) queueMicrotask(flush);
            pending.push(path);
            return true;
        },
        options.signal ?? NEVER
    );
    flush();
    return { paths, outcome };
}

/**
 * The names of one root, every one: the root's own run, which leaves out the folders of the deeper
 * roots and of the repositories inside it, then each repository's run. The runs go at once, and
 * the names a repository's run lists are not listed again from the root's.
 */
async function listRoot(plan: NamesPlan, options: NamesOptions): Promise<NamesRoot> {
    if (plan.private) return { root: plan.key, paths: [] };
    const held = [...plan.deeper, ...plan.nested.map((repo) => repo.path)];
    const runs = await Promise.all([
        listOne(
            plan.key,
            plan.dir,
            [...plan.withheld, ...plan.nested.map((repo) => repo.path)],
            '',
            (path) => held.some((one) => atOrBelow(path, one)),
            options
        ),
        ...plan.nested.map((repo) =>
            listOne(
                plan.key,
                repo.dir,
                repo.withheld,
                repo.path,
                (path) => plan.deeper.some((one) => atOrBelow(path, one)),
                options
            )
        )
    ]);
    const listed: NamesRoot = { root: plan.key, paths: runs.flatMap((one) => one.paths) };
    if (runs.some((one) => !one.outcome.stopped && one.outcome.code >= FAILED)) {
        listed.error = 'failed';
    }
    return listed;
}

/**
 * The names of one served root or of all of them. A request for one root answers every path
 * ripgrep lists under it, the files of a served root nested inside it included; a request for all
 * of them lists each file once, under the deepest root that holds it. A root key that is none of
 * the served ones is refused before any process starts. The roots run at once, each to its end,
 * and the answer keeps them in the order given. A root whose listing failed is named with its
 * error and keeps the names read before it stopped.
 */
export async function runNames(
    roots: Root[],
    root: string,
    options: NamesOptions
): Promise<NamesOutcome> {
    const refused = namesRefusal(
        root,
        roots.map((one) => one.key)
    );
    if (refused !== null) return { ok: false, refused };
    const shared = root === ALL_ROOTS;
    const planned = namesPlans(roots, options.withheld, shared, options.repositories ?? []).filter(
        (plan) => root === ALL_ROOTS || plan.key === root
    );
    const credentials = options.credentials ?? gitCredentials(() => []);
    const plans = await Promise.all(planned.map((plan) => unignored(plan, credentials)));
    const listings = await Promise.all(plans.map((plan) => listRoot(plan, options)));
    return { ok: true, answer: { roots: listings } };
}
