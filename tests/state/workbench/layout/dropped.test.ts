// Layer 2, client-state tests. What a drop of things from outside the page on a pane comes to
// (state/workbench/layout/open/untitled/dropped.ts): each file opens as a tab, in the order
// dropped, by its path where the page was given one (the app) and as a copy where it was not (a
// browser tab); a folder with its path is added to the workspace's folders, and a folder with none
// opens a tab that says it is a folder, as VS Code for the web opens one. A file with no path opens
// in the view the app opens it in by its path: text as a copy, a page in the document view, and a
// picture, a PDF or other bytes in the file view. A copy is the dropped file's whole text when its
// head is text, marked when it is not UTF-8 throughout, and the source tab's refusal for a file it
// cannot show otherwise.
//
// What this does NOT cover: the pane's highlight while the drag is over it, the tab each file opens
// as and where it lands, which the look on landing settles.

import { describe, expect, it } from 'vitest';
import { engineDir, loadConfig, textCatalog } from '../../../../src/lib/data/sources/config.ts';
import { setCatalog, t } from '../../../../src/lib/state/shared/words/text.ts';
import {
    droppedCopy,
    droppedView,
    paneDrop,
    type DroppedThing
} from '../../../../src/lib/state/workbench/layout/open/untitled/dropped.ts';

setCatalog(textCatalog(loadConfig(engineDir()).config));

/** A file dropped from Finder, with the path the app gives it or none. */
function file(name: string, path: string | null = null): DroppedThing {
    return { name, directory: false, path };
}

/** A folder dropped from Finder. */
function folder(name: string): DroppedThing {
    return { name, directory: true, path: `/Users/reader/${name}` };
}

describe('a drop from outside the page on a pane', () => {
    it.each([
        {
            row: 'a file with its path opens by that path',
            things: [file('a.txt', '/Users/reader/a.txt')],
            opens: [{ at: 0, name: 'a.txt', path: '/Users/reader/a.txt', directory: false }],
            adds: []
        },
        {
            row: 'a file with no path opens as a copy',
            things: [file('a.txt')],
            opens: [{ at: 0, name: 'a.txt', path: null, directory: false }],
            adds: []
        },
        {
            row: 'a file whose path is empty opens as a copy',
            things: [file('a.txt', '')],
            opens: [{ at: 0, name: 'a.txt', path: null, directory: false }],
            adds: []
        },
        {
            row: 'several files open in the order dropped',
            things: [file('c.md', '/x/c.md'), file('a.md', '/x/a.md'), file('b.md', '/x/b.md')],
            opens: [
                { at: 0, name: 'c.md', path: '/x/c.md', directory: false },
                { at: 1, name: 'a.md', path: '/x/a.md', directory: false },
                { at: 2, name: 'b.md', path: '/x/b.md', directory: false }
            ],
            adds: []
        },
        {
            row: 'several files with no path open as copies in the order dropped',
            things: [file('b.txt'), file('a.txt')],
            opens: [
                { at: 0, name: 'b.txt', path: null, directory: false },
                { at: 1, name: 'a.txt', path: null, directory: false }
            ],
            adds: []
        },
        {
            row: "a folder with its path is added to the workspace's folders",
            things: [folder('notes')],
            opens: [],
            adds: ['/Users/reader/notes']
        },
        {
            row: 'a folder with no path opens a tab that says it is a folder',
            things: [{ name: 'notes', directory: true, path: null }],
            opens: [{ at: 0, name: 'notes', path: null, directory: true }],
            adds: []
        },
        {
            row: "a folder among files: the files open and the folder is added to the workspace's folders",
            things: [file('a.txt', '/x/a.txt'), folder('notes'), file('b.txt', '/x/b.txt')],
            opens: [
                { at: 0, name: 'a.txt', path: '/x/a.txt', directory: false },
                { at: 2, name: 'b.txt', path: '/x/b.txt', directory: false }
            ],
            adds: ['/Users/reader/notes']
        }
    ])('$row', ({ things, opens, adds }) => {
        expect(paneDrop(things)).toEqual({ opens, adds });
    });
});

/** A text of three megabytes. */
const BIG = 'abc'.repeat(1024 * 1024);

/** The bytes of a text. */
function bytes(text: string): Uint8Array {
    return new TextEncoder().encode(text);
}

/** The head of a PNG: its signature, which holds a NUL byte. */
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00]);

/** The head of a PDF, a binary marker line after its version. */
const PDF = new Uint8Array([...bytes('%PDF-1.7\n%'), 0xe2, 0xe3, 0xcf, 0xd3, 0x00]);

describe('the copy of a file dropped in a browser tab', () => {
    it.each([
        {
            row: 'a text file is its text',
            head: bytes('# Notes\nfirst line\n'),
            body: bytes('# Notes\nfirst line\n'),
            copy: { text: '# Notes\nfirst line\n', notText: false, error: '' }
        },
        {
            row: 'an empty file is an empty text',
            head: bytes(''),
            body: bytes(''),
            copy: { text: '', notText: false, error: '' }
        },
        {
            row: 'a file whose head holds a NUL byte is the refusal of a file that is not text',
            head: new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x00, 0x0a]),
            body: new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x00, 0x0a]),
            copy: { text: '', notText: false, error: 'source.file_not_text' }
        },
        {
            row: 'a text of three megabytes is its whole text',
            head: bytes('abc'),
            body: bytes(BIG),
            copy: { text: BIG, notText: false, error: '' }
        },
        {
            row: 'a text head over bytes that are not text throughout is marked not text',
            head: bytes('abc'),
            body: new Uint8Array([0x61, 0x62, 0x63, 0xff]),
            copy: { text: 'abc\uFFFD', notText: true, error: '' }
        }
    ])('$row', ({ head, body, copy }) => {
        const made = droppedCopy(head, body);
        expect(made).toEqual({ ...copy, error: copy.error === '' ? '' : t(copy.error) });
    });
});

describe('the view a file dropped in a browser tab opens in', () => {
    it.each([
        { row: 'a PNG is drawn by the file view', name: 'shot.png', head: PNG, view: 'file' },
        { row: 'a PDF is drawn by the file view', name: 'paper.pdf', head: PDF, view: 'file' },
        { row: 'an SVG is a picture', name: 'plot.svg', head: bytes('<svg/>'), view: 'file' },
        {
            row: 'a page is the document view',
            name: 'a.html',
            head: bytes('<p>'),
            view: 'document'
        },
        {
            row: 'a text is a copy in a source tab',
            name: 'a.md',
            head: bytes('# A'),
            view: 'source'
        },
        { row: 'other bytes are the file view', name: 'a.zip', head: PNG, view: 'file' }
    ])('$row', ({ name, head, view }) => {
        expect(droppedView(name, head)).toBe(view);
    });
});
