// Layer 2, client-state tests, in Svelte's client runtime so the effects of the source store run.
// What the saved state of a source tab holds of its file's text (state/sessions/source/draft.ts
// `heldTexts`): none of it while the tab has no unsaved text, all of it while it has. A page opened
// again reads the file, a tab of a folder no longer served says so until the folder is served
// again, and a tab open in two windows shows in each what the other saved.
//
// It does not cover the write of the states to the server's file, which
// tests/state/shared/page-state covers.

import { flushSync } from 'svelte';
import { afterEach, expect, it, vi } from 'vitest';
import { engineDir, loadConfig, textCatalog } from '../../../../src/lib/data/sources/config.ts';
import { setCatalog, t } from '../../../../src/lib/state/shared/words/text.ts';
import { cell } from '../../../ui/frame/rooted.svelte.ts';
import { hashOf, server } from './source-server.ts';

setCatalog(textCatalog(loadConfig(engineDir()).config));

afterEach(() => vi.unstubAllGlobals());

const KEY = 'fixture/a.md';

/** A tab over fixture/a.md that has read it, with the folders the page serves. */
async function opened(served: () => readonly string[] = () => ['fixture']) {
    const env = server({ served });
    env.files.set(KEY, 'one\n');
    await env.source.loadSourceDraft('one', 'fixture', 'a.md');
    await env.settled();
    const saved = () => env.states.get('one') as { text: string; saved: string };
    return { env, saved };
}

it('saves the text of a tab only while some of it is unsaved', async () => {
    const { env, saved } = await opened();
    const clean = saved();
    env.source.editSourceDraft('one', 'typed\n');
    const typed = saved();
    await env.source.saveSourceDraft('one', 'fixture', 'a.md');
    const after = saved();
    expect([clean, typed, after].map((one) => [one.text, one.saved])).toEqual([
        ['', ''],
        ['typed\n', 'one\n'],
        ['', '']
    ]);
    expect(env.source.sourceDraft('one')).toMatchObject({ text: 'typed\n', saved: 'typed\n' });
});

it('reads the file on a page opened again, with what the tab was told kept', async () => {
    const { env } = await opened();
    env.source.setSourceLanguage('one', 'python');
    env.files.set(KEY, 'two\n');
    const page = env.anotherPage();
    expect(page.sourceDraft('one')).toMatchObject({ loaded: false, text: '' });
    await page.loadSourceDraft('one', 'fixture', 'a.md');
    expect(page.sourceDraft('one')).toMatchObject({
        loaded: true,
        text: 'two\n',
        base: hashOf('two\n'),
        language: 'python'
    });
});

it('keeps the text of a file deleted on disk for the page opened after it', async () => {
    const { env } = await opened();
    env.outside(KEY, null);
    await env.settled();
    const { loaded, text, disk } = env.anotherPage().sourceDraft('one');
    expect({ loaded, text, disk }).toEqual({ loaded: true, text: 'one\n', disk: 'gone' });
});

it('says a folder is no longer served on a page opened again, and reads once it is', async () => {
    const served = cell<readonly string[]>(['fixture']);
    const before = await opened();
    // The page that read the file is gone, so only its saved state reaches the next one.
    const env = server({ served: served.get });
    env.states.set('one', before.saved());
    served.set(['other']);
    const page = env.source;
    await page.loadSourceDraft('one', 'fixture', 'a.md');
    flushSync();
    expect(page.sourceDraft('one')).toMatchObject({
        loaded: false,
        disk: 'unserved',
        error: t('source.disk_unserved')
    });
    env.files.set(KEY, 'one\n');
    served.set(['fixture']);
    flushSync();
    await vi.waitFor(() =>
        expect(page.sourceDraft('one')).toMatchObject({
            loaded: true,
            text: 'one\n',
            disk: 'same',
            error: ''
        })
    );
});

it('shows in each window what the other saved', async () => {
    const { env } = await opened();
    const other = env.anotherPage();
    await other.loadSourceDraft('one', 'fixture', 'a.md');
    env.source.editSourceDraft('one', 'typed\n');
    expect(other.sourceDraft('one').text).toBe('typed\n');
    await env.source.saveSourceDraft('one', 'fixture', 'a.md');
    flushSync();
    await vi.waitFor(() =>
        expect(other.sourceDraft('one')).toMatchObject({
            text: 'typed\n',
            base: hashOf('typed\n'),
            loaded: true
        })
    );
    const reads = env.fileReads.length;
    flushSync();
    await env.settled();
    expect(env.fileReads).toHaveLength(reads);
});
