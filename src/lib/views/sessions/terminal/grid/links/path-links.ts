// Layer 3, view helper of TerminalGrid.svelte. The links of every grid's output: a run of text
// that names an existing file, and a hyperlink a program printed with OSC 8.
//
// A run that looks like a path (state/sessions/source/locate.ts `pathsIn`: absolute, under `~/`,
// or relative to the folder the terminal's pane is in, with an optional `:line` or `:line:col`)
// is a link when the server finds a file there; the page never guesses one. The runs of one line
// are asked about in one request, and the answer is kept for HOVER_KEEP, so a hover over a line
// asks once and not once per frame. A line xterm wrapped over several rows is read as one, so a
// path cut by the wrap is one link over its rows. In a task terminal a run the error links already
// cover (grid-links.ts) is left to them, so a line both match gives one link and one open.
//
// A hyperlink a program printed with OSC 8 is xterm's `linkHandler`: a `file://` link whose host
// is empty or `localhost` opens as a path does, at the line its address carries (`#L12`,
// `#12` or a `:12` after the path), an `http:` or `https:` link opens in a new browser tab, and
// any other link opens nothing.
//
// Every link opens on Cmd+click (Ctrl+click off macOS), the modifier of the web links addon
// (terminal-list.ts `linkHandler`); a plain click is left to the program.

import type { IBufferRange, ILink, ILinkProvider, Terminal } from '@xterm/xterm';
import { errorMatch } from '$lib/state/sessions/terminal/commands/commands.svelte';
import { pathsIn, type Located, type PathRun } from '$lib/state/sessions/source/locate';
import { errorLinks, type ErrorLinkDeps } from './grid-links';

/** How long the answer for one line is kept before a hover asks again, in milliseconds. */
const HOVER_KEEP = 3000;

/** The most lines whose answers are kept at once. */
const KEPT_LINES = 64;

/** A file to open at a place in it. */
type LinkPlace = { root: string; path: string; line?: number; column?: number };

/** What the links read and call, handed in by the grid. */
export type LinkDeps = ErrorLinkDeps & {
    mac: boolean;
    /** Where each path is, a relative one read from the folder of the terminal's pane. */
    locate: (paths: string[]) => Promise<Located[] | null>;
    /** Open a file in the editor at a place in it. */
    open: (place: LinkPlace) => void;
    /** Open an address in a new browser tab. */
    browse: (url: string) => void;
    /** The time now, in milliseconds. */
    now: () => number;
};

/** Whether a press carries the link modifier: Cmd on macOS, Ctrl elsewhere. */
function modified(mac: boolean, event: Pick<MouseEvent, 'metaKey' | 'ctrlKey'>): boolean {
    return mac ? event.metaKey : event.ctrlKey;
}

/** One logical line: its text and the cell (column and row, from 1) of each of its characters. */
type Logical = { text: string; cells: { x: number; y: number }[] };

/** The rows of the logical line that holds row `y` (from 1), read as one text. */
function logicalLine(term: Terminal, y: number): Logical {
    const buffer = term.buffer.active;
    let first = y - 1;
    while (first > 0 && buffer.getLine(first)?.isWrapped === true) first -= 1;
    let last = y - 1;
    while (buffer.getLine(last + 1)?.isWrapped === true) last += 1;
    let text = '';
    const cells: { x: number; y: number }[] = [];
    for (let row = first; row <= last; row += 1) {
        const line = buffer.getLine(row);
        if (line === undefined) break;
        for (let x = 0; x < line.length; x += 1) {
            const cell = line.getCell(x);
            if (cell === undefined || cell.getWidth() === 0) continue;
            const chars = cell.getChars() === '' ? ' ' : cell.getChars();
            for (const char of chars) {
                text += char;
                cells.push({ x: x + 1, y: row + 1 });
            }
        }
    }
    return { text: text.trimEnd(), cells };
}

/** The buffer range of the characters `start` up to `end` of a logical line. */
function rangeOf(logical: Logical, start: number, end: number): IBufferRange | null {
    const from = logical.cells.at(start);
    const to = logical.cells.at(end - 1);
    return from === undefined || to === undefined ? null : { start: from, end: to };
}

/** The path links of one grid, which xterm asks for the links of each row it draws. */
function pathLinks(term: Terminal, deps: LinkDeps): ILinkProvider {
    const kept = new Map<string, { at: number; answer: Promise<Located[] | null> }>();
    const answerFor = (text: string, runs: PathRun[]): Promise<Located[] | null> => {
        const held = kept.get(text);
        if (held !== undefined && deps.now() - held.at < HOVER_KEEP) return held.answer;
        const answer = deps.locate(runs.map((run) => run.path));
        kept.delete(text);
        kept.set(text, { at: deps.now(), answer });
        if (kept.size > KEPT_LINES) kept.delete(kept.keys().next().value ?? '');
        return answer;
    };
    return {
        provideLinks(y: number, done: (links: ILink[] | undefined) => void) {
            const logical = logicalLine(term, y);
            const taken = deps.isTask() ? takenByError(logical.text) : null;
            const runs = pathsIn(logical.text).filter(
                (run) => taken === null || run.end <= taken.start || run.start >= taken.end
            );
            if (runs.length === 0) {
                done(undefined);
                return;
            }
            void answerFor(logical.text, runs).then((places) => {
                const links = runs.flatMap((run, at): ILink[] => {
                    const place = places?.[at];
                    const range = rangeOf(logical, run.start, run.end);
                    if (place === undefined || 'error' in place || range === null) return [];
                    if (range.start.y > y || range.end.y < y) return [];
                    const opened = { ...place, line: run.line, column: run.column };
                    return [
                        {
                            range,
                            text: logical.text.slice(run.start, run.end),
                            activate: (event) => {
                                if (modified(deps.mac, event)) deps.open(opened);
                            }
                        }
                    ];
                });
                done(links.length === 0 ? undefined : links);
            });
        }
    };
}

/** The span of a line a task terminal's error link takes (`errorMatch`), or null for none. */
function takenByError(text: string): { start: number; end: number } | null {
    const match = errorMatch(text);
    return match === null ? null : { start: match.start, end: match.start + match.length };
}

/** A `file://` address as the path it names and the line its fragment or its path carries. */
function fileAddress(uri: string): { path: string; line?: number; column?: number } | null {
    let url: URL;
    try {
        url = new URL(uri);
    } catch {
        return null;
    }
    if (url.protocol !== 'file:' || (url.hostname !== '' && url.hostname !== 'localhost')) {
        return null;
    }
    let path: string;
    try {
        path = decodeURIComponent(url.pathname);
    } catch {
        return null;
    }
    const fragment = /^#L?(\d+)(?::(\d+))?$/.exec(url.hash);
    const tail = /:(\d+)(?::(\d+))?$/.exec(path);
    const placed = fragment ?? tail;
    if (tail !== null && fragment === null) path = path.slice(0, tail.index);
    if (placed === null) return { path };
    const columnText = placed.at(2);
    const column = columnText === undefined ? {} : { column: Number(columnText) };
    return { path, line: Number(placed[1]), ...column };
}

/**
 * The handler of the hyperlinks a program printed with OSC 8, on the link modifier: a `file://`
 * link located and opened as a path, an `http:` or `https:` link in a new tab, anything else
 * nothing.
 */
function hyperlinks(deps: Pick<LinkDeps, 'mac' | 'locate' | 'open' | 'browse'>) {
    return {
        allowNonHttpProtocols: true,
        activate(event: Pick<MouseEvent, 'metaKey' | 'ctrlKey'>, uri: string): void {
            if (!modified(deps.mac, event)) return;
            let protocol: string;
            try {
                protocol = new URL(uri).protocol;
            } catch {
                return;
            }
            if (protocol === 'http:' || protocol === 'https:') {
                deps.browse(uri);
                return;
            }
            const file = fileAddress(uri);
            if (file === null) return;
            void deps.locate([file.path]).then((places) => {
                const place = places?.[0];
                if (place === undefined || 'error' in place) return;
                deps.open({ ...place, line: file.line, column: file.column });
            });
        }
    };
}

/**
 * Give a grid its links: the error links of a task terminal, the path links of every terminal and
 * the hyperlink handler. The call returned takes the two link providers off the grid.
 */
export function attachLinks(term: Terminal, deps: LinkDeps): () => void {
    const errors = term.registerLinkProvider(errorLinks(term, deps));
    const paths = term.registerLinkProvider(pathLinks(term, deps));
    term.options.linkHandler = hyperlinks(deps);
    return () => {
        errors.dispose();
        paths.dispose();
    };
}
