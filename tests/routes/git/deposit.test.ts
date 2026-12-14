// Layer 2, route tests. What the /api/deposit route answers. The route itself is two lines handing
// the request to lib/server/git/deposit/deposit-routes.ts with the token ServerContext minted,
// which is what this calls.
//
// Nothing here runs git or `gh`: the handler takes the operations and the known ids as options, and
// every case hands it a stub the test owns, so no repository is opened and no file is written
// anywhere. What a well-formed request does to a mirror is
// tests/server/git/deposit/deposit.test.ts, and what the two Zenodo actions send is
// tests/routes/git/zenodo.test.ts.
//
// What this does NOT cover: the token reaching the page and Kit putting it on the event.
// @module-tag slow: its cases run past the default timeout under the load of the whole suite.

import { describe, expect } from 'vitest';
import { engineDir, loadConfig } from '../../../src/lib/data/sources/config.ts';
import {
    handleDeposit,
    handleDepositState
} from '../../../src/lib/server/git/deposit/deposit-routes.ts';
import type { DepositOptions } from '../../../src/lib/server/git/deposit/deposit-routes.ts';
import { it } from '../../fixtures/scratch.ts';
import { mintToken } from '../../../src/lib/server/core/auth.ts';
import { contextFixture } from '../../server/root/context-fixture.ts';

const SERVER = contextFixture({ token: mintToken() });
const TOKEN = SERVER.token;
const HOST = '127.0.0.1:8791';
const URL_ = `http://${HOST}/api/deposit`;

/** The one project every case is allowed to name. It is a name: nothing opens it. */
const ID = 'alpha';

/** What ran, so a case can assert that a refusal refused before the operation. */
let ran: { action: string; id: string; fields: Record<string, unknown> }[] = [];

function options(extra: Partial<DepositOptions> = {}): DepositOptions {
    ran = [];
    return {
        deposit: { config: loadConfig(engineDir()).config, credentials: SERVER.credentials },
        idsFor: () => [ID],
        run: (action, id, fields) => {
            ran.push({ action, id, fields });
            return Promise.resolve({ ok: true, output: 'done', error: '' });
        },
        ...extra
    };
}

/** A request as the page makes it, with whatever headers and body a case wants instead. */
function request(body: unknown, headers: Record<string, string> = {}): Request {
    return new Request(URL_, {
        method: 'POST',
        headers: {
            host: HOST,
            origin: `http://${HOST}`,
            'sec-fetch-site': 'same-origin',
            'content-type': 'application/json',
            'x-oculus-token': TOKEN,
            ...headers
        },
        body: typeof body === 'string' ? body : JSON.stringify(body)
    });
}

describe('the deposit endpoint', () => {
    it('refuses a request with no token', async () => {
        const into = options();
        const response = await handleDeposit(
            request({ action: 'stage', id: ID }, { 'x-oculus-token': '' }),
            TOKEN,
            into
        );
        expect(response.status).toBe(403);
        expect(ran).toEqual([]);
    });

    it('refuses a push that the page did not confirm', async () => {
        const into = options();
        const response = await handleDeposit(request({ action: 'push', id: ID }), TOKEN, into);
        expect(response.status).toBe(400);
        expect(await response.json()).toEqual({
            error: 'This action needs the page to confirm it'
        });
        expect(ran).toEqual([]);
    });

    it('runs a confirmed Push Tags with what the page sent, and no other action', async () => {
        const into = options();
        const body = { action: 'pushTags', id: ID, confirm: true };
        const response = await handleDeposit(request(body), TOKEN, into);
        expect(response.status).toBe(200);
        expect(ran).toEqual([{ action: 'pushTags', id: ID, fields: body }]);
    });

    it.each(['pushTags', 'continueRebase', 'zenodoReview', 'zenodoPublish'])(
        'refuses %s that the page did not confirm',
        async (action) => {
            const into = options();
            const response = await handleDeposit(request({ action, id: ID }), TOKEN, into);
            expect(response.status).toBe(400);
            expect(await response.json()).toEqual({
                error: 'This action needs the page to confirm it'
            });
            expect(ran).toEqual([]);
        }
    );

    it.each(['zenodoReview', 'zenodoPublish'])('refuses %s with no token', async (action) => {
        const into = options();
        const response = await handleDeposit(
            request({ action, id: ID, confirm: true }, { 'x-oculus-token': '' }),
            TOKEN,
            into
        );
        expect(response.status).toBe(403);
        expect(ran).toEqual([]);
    });
});

describe('the deposit endpoint, Fetch and the texts of a file', () => {
    it('runs Fetch without a confirm', async () => {
        const into = options();
        const response = await handleDeposit(request({ action: 'fetch', id: ID }), TOKEN, into);
        expect(response.status).toBe(200);
        expect(ran).toEqual([
            { action: 'fetch', id: ID, fields: expect.any(Object) as Record<string, unknown> }
        ]);
    });

    it('answers the two texts of a file for a known project', async () => {
        const asked: string[][] = [];
        const into = options({
            textsFor: (id, against, path) => {
                asked.push([id, against, path]);
                return Promise.resolve({
                    ok: true,
                    output: '',
                    error: '',
                    texts: { original: 'one\n', modified: 'two\n' }
                });
            }
        });
        const response = await handleDepositState(
            new Request(`${URL_}?id=${ID}&against=main&path=a.py`, { headers: { host: HOST } }),
            into
        );
        expect(await response.json()).toEqual({ ok: true, original: 'one\n', modified: 'two\n' });
        expect(asked).toEqual([[ID, 'main', 'a.py']]);
    });

    it('refuses the texts of a file for a project that is not known', async () => {
        const into = options({
            textsFor: () => Promise.reject(new Error('asked'))
        });
        const response = await handleDepositState(
            new Request(`${URL_}?id=other&against=main&path=a.py`, { headers: { host: HOST } }),
            into
        );
        expect(response.status).toBe(404);
    });

    it('says why the texts of a file were refused', async () => {
        const into = options({
            textsFor: () =>
                Promise.resolve({ ok: false, output: '', error: 'Not listed', texts: null })
        });
        const response = await handleDepositState(
            new Request(`${URL_}?id=${ID}&against=code&path=x`, { headers: { host: HOST } }),
            into
        );
        expect(response.status).toBe(400);
        expect(await response.json()).toEqual({ error: 'Not listed' });
    });
});
