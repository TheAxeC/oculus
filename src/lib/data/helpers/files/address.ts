// Layer 1, data. The address /api/file answers a file at: `/api/file/<root>/<path>`, each segment
// escaped on its own so a space or a hash in a name survives and the separators stay separators.
// Every reader of a served file's bytes builds the address here, the page's reads and downloads,
// the editor's picture addresses and the figure a Present slide draws, so the escaping is one rule.
// The name of the socket channel that says when a served file changes on disk is built and read
// here too, since the page names it and the server reads the name back, and so are the special
// roots: `:oculus`, `:local` and a cluster's folder (`:hpc:<cluster>:<folder>`), which the cluster
// route serves over ssh. It imports nothing from node, so the page and the server both reach it.

/**
 * The name oculus's own `config/` folder is read under by the Settings view. A folder of a
 * workspace is named by letters, digits, `.`, `_` and `-`, so no workspace folder can carry this
 * name, and it is answered at `/api/oculus-config` alone, a read-only route over that folder.
 */
export const OCULUS_CONFIG_ROOT = ':oculus';

/**
 * The name a file outside every folder of the open workspace is read and written under, with its
 * absolute path as its path: a file a terminal's output or Open File... names. No workspace folder
 * can carry it either. Only the file route, the source route and the `source:` channel serve it
 * (server/files/source/local-root.ts); every other route refuses it as a root it does not serve.
 */
export const LOCAL_ROOT = ':local';

/**
 * How the name of a folder of a cluster starts, as Live HPC's Files section lists and the editor
 * opens it: `:hpc:<cluster>:<folder>`, the cluster's key of `slurm.resource` and the folder on the
 * cluster the tree is rooted at, empty for the cluster account's home, with a row's path under it.
 * No workspace folder can carry it either. Only the cluster route serves it (`/api/hpc/files`,
 * server/machine/hpc/files/), over the cluster's ssh, never the file or source routes.
 */
const CLUSTER_ROOT = ':hpc:';

/** The address of the cluster route, which every read and write of a cluster's file is sent to. */
export const CLUSTER_FILES_PATH = '/api/hpc/files';

/**
 * The name a cluster's folder is read under: its cluster's key, then the folder, empty for home,
 * escaped as an address segment, since a root's name holds no `/` (a draft's file is its root's
 * name, a `/` and the path).
 */
export function clusterRoot(cluster: string, folder: string): string {
    return `${CLUSTER_ROOT}${cluster}:${encodeURIComponent(folder)}`;
}

/**
 * The cluster and the folder a root names, or null for a root that is no cluster's. A cluster's key
 * holds no colon, so the folder is everything after the first colon past the prefix.
 */
export function clusterOfRoot(root: string): { cluster: string; folder: string } | null {
    if (!root.startsWith(CLUSTER_ROOT)) return null;
    const rest = root.slice(CLUSTER_ROOT.length);
    const at = rest.indexOf(':');
    if (at <= 0) return null;
    try {
        return { cluster: rest.slice(0, at), folder: decodeURIComponent(rest.slice(at + 1)) };
    } catch {
        return null;
    }
}

/**
 * The path on the cluster a row of a cluster's tree stands at: under the folder the tree is rooted
 * at, or, under the home tree, the path as it is, which the remote shell reads from the account's
 * home; the tree's own folder is `.` at home.
 */
export function clusterPath(folder: string, path: string): string {
    const under = path.replace(/^\/+|\/+$/g, '');
    if (folder === '') return under === '' ? '.' : under;
    if (under === '') return folder;
    return `${folder.replace(/\/+$/, '')}/${under}`;
}

/** The address of the read-only route over oculus's own `config/` folder. */
const OCULUS_CONFIG_PATH = '/api/oculus-config';

/** A path as address segments, each escaped on its own; empty and `.` segments are dropped. */
function segmentsOf(path: string): string {
    return path
        .split('/')
        .filter((part) => part !== '' && part !== '.')
        .map((part) => encodeURIComponent(part))
        .join('/');
}

/**
 * The header the file route says a served file's size in bytes, which the file view reports for a
 * file it does not draw (server/files/files.ts, state/sources/fs-parts/kinds.ts).
 */
export const FILE_SIZE_HEADER = 'x-file-size';

/**
 * The address one file's bytes are read at. A version above zero rides on the query, which makes a
 * rewritten file a new browser address. A file of oculus's own `config/` folder is read at the
 * read-only route over that folder.
 */
export function fileBytesUrl(root: string, path: string, version = 0): string {
    const at =
        root === OCULUS_CONFIG_ROOT
            ? `${OCULUS_CONFIG_PATH}/${segmentsOf(path)}`
            : `/api/file/${encodeURIComponent(root)}/${segmentsOf(path)}`;
    return version > 0 ? `${at}?v=${version}` : at;
}

/**
 * A source the browser resolves itself: a scheme, an address of another host, a path, a fragment.
 */
const OWN_ADDRESS = /^(?:[a-z][a-z0-9+.-]*:|\/\/|\/|#)/i;

/**
 * The address a relative image source of the document `path` under `root` is read at: the source
 * resolved against the document's own folder, as the document route resolves a figure. Null for a
 * source the browser resolves itself and for one that climbs out of the root, which the file route
 * would not serve; such a source is drawn as the document wrote it.
 */
export function figureUrl(root: string, path: string, source: string): string | null {
    if (OWN_ADDRESS.test(source)) return null;
    let written = source;
    try {
        written = decodeURIComponent(source);
    } catch {
        // A source that is not escaped text is read as it is written.
    }
    const parts = path.split('/').filter((part) => part !== '');
    parts.pop();
    for (const part of written.split('/')) {
        if (part === '' || part === '.') continue;
        if (part !== '..') parts.push(part);
        else if (parts.pop() === undefined) return null;
    }
    return parts.length === 0 ? null : fileBytesUrl(root, parts.join('/'));
}

/** What the name of a channel that follows one open file starts with. */
export const SOURCE_PREFIX = 'source:';

/** The channel that publishes the hash of one file whenever it changes: `source:<root>/<path>`. */
export function sourceChannel(root: string, path: string): string {
    return `${SOURCE_PREFIX}${root}/${path}`;
}

/**
 * The root key and the path a channel name carries, or null for a name that is not a source channel
 * or has an empty root key or an empty path.
 */
export function parseSourceChannel(channel: string): { root: string; path: string } | null {
    if (!channel.startsWith(SOURCE_PREFIX)) return null;
    const rest = channel.slice(SOURCE_PREFIX.length);
    const at = rest.indexOf('/');
    if (at <= 0 || at === rest.length - 1) return null;
    return { root: rest.slice(0, at), path: rest.slice(at + 1) };
}
