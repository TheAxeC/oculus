// Layer 2, server. One Markdown document, read from disk and rendered to HTML: a project's, one
// of a workspace folder, one of Oculus's own, or Oculus's manual. Whether the `docs:` list names
// its documents well is data/sources/documents/doc-list.ts's check.
//
// routes/api/(docs)/docs/+server.ts is the endpoint and holds nothing but its GET, since a route
// module may export only its verbs; everything the request does is here. The wire model
// keeps documents out of the snapshot ("documents on demand"), so this is the one way a README
// reaches the page.
//
// A request names one of four things, and one that names several is answered for the first of
// `manual`, `engine`, `path` and `project`, in that order. `project` with `name` is one of that
// project's own documents, the project named by its id `<hub>:<key>`; the documents of a project
// read from a repository (a project folder holding its own manifest) are read from the repository;
// `path` is a path inside a folder of the workspace, which is what a place of the `docs:` list of
// config/defaults/layout.yml names in the view catalogue, and `root` beside it names that folder
// by its name (the folder holding the primary hub when it is missing, and nothing with no
// primary); `engine` is a Markdown file of Oculus's own folder, named by a path relative to that
// folder, wherever the folder sits; `manual` is the engine's own docs/HELP.md and takes no path.
// Everything else is a 404 naming what was wrong.
//
// The path read is the reader's, never the request's: the id names a project the server already
// holds in its portfolio, the name is one of the Markdown files of the project's places, the
// owning hub's `project_docs` at the project's own place for each (`markdownDocs`), each a path
// inside the project folder by its rule, and the join of the two is checked against the hub again
// before the file is opened. An `engine` path is checked against the engine folder in the same
// way, and also for its real place, so a link inside the folder that leads out of it is refused;
// the engine folder may lie outside the hub, which is why this read does not go through the hub's
// roots. A request naming anything else is answered 404 and nothing is opened.
//
// The folder comes from the snapshot the request carries, so one document costs one file read. A
// process that has published no portfolio yet has no snapshot to ask, and the folder is then the
// project's own folder under the hub's scan folders, found by the id it is named after.
//
// Every file answered carries an entity tag of this server process, the file's size and its
// modification time, and a request that sends the tag it holds back in If-None-Match is answered
// 304 while the file is unchanged and the process is the one that rendered it. The page asks
// again after every write that may concern a document, which on a busy hub is every few seconds,
// so the stat is what keeps a re-read of an unchanged file from rendering it again.
//
// A document of Oculus's own (docs/HELP.md, the Apps guide under docs/: a file whose real
// path lies inside the engine's real folder) draws a diagram of `docs/diagrams/` as a part of its
// own beside its runs of prose, so the page can draw it in the page's text colour; the answer
// carries those parts only when the document holds a diagram.
//
// A document's answer names its own path and the manual's, which the page resolves a relative link
// to another document from. For the manual and an `engine` document (`engine: true`) both are
// relative to the engine folder, so a link between Oculus's own documents opens on a workspace that
// does not hold them; for any other document both are relative to the workspace folder it is read
// in (`root`): the folder the request names, the folder holding a project's hub, or a project's
// own repository. Every answer also names where the engine folder sits in a workspace folder
// (`engineRoot` and `engineAt`: the document's folder, else the first folder of the workspace
// that holds it, the primary hub's first), so the page can tell a path that lies in the engine
// folder from one that does not.
//
// The HTML is rendered here and filtered on the page: ui/html/html.ts's sanitise runs over every
// body this route answers with, before views/shared/prose/Markdown.svelte draws it. One filter, at
// the one place the markup becomes a document, so this route stays the reader of a file and nothing
// else.
//
// Whether a path lies in a folder and where a path really is are read from server/core/paths.ts
// (`inside`, `realPath`).

import { json } from '@sveltejs/kit';
import { statSync } from 'node:fs';
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { randomUUID } from 'node:crypto';
import { decodeHTML } from 'entities';
import type { MarkedExtension, Token, Tokens } from 'marked';
import { fileBytesUrl } from '../../data/helpers/files/address.ts';
import { hasHiddenSegment } from '../../data/helpers/files/paths.ts';
import { renderDocumentParts } from '../../data/prose/markdown/markdown.ts';
import { hubProjects } from '../../data/index.ts';
import { manifestDir } from '../../data/sources/records/manifests.ts';
import { isFinding, readDoc } from '../../data/sources/documents/docs.ts';
import { hubPlaces, projectPlaces } from '../../data/sources/documents/places.ts';
import { hubId, splitHubId } from '../../data/helpers/hub-names.ts';
import type { HubTarget } from '../files/roots.ts';
import type { DocPart, PortfolioConfig, Project, RenderedHeading } from '../../data/model/index.ts';
import { inside, realPath } from '../core/paths.ts';
import { words } from '../core/words.ts';

/**
 * What a document read needs to know: the primary hub and the other hubs of the workspace, what the
 * scan rules of the primary are, and how to reach one project of the portfolio the server holds.
 * The route passes the reader of its own locals; a target without one falls back to the scan rules
 * alone.
 */
export type DocTarget = {
    /** The primary hub's key and folder, or null when the workspace has none. */
    primary: { key: string; dir: string } | null;
    /** The engine directory, which is where the manual and Oculus's own documents sit. */
    engine: string;
    /** The primary's settings, else the engine's defaults. */
    config: PortfolioConfig;
    project?: (id: string) => Project | null;
    /** The hubs other than the primary. */
    hubs?: HubTarget[];
    /** The folders of the workspace, each by its name and its absolute directory. */
    folders: readonly { key: string; dir: string }[];
};

/** A folder of the workspace a document is read in: its name and its absolute directory. */
type Space = { root: string; dir: string };

/**
 * The innermost folder of the workspace holding the directory `dir`, as written or through links,
 * so a hub below the top of a folder is read in that folder; null when no folder holds it.
 */
function spaceOf(into: Pick<DocTarget, 'folders'>, dir: string): Space | null {
    const real = realPath(dir) ?? resolve(dir);
    let best: Space | null = null;
    for (const one of into.folders) {
        const holds = inside(dir, one.dir) || inside(real, realPath(one.dir) ?? one.dir);
        if (holds && (best === null || one.dir.length > best.dir.length)) {
            best = { root: one.key, dir: one.dir };
        }
    }
    return best;
}

/** The folders of the workspace in the order the engine folder is looked for in them. */
function spacesOf(into: DocTarget): Space[] {
    const first = into.primary === null ? null : spaceOf(into, into.primary.dir);
    const rest = into.folders
        .filter((one) => one.key !== first?.root)
        .map((one) => ({ root: one.key, dir: one.dir }));
    return first === null ? rest : [first, ...rest];
}

/** A document read inside one hub: the hub's key and folder, its settings and project lookup. */
type Scope = {
    key: string;
    hub: string;
    engine: string;
    config: PortfolioConfig;
    project?: (id: string) => Project | null;
};

/**
 * The scope of the hub whose key is `root`: the primary's, or another hub's folder, scan rules and
 * a project lookup that takes the id inside that hub. Null for a key that is no hub of the
 * workspace.
 */
function within(into: DocTarget, root: string): Scope | null {
    const project = (id: string): Project | null => into.project?.(hubId(root, id)) ?? null;
    if (into.primary !== null && root === into.primary.key) {
        return {
            key: root,
            hub: into.primary.dir,
            engine: into.engine,
            config: into.config,
            project
        };
    }
    const one = (into.hubs ?? []).find((held) => held.key === root);
    if (one === undefined) return null;
    return { key: root, hub: one.hub, engine: into.engine, config: one.config, project };
}

/** The hubs of the workspace as a name and a folder each, the primary first. */
function hubsOf(into: DocTarget): { key: string; dir: string }[] {
    return [
        ...(into.primary === null ? [] : [into.primary]),
        ...(into.hubs ?? []).map((one) => ({ key: one.key, dir: one.hub }))
    ];
}

/**
 * The names this route serves for the project `id` of the hub `into`: the Markdown files of its
 * places, the rows of the hub's `project_docs` at the project's own place for each, read when a
 * document is asked for, so an edit of the rows or of the manifest's `paths` is followed. The
 * project is the snapshot's, or the project the hub's reader finds (`hubProjects`) when the server
 * has published no portfolio yet; a project with no folder has no document. The other rows (a
 * PDF and a LaTeX source in Oculus's own list) are nothing `marked` can render, so they are
 * refused here rather than answered with rubbish, and a row the rule refuses (a name outside the
 * project folder among them) is no row, so its name is refused too. readDoc splits the front
 * matter off, so what this answers with is the body alone.
 */
function markdownDocs(into: Scope, id: string): string[] {
    const hub = hubPlaces(into.config.layout, into.config.merged);
    const held = into.project?.(id)?.places;
    const found =
        held === undefined
            ? hubProjects(into.hub, into.config).find((one) => one.id === id)
            : undefined;
    const dir = found === undefined ? null : manifestDir(into.hub, found);
    if (found !== undefined && dir === null) return [];
    const docs =
        held?.docs ??
        (found === undefined || dir === null
            ? hub.docs
            : projectPlaces(dir, found.paths, hub).places.docs);
    return docs.map((doc) => doc.name).filter((name) => name.endsWith('.md'));
}

/**
 * What the endpoint answers with: the rendered document, the headings of that render in order
 * (their level, their words and the id the HTML carries), the frontmatter block it had, and the
 * absolute path of the file read. The page holds the path to tell which `files` events concern the
 * document: an event names the watched root a write landed under, and only a root that holds this
 * file can have changed it. `engine` says the document is one of Oculus's own that the page reads
 * in the engine folder's space: `path` is then the file's path relative to the engine folder and
 * `manual` is the manual's name in it. For any other document `path` is the file's path relative to
 * the workspace folder it is read in and `manual` the manual's, each null when the file lies
 * outside that folder. A relative link in the document is resolved from `path`, and one that
 * resolves to `manual` opens the Help view. `root` is the name of the folder that `path` is
 * relative to (empty for a document read in the engine's space). `engineAt` is the engine folder's
 * path relative to the workspace folder `engineRoot`, which is the document's own folder when the
 * engine folder lies in it and, for a document read in the engine's space, the first folder of the
 * workspace that holds it; both are empty when no folder holds it. A document of Oculus's own that
 * holds a diagram also carries its runs of prose and diagrams as `parts`, cut from the same parse
 * as its HTML; no other answer does.
 */
export type DocAnswer = {
    html: string;
    headings: RenderedHeading[];
    frontmatter: Record<string, unknown> | null;
    file: string;
    path: string | null;
    manual: string | null;
    engine: boolean;
    root: string;
    engineRoot: string;
    engineAt: string;
    parts?: DocPart[];
};

/** What one render gives the answer: the HTML, its headings, and the runs where it has diagrams. */
type Drawn = { html: string; headings: RenderedHeading[]; parts?: DocPart[] };

/**
 * Where a document of Oculus's own sits: the real folder holding it and the engine's real folder,
 * which is what an image address is resolved against to tell a diagram of `docs/diagrams/` from
 * any other picture.
 */
type OwnScope = { folder: string; engine: string };

/**
 * A document is asked for again whenever a write may have changed it, and the page itself asks
 * with the tag it holds, so the browser keeps nothing: the tag below is what spares the render.
 */
const CACHE = 'no-store';

/** The query parameter that asks for the manual instead of a project's or the hub's document. */
export const MANUAL_PARAM = 'manual';

/** The query parameter that asks for a document of Oculus's own folder, by a path inside it. */
const ENGINE_PARAM = 'engine';

/** What every answer of this route carries besides its type. */
const NO_STORE = { 'cache-control': CACHE };

/**
 * What this server process's tags start with, made once as the module loads and never changed. A
 * rendered document is a function of the file and of the renderer the process runs, so a page
 * still holding a tag from an earlier process (an earlier build's render) is answered with this
 * process's render rather than a 304 over the old one.
 */
export const PROCESS_TAG = randomUUID();

/**
 * The entity tag of one file: the process's own stamp, the file's size and its modification time,
 * one stat and no read. The empty string for a path that is not a file, which is then never
 * answered 304. A tag changes whenever the size or the time does, which is every write that can
 * change the rendered text; a write that keeps both (the same bytes rewritten within the clock's
 * resolution) keeps what the page holds, which is the same document.
 */
export function fileTag(path: string): string {
    try {
        const stat = statSync(path);
        return stat.isFile() ? `"${PROCESS_TAG}-${String(stat.size)}-${String(stat.mtimeMs)}"` : '';
    } catch {
        return '';
    }
}

/**
 * Whether a path leaves the hub: as it is written, or once it and the hub are resolved, so a
 * symbolic link inside the hub pointing out of it is refused rather than followed. A path with
 * nothing at it resolves to nothing and is not an escape; the read after this reports it as the
 * document that is not there.
 */
function escapes(path: string, hub: string): boolean {
    if (!inside(path, hub)) return true;
    const full = realPath(path);
    if (full === null) return false;
    return !inside(full, realPath(hub) ?? hub);
}

/**
 * The project's folder relative to the hub: the one the snapshot holds, or the folder of the
 * project the id names among the hub's projects when the server has published no portfolio yet.
 * The hub's reader (`hubProjects`) is the one that decides what a project is, so a folder it does
 * not reach holds no document, and neither does a project with no folder.
 */
function folderOf(into: Scope, id: string): string | null {
    const held = into.project?.(id) ?? null;
    if (held !== null && held.folder !== '') return held.folder;
    const found = hubProjects(into.hub, into.config).find((one) => one.id === id);
    return found === undefined || found.folder === '' ? null : found.folder;
}

/**
 * Whether an address is one the browser resolves itself: a scheme, a page anchor, or an absolute
 * path.
 */
const ABSOLUTE = /^(?:[a-z][a-z0-9+.-]*:|\/\/|\/|#)/i;

/** The file route's address for one path under one root, each segment escaped on its own. */
function routeUrl(root: string, path: string): string {
    return fileBytesUrl(root, path.replaceAll('\\', '/'));
}

/**
 * Whether a path joined against a folder climbs out of the root it was joined against. `join` has
 * already normalised what it could, so any `..` left in it is one the folder could not absorb.
 */
function climbs(path: string): boolean {
    return path.split(/[\\/]/).includes('..');
}

/**
 * One document's Markdown as HTML and its headings, with a figure beside it drawn through the file
 * route: a relative image source is resolved against the document's own folder and addressed under
 * `base.root`, which is the one way a `<img src="figures/one.png">` in a hub document reaches the
 * reader. An address the browser resolves on its own (a scheme, an absolute path) is left as it
 * was written, and a document with no folder to resolve against keeps every source it carries.
 *
 * A document of Oculus's own (`own`) is also cut at its diagrams: see cutDiagrams.
 *
 * Every heading carries an id and a `[TOC]` paragraph is drawn as the document's table of
 * contents, by the document rule of data/prose/markdown/markdown.ts the page renders with too.
 */
export function renderMarkdown(
    text: string,
    base: { root: string; folder: string } | null,
    own: OwnScope | null = null
): Drawn {
    const cut = own === null ? null : cutDiagrams(own);
    const extensions: MarkedExtension[] = [];
    if (cut !== null) extensions.push(cut.extension);
    if (base !== null) extensions.push(figures(base));
    const drawn = renderDocumentParts(text, ...extensions);
    return cut === null ? drawn : cut.finish(drawn);
}

/**
 * The token pass that addresses a document's figures through the file route under `base.root`,
 * resolved against the document's own folder. It sets the address on each image token before the
 * render, and marked's own renderer draws the element and escapes what it writes.
 */
function figures(base: { root: string; folder: string }): MarkedExtension {
    return {
        walkTokens(token: Token) {
            if (token.type !== 'image') return;
            const image = token as Tokens.Image;
            // A source that leaves the document's own root is left as the author wrote it, since
            // the file route serves nothing outside a root; the browser then resolves it against
            // the page.
            const joined = join(base.folder, image.href);
            if (ABSOLUTE.test(image.href) || climbs(joined)) return;
            image.href = routeUrl(base.root, joined);
        }
    };
}

/** The name a diagram's file carries, as the diagram route reads it: letters, digits, hyphens. */
const DIAGRAM_FILE = /^([a-z0-9][a-z0-9-]*)\.svg$/;

/**
 * The diagram a paragraph shows when one image is all it holds and the image's address, resolved
 * from the document's own folder, is a file of the engine's `docs/diagrams/` folder: the name from
 * the file and the alternative text as the author wrote it, its entities decoded, since the token
 * keeps an `&amp;` as written. `docs/diagrams/x.svg` in a document of the engine's folder and
 * `diagrams/x.svg` in one of its `docs/` folder both name the diagram `x`. Null for any other
 * paragraph: an image of another address (a name that climbs out of the folder or has an upper-case
 * letter among them), or an image inside a sentence.
 */
function diagramOf(
    paragraph: Tokens.Paragraph,
    own: OwnScope
): { name: string; alt: string } | null {
    const held = paragraph.tokens.filter((one) => one.type !== 'text' || one.raw.trim() !== '');
    const only = held.length === 1 ? held[0] : null;
    if (only?.type !== 'image') return null;
    const image = only as Tokens.Image;
    if (ABSOLUTE.test(image.href)) return null;
    const target = resolve(own.folder, image.href);
    if (dirname(target) !== join(own.engine, 'docs', 'diagrams')) return null;
    const name = DIAGRAM_FILE.exec(basename(target))?.[1];
    return name === undefined ? null : { name, alt: decodeHTML(image.text) };
}

/**
 * The cut of a document of Oculus's own at its diagrams: a marked extension that notes each
 * top-level paragraph holding one diagram image, and `finish`, which splits the render's HTML at
 * the marks into runs of prose and diagrams. The diagrams are noted from the tokens as they are
 * lexed, before the figures pass has addressed the image through the file route, so the address
 * that is read is the one the author wrote. A page draws each diagram from the diagram route
 * instead, in its text colour, which an `img` cannot do; the paragraph's own HTML stays in the
 * answer's `html` for a reader that draws the whole.
 *
 * The cut is made in the render, the way the table of contents is, so the heading ids and the
 * table of contents are those of the one parse the answer's HTML comes from. A paragraph inside a
 * list or a quote is never cut, since a run cut there would close markup it did not open. A
 * document with no diagram gets no parts.
 */
function cutDiagrams(own: OwnScope): {
    extension: MarkedExtension;
    finish: (drawn: { html: string; headings: RenderedHeading[] }) => Drawn;
} {
    const mark = `<!--diagram-${randomUUID()}-->`;
    const found = new Map<Token, { name: string; alt: string }>();
    const shown: { name: string; alt: string; html: string }[] = [];
    const extension: MarkedExtension = {
        hooks: {
            processAllTokens(tokens) {
                for (const one of tokens) {
                    if (one.type !== 'paragraph') continue;
                    const diagram = diagramOf(one as Tokens.Paragraph, own);
                    if (diagram !== null) found.set(one, diagram);
                }
                return tokens;
            }
        },
        renderer: {
            paragraph(paragraph: Tokens.Paragraph) {
                const diagram = found.get(paragraph);
                if (diagram === undefined) return false;
                const html = `<p>${this.parser.parseInline(paragraph.tokens)}</p>\n`;
                shown.push({ ...diagram, html });
                return mark;
            }
        }
    };
    function finish(drawn: { html: string; headings: RenderedHeading[] }): Drawn {
        if (shown.length === 0) return drawn;
        const parts: DocPart[] = [];
        let html = '';
        drawn.html.split(mark).forEach((piece, at) => {
            if (piece.trim() !== '') parts.push({ kind: 'html', html: piece });
            html += piece;
            const diagram = shown.at(at);
            if (diagram === undefined) return;
            parts.push({ kind: 'diagram', name: diagram.name, alt: diagram.alt });
            html += diagram.html;
        });
        return { html, headings: drawn.headings, parts };
    }
    return { extension, finish };
}

/**
 * The scope of a document of Oculus's own: set when the file's real path lies inside the engine's
 * real folder, so a symbolic link to the checkout counts and an engine outside the hub is read as
 * it is. Null for any other document, and for a file or engine that cannot be resolved.
 */
function ownScope(engine: string, file: string): OwnScope | null {
    const root = realPath(engine);
    const real = realPath(file);
    if (root === null || real === null || !inside(real, root)) return null;
    return { folder: dirname(real), engine: root };
}

/** A file's path relative to a folder with `/` separators, or null for one outside the folder. */
function spacePath(dir: string, file: string): string | null {
    const base = realPath(dir) ?? resolve(dir);
    const real = realPath(file) ?? resolve(file);
    if (!inside(real, base)) return null;
    return relative(base, real).split(sep).join('/');
}

/** A relative path with `/` separators. */
function slashed(path: string): string {
    return path.split(sep).join('/');
}

/**
 * The engine folder's path relative to a workspace folder: on the paths as configured when the
 * engine path lies under the folder's path, else on the real paths when the engine's real folder
 * lies under the folder's real path (an engine reached through a link in the folder), else the
 * empty string. The empty string is also what an engine folder that is the workspace folder itself
 * gives, since the page reads it as "no place in the folder".
 */
function engineAtIn(engine: string, dir: string): string {
    if (inside(engine, dir)) return slashed(relative(resolve(dir), resolve(engine)));
    const real = realPath(dir);
    const folder = realPath(engine);
    if (real === null || folder === null || !inside(folder, real)) return '';
    return slashed(relative(real, folder));
}

/**
 * Where the engine folder sits in a workspace folder: the first of `spaces` that holds it, its
 * name and the engine folder's path in it. Both parts are empty when none does.
 */
function enginePlace(engine: string, spaces: readonly Space[]): { root: string; at: string } {
    for (const one of spaces) {
        const at = engineAtIn(engine, one.dir);
        if (at !== '') return { root: one.root, at };
    }
    return { root: '', at: '' };
}

/**
 * The manual's path relative to a workspace folder: where the file really is, else where the
 * engine sits.
 */
function manualIn(space: Space, engine: string, engineAt: string): string | null {
    const real = spacePath(space.dir, join(engine, MANUAL));
    if (real !== null || engineAt === '') return real;
    return `${engineAt}/${MANUAL}`;
}

/**
 * What an answer is made over: the settings its words come from, the workspace folder its path is
 * relative to (none for a document read in the engine's space) and where the engine folder sits
 * in a workspace folder.
 */
type Ctx = {
    config: PortfolioConfig;
    engine: string;
    space: Space | null;
    place: { root: string; at: string };
};

/** The context of a document read in one workspace folder, its words those of `config`. */
function inSpace(config: PortfolioConfig, engine: string, space: Space): Ctx {
    return { config, engine, space, place: enginePlace(engine, [space]) };
}

/** The context of a document read in the engine's space, over the folders of the workspace. */
function inEngine(into: DocTarget): Ctx {
    return {
        config: into.config,
        engine: into.engine,
        space: null,
        place: enginePlace(into.engine, spacesOf(into))
    };
}

/**
 * One read file as the endpoint's answer, or the 404 the read failed with, in the catalog's words.
 * A request that already holds the file's current tag is answered 304 with no body, so a re-read
 * of an unchanged file costs one stat and no render. Both answers name the file, so the page can
 * tell a later write to it from a write elsewhere whether the file was there or not. `own` is the
 * file's path relative to the engine folder for a document the page reads in the engine's space
 * (the manual, an `engine` document) and null for one it reads in the hub's.
 */
function answer(
    ctx: Ctx,
    path: string,
    held: string,
    draw: (text: string) => Drawn,
    own: string | null = null
): Response {
    const file = resolve(path);
    const tag = fileTag(file);
    if (tag !== '' && tag === held) {
        return new Response(null, { status: 304, headers: { etag: tag, 'cache-control': CACHE } });
    }
    const read = readDoc(file, ctx.config.text);
    if (isFinding(read))
        return json({ error: read.message, file }, { status: 404, headers: NO_STORE });
    const { space, place } = ctx;
    const body: DocAnswer = {
        ...draw(read.text),
        frontmatter: read.frontmatter,
        file,
        path: own ?? (space === null ? null : spacePath(space.dir, file)),
        manual:
            own === null ? (space === null ? null : manualIn(space, ctx.engine, place.at)) : MANUAL,
        engine: own !== null,
        root: own === null && space !== null ? space.root : '',
        engineRoot: place.root,
        engineAt: place.at
    };
    return json(body, { headers: tag === '' ? NO_STORE : { ...NO_STORE, etag: tag } });
}

/**
 * One of the documents of a project read from a repository, rendered: the file lies in the
 * repository, which the project's record names, and is checked against it as another project's is
 * against the hub. A figure beside it is addressed under the repository's Files root.
 */
function renderRepositoryDoc(
    into: Scope,
    repository: { root: string; dir: string },
    name: string,
    held: string
): Response {
    const path = join(repository.dir, name);
    if (escapes(path, repository.dir)) {
        return json(
            { error: 'the document is not inside the repository' },
            { status: 404, headers: NO_STORE }
        );
    }
    const base = { root: repository.root, folder: dirname(name) };
    const space = { root: repository.root, dir: repository.dir };
    return answer(inSpace(into.config, into.engine, space), path, held, (text) =>
        renderMarkdown(text, base)
    );
}

/**
 * One document of one project, rendered. Every refusal is a 404 naming what was wrong: a name this
 * route does not serve, an id the reader does not know, a path that would leave the hub, and a file
 * that is not there or whose frontmatter does not parse.
 */
export function renderDoc(into: DocTarget, id: string, name: string, held = ''): Response {
    const named = splitHubId(
        id,
        hubsOf(into).map((one) => one.key)
    );
    const owner = within(into, named.root);
    if (owner === null) {
        return json({ error: `no project with the id ${id}` }, { status: 404, headers: NO_STORE });
    }
    if (!markdownDocs(owner, named.id).includes(name)) {
        return json(
            { error: `not a document this route serves: ${name}` },
            { status: 404, headers: NO_STORE }
        );
    }
    const repository = owner.project?.(named.id)?.workspaceFolder;
    if (repository !== undefined) return renderRepositoryDoc(owner, repository, name, held);
    const folder = folderOf(owner, named.id);
    if (folder === null)
        return json({ error: `no project with the id ${id}` }, { status: 404, headers: NO_STORE });

    const path = join(owner.hub, folder, name);
    if (escapes(path, owner.hub))
        return json(
            { error: 'the document is not inside the hub' },
            { status: 404, headers: NO_STORE }
        );

    // The document is read in the workspace folder holding the hub, so its path, its figures and
    // its links are that folder's, as the Files view names them.
    const space = spaceOf(into, owner.hub);
    if (space === null)
        return json(
            { error: 'the hub lies in no folder of the workspace' },
            { status: 404, headers: NO_STORE }
        );
    const base = { root: space.root, folder: dirname(spacePath(space.dir, path) ?? name) };
    return answer(inSpace(owner.config, owner.engine, space), path, held, (text) =>
        renderMarkdown(text, base)
    );
}

/** The folder a document of a folder is read in: the folder named, else the primary hub's. */
function namedSpace(target: DocTarget, root: string): Space | string {
    const text = target.config.text;
    if (root !== '') {
        const named = target.folders.find((one) => one.key === root);
        if (named === undefined) return words(text, 'server.workspace.no_folder_doc', root);
        return { root: named.key, dir: named.dir };
    }
    const primary = target.primary === null ? null : spaceOf(target, target.primary.dir);
    return primary ?? words(text, 'server.workspace.no_primary_doc');
}

/**
 * One Markdown document of a folder of the workspace, named by the folder's name and a path inside
 * it: the documents the `docs:` list of config/defaults/layout.yml lists in the view catalogue and
 * the Markdown files of the folder an entry's page shows (views/boards/entry/Entry.svelte). With no
 * folder named the folder is the one holding the primary hub. Only a Markdown file is served,
 * since nothing else renders, and the joined path is checked against the folder again before the
 * file is opened, so a path climbing out of it is a 404 and nothing is opened. The folder's files
 * are already served to this page by api/file under the folder's name; this is the same ground,
 * rendered as prose.
 */
export function renderHubDoc(target: DocTarget, path: string, held = '', root = ''): Response {
    const space = namedSpace(target, root);
    if (typeof space === 'string') {
        return json({ error: space }, { status: 404, headers: NO_STORE });
    }
    if (path === '' || !path.endsWith('.md')) {
        return json(
            { error: `not a document this route serves: ${path}` },
            { status: 404, headers: NO_STORE }
        );
    }
    const full = join(space.dir, path);
    if (escapes(full, space.dir))
        return json(
            { error: 'the document is not inside the folder' },
            { status: 404, headers: NO_STORE }
        );
    const base = { root: space.root, folder: dirname(path) };
    const own = ownScope(target.engine, full);
    return answer(inSpace(target.config, target.engine, space), full, held, (text) =>
        renderMarkdown(text, base, own)
    );
}

/** Whether a path is a file: false for a folder and for a path that cannot be read. */
function isFile(path: string): boolean {
    try {
        return statSync(path).isFile();
    } catch {
        return false;
    }
}

/**
 * What an `engine` request resolves to: the file as the request named it and its real path
 * relative to the engine's real folder, or the refusal, in the route's words. Nothing is opened
 * before every check on the name has passed, and the real path is checked last, for being inside
 * the engine's real folder and for dot and `node_modules` segments, so a link inside the engine
 * folder that leads out of it or into a hidden folder, a folder and a name nothing is at are each
 * refused with their own reason.
 */
function engineFile(
    engine: string,
    path: string
): { error: string } | { file: string; at: string } {
    if (path === '') return { error: 'no engine document named' };
    if (!path.endsWith('.md')) return { error: `not a Markdown file: ${path}` };
    if (isAbsolute(path)) {
        return { error: `an absolute path is not inside the engine folder: ${path}` };
    }
    const file = resolve(engine, path);
    if (!inside(file, engine)) return { error: `the path leaves the engine folder: ${path}` };
    if (hasHiddenSegment(slashed(relative(resolve(engine), file)))) {
        return { error: `the path has a node_modules or dot segment: ${path}` };
    }
    const real = realPath(file);
    if (real === null) return { error: `no file at ${path} in the engine folder` };
    const folder = realPath(engine) ?? resolve(engine);
    if (!inside(real, folder)) return { error: `${path} is a link that leaves the engine folder` };
    const at = slashed(relative(folder, real));
    if (hasHiddenSegment(at)) {
        return { error: `the path has a node_modules or dot segment: ${path}` };
    }
    if (!isFile(real)) return { error: `${path} is a folder, not a Markdown file` };
    return { file, at };
}

/**
 * One Markdown document of Oculus's own, named by a path relative to the engine folder: the
 * guides under `docs/`, README.md and docs/HELP.md. It is served wherever the engine folder
 * sits, so the Help page's guide and a link between the engine's documents open on a hub that does
 * not hold them. Only a `.md` file whose real path lies inside the engine's real folder is
 * served, outside `node_modules` and any dot folder, by its name and by its real path, so a link
 * inside the folder that leads out of it or into such a folder is a 404 and nothing outside the
 * folder is opened. A figure beside the document is addressed through the root of the workspace
 * folder that holds the engine folder, and kept as written when none does.
 */
function renderEngineDoc(into: DocTarget, path: string, held = ''): Response {
    const found = engineFile(into.engine, path);
    if ('error' in found) {
        return json({ error: found.error }, { status: 404, headers: NO_STORE });
    }
    const ctx = inEngine(into);
    const base =
        ctx.place.root === ''
            ? null
            : { root: ctx.place.root, folder: join(ctx.place.at, dirname(found.at)) };
    const own = ownScope(into.engine, found.file);
    return answer(ctx, found.file, held, (text) => renderMarkdown(text, base, own), found.at);
}

/**
 * The manual's name in the engine directory: Oculus's own manual. An answer names
 * it as the manual, and the page opens the Help view for a link that resolves to it.
 */
export const MANUAL = 'docs/HELP.md';

/**
 * The manual, read from the engine directory. Its name is a constant that the request does not
 * name, so the manual reaches the page whether or not a folder of the workspace holds Oculus's
 * folder. It is drawn as prose alone and answered in the engine's space.
 */
export function renderManual(into: DocTarget, held = ''): Response {
    return answer(
        inEngine(into),
        join(into.engine, MANUAL),
        held,
        (text) => renderMarkdown(text, null),
        MANUAL
    );
}

/**
 * The whole endpoint: the document the request names. A request carries one of four things, and the
 * first of these that it holds is the one answered: `manual`, which is the engine's own
 * docs/HELP.md and takes no path; `engine`, a Markdown file of the engine folder by its path in it;
 * a path of a folder of the workspace (`path`, with the `root` that names the folder); or a project
 * and one of that project's document names.
 */
export function handleDocs(request: Request, into: DocTarget): Response {
    const url = new URL(request.url);
    const held = request.headers.get('if-none-match') ?? '';
    if (url.searchParams.has(MANUAL_PARAM)) return renderManual(into, held);
    const engine = url.searchParams.get(ENGINE_PARAM);
    if (engine !== null) return renderEngineDoc(into, engine, held);
    const path = url.searchParams.get('path');
    if (path !== null) return renderHubDoc(into, path, held, url.searchParams.get('root') ?? '');
    return renderDoc(
        into,
        url.searchParams.get('project') ?? '',
        url.searchParams.get('name') ?? '',
        held
    );
}
