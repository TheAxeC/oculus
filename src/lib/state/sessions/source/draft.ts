// Layer 2, client state. What a source tab holds and how it is read: the tab's state, the draft
// kept for it, the reads that fill it (a file as the disk holds it, a version at HEAD or in the
// index) and the file's own mode on this machine.
//
// Whether a file may be saved is the file's own mode, asked of the source route when the tab opens
// and held with the draft: no list of extensions decides it, so a tab over a file this machine
// locks shows it and says so, and a tab over anything else is an editor. A file is read whole,
// whatever its size, as VS Code's editor reads one, and tested as UTF-8 throughout
// (data/helpers/files/text-kind.ts); a draft of a file that fails is drawn by the code window and
// saves nothing, since its decoded text is not the file on disk.
//
// A draft over a file on disk holds `base`, the hash of the bytes it last read or wrote, which a
// save sends so that the server refuses a file that is not the one the tab read, and `disk`, what
// the server's channel for the file last said of it (disk.svelte.ts).
//
// A tab's state, which is saved whole at every change of a tab, holds the file's text only while it
// is not what the disk holds (`heldTexts`): a page opened again reads a file with no unsaved text
// from disk.
//
// A file of a cluster's folder (address.ts `CLUSTER_ROOT`), opened from Live HPC's Files section,
// is read and saved through the cluster route over ssh, with the page's token, by the same rules:
// the same whole read, the same test of its bytes and the same `base`; no channel follows it.

import { z } from 'zod';
import {
    CLUSTER_FILES_PATH,
    LOCAL_ROOT,
    OCULUS_CONFIG_ROOT,
    clusterOfRoot
} from '../../../data/helpers/files/address.ts';
import type { KeptPlace } from '../../../data/helpers/files/save-text.ts';
import type { RootFolder } from '../../../data/helpers/files/paths.ts';
import { isWholeText } from '../../../data/helpers/files/text-kind.ts';
import { optionalTextShape, readAs, readJson } from '../../../data/shapes/shapes.ts';
import { headUrl } from '../../sources/repositories/repositories.ts';
import type { HeadStage } from '../../sources/repositories/file-git.ts';
import { fileBytesUrl } from '../../sources/fs.svelte.ts';
import { digestOf } from '../../sources/fs-transport.ts';
import { answerRefusal, refusedAnswer } from '../../shared/answers/answers.ts';
import { postWithToken, type TokenSource } from '../../shared/stores/token-post.ts';
import type { InstanceStates, SocketStore } from '../../shared/stores/shapes.ts';
import { t } from '../../shared/words/text.ts';

/**
 * How a file indents: with tabs or with spaces, and how wide one step is. It is declared here, with
 * the draft that holds it, and the editor's text rules in state/workbench/navigation read it from
 * here.
 */
export type Indent = { tabs: boolean; size: number };

/**
 * What a read of a file answers: its whole text, the hash of the bytes read (`base`; empty for a
 * version at HEAD or in the index) and whether those bytes are not UTF-8 text throughout, or the
 * sentence to say and the status of a refusal (0 for none).
 */
export type SourceLoad =
    | { ok: true; content: string; base: string; notText: boolean }
    | { ok: false; error: string; status: number };
/** What the read of a library file answers: its text and language, or the sentence to say. */
export type LibraryAnswer =
    { ok: true; text: string; language: string } | { ok: false; error: string };
export type SourceTabState = {
    root: string;
    path: string;
    label: string;
    /** The line the tab scrolls to once the draft has loaded, for a tab opened at one. */
    line?: number;
    /**
     * The column of the place the tab was opened at, from one: the word there is selected once the
     * draft has loaded. A state without it, or with anything but a positive number, names none.
     */
    column?: number;
    /**
     * Where the range opened at ends: the line from one and the column from one. A place with an
     * end selects the range; a state with the column but no line, or an end before the start,
     * names none.
     */
    endLine?: number;
    endColumn?: number;
    /**
     * The number the page gave this open of the place, and the last one the editor went to. The
     * editor goes to the place when `asked` differs from `wentTo` and then writes `wentTo`, so a
     * second open of the same place goes there again and a reload does not.
     */
    asked?: number;
    wentTo?: number;
    /** False for an open that leaves the keyboard where it is, such as a press in a list. */
    focus?: boolean;
    /**
     * The library address of a tab over a library file a language server named, which has no root
     * and no path: `root` and `path` are empty and `id` is the address.
     */
    library?: string;
    /** The tab's identity, for a tab that is one of several over the same file. */
    id?: string;
    /** Which version of the file the tab holds, for a tab over the file at HEAD or in the index. */
    head?: HeadStage;
};

export type { HeadStage };

/**
 * What the server's channel last said of a file a tab holds: it is as read, it moved, it is not
 * there, or its folder is not one the page serves, so the file is not known to be gone.
 */
type DiskState = 'same' | 'changed' | 'gone' | 'unserved';

export type SourceDraft = {
    text: string;
    saved: string;
    /**
     * The hex SHA-256 of the bytes the tab last read or wrote, which a save sends; empty for an
     * untitled text and for a version at HEAD or in the index.
     */
    base: string;
    /** What the file on disk is, compared with `base`, as the file's channel last said. */
    disk: DiskState;
    /**
     * Whether the last save was refused because the file is not the one the tab read, which the tab
     * answers with Compare, Overwrite and Revert.
     */
    conflict: boolean;
    loaded: boolean;
    /**
     * The page lifetime the disk was last read in; another value means the draft came from storage.
     */
    readIn?: string;
    error: string;
    message: string;
    /** Whether `message` says a save failed, which the bar draws with the cross glyph before it. */
    failed: boolean;
    /** Whether the rendered half is drawn beside the editor, for a file that has one. */
    rendered: boolean;
    /** Whether the blame of each line is drawn in the gutter, VS Code's Toggle Blame. */
    blame: boolean;
    /**
     * Whether this machine's mode on the file refuses a write, which the tab draws instead of an
     * editor.
     */
    readonly: boolean;
    /**
     * Whether the bytes of a file read whole are not UTF-8 text throughout, which the tab draws
     * with the code window and never saves over.
     */
    notText: boolean;
    /**
     * The file the draft was read for, as `root/path`, so a read that lands after the tab was
     * pointed at another file is thrown away.
     */
    file: string;
    /**
     * The language the reader chose for the tab from the status bar, by the highlighter's name,
     * or the empty string for the one the file's own name gives.
     */
    language: string;
    /**
     * The indentation the reader chose for the tab from the status bar, or null for the one the
     * file's own lines give.
     */
    indent: Indent | null;
    /**
     * The word wrap the reader set with Alt+Z for the tab, or null for the configured one. It is
     * kept as the reader set it and taken only when the options catalog's `editor.word_wrap` takes
     * it (`resolveEditor`).
     */
    wrap: string | null;
    /**
     * The first line the editor shows, from one: where a copy of the tab, or the tab in another
     * window, opens the text.
     */
    first: number;
};

/**
 * An indentation kept in storage: tabs or spaces and a whole width. Whether the width is one the
 * catalog's `editor.tab_size` takes is decided where it is used (`resolveEditor`).
 */
const indentShape = z.object({
    tabs: z.boolean(),
    size: z.int()
}) satisfies z.ZodType<Indent>;

/**
 * The fields of a draft kept in the instance's state, each as typed or at its default. A tab that
 * has never been told otherwise shows the source alone, as VS Code opens a Markdown file; the
 * rendered half is the Preview control's.
 */
const draftShape = z
    .object({
        text: z.string().catch(''),
        saved: z.string().catch(''),
        base: z.string().catch(''),
        disk: z.enum(['same', 'changed', 'gone', 'unserved']).catch('same'),
        conflict: z.boolean().catch(false),
        loaded: z.boolean().catch(false),
        readIn: optionalTextShape,
        error: z.string().catch(''),
        message: z.string().catch(''),
        failed: z.boolean().catch(false),
        rendered: z.boolean().catch(false),
        blame: z.boolean().catch(false),
        readonly: z.boolean().catch(false),
        notText: z.boolean().catch(false),
        file: z.string().catch(''),
        language: z.string().catch(''),
        indent: indentShape.nullable().catch(null),
        wrap: z.string().nullable().catch(null),
        first: z.int().min(1).catch(1)
        // A draft always carries `readIn`, with undefined when the state names none.
    })
    .transform((draft) => ({ readIn: undefined, ...draft })) satisfies z.ZodType<SourceDraft>;

/**
 * The draft an instance's state holds: state that is no map holds none, so every field is at its
 * default.
 */
export function draftOf(state: unknown): SourceDraft {
    return draftShape.safeParse(state).data ?? draftShape.parse({});
}

/** Whether the file's own facts say its mode refuses a write. */
const modeShape = z.object({ readonly: z.boolean().catch(false) });

/** The `head` of a tab's state: one of the two stages, or absent. */
const headShape = z.object({ head: z.enum(['head', 'index']).optional().catch(undefined) });

/** What the head read of the git route answers: the text, a file the stage lacks, or a blob. */
const headAnswerShape = z.object({
    ok: z.boolean().catch(false),
    text: z.string().optional().catch(undefined),
    missing: z.boolean().optional().catch(undefined),
    binary: z.boolean().optional().catch(undefined)
});

/** What the `file` of a draft over a library file starts with. */
export const LIBRARY_FILE = 'library:';

/**
 * The absolute path of a file of the `:local` root, a file outside every workspace folder whose
 * path is its absolute path with or without the leading slash; null for a file of any other root.
 */
export function localFilePath(file: { root: string; path: string }): string | null {
    return file.root === LOCAL_ROOT ? `/${file.path.replace(/^\/+/, '')}` : null;
}

/** What a save does to the text of a tab before it is sent. */
export type SaveRules = { trim: boolean; finalNewline: boolean; formatOnSave: boolean };

/** What the store asks of the client that makes it. */
export type SourceDeps = {
    /** The page's socket, for the channel of each file an open tab holds. */
    socket: Pick<SocketStore, 'subscribe' | 'unsubscribe' | 'listen'>;
    /** The rules of the tab's language for a save, resolved from the configuration. */
    rules: (id: string, draft: SourceDraft, root: string, path: string) => SaveRules;
    /** The places the carets of a tab are at, which an automatic save leaves alone. */
    kept: (id: string) => KeptPlace[];
    /** The roots the file browser serves, which decide whether two names are one file on disk. */
    roots: () => readonly RootFolder[];
    /**
     * The keys of the roots the page serves, and null while the page has not read them: an empty
     * list read that way says nothing about what is served.
     */
    served: () => readonly string[] | null;
    /** Whether the page's read of its served roots failed; they stay unknown until a later read. */
    rootsFailed: () => boolean;
    /**
     * Whether a tab's file is read into it as text, asked of the file's head read again before a
     * tab reads its file on disk again (state/workbench/layout/tabs/hand-over.ts `readsAsText`):
     * false once a file that is not text was handed to the view its kind needs in the tab's place,
     * or the tab says it is not text.
     */
    readsAsText: (id: string, root: string, path: string) => Promise<boolean>;
};

/** One token per page lifetime: a draft carrying it was read from disk since the page loaded. */
export const LIFETIME = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

/**
 * The state that identifies one source tab and labels it with the file name. A caller that knows
 * which line the reader was sent to names it, and the tab scrolls there once its draft has loaded;
 * one that knows the column names it too, and the tab selects the word there.
 */
export function sourceTabState(
    root: string,
    path: string,
    line?: number,
    column?: number,
    more?: PlaceMore
): SourceTabState {
    const state: SourceTabState = {
        root,
        path,
        label: path.split('/').filter(Boolean).at(-1) ?? path
    };
    return placed(state, line, column, more);
}

/**
 * The state of a tab over a library file: the address names it, so a second go to definition into
 * the same file activates the tab that holds it, and the file's own name is the label.
 */
export function libraryTabState(
    address: string,
    name: string,
    line?: number,
    column?: number,
    more?: PlaceMore
): SourceTabState {
    return placed(
        { root: '', path: '', label: name, id: address, library: address },
        line,
        column,
        more
    );
}

/** What a place adds to its line and column: where its range ends, the ask and the keyboard. */
export type PlaceMore = Pick<SourceTabState, 'endLine' | 'endColumn' | 'asked' | 'focus'>;

/**
 * Whether a range's end lies before its start: on an earlier line, or on the start's line at an
 * earlier column. A place whose end does so has no end, in a state written and in a state read.
 */
export function endsBeforeStart(
    start: { line: number; column: number },
    end: { line: number; column: number }
): boolean {
    return end.line < start.line || (end.line === start.line && end.column < start.column);
}

/**
 * A state opened at a line and, when the line is named, at a column of it, the end of its range,
 * the ask that made it and whether the keyboard goes to the editor. Each key is written only when
 * it is named, none is written without a line, and an end before the start is not written.
 */
function placed(
    state: SourceTabState,
    line?: number,
    column?: number,
    more: PlaceMore = {}
): SourceTabState {
    if (line === undefined) return state;
    const { endLine, endColumn, ...rest } = more;
    const reversed =
        endLine !== undefined &&
        endsBeforeStart({ line, column: column ?? 0 }, { line: endLine, column: endColumn ?? 0 });
    const named = Object.entries({
        line,
        column,
        ...rest,
        ...(reversed ? {} : { endLine, endColumn })
    }).filter(([, value]) => value !== undefined);
    return { ...state, ...Object.fromEntries(named) };
}

/** The version a tab's state names, or undefined for a tab over the file on disk. */
export function headOf(state: unknown): HeadStage | undefined {
    return readAs(headShape, state)?.head;
}

/** What a read that landed makes of the draft it was for. */
export function taken(
    answer: Extract<SourceLoad, { ok: true }>,
    readonly: boolean
): Partial<SourceDraft> {
    return {
        text: answer.content,
        saved: answer.content,
        base: answer.base,
        disk: 'same',
        conflict: false,
        loaded: true,
        readIn: LIFETIME,
        error: '',
        readonly,
        notText: answer.notText
    };
}

/**
 * What a read that landed makes of a draft that holds text the reader typed: the text, `saved`
 * and `base` are kept, and the tab is marked changed when the file is not the one the text was
 * typed against. A draft stored with no base cannot say, so it is marked changed.
 */
export function keptEdits(
    held: SourceDraft,
    answer: Extract<SourceLoad, { ok: true }>,
    readonly: boolean
): Partial<SourceDraft> {
    const same = held.base !== '' && held.base === answer.base;
    return {
        disk: same ? 'same' : 'changed',
        conflict: false,
        loaded: true,
        readIn: LIFETIME,
        error: '',
        readonly,
        notText: answer.notText
    };
}

/**
 * A draft of `file` that holds none of the file: no text, nothing read and nothing to save, which a
 * tab over a file it does not read (a file that is not text) carries.
 */
export function unread(file: string): Partial<SourceDraft> {
    return {
        file,
        text: '',
        saved: '',
        base: '',
        disk: 'same',
        conflict: false,
        loaded: false,
        readIn: undefined,
        readonly: true,
        notText: false
    };
}

/** The api/source address the file's own facts are read at. */
export function sourceInfoUrl(root: string, path: string): string {
    return `/api/source?root=${encodeURIComponent(root)}&path=${encodeURIComponent(path)}`;
}

/**
 * Read one file's whole text from the existing file route. The route lets a browser keep an answer
 * for a minute, so the read asks the server each time: a text a write is based on, or a tab shows
 * after a change, is the file's text now.
 */
export async function loadSource(
    root: string,
    path: string,
    tokens?: TokenSource
): Promise<SourceLoad> {
    try {
        const response = await bytesOf(root, path, tokens);
        if (!response.ok) {
            // A `:local` path's 404 names why there is no file (a folder, a link loop), and a
            // cluster's read the remote's own words (no connection, no such file); any other
            // refusal carries no body.
            const said: unknown = await response.json().catch(() => null);
            const remote = clusterFile(root) ? readAs(saidShape, said)?.error : undefined;
            const error = remote ?? refusedAnswer(response.status, answerRefusal(said));
            return { ok: false, error, status: response.status };
        }
        const bytes = new Uint8Array(await response.arrayBuffer());
        return {
            ok: true,
            content: new TextDecoder().decode(bytes),
            base: await digestOf(bytes),
            notText: !isWholeText(bytes)
        };
    } catch (error) {
        return failure(error instanceof Error ? error.message : String(error));
    }
}

/**
 * A file as a language server's edit reads it (state/system/machine/lsp/edits.ts `read`): its
 * whole text and hash, `not_text` for a file that is not UTF-8 text throughout, or null when it
 * cannot be read.
 */
export async function loadForEdit(
    root: string,
    path: string
): Promise<{ text: string; hash: string } | 'not_text' | null> {
    const answer = await loadSource(root, path);
    if (!answer.ok) return null;
    if (answer.notText) return 'not_text';
    return { text: answer.content, hash: answer.base };
}

/** The words a cluster route's refusal carries. */
const saidShape = z.object({ error: z.string() });

/**
 * One file's bytes: from the file route, or, for a folder of a cluster, from the cluster route's
 * read, which runs ssh and so is posted with the page's token.
 */
function bytesOf(root: string, path: string, tokens?: TokenSource): Promise<Response> {
    if (!clusterFile(root)) return fetch(fileBytesUrl(root, path), { cache: 'no-cache' });
    if (tokens === undefined) return Promise.reject(new Error(t('source.cluster_no_token')));
    return postWithToken(CLUSTER_FILES_PATH, { op: 'read', root, path }, tokens);
}

/** Whether a root is a cluster's folder, which no channel follows and no workspace serves. */
export function clusterFile(root: string): boolean {
    return clusterOfRoot(root) !== null;
}

/** Where a save is sent and what it carries: the source route, or the cluster route's write. */
export function saveRequest<Body extends { root: string }>(
    body: Body
): [Body | (Body & { op: 'write' }), string] {
    return clusterFile(body.root)
        ? [{ op: 'write', ...body }, CLUSTER_FILES_PATH]
        : [body, '/api/source'];
}

/** A read that got no text and no refusal of the server's: the sentence says why. */
function failure(error: string): SourceLoad {
    return { ok: false, error, status: 0 };
}

/** Read a tracked file as HEAD or the index holds it, from the git route's head read. */
export async function loadHeadFile(
    root: string,
    path: string,
    stage: HeadStage
): Promise<SourceLoad> {
    try {
        const response = await fetch(headUrl(root, path, stage));
        const answer = readAs(headAnswerShape, await readJson(response));
        if (!response.ok || !answer?.ok) {
            return {
                ok: false,
                error: `HTTP ${String(response.status)}`,
                status: response.status
            };
        }
        if (answer.missing === true) return failure(t('source.head_missing'));
        if (answer.binary === true) return failure(t('source.head_binary'));
        return { ok: true, content: answer.text ?? '', base: '', notText: false };
    } catch (error) {
        return failure(error instanceof Error ? error.message : String(error));
    }
}

/**
 * Whether the file is locked by its mode on this machine. A file of Oculus's own `config/` folder,
 * read through the read-only route over it (Settings' Show Defaults and Show File), is always
 * read-only, since no route writes there. A request that fails answers false: the save is what
 * refuses a file that cannot be written, and an editor nobody could open over a hiccup in one
 * request would be worse than one whose save says so.
 */
export async function loadSourceReadonly(root: string, path: string): Promise<boolean> {
    if (root === OCULUS_CONFIG_ROOT) return true;
    // A cluster's file is written by its save over ssh, which says when the cluster refuses it.
    if (clusterFile(root)) return false;
    try {
        const response = await fetch(sourceInfoUrl(root, path));
        if (!response.ok) return false;
        return readAs(modeShape, await readJson(response))?.readonly ?? false;
    } catch {
        return false;
    }
}

/** The `file` prefix of a draft over an untitled text, before the tab's id. */
const UNTITLED_FILE = 'untitled:';

/** The `file` prefix of a draft over the copy of a file dropped in a browser tab. */
const COPY_FILE = 'copy:';

/**
 * The copy of a file dropped on a pane in a browser tab, where the page has the file's bytes and no
 * path: its whole text, whether that text is not UTF-8 text throughout, and the sentence that
 * stands in for the editor when the file is not text.
 */
export type DroppedCopy = { text: string; notText: boolean; error: string };

/** Whether a draft holds the copy of a dropped file. */
export function isCopyDraft(draft: { file?: string }): boolean {
    return draft.file?.startsWith(COPY_FILE) === true;
}

/**
 * Why Save cannot write the copy of a dropped file: the sentence that stands in for its editor, of
 * a file that is not text; the empty string for a copy Save can write, a copy that is not UTF-8
 * text throughout among them, whose Save writes the dropped file's own bytes, and for a draft that
 * is no copy.
 */
export function copyRefusal(draft: { file?: string; error: string }): string {
    return isCopyDraft(draft) ? draft.error : '';
}

/** A copy the page holds: its text as typed and as dropped, and the dropped file. */
type HeldCopy = { text: string; saved: string; file: File | null };

/**
 * The copies of dropped files one page holds, by tab, apart from the tabs' state, so the server
 * keeps none of their text on disk and a page loaded again holds them no more.
 */
export function heldCopies() {
    const copies = new Map<string, HeldCopy>();
    return {
        /**
         * The tab's draft with its copy's text; a draft that is no copy is answered as it is, and a
         * copy whose text the page does not hold says that it was saved nowhere in place of it.
         */
        draft<T extends { file: string; text: string; saved: string; error: string }>(
            id: string,
            draft: T
        ): T {
            if (!isCopyDraft(draft)) return draft;
            const held = copies.get(id);
            if (held === undefined) return { ...draft, error: t('source.dropped_copy') };
            return { ...draft, text: held.text, saved: held.saved };
        },
        /** Hold a new copy of `text` for the tab, with the file it was dropped as. */
        hold(id: string, text: string, file: File | null): void {
            copies.set(id, { text, saved: text, file });
        },
        /** Keep the text a tab's next draft holds, or forget the copy of a draft that is none. */
        keep(id: string, next: { file: string; text: string; saved: string }): void {
            const held = copies.get(id);
            if (!isCopyDraft(next)) copies.delete(id);
            else if (held !== undefined) copies.set(id, { ...held, ...pick(next) });
        },
        /** The dropped file of a copy whose text is as dropped, else null. */
        file(id: string): File | null {
            const held = copies.get(id);
            return held !== undefined && held.text === held.saved ? held.file : null;
        }
    };
}

/** The text and the saved text of a draft. */
function pick(draft: { text: string; saved: string }): { text: string; saved: string } {
    return { text: draft.text, saved: draft.saved };
}

/** The mark of a tab's state that leaves out the text of its file, which is on disk as read. */
const onDiskShape = z.object({ onDisk: z.literal(true) });

/**
 * Whether a draft holds nothing its file does not: a file read whole, or a version at HEAD or in
 * the index, with no unsaved text and not known to have moved on disk. A library file is read
 * through a connection a later page may not have, so its text is no such draft.
 */
function readAgainWhole(draft: SourceDraft): boolean {
    const elsewhere = [UNTITLED_FILE, COPY_FILE, LIBRARY_FILE];
    return (
        draft.loaded &&
        draft.text !== '' &&
        draft.text === draft.saved &&
        draft.disk === 'same' &&
        !elsewhere.some((prefix) => draft.file.startsWith(prefix))
    );
}

/**
 * The texts of the files one page has read, by tab, apart from the tabs' state: the state is
 * written whole at every change of a tab, and it keeps a file's text only while the text is not
 * what the disk holds. A page opened again reads the file again. A state another page wrote after
 * it read or saved other bytes is `behind` here until this page has read the file too.
 */
export function heldTexts() {
    const texts = new Map<string, { file: string; base: string; text: string }>();
    /** The tabs this page has read, each with the base it last asked for as behind. */
    const read = new Map<string, string | null>();

    /** Whether the page holds the very bytes a state names. */
    function holds(id: string, state: SourceDraft): boolean {
        const held = texts.get(id);
        if (held === undefined) return false;
        return state.base === '' ? held.file === state.file : held.base === state.base;
    }

    /**
     * The text the page shows for a state that leaves it out, or undefined for none. The bytes a
     * base names are the text whatever the file is called since; a text of other bytes is shown
     * with its own base, so a save of it is refused.
     */
    function shown(id: string, state: SourceDraft) {
        const held = texts.get(id);
        return holds(id, state) || held?.file === state.file ? held : undefined;
    }

    return {
        /** Whether a tab's state leaves out a text this page does not hold. */
        without(id: string, state: unknown): boolean {
            return onDiskShape.safeParse(state).success && shown(id, draftOf(state)) === undefined;
        },
        /** The draft of a tab's state, with the text the page holds; one it lacks is not loaded. */
        draft(id: string, state: unknown): SourceDraft {
            const draft = draftOf(state);
            if (!onDiskShape.safeParse(state).success) return draft;
            const held = shown(id, draft);
            if (held === undefined) return { ...draft, loaded: false, readIn: undefined };
            return { ...draft, text: held.text, saved: held.text, base: held.base };
        },
        /** The state to write for a tab's next draft, its text held here when it is left out. */
        state(id: string, next: SourceDraft): SourceDraft {
            if (next.loaded && next.readIn === LIFETIME) read.set(id, null);
            if (!readAgainWhole(next)) {
                texts.delete(id);
                return next;
            }
            texts.set(id, { file: next.file, base: next.base, text: next.text });
            const left = { ...next, text: '', saved: '', onDisk: true };
            return left;
        },
        /**
         * The tabs this page has read whose state names bytes it does not hold, each answered once
         * for those bytes; a tab with no state is forgotten. Every state is read, those of tabs
         * not read yet too, so an effect that asks runs again when one changes.
         */
        behind(states: Pick<InstanceStates, 'instanceKeys' | 'instanceState'>): string[] {
            const held = new Map(
                states.instanceKeys('').map((id) => [id, states.instanceState(id)])
            );
            return [...read].flatMap(([id, asked]) => {
                const state = held.get(id);
                if (state === undefined) {
                    read.delete(id);
                    texts.delete(id);
                    return [];
                }
                if (!onDiskShape.safeParse(state).success) return [];
                const draft = draftOf(state);
                if (holds(id, draft) || asked === draft.base) return [];
                read.set(id, draft.base);
                return [id];
            });
        }
    };
}

/** Whether a tab's draft is already its untitled text or its copy, which a load keeps. */
export function keepsUntitled(draft: SourceDraft, id: string): boolean {
    return draft.loaded && (draft.file === `${UNTITLED_FILE}${id}` || isCopyDraft(draft));
}

/**
 * The draft of a tab that names no file: an empty untitled text, or the copy of a dropped file,
 * whose text is also what it was saved as, so the tab holds nothing unsaved.
 */
export function untitledDraft(id: string, copy?: DroppedCopy): Partial<SourceDraft> {
    return {
        file: copy === undefined ? `${UNTITLED_FILE}${id}` : `${COPY_FILE}${id}`,
        text: copy?.text ?? '',
        saved: copy?.text ?? '',
        base: '',
        disk: 'same',
        conflict: false,
        loaded: true,
        readIn: LIFETIME,
        error: copy?.error ?? '',
        readonly: false,
        notText: copy?.notText ?? false
    };
}

/** The prefixes of the `file` of a draft that is not a file on disk. */
const NOT_ON_DISK = ['head:', 'index:', UNTITLED_FILE, COPY_FILE, LIBRARY_FILE];

/**
 * The root and the path of the file on disk a draft holds, or null for a draft of a version at HEAD
 * or in the index, an untitled text, a dropped file's copy, a library file, or one not read yet.
 */
export function diskFileOf(file: string): { root: string; path: string } | null {
    if (NOT_ON_DISK.some((prefix) => file.startsWith(prefix))) return null;
    const at = file.indexOf('/');
    return at <= 0 || at === file.length - 1
        ? null
        : { root: file.slice(0, at), path: file.slice(at + 1) };
}
