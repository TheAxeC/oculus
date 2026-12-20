// Layer 2, route tests. POST /api/latex: the formatting of a text, and the program a texdoc
// request runs. GET /api/latex of a project: the folder of a project of a hub nested in a
// workspace folder. The hub and the roots are synthetic folders under the system temporary directory
// and the snapshot is the case's own, so nothing of the real hub is read and nothing at all is
// written outside it.
//
// Every refusal is a word (data/prose/latex.ts and data/file-ops.ts), never a sentence.

import { mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect } from 'vitest';
import {
    handleLatex,
    handleLatexPost,
    type LatexTarget
} from '../../../src/lib/server/content/latex/endpoint.ts';
import { manuscriptFolder, type Formatter } from '../../../src/lib/data/prose/latex.ts';
import { portfolioConfigFrom } from '../../../src/lib/data/index.ts';
import { hubPlaces } from '../../../src/lib/data/sources/documents/places.ts';
import { engineDir, loadConfig } from '../../../src/lib/data/sources/config.ts';
import {
    latexBuild,
    type LatexFormatting
} from '../../../src/lib/data/sources/config/settings/writing/latex.ts';
import { it, scratchDir, test } from '../../fixtures/scratch.ts';
import { TEXT } from '../../server/text.ts';

const HOST = '127.0.0.1:8791';
const TOKEN = 'token-of-the-case';

// The synthetic hub, made before the file's first case, so a run that skips every case makes none.
let HUB = '';

const FOLDER = 'projects/manuscripts/alpha';
const OUTLINED = 'projects/manuscripts/gamma';

/** The formatter setting a case runs under: one formatter, each program found on PATH. */
function formatting(formatter: Formatter, paths: Partial<LatexFormatting['paths']> = {}) {
    return (): LatexFormatting => ({
        formatter,
        paths: { latexindent: '', 'tex-fmt': '', badness: '', ...paths }
    });
}

/** A bin folder of the case's own, which is the whole of the PATH its programs are found on. */
function newBin(): string {
    return realpathSync(scratchDir('oculus-latex-bin-'));
}

/** oculus's own places, which every project of the case keeps. */
const PLACES = (() => {
    const config = loadConfig(engineDir()).config;
    const { docs, ...folders } = hubPlaces(portfolioConfigFrom(config).layout, config);
    return { ...folders, docs: [...docs] };
})();

const TARGET: LatexTarget = {
    project: (id) => {
        if (id === 'hub:alpha') return { folder: FOLDER, root: 'hub', places: PLACES };
        return id === 'hub:gamma' ? { folder: OUTLINED, root: 'hub', places: PLACES } : null;
    },
    roots: () => [
        { key: 'hub', dir: HUB, hubs: [''] },
        { key: 'docs', dir: join(HUB, 'docs') }
    ],
    hubs: () => [{ name: 'hub', dir: HUB, root: 'hub', path: '' }],
    text: () => TEXT,
    formatting: formatting('tex-fmt'),
    building: () => latexBuild(loadConfig(engineDir()).config)
};

/** The target with a bin folder as the whole of the PATH, and a time limit when given. */
function withTools(bin: string, timeoutMs = 20000): LatexTarget {
    return { ...TARGET, tools: { env: { PATH: `${bin}:/usr/bin:/bin` }, timeoutMs } };
}

test.beforeAll(() => {
    HUB = realpathSync(scratchDir('oculus-latex-route-'));
});

async function answer(response: Response): Promise<Record<string, unknown>> {
    return (await response.json()) as Record<string, unknown>;
}

describe('POST /api/latex format', () => {
    function post(body: unknown, token = TOKEN): Request {
        return new Request(`http://${HOST}/api/latex`, {
            method: 'POST',
            headers: { host: HOST, 'x-oculus-token': token, 'content-type': 'application/json' },
            body: JSON.stringify(body)
        });
    }

    it('refuses a request without the write token and a body that is no format request', async () => {
        const bin = newBin();
        const stale = await handleLatexPost(
            post({ action: 'format', text: 'a' }, 'stale'),
            TOKEN,
            withTools(bin)
        );
        const wrong = await handleLatexPost(post({ action: 'other' }), TOKEN, withTools(bin));

        expect(stale.status).toBe(403);
        expect(wrong.status).toBe(400);
        expect((await answer(wrong)).error).toBe('not-an-action');
    });

    it('runs texdoc at the path latex.texdoc_path names, and texdoc on PATH when it is empty (G13)', async () => {
        const bin = newBin();
        const elsewhere = newBin();
        const said = join(elsewhere, 'said');
        const script = (word: string) => `#!/bin/sh\nprintf '${word} %s\\n' "$*" >> '${said}'\n`;
        writeFileSync(join(bin, 'texdoc'), script('path'), { mode: 0o755 });
        writeFileSync(join(elsewhere, 'my-texdoc'), script('set'), { mode: 0o755 });
        const at = (texdocPath: string): LatexTarget => ({
            ...withTools(bin),
            building: () => ({ ...latexBuild(loadConfig(engineDir()).config), texdocPath })
        });
        const body = { action: 'texdoc', name: 'amsmath' };
        const set = await handleLatexPost(post(body), TOKEN, at(join(elsewhere, 'my-texdoc')));
        const empty = await handleLatexPost(post(body), TOKEN, at(''));

        expect([set.status, empty.status]).toEqual([200, 200]);
        expect(readFileSync(said, 'utf8')).toBe('set -I amsmath\npath -I amsmath\n');
    });
});

describe('GET /api/latex of a project', () => {
    it('finds the folder of a project of a hub nested in a workspace folder under another name by the hub key, and answers it under that workspace folder', async () => {
        const ws = realpathSync(scratchDir('oculus-latex-nested-'));
        const hub = join(ws, 'hubs', 'main');
        const manuscript = manuscriptFolder(PLACES.docs) ?? '';
        mkdirSync(join(hub, FOLDER, manuscript), { recursive: true });
        const target: LatexTarget = {
            ...TARGET,
            project: (id) =>
                id === 'main:alpha' ? { folder: FOLDER, root: 'main', places: PLACES } : null,
            roots: () => [{ key: 'ws', dir: ws }],
            hubs: () => [{ name: 'main', dir: hub, root: 'ws', path: 'hubs/main' }]
        };
        const response = await handleLatex(
            new Request(`http://${HOST}/api/latex?id=main:alpha`, { headers: { host: HOST } }),
            target
        );

        expect(response.status).toBe(200);
        expect(await answer(response)).toMatchObject({
            root: 'ws',
            folder: `hubs/main/${FOLDER}`,
            manuscript,
            mains: []
        });
    });
});
