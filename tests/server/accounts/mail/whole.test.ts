// Layer 2, server tests. The inbox keeps what it read whole: the uncategorised signal of Outlook is
// followed page after page until it holds its count or the listing ends, however many pages of
// filed mail come first, and a listing that names a page it already gave ends there; a triage note
// stays in the notes file however long its thread has been off the plate, so a thread that comes
// back finds its note. The provider is a fetcher that answers each address with what the case
// writes, and the notes file is in a folder of the case's own.

import { writeFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { Hub } from '../../../../src/lib/server/core/channels.ts';
import { watchMail } from '../../../../src/lib/server/accounts/mail/poll.ts';
import { readMicrosoftMail } from '../../../../src/lib/server/accounts/mail/microsoft.ts';
import { readTriage, triageFile } from '../../../../src/lib/server/accounts/mail/triage.ts';
import { SIGN_IN_WORDS } from '../providers.ts';
import { cleanup, scratch } from './fixture.ts';

afterEach(cleanup);

/** How many pages of filed mail come before the first uncategorised message. */
const FILED_PAGES = 6;

/** The address of the inbox's listing, which a next page is asked at as well. */
const INBOX = 'https://mail.test/me/mailFolders/inbox/messages';

/** One Outlook message of the conversation `id`, with the categories given. */
function message(id: string, categories: string[]) {
    return {
        id: `m-${id}`,
        conversationId: id,
        subject: id,
        from: { emailAddress: { name: 'A', address: 'a@example.org' } },
        receivedDateTime: '2026-12-20T10:00:00Z',
        categories
    };
}

/**
 * An Outlook inbox whose uncategorised listing gives `pages` pages of filed mail and then the page
 * of `late`, each page naming the one `next` gives.
 */
function outlook(next: (page: number) => number | null) {
    return ((url: string | URL | Request) => {
        const address = new URL(url instanceof Request ? url.url : url.toString());
        const path = address.pathname;
        let body: unknown = { value: [] };
        if (path.endsWith('/mailFolders/sentitems')) body = { id: 'sent' };
        else if (path.endsWith('/mailFolders/deleteditems')) body = { id: 'trash' };
        else if (path.endsWith('/me/messages')) {
            const filter = address.searchParams.get('$filter') ?? '';
            body = { value: [message(/'(.*)'/.exec(filter)?.[1] ?? '', [])] };
        } else if (!(address.searchParams.get('$filter') ?? '').includes('isRead')) {
            const page = Number(address.searchParams.get('page') ?? '0');
            const late = page === FILED_PAGES;
            const after = next(page);
            body = {
                value: [late ? message('late', []) : message(`filed-${String(page)}`, ['Filed'])],
                ...(after === null ? {} : { '@odata.nextLink': `${INBOX}?page=${String(after)}` })
            };
        }
        return Promise.resolve(Response.json(body));
    }) as typeof fetch;
}

/** The arguments of one read over `fetcher`. */
function argsOf(fetcher: typeof fetch) {
    return {
        token: 't',
        base: 'https://mail.test',
        link: '',
        key: 'k',
        perSignal: 5,
        todoLabel: '',
        fetcher
    };
}

describe('the uncategorised signal of Outlook', () => {
    it('is followed past every page of filed mail to the first uncategorised message', async () => {
        const read = await readMicrosoftMail(
            argsOf(outlook((page) => (page < FILED_PAGES ? page + 1 : null)))
        );
        const unlabeled = read.filter((one) => one.signal === 'unlabeled');
        expect(unlabeled.map((one) => one.thread.id)).toEqual(['late']);
    });

    it('ends on a page it already gave', async () => {
        const read = await readMicrosoftMail(argsOf(outlook((page) => (page === 0 ? 1 : 0))));
        expect(read.filter((one) => one.signal === 'unlabeled')).toEqual([]);
    });
});

describe('a triage note whose thread has left the plate', () => {
    it('stays in the notes file however long ago it was written', () => {
        const dir = scratch();
        const note = { what: 'answer after the holidays', written: '2026-10-01T09:00:00.000Z' };
        writeFileSync(triageFile(dir), JSON.stringify({ run: null, notes: { 'k-gone': note } }));
        const watcher = watchMail(new Hub(), {
            accounts: [],
            dir,
            providerDir: dir,
            providers: [],
            pollMin: 60,
            perSignal: 5,
            todoLabel: '',
            words: { timedOut: '', signIn: SIGN_IN_WORDS },
            now: () => new Date('2026-12-21T09:00:00.000Z'),
            pollNotes: false
        });
        watcher.republish();
        watcher.close();
        expect(readTriage(dir).notes).toEqual({ 'k-gone': note });
    });
});
