// Layer 2, server. The one POST handler of Live HPC's Files section (G169): it refuses a request
// without the page's token (G1), and one naming a root that is no cluster's folder or a cluster
// that is not of `slurm.resource`, before any ssh runs; every other request is one run of one
// remote command (remote.ts) on that cluster's connection. A path is taken as the page sends it
// and reaches the command through `quoted` alone, so the section reaches any folder the cluster
// account can read, and nothing on this machine.
//
// `list` lists the folders unfolded at once in one run, those of every root of the cluster the
// request names together, each folder's entries or the remote's words for why not. `read` answers a
// file's bytes as they are, at most the editor's text limit and one byte, so the page tells a
// capped or binary file as it tells a local one. `write` writes the editor's text into the file the
// name resolves to, keeping its mode, refused `changed` (409, as the source route refuses a changed
// local file) when the file's hash on the cluster is not the one the tab read; no history copy is
// made of a cluster file. `make`, `place` (a move, a rename or a copy), `delete` (for good) and
// `upload` (a file of the Mac, in base64) answer in the write route's shape. A failed run answers
// its stderr as the error, so the page says the remote's own words (no connection, a full quota).
// `terminal` runs nothing: it answers the ssh command line a shell of the page runs to log in on
// the cluster in a folder, so the cluster's login options stay on this server.

import { json } from '@sveltejs/kit';
import { TEXT_LIMIT } from '../../../../data/file-ops.ts';
import { clusterOfRoot, clusterPath } from '../../../../data/helpers/files/address.ts';
import { isMap } from '../../../../data/helpers/guards.ts';
import { gatedBody } from '../../../core/auth.ts';
import { hashOf } from '../../../core/files/file-bytes.ts';
import type { ConnectionFound } from '../clusters/connections.ts';
import { sshArgs, type RunResult, type Runner } from '../ssh.ts';
import {
    CHANGED_CODE,
    EXISTS_CODE,
    deleteCommand,
    listCommand,
    makeCommand,
    parseList,
    placeCommand,
    readCommand,
    terminalLine,
    uploadCommand,
    writeCommand
} from './remote.ts';

/** What the handler is handed: the token, a cluster's connection by key, and the ssh runner. */
export type HpcFilesTarget = {
    token: string;
    connection: (resource: string) => ConnectionFound;
    ssh: Runner;
};

/** How long one run of the section may take before it is ended. */
const FILES_TIMEOUT_MS = 30_000;

const bad = (): Response => json({ ok: false, error: 'bad body' }, { status: 400 });

/** The strings of a list field, or null when it is no list of strings. */
function strings(value: unknown): string[] | null {
    return Array.isArray(value) && value.every((one) => typeof one === 'string') ? value : null;
}

/**
 * The cluster paths of a list request's folders, each `{ root, path }` under a root of `cluster`
 * (its home tree or a folder opened by Go to folder), or null when one is anything else.
 */
function foldersOf(value: unknown, cluster: string): string[] | null {
    if (!Array.isArray(value)) return null;
    const paths: string[] = [];
    for (const one of value) {
        if (!isMap(one) || typeof one.root !== 'string' || typeof one.path !== 'string') {
            return null;
        }
        const own = clusterOfRoot(one.root);
        if (own?.cluster !== cluster) return null;
        paths.push(clusterPath(own.folder, one.path));
    }
    return paths;
}

/** The remote's words for a failed run: its stderr, else its exit code. */
function failure(stderr: string, code: number): string {
    const said = stderr.trim();
    return said === '' ? `ssh exited ${String(code)}` : said;
}

/** The answer of a run that writes, in the write route's shape. */
function written(result: { stderr: string; code: number }): Response {
    if (result.code === 0) return json({ ok: true });
    if (result.code === EXISTS_CODE) {
        return json({ ok: false, error: 'exists', refused: [{ field: 'path', reason: 'exists' }] });
    }
    return json({ ok: false, error: failure(result.stderr, result.code) });
}

export async function handleHpcFiles(request: Request, target: HpcFilesTarget): Promise<Response> {
    const body = await gatedBody(request, target.token);
    if (body instanceof Response) return body;
    const { op, root } = body;
    if (typeof op !== 'string' || typeof root !== 'string') return bad();
    const place = clusterOfRoot(root);
    if (place === null) return bad();
    const found = target.connection(place.cluster);
    if ('missing' in found) {
        // A read answers as a file that cannot be read, so the editor says why and keeps its text.
        return json(
            { ok: false, error: found.missing, refused: [{ field: 'root', reason: 'cluster' }] },
            { status: op === 'read' ? 404 : 200 }
        );
    }
    const connection = found.connection;
    const at = (path: string): string => clusterPath(place.folder, path);
    /** One run; a run that could not start or ran out of time answers as a failed one. */
    const ssh = async (remote: string, input?: string): Promise<RunResult> => {
        try {
            return await target.ssh(connection, remote, FILES_TIMEOUT_MS, undefined, input);
        } catch (error) {
            const said = error instanceof Error ? error.message : String(error);
            return { stdout: '', stderr: said, code: -1 };
        }
    };

    if (op === 'list') {
        const asked = foldersOf(body.folders, place.cluster);
        if (asked === null || asked.length === 0) return bad();
        const result = await ssh(listCommand(asked));
        const folders = parseList(result.stdout, asked);
        const said = result.code === 0 ? '' : failure(result.stderr, result.code);
        return json({
            ok: true,
            folders: folders.map((one) =>
                'error' in one && one.error === '' ? { error: said } : one
            )
        });
    }
    if (op === 'read') {
        if (typeof body.path !== 'string') return bad();
        const result = await ssh(readCommand(at(body.path), TEXT_LIMIT));
        if (result.code !== 0) {
            return json({ ok: false, error: failure(result.stderr, result.code) }, { status: 404 });
        }
        const bytes = result.bytes ?? Buffer.from(result.stdout, 'utf8');
        return new Response(new Uint8Array(bytes), {
            headers: { 'content-type': 'application/octet-stream', 'x-file-hash': hashOf(bytes) }
        });
    }
    if (op === 'write') {
        const { path, content, base, create } = body;
        if (typeof path !== 'string' || typeof content !== 'string') return bad();
        if (base !== undefined && (typeof base !== 'string' || !/^[0-9a-f]{64}$/.test(base))) {
            return bad();
        }
        const result = await ssh(writeCommand(at(path), base, create === true), content);
        if (result.code === CHANGED_CODE) {
            return json(
                {
                    ok: false,
                    error: 'changed',
                    code: 'changed',
                    refused: [{ field: 'base', reason: 'changed' }]
                },
                { status: 409 }
            );
        }
        if (result.code !== 0) {
            return json({ ok: false, error: failure(result.stderr, result.code) });
        }
        return json({ ok: true, hash: hashOf(Buffer.from(content, 'utf8')) });
    }
    if (op === 'make') {
        if (typeof body.path !== 'string') return bad();
        return written(await ssh(makeCommand(at(body.path), body.folder === true)));
    }
    if (op === 'place') {
        // The item may sit under another folder of the same cluster (the home tree and a folder
        // opened by Go to folder), named by its own root.
        const { from, to, fromRoot } = body;
        if (typeof from !== 'string' || typeof to !== 'string') return bad();
        const source = typeof fromRoot === 'string' ? clusterOfRoot(fromRoot) : place;
        if (source?.cluster !== place.cluster) return bad();
        const remoteFrom = clusterPath(source.folder, from);
        const command = placeCommand(remoteFrom, at(to), body.copy === true, body.replace === true);
        return written(await ssh(command));
    }
    if (op === 'delete') {
        const paths = strings(body.paths);
        if (paths === null || paths.length === 0) return bad();
        return written(await ssh(deleteCommand(paths.map(at))));
    }
    if (op === 'upload') {
        const { path, data } = body;
        if (typeof path !== 'string' || typeof data !== 'string') return bad();
        return written(await ssh(uploadCommand(at(path), body.replace === true), data));
    }
    if (op === 'terminal') {
        // No run: the page's shell runs the line, which logs in on its own.
        if (typeof body.path !== 'string') return bad();
        return json({ ok: true, line: terminalLine(sshArgs(connection), at(body.path)) });
    }
    return bad();
}
