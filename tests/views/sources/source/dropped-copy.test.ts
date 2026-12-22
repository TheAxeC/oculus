// Layer 3, view-partial tests. The source tab over the copy of a file dropped in a browser tab
// (views/sources/source/save/locked-words.ts, save/untitled-save.ts and
// state/sessions/source/draft.ts `copyRefusal`): the line over a copy says it is a copy saved
// nowhere, then, on its own line, that its bytes are not UTF-8 text throughout and that Save writes
// the file as it was dropped; Save refuses only a copy whose file is not text at all. The question
// its Save asks names the file. The first Save of a copy whose text the reader left as it was
// uploads the dropped file's own bytes into the folder the question named, making the folders its
// name holds first; a copy whose text the reader changed writes that text to the file the question
// made (state/sessions/source/source.svelte.ts), over the fake server of
// tests/state/sessions/source/source-server.ts.
//
// What this does NOT cover: how the lines are drawn, which the look settles, and the upload's
// pieces, which tests/state/shared/upload-pieces.test.ts and tests/server/files/ops-paste.test.ts
// run.

import { describe, expect, it } from 'vitest';
import { engineDir, loadConfig, textCatalog } from '../../../../src/lib/data/sources/config.ts';
import { copyRefusal, draftOf } from '../../../../src/lib/state/sessions/source/draft.ts';
import { tabShown } from '../../../../src/lib/views/sources/source/status/tab-shown.ts';
import { setCatalog, t } from '../../../../src/lib/state/shared/words/text.ts';
import { lockedWords } from '../../../../src/lib/views/sources/source/save/locked-words.ts';
import {
    askUntitledName,
    type UntitledDeps
} from '../../../../src/lib/views/sources/source/save/untitled-save.ts';
import type { PromptRequest } from '../../../../src/lib/ui/forms/prompt.ts';
import { server } from '../../../state/sessions/source/source-server.ts';

setCatalog(textCatalog(loadConfig(engineDir()).config));

/** The draft of a copy, not text throughout as the case says. */
const copy = (notText: boolean, error = '') => ({
    file: 'copy:tab',
    readonly: false,
    notText,
    error
});

describe('the lines over the copy of a dropped file', () => {
    it.each([
        { name: 'a whole copy', notText: false, notes: [] },
        { name: 'a copy not text throughout', notText: true, notes: ['source.copy_not_text'] }
    ])('$name says it is a copy, then what its Save writes', ({ notText, notes }) => {
        expect(lockedWords(undefined, copy(notText))).toEqual({
            words: t('source.dropped_copy'),
            notes: notes.map((key) => t(key)),
            window: false
        });
    });

    it('is drawn by the editor, which the reader may type in', () => {
        const draft = { ...draftOf(undefined), ...copy(false), loaded: true };
        const shown = tabShown({
            head: undefined,
            draft,
            library: false,
            gone: false,
            blocked: false,
            untitled: true,
            path: '',
            said: ''
        });
        expect({ editing: shown.editing, drawn: shown.drawn }).toEqual({
            editing: true,
            drawn: true
        });
    });

    it('can be saved when it is not text throughout, and not when it is no text', () => {
        expect([
            copyRefusal(copy(true)),
            copyRefusal(copy(false, t('source.file_not_text')))
        ]).toEqual(['', t('source.file_not_text')]);
    });
});

/** What a Save of a copy called: the folders it made, the uploads and the drafts it wrote. */
type Calls = { made: string[]; uploaded: { into: string; name: string; bytes: number[] }[] };

/** The deps of the first Save of tab `tab`, the question answered with `root` and `name`. */
function deps(dropped: File | null, calls: Calls, saved: string[]): UntitledDeps {
    return {
        id: 'tab',
        title: () => 'notes.bin',
        copy: true,
        roots: () => [{ key: 'r' }],
        dropped: () => dropped,
        create: (into, name, folder) => {
            calls.made.push(`${into.path}|${name}|${String(folder)}`);
            return Promise.resolve({ ok: true, paths: [name] });
        },
        upload: async (into, name, body) => {
            const bytes = [...new Uint8Array(await body.arrayBuffer())];
            calls.uploaded.push({ into: `${into.root}/${into.path}`, name, bytes });
            return { ok: true, paths: [into.path === '' ? name : `${into.path}/${name}`] };
        },
        saveDraft: (_id, root, path) => {
            saved.push(`${root}/${path}`);
            return Promise.resolve(true);
        },
        restate: () => undefined,
        said: () => undefined,
        ask: (request) => request?.act(['r', 'sub/notes.bin'], [], [])
    };
}

describe('the first Save of the copy of a dropped file', () => {
    it('names the file in the question it asks', () => {
        const asked: (PromptRequest | null)[] = [];
        askUntitledName({
            ...deps(null, { made: [], uploaded: [] }, []),
            ask: (request) => asked.push(request)
        });
        expect(asked[0]?.message).toBe(t('source.save_copy_as', 'notes.bin'));
    });

    it.each([
        {
            name: 'a file of three megabytes',
            bytes: Uint8Array.from({ length: 3 * 1024 * 1024 }, (_, at) => at % 256)
        },
        {
            name: 'a file with a byte that is not UTF-8',
            bytes: new Uint8Array([0x61, 0x62, 0xe9, 0x0a])
        }
    ])('uploads $name byte for byte, as it was dropped', async ({ bytes }) => {
        const calls: Calls = { made: [], uploaded: [] };
        const saved: string[] = [];
        const settled = new Promise<void>((resolve) => {
            const held = deps(new File([bytes], 'notes.bin'), calls, saved);
            askUntitledName({ ...held, restate: () => resolve() });
        });
        await settled;
        expect(calls.made).toEqual(['|sub|true']);
        expect(saved).toEqual([]);
        expect(calls.uploaded).toHaveLength(1);
        const [one] = calls.uploaded;
        expect({ into: one.into, name: one.name }).toEqual({ into: 'r/sub', name: 'notes.bin' });
        expect(Buffer.from(one.bytes).equals(Buffer.from(bytes))).toBe(true);
    });

    it('holds the dropped file for its Save while the reader leaves its text as it was', () => {
        const env = server();
        const file = new File(['read\n'], 'notes.txt');
        env.source.loadUntitledDraft('tab', { text: 'read\n', notText: false, error: '' }, file);
        const before = env.source.droppedFile('tab');
        env.source.editSourceDraft('tab', 'changed\n');
        expect({ before, after: env.source.droppedFile('tab') }).toEqual({
            before: file,
            after: null
        });
    });

    it('writes the text of a copy whose text the reader changed to the file its question made', async () => {
        const env = server();
        env.files.set('fixture/notes.txt', '');
        env.source.loadUntitledDraft('tab', { text: 'read\n', notText: true, error: '' });
        env.source.editSourceDraft('tab', 'changed\n');
        const saved = await env.source.saveSourceDraft('tab', 'fixture', 'notes.txt');
        await env.settled();
        expect({ saved, held: env.files.get('fixture/notes.txt') }).toEqual({
            saved: true,
            held: 'changed\n'
        });
    });
});
