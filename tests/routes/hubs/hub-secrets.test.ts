// Layer 2, route tests. The folder of secrets of every hub of the open workspace (a folder holding
// a hubs record), the folder its `secrets_dir` names, is withheld through every caller of
// `privateFolders` (G3): the page's `isPrivateFile`, the language server relay's, the library
// rules, the folder Fix All plan, the write of `lsp-edit` and `writing-fix`, and the names search.
//
// The hubs `hub` and `lab` are two scratch folders under the system temporary directory, each
// holding a file inside `secrets/` and one outside it, and the roots are those the open workspace
// of a scratch state folder lists, each hub marked with `secrets`, the shipped default of
// `secrets_dir`, as the server marks them (`withSecrets`). One case gives a hub a `secrets_dir` of
// its own and reads it through the hub's settings as the server's wiring does (`secretsOf`). The
// cases of another letter case (`SECRETS`, `Secrets`) run only where the system temporary
// directory's file system folds letter case, the macOS default, since on another file system
// `SECRETS` is a folder of its own name. The roots are given to each caller as that caller takes
// them.
// @module-tag slow: its slowest case takes 1496 ms in a run of its own, and its cases time out
// under the load of a full run.

import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect } from 'vitest';
import { withSecrets } from '../../../src/lib/data/helpers/files/private-folders.ts';
import { configDir, engineDir, loadConfig } from '../../../src/lib/data/sources/config.ts';
import { secretsOf } from '../../../src/lib/data/sources/config/settings/hub-rows.ts';
import { workspacesAnswer } from '../../../src/lib/server/files/fs.ts';
import { openWorkspace } from '../../../src/lib/server/files/workspace/open.ts';
import { workspaceFoldersOf } from '../../../src/lib/server/files/roots.ts';
import { mintToken } from '../../../src/lib/server/core/auth.ts';
import { foldsCase, under } from '../../../src/lib/server/core/paths.ts';
import type { Root } from '../../../src/lib/server/files/workspace/folders.ts';
import { handleSearch } from '../../../src/lib/server/files/search/search-routes.ts';
import { withheldFolders } from '../../../src/lib/server/machine/lsp/library/rules.ts';
import { isPrivateFile as isPrivateForServer } from '../../../src/lib/server/machine/lsp/adapters/yaml/private-file.ts';
import { isPrivateFile as isPrivateForPage } from '../../../src/lib/state/system/config/config-files.ts';
import { it, plantScratch } from '../../fixtures/scratch.ts';
import { pageWorkspaces, plantHub, plantState } from '../../fixtures/hubs/workspace.ts';
import {
    replaceWorld,
    lspEdit,
    lspEditPost,
    lspFile,
    writingFixPost
} from '../replace/replace-fixture.ts';
import { plant, route, settingsOf } from '../../server/machine/runs/lint/lint-fixture.ts';

const TOKEN = mintToken();
const NO_MACHINE = { set: [], defaults: {}, values: {}, hubs: {}, portRefused: null };
const HOST = '127.0.0.1:8791';
const TEXT = 'foo\n';

/** The mark the writing rules fix, so a file holding it is one the plan lists. */
const ELLIPSIS = '\u2026';

/** Whether the scratch folders' file system reads a path in another letter case as the same. */
const FOLDS = foldsCase(tmpdir());

/** The folder of secrets of every hub of these cases: the shipped default of `secrets_dir`. */
const SECRETS = (dir: string): string => join(dir, 'secrets');

/** The notes folder of every hub of these cases: the shipped default of `notes_dir`. */
const NOTES = (dir: string): string => join(dir, '.oculus', 'notes');

/** The roots a state folder's open workspace serves, each hub marked as the server marks it. */
function servedOf(state: string): Root[] {
    const open = openWorkspace(state);
    return withSecrets(open.roots, open.hubs, SECRETS);
}

/**
 * Two hubs, each with a file inside `secrets/` and one outside it, the state folder of an unsaved
 * workspace listing them, and the roots that workspace serves.
 */
function hubs(): { base: string; hub: string; lab: string; roots: Root[]; state: string } {
    const base = realpathSync(
        plantScratch('oculus-hub-secrets-', {
            'hub/open.yml': TEXT,
            'hub/secrets/s.yml': TEXT,
            'lab/open.yml': TEXT,
            'lab/secrets/s.yml': TEXT,
            'lab/secrets/deep/d.yml': TEXT
        })
    );
    const hub = plantHub(join(base, 'hub'));
    const lab = plantHub(join(base, 'lab'));
    const state = plantState([
        { name: 'hub', dir: hub },
        { name: 'lab', dir: lab }
    ]);
    return { base, hub, lab, roots: servedOf(state), state };
}

describe('the secrets folder of a hub', () => {
    it('is private to the page for a file in it and for no other file of the hub', () => {
        const { roots } = hubs();
        const home = '/home/me';
        expect(isPrivateForPage({ root: 'lab', path: 'secrets/s.yml' }, roots, home)).toBe(true);
        expect(isPrivateForPage({ root: 'lab', path: 'secrets/deep/d.yml' }, roots, home)).toBe(
            true
        );
        expect(isPrivateForPage({ root: 'hub', path: 'secrets/s.yml' }, roots, home)).toBe(true);
        expect(isPrivateForPage({ root: 'lab', path: 'open.yml' }, roots, home)).toBe(false);
    });

    it('is no private folder in a folder that holds .oculus/config/ and no .oculus/config.yml', () => {
        const base = realpathSync(
            plantScratch('oculus-hub-secrets-plain-', {
                'plain/.oculus/config/sources.yml': '{}\n',
                'plain/secrets/s.yml': TEXT
            })
        );
        const state = plantState([{ name: 'plain', dir: join(base, 'plain') }]);
        const roots = servedOf(state);
        expect(roots.map((one) => one.hubs ?? [])).toEqual([[]]);
        expect(isPrivateForPage({ root: 'plain', path: 'secrets/s.yml' }, roots, '/home/me')).toBe(
            false
        );
    });

    it('is learned by the page from the workspaces answer, which marks the hubs', async () => {
        const { state } = hubs();
        const answer = workspacesAnswer(
            openWorkspace(state),
            engineDir(),
            NO_MACHINE,
            SECRETS,
            NOTES
        );
        const held = (await pageWorkspaces(answer)).folders;
        expect(held.map((one) => [one.key, one.hubs, one.secrets])).toEqual([
            ['hub', [''], ['secrets']],
            ['lab', [''], ['secrets']]
        ]);
        expect(isPrivateForPage({ root: 'lab', path: 'secrets/s.yml' }, held, '/home/me')).toBe(
            true
        );
    });

    it('is private to the language server relay', () => {
        const { hub, lab, roots } = hubs();
        const served = roots.map((one) => ({ ...one, real: one.dir }));
        expect(isPrivateForServer(join(lab, 'secrets', 's.yml'), served)).toBe(true);
        expect(isPrivateForServer(join(lab, 'secrets', 'deep', 'd.yml'), served)).toBe(true);
        expect(isPrivateForServer(join(hub, 'secrets', 's.yml'), served)).toBe(true);
        expect(isPrivateForServer(join(lab, 'open.yml'), served)).toBe(false);
    });

    it.skipIf(!FOLDS)(
        'is private to the relay in another letter case the file system folds',
        () => {
            const { lab, roots } = hubs();
            const served = roots.map((one) => ({ ...one, real: one.dir }));
            expect(existsSync(join(lab, 'SECRETS', 's.yml'))).toBe(true);
            expect(isPrivateForServer(join(lab, 'SECRETS', 's.yml'), served)).toBe(true);
            expect(isPrivateForServer(join(lab, 'Secrets', 'deep', 'd.yml'), served)).toBe(true);
        }
    );

    it('is withheld from the library rules the server builds from the roots of the workspace', () => {
        const { hub, lab, roots } = hubs();
        const withheld = withheldFolders(configDir(engineDir()), roots);
        expect(withheld).toContain(`${hub}/secrets`);
        expect(withheld).toContain(`${lab}/secrets`);
        expect(withheld).toContain(configDir(engineDir()));
        expect(under(join(lab, 'secrets', 'deep', 'd.yml'), withheld)).toBe(true);
        expect(under(join(lab, 'open.yml'), withheld)).toBe(false);
        expect(withheld).toContain(`${homedir()}/.oculus`);
    });

    it('is the folder a hub settings secrets_dir names, read through the hub settings (G3)', async () => {
        const base = realpathSync(
            plantScratch('oculus-hub-secrets-named-', {
                'lab/vault/v.yml': TEXT,
                'lab/secrets/s.yml': TEXT,
                'hub/secrets/s.yml': TEXT
            })
        );
        const lab = plantHub(join(base, 'lab'), 'secrets_dir: { root: lab, path: vault }\n');
        const hub = plantHub(join(base, 'hub'), "secrets_dir: ''\n");
        const state = plantState([
            { name: 'lab', dir: lab },
            { name: 'hub', dir: hub }
        ]);
        const read = secretsOf(
            (dir) => loadConfig(engineDir(), { hub: dir }),
            () => workspaceFoldersOf(openWorkspace(state))
        );
        expect([read(lab), read(hub)]).toEqual([join(lab, 'vault'), '']);
        const opened = openWorkspace(state);
        const roots = withSecrets(opened.roots, opened.hubs, read);
        const withheld = withheldFolders(configDir(engineDir()), roots);
        expect(withheld).toContain(`${lab}/vault`);
        expect(under(join(lab, 'secrets', 's.yml'), withheld)).toBe(false);
        expect(under(join(hub, 'secrets', 's.yml'), withheld)).toBe(false);
        const served = roots.map((one) => ({ ...one, real: one.dir }));
        expect(isPrivateForServer(join(lab, 'vault', 'v.yml'), served)).toBe(true);
        expect(isPrivateForServer(join(lab, 'secrets', 's.yml'), served)).toBe(false);
        const answer = workspacesAnswer(openWorkspace(state), engineDir(), NO_MACHINE, read, NOTES);
        const held = (await pageWorkspaces(answer)).folders;
        expect(isPrivateForPage({ root: 'lab', path: 'vault/v.yml' }, held, '/home/me')).toBe(true);
        expect(isPrivateForPage({ root: 'lab', path: 'secrets/s.yml' }, held, '/home/me')).toBe(
            false
        );
        expect(isPrivateForPage({ root: 'hub', path: 'secrets/s.yml' }, held, '/home/me')).toBe(
            false
        );
    });

    it('is refused as a start folder of the folder Fix All plan', async () => {
        const { roots, lab } = hubs();
        plant(join(lab, 'secrets', 'note.md'), `x${ELLIPSIS}\n`);
        plant(join(lab, 'open.md'), `x${ELLIPSIS}\n`);
        const lint = route(
            () => roots,
            () => settingsOf()
        );
        for (const path of ['secrets', 'secrets/deep']) {
            const answer = await lint.post({ action: 'folder', root: 'lab', path });
            expect({ path, body: answer.body }).toEqual({
                path,
                body: { ok: false, reason: 'The writing rules do not read a private folder' }
            });
        }
        const open = await lint.post({ action: 'folder', root: 'lab', path: '' });
        const listed = (open.body as { files?: { path: string }[] }).files ?? [];
        expect(listed.map((one) => one.path)).toEqual(['open.md']);
    });

    it('is refused as outside by an lsp-edit and a writing-fix, which write nothing', async () => {
        const w = replaceWorld({ 'plain.yml': TEXT });
        const { lab, roots } = hubs();
        const world = { ...w, ops: { ...w.ops, roots: [...w.ops.roots, roots[1]] } };
        const edits = [lspEdit([0, 0], [0, 3], 'bar')];
        const files = [
            lspFile('plain.yml', TEXT, edits),
            lspFile('secrets/s.yml', TEXT, edits, 'lab')
        ];
        for (const post of [lspEditPost, writingFixPost]) {
            expect(await post(world, files), post.name).toEqual({
                status: 400,
                body: { ok: false, error: 'outside', done: [], failed: 'lab/secrets/s.yml' }
            });
        }
        const bytes = (path: string): string => readFileSync(path, 'utf8');
        expect(bytes(join(lab, 'secrets', 's.yml'))).toBe(TEXT);
        expect(bytes(join(w.hub, 'plain.yml'))).toBe(TEXT);
    });

    it.skipIf(!FOLDS)(
        'is withheld in any letter case from the names a search lists and from the page (G3)',
        async () => {
            const base = realpathSync(
                plantScratch('oculus-hub-secrets-case-', {
                    'hub/open.yml': TEXT,
                    'hub/SECRETS/h.yml': TEXT,
                    'lab/open.yml': TEXT,
                    'lab/Secrets/x.yml': TEXT,
                    'lab/Secrets/deep/d.yml': TEXT
                })
            );
            const hub = plantHub(join(base, 'hub'));
            const lab = plantHub(join(base, 'lab'));
            expect(existsSync(join(lab, 'secrets', 'x.yml'))).toBe(true);
            const state = plantState([
                { name: 'hub', dir: hub },
                { name: 'lab', dir: lab }
            ]);
            const roots = servedOf(state);
            const listed = async (root: string): Promise<string[]> => {
                const response = await handleSearch(
                    new Request(`http://${HOST}/api/search?list=names&root=${root}`, {
                        headers: {
                            host: HOST,
                            origin: `http://${HOST}`,
                            'sec-fetch-site': 'same-origin',
                            'x-oculus-token': TOKEN
                        }
                    }),
                    TOKEN,
                    {
                        roots,
                        cap: 500,
                        maxNames: 100,
                        timeout: 10000,
                        skipFolders: [],
                        now: () => 0
                    }
                );
                expect(response.status).toBe(200);
                const answer = (await response.json()) as { roots: { paths: string[] }[] };
                return answer.roots.flatMap((one) => one.paths).sort();
            };
            const names = ['.oculus/config.yml', '.oculus/project.yml', 'open.yml'];
            expect(await listed('lab')).toEqual(names);
            expect(await listed('hub')).toEqual(names);

            const answer = workspacesAnswer(
                openWorkspace(state),
                engineDir(),
                NO_MACHINE,
                SECRETS,
                NOTES
            );
            const held = (await pageWorkspaces(answer)).folders;
            expect(held.map((one) => one.folds)).toEqual([true, true]);
            expect(isPrivateForPage({ root: 'lab', path: 'Secrets/x.yml' }, held, '/home/me')).toBe(
                true
            );
            expect(
                isPrivateForPage({ root: 'lab', path: 'secrets/deep/d.yml' }, held, '/home/me')
            ).toBe(true);
            expect(isPrivateForPage({ root: 'hub', path: 'secrets/h.yml' }, held, '/home/me')).toBe(
                true
            );
            expect(isPrivateForPage({ root: 'lab', path: 'open.yml' }, held, '/home/me')).toBe(
                false
            );
        }
    );

    it('is left out of the names a search lists for the hub root', async () => {
        const { roots } = hubs();
        const ran: string[][] = [];
        const response = await handleSearch(
            new Request(`http://${HOST}/api/search?list=names&root=lab`, {
                headers: {
                    host: HOST,
                    origin: `http://${HOST}`,
                    'sec-fetch-site': 'same-origin',
                    'x-oculus-token': TOKEN
                }
            }),
            TOKEN,
            {
                roots,
                cap: 500,
                maxNames: 100,
                timeout: 10000,
                skipFolders: [],
                now: () => 0,
                run: (_dir, args) => {
                    ran.push(args);
                    return Promise.resolve({
                        code: 0,
                        stderr: '',
                        timedOut: false,
                        stopped: false
                    });
                }
            }
        );
        expect(response.status).toBe(200);
        expect(ran).toHaveLength(1);
        expect(ran[0]).toContain('!/secrets');
    });
});
