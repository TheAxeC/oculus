// Layer 3, view-partial tests. A folder dropped from Finder onto a folder of the Files tree is
// copied in whole (views/shared/explorer/tree/menu/folder-walk.ts and row-drop.ts): its files are
// read through the browser's file system entries, every folder under it is made first, parents
// before children, and every file is uploaded into its own folder by the upload a dropped file
// takes. Entries that cannot be read are left out, the tree's line says once that some or all of
// the dropped files could not be accessed, and the rest is copied. A folder of that name already
// there is asked about in VS Code's words (fileImportExport.ts `confirmMergeOrReplace`): Merge,
// Replace or Cancel. Cancel copies nothing and says so on the tree's line; Merge copies folder by
// folder into the folder there, a file of the same name replaced and nothing of that folder
// removed; Replace moves the folder there to the Trash, then copies.
//
// The entries are fakes of the browser's (`webkitGetAsEntry`): a folder's reader hands its entries
// over in batches and then an empty one, as Chrome's does past 100 entries. The explorer is a fake
// store of folders and files that records each create, upload, move to the Trash and rename. A
// dropped file's bytes are read when it is uploaded, as the browser reads a file of the disk; the
// cases of a folder dropped onto itself read them from the fake store, so a file the Trash took
// cannot be read.
//
// What this does NOT cover: the browser handing the entries over at the drop, the question drawn
// on screen, and the server's writes, which the upload's own route tests and the look cover.

import { describe, expect, it } from 'vitest';
import { engineDir, loadConfig, textCatalog } from '../../../../src/lib/data/sources/config.ts';
import { setCatalog, t } from '../../../../src/lib/state/shared/words/text.ts';
import {
    walkFolder,
    type FolderEntry
} from '../../../../src/lib/views/shared/explorer/tree/menu/folder-walk.ts';
import {
    rowDropper,
    type FolderChoice
} from '../../../../src/lib/views/shared/explorer/tree/menu/row-drop.ts';
import { askedWords } from '../../../../src/lib/views/shared/explorer/tree/menu/row-ops.ts';
import type {
    Confirm,
    Outcome,
    Place
} from '../../../../src/lib/state/sources/explorer/ops.svelte.ts';

setCatalog(textCatalog(loadConfig(engineDir()).config));

/** A file entry over a file of these words. */
function fileEntry(name: string, words = name): FolderEntry {
    return {
        name,
        isFile: true,
        isDirectory: false,
        file: (ok) => ok(new File([words], name))
    };
}

/** A file entry the browser cannot read. */
function unreadable(name: string): FolderEntry {
    return {
        name,
        isFile: true,
        isDirectory: false,
        file: (_ok, failed) => failed?.(new Error('unreadable'))
    };
}

/** A folder entry whose reader fails. */
function unreadableFolder(name: string): FolderEntry {
    return {
        name,
        isFile: false,
        isDirectory: true,
        createReader: () => ({
            readEntries: (_ok, failed) => failed?.(new Error('unreadable'))
        })
    };
}

/** A folder entry whose reader hands its entries over two at a time, then an empty batch. */
function folderEntry(name: string, entries: FolderEntry[]): FolderEntry {
    return {
        name,
        isFile: false,
        isDirectory: true,
        createReader: () => {
            let at = 0;
            return {
                readEntries: (ok) => {
                    const batch = entries.slice(at, at + 2);
                    at += batch.length;
                    ok(batch);
                }
            };
        }
    };
}

/** The folder of the case: `a.txt` and `sub/b.txt`, with `sub` read after three files. */
function notes(): FolderEntry {
    return folderEntry('notes', [
        fileEntry('a.txt'),
        fileEntry('c.txt'),
        fileEntry('d.txt'),
        folderEntry('sub', [fileEntry('b.txt')])
    ]);
}

describe('the walk of a folder dropped from Finder', () => {
    it('lists every folder, parents first, and every file with the folder it is in', async () => {
        const walked = await walkFolder(notes());
        expect(walked.folders).toEqual(['notes', 'notes/sub']);
        expect(walked.files.map((one) => `${one.dir}/${one.file.name}`)).toEqual([
            'notes/a.txt',
            'notes/c.txt',
            'notes/d.txt',
            'notes/sub/b.txt'
        ]);
        expect(walked.failed).toEqual([]);
    });

    it('walks an empty folder to itself and no file', async () => {
        const walked = await walkFolder(folderEntry('empty', []));
        expect(walked).toEqual({ folders: ['empty'], files: [], failed: [] });
    });
});

/** How the fake store reads a dropped file's bytes: its words, or a failure. */
type Read = (body: Blob) => Promise<string>;

/**
 * A store of folders and files, by path under root `r`: `taken` the folders already there, `files`
 * the files with their words. It records each create, upload, move to the Trash and rename, asks
 * before an upload replaces a file, and reads each upload's bytes with `read`.
 */
function explorer(
    taken: string[] = [],
    files: Record<string, string> = {},
    read: Read = (body) => body.text()
) {
    const folders = new Set(taken);
    const held = new Map(Object.entries(files));
    const made: string[] = [];
    const sent: string[] = [];
    const trashed: string[] = [];
    const renamed: string[] = [];
    const at = (into: Place, name: string): string =>
        into.path === '' ? name : `${into.path}/${name}`;
    const under = (path: string, top: string): boolean =>
        path === top || path.startsWith(`${top}/`);
    const there = (path: string): boolean =>
        folders.has(path) || held.has(path) || [...held.keys()].some((one) => under(one, path));
    return {
        made,
        sent,
        trashed,
        renamed,
        held,
        store: {
            drop: (): Promise<Outcome> => Promise.resolve({ ok: true, paths: [] }),
            create: (into: Place, name: string): Promise<Outcome> => {
                const path = at(into, name);
                if (there(path)) return Promise.resolve({ ok: false, error: 'exists' });
                folders.add(path);
                made.push(path);
                return Promise.resolve({ ok: true, paths: [path] });
            },
            upload: async (
                into: Place,
                name: string,
                body: Blob,
                confirm: Confirm
            ): Promise<Outcome> => {
                const path = at(into, name);
                const words = await read(body);
                if (held.has(path) && !(await confirm({ kind: 'replace', name }))) {
                    return { ok: false, error: 'exists' };
                }
                held.set(path, words);
                sent.push(path);
                return { ok: true, paths: [path] };
            },
            trash: (items: Place[]): Promise<Outcome> => {
                for (const one of items) {
                    trashed.push(one.path);
                    for (const folder of [...folders].filter((f) => under(f, one.path))) {
                        folders.delete(folder);
                    }
                    for (const path of [...held.keys()].filter((p) => under(p, one.path))) {
                        held.delete(path);
                    }
                }
                return Promise.resolve({ ok: true, paths: items.map((one) => one.path) });
            },
            rename: (item: Place, name: string): Promise<Outcome> => {
                renamed.push(`${item.path} to ${name}`);
                return Promise.resolve({ ok: true, paths: [name] });
            }
        }
    };
}

/** A drop of `entry` onto the folder `docs` of root `r`, the folder question answered `choice`. */
async function drop(fake: ReturnType<typeof explorer>, choice: FolderChoice, entry = notes()) {
    const said: { note: string; told: boolean | undefined }[] = [];
    const asked: string[] = [];
    const dropper = rowDropper(
        {
            explorer: fake.store,
            say: (note, told) => said.push({ note, told }),
            confirm: (question) => {
                asked.push(`${question.kind}:${'name' in question ? question.name : ''}`);
                return Promise.resolve(true);
            },
            mergeOrReplace: (name) => {
                asked.push(`merge:${name}`);
                return Promise.resolve(choice);
            }
        },
        t
    );
    await dropper.outside(
        [{ name: entry.name, directory: true, file: null, entry }],
        { root: 'r', path: 'docs', kind: 'dir' },
        false
    );
    return { said, asked };
}

describe('a folder dropped from Finder onto a folder of the tree', () => {
    it('is copied in whole: its folders made, then its files uploaded into them', async () => {
        const fake = explorer();
        const { said, asked } = await drop(fake, 'cancel');
        expect(fake.made).toEqual(['docs/notes', 'docs/notes/sub']);
        expect(fake.sent).toEqual([
            'docs/notes/a.txt',
            'docs/notes/c.txt',
            'docs/notes/d.txt',
            'docs/notes/sub/b.txt'
        ]);
        expect(asked).toEqual([]);
        expect(said).toEqual([{ note: t('files.upload_done', 4), told: true }]);
    });

    it('leaves out the entries that cannot be read, says so once, and copies the rest', async () => {
        const fake = explorer();
        const entry = folderEntry('notes', [
            fileEntry('a.txt'),
            unreadable('bad.txt'),
            unreadableFolder('locked'),
            folderEntry('sub', [fileEntry('b.txt'), unreadable('worse.txt')])
        ]);
        const { said } = await drop(fake, 'cancel', entry);
        expect(fake.sent).toEqual(['docs/notes/a.txt', 'docs/notes/sub/b.txt']);
        expect(said).toEqual([
            {
                note: [t('files.upload_done', 2), t('files.refused_inaccessible')].join(' '),
                told: false
            }
        ]);
        expect(t('files.refused_inaccessible')).toBe(
            'Some or all of the dropped files could not be accessed for import.'
        );
    });

    it('asks to merge or replace a folder of that name already there, and Cancel copies nothing', async () => {
        const fake = explorer(['docs/notes']);
        const { said, asked } = await drop(fake, 'cancel');
        expect(asked).toEqual(['merge:notes']);
        expect(fake.made).toEqual([]);
        expect(fake.sent).toEqual([]);
        expect(fake.trashed).toEqual([]);
        expect(said).toEqual([
            {
                note: [
                    t('files.upload_done', 0),
                    t('files.upload_refused', 'notes', t('files.refused_exists'))
                ].join(' '),
                told: false
            }
        ]);
    });

    it("asks in VS Code's words, with Merge, Replace and Cancel; a file keeps its own question", () => {
        const folder = askedWords({ kind: 'merge', name: 'notes' }, t);
        const file = askedWords({ kind: 'replace', name: 'a.txt', upload: true }, t);
        expect({
            message: folder.message,
            detail: folder.detail,
            confirm: folder.confirm,
            others: folder.others
        }).toEqual({
            message:
                "A folder with the name 'notes' already exists in the destination folder. Do you want to merge or replace it?",
            detail: 'Merging combines the contents of the folders and replaces files with the same name.\nThis action is irreversible!',
            confirm: 'Merge',
            others: ['Replace']
        });
        expect({ message: file.message, detail: file.detail, confirm: file.confirm }).toEqual({
            message:
                "A file or folder with the name 'a.txt' already exists in the destination folder. Do you want to replace it?",
            detail: 'This action is irreversible!',
            confirm: 'Replace'
        });
    });

    it('lists every name a move asks about, past ten', () => {
        const names = Array.from({ length: 15 }, (_, at) => `n${String(at)}.txt`);
        const asked = askedWords({ kind: 'move', names, into: 'docs' }, t);
        expect(asked.detail).toBe(names.join('\n'));
    });

    it('merges folder by folder: a file of the same name replaced, nothing of the folder there removed', async () => {
        const fake = explorer(['docs/notes'], {
            'docs/notes/a.txt': 'old words',
            'docs/notes/old.txt': 'old'
        });
        const entry = folderEntry('notes', [
            fileEntry('a.txt', 'new words'),
            folderEntry('sub', [fileEntry('b.txt')])
        ]);
        const { said, asked } = await drop(fake, 'merge', entry);
        expect(asked).toEqual(['merge:notes']);
        expect(fake.trashed).toEqual([]);
        expect(Object.fromEntries([...fake.held].sort())).toEqual({
            'docs/notes/a.txt': 'new words',
            'docs/notes/old.txt': 'old',
            'docs/notes/sub/b.txt': 'b.txt'
        });
        expect(said).toEqual([{ note: t('files.upload_done', 2), told: true }]);
    });

    it('replaces: the folder there goes to the Trash, then the dropped folder is copied', async () => {
        const fake = explorer(['docs/notes'], { 'docs/notes/old.txt': 'old' });
        const { said, asked } = await drop(fake, 'replace');
        expect(asked).toEqual(['merge:notes']);
        expect(fake.trashed).toEqual(['docs/notes']);
        expect(fake.made).toEqual(['docs/notes', 'docs/notes/sub']);
        expect(fake.renamed).toEqual([]);
        expect([...fake.held.keys()].sort()).toEqual([
            'docs/notes/a.txt',
            'docs/notes/c.txt',
            'docs/notes/d.txt',
            'docs/notes/sub/b.txt'
        ]);
        expect(said).toEqual([{ note: t('files.upload_done', 4), told: true }]);
    });
});

describe('a folder dropped from Finder onto the folder it is', () => {
    const words: Record<string, string> = {
        'docs/notes/a.txt': 'first words',
        'docs/notes/sub/b.txt': 'second words'
    };

    /** The folder itself, each file read from the fake store's disk when it is uploaded. */
    function itself(sources: WeakMap<Blob, string>) {
        const onDisk = (name: string, path: string): FolderEntry => ({
            name,
            isFile: true,
            isDirectory: false,
            file: (ok) => {
                const file = new File([''], name);
                sources.set(file, path);
                ok(file);
            }
        });
        return folderEntry('notes', [
            onDisk('a.txt', 'docs/notes/a.txt'),
            folderEntry('sub', [onDisk('b.txt', 'docs/notes/sub/b.txt')])
        ]);
    }

    /** A store over the folder's files whose reads come from what it holds now. */
    function disk(sources: WeakMap<Blob, string>) {
        const box: { fake: ReturnType<typeof explorer> | null } = { fake: null };
        const fake = explorer(['docs/notes', 'docs/notes/sub'], words, (body) => {
            const held = box.fake?.held.get(sources.get(body) ?? '');
            return held === undefined ? Promise.reject(new Error('gone')) : Promise.resolve(held);
        });
        box.fake = fake;
        return fake;
    }

    it('keeps every file when merged, each read before its upload replaces it', async () => {
        const sources = new WeakMap<Blob, string>();
        const fake = disk(sources);
        const { said } = await drop(fake, 'merge', itself(sources));
        expect(Object.fromEntries(fake.held)).toEqual(words);
        expect(fake.trashed).toEqual([]);
        expect(said).toEqual([{ note: t('files.upload_done', 2), told: true }]);
    });

    it('sends the folder to the Trash when replaced, and names each file it then cannot read', async () => {
        const sources = new WeakMap<Blob, string>();
        const fake = disk(sources);
        const { said } = await drop(fake, 'replace', itself(sources));
        expect(fake.trashed).toEqual(['docs/notes']);
        expect(said).toEqual([
            {
                note: [
                    t('files.upload_done', 0),
                    t('files.upload_refused', 'a.txt', t('files.refused_not_base64')),
                    t('files.upload_refused', 'b.txt', t('files.refused_not_base64'))
                ].join(' '),
                told: false
            }
        ]);
    });
});
