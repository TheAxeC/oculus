// Layer 2, route tests. What the /api/file route serves: one file under one of the configured
// roots. The route itself is a single line handing the request to lib/server/files/files.ts with
// the roots of config/defaults/sources.yml, which is what this calls: serveFile takes the roots to
// look in, a root's key and a path. The editor's file route also serves the `:local` root, a file
// outside every root by its absolute path, which no other root list holds.
//
// Every root here is synthetic, under the system temporary directory, and every path written is
// asserted to be inside it first. What this does NOT cover: the browser painting the document in
// its iframe, and the roots read from the machine's own config/defaults/sources.yml, which
// tests/checks/config/config.test.ts reads.

import { mkdirSync, realpathSync, symlinkSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { join, resolve, sep } from 'node:path';
import { describe, expect } from 'vitest';
import { serveFile } from '../../../src/lib/server/files/files.ts';
import type { Root } from '../../../src/lib/server/files/files.ts';
import { handleLocate, withLocalRoot } from '../../../src/lib/server/files/source/local-root.ts';
import { TOKEN_HEADER } from '../../../src/lib/server/core/auth.ts';
import { LOCAL_ROOT } from '../../../src/lib/data/helpers/files/address.ts';
import { it, scratchDir } from '../../fixtures/scratch.ts';

const PAGE = '<!doctype html><title>manual</title><link rel=stylesheet href=css/manual.css>\n';

const SHEET = 'body { margin: 0; }\n';

/** A directory under the temporary directory, with a file written at each of the paths named. */
function folder(files: Record<string, string>): string {
    const dir = scratchDir('oculus-file-');
    for (const [name, body] of Object.entries(files)) {
        const full = join(dir, name);
        expect(resolve(full).startsWith(resolve(dir) + sep)).toBe(true);
        mkdirSync(join(full, '..'), { recursive: true });
        writeFileSync(full, body);
    }
    return dir;
}

/** One root holding a manual and its stylesheet, under `docs/user`. */
function manual(): Root[] {
    return [
        {
            key: 'docs',
            dir: folder({
                'docs/user/manual.html': PAGE,
                'docs/user/css/manual.css': SHEET
            })
        }
    ];
}

/** The roots the editor's file route serves: a manual's root and the `:local` root. */
function withLocal(): Root[] {
    return withLocalRoot(manual());
}

/** A folder outside every root holding a note, a folder and a link loop; its real path. */
function outside(): string {
    const dir = realpathSync(folder({ 'notes.md': 'note\n', 'sub/kept.md': 'kept\n' }));
    symlinkSync(join(dir, 'loop-b'), join(dir, 'loop-a'));
    symlinkSync(join(dir, 'loop-a'), join(dir, 'loop-b'));
    return dir;
}

describe('serving a file under a root', () => {
    it.each([
        ['a path that climbs out of the root', manual, 'docs', '../../etc/passwd'],
        ['the :local root on a route that does not serve it', manual, LOCAL_ROOT, '/etc/hosts']
    ])('has nothing for %s', (_row, roots, key, path) => {
        expect(serveFile(roots(), key, path).status).toBe(404);
    });

    it.each([
        ['a folder', 'sub', 'is_folder'],
        ['a missing path', 'gone.md', 'missing'],
        ['a path through a link loop', 'loop-a', 'link_loop']
    ])('has nothing for %s under the :local root, and says %s (G2)', async (_row, name, word) => {
        const response = serveFile(withLocal(), LOCAL_ROOT, join(outside(), name));
        expect(response.status).toBe(404);
        expect(await response.json()).toEqual({ error: word });
    });

    it('has nothing for a socket under the :local root, and says not_a_file (G2)', async () => {
        const path = join(outside(), 's.sock');
        const server = createServer();
        await new Promise<void>((done) => server.listen(path, done));
        try {
            const response = serveFile(withLocal(), LOCAL_ROOT, path);
            expect(response.status).toBe(404);
            expect(await response.json()).toEqual({ error: 'not_a_file' });
        } finally {
            await new Promise((done) => server.close(done));
        }
    });

    it('answers a missing path under a workspace root with no body', async () => {
        const response = serveFile(withLocal(), 'docs', 'docs/user/gone.html');
        expect(response.status).toBe(404);
        expect(await response.text()).toBe('');
    });

    it('serves a file outside every root by its absolute path under the :local root', async () => {
        const response = serveFile(withLocal(), LOCAL_ROOT, join(outside(), 'notes.md'));
        expect(response.status).toBe(200);
        expect(await response.text()).toBe('note\n');
    });
});

describe('POST /api/locate', () => {
    it('answers every one of 20 paths in one request, in the order asked', async () => {
        const dir = outside();
        const paths = Array.from({ length: 20 }, (_, at) => join(dir, `gone-${String(at)}.md`));
        paths[3] = join(dir, 'notes.md');
        const request = new Request('http://127.0.0.1/api/locate', {
            method: 'POST',
            headers: { 'content-type': 'application/json', [TOKEN_HEADER]: 'token' },
            body: JSON.stringify({ paths })
        });
        const response = await handleLocate(
            request,
            'token',
            () => ({}),
            withLocal(),
            () => Promise.resolve(null)
        );
        expect(response.status).toBe(200);
        const { places } = (await response.json()) as { places: unknown[] };
        expect(places).toHaveLength(20);
        expect(places[3]).toEqual({ root: LOCAL_ROOT, path: join(dir, 'notes.md') });
        expect(places[0]).toEqual({ error: 'missing' });
    });
});

describe('answers a file of an apps folder as plain text with nosniff', () => {
    /** A root holding an app's page, an ordinary page, a sibling folder and a link to the apps. */
    function world(): { roots: Root[]; folders: string[] } {
        const dir = folder({
            '.oculus/apps/notes/index.html': PAGE,
            '.oculus/apps-old/index.html': PAGE,
            'docs/manual.html': PAGE
        });
        symlinkSync(join(dir, '.oculus', 'apps'), join(dir, 'alias'));
        return {
            roots: [{ key: 'hub', dir }],
            folders: [realpathSync(join(dir, '.oculus', 'apps'))]
        };
    }

    it.each([
        [
            'a page of an app',
            '.oculus/apps/notes/index.html',
            'text/plain; charset=utf-8',
            'nosniff'
        ],
        [
            'a page of an app reached through a link to the apps folder',
            'alias/notes/index.html',
            'text/plain; charset=utf-8',
            'nosniff'
        ],
        ['a page outside every apps folder', 'docs/manual.html', 'text/html; charset=utf-8', null],
        [
            'a page of a folder named like the apps folder',
            '.oculus/apps-old/index.html',
            'text/html; charset=utf-8',
            null
        ]
    ])('%s, with the type %s', async (_row, path, type, sniff) => {
        const { roots, folders } = world();
        const response = serveFile(roots, 'hub', path, folders);
        expect(response.status).toBe(200);
        expect(response.headers.get('content-type')).toBe(type);
        expect(response.headers.get('x-content-type-options')).toBe(sniff);
        expect(await response.text()).not.toBe('');
    });
});
