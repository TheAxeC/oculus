// Layer 3, view tests. A drop of files from Finder anywhere on the Files view is the view's
// (views/sources/files/Files.svelte, its box marked through ui/frame/Pane.svelte's `takesDrop`):
// the check a pane runs on where a drop lands (state/workbench/layout/open/untitled/dropped.ts
// `outsideTaker`) answers `view` over the view's box, its bar, its sections, the Open Editors
// section among them, and the space under them, so the pane opens no tab for it; a part of the
// page outside the view answers `pane`. The view is drawn on the server over an empty client and
// read into a document of its own by jsdom.
//
// What this does NOT cover: what the tree does with a drop on a folder or on the head row, which
// tests/views/shared/explorer/head-drop.test.ts and folder-drop.dom.test.ts read, and the look.

import { createRequire } from 'node:module';
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import {
    engineDir,
    glyphCatalog,
    loadConfig,
    textCatalog
} from '../../../src/lib/data/sources/config.ts';
import { setCatalog, setGlyphs, t } from '../../../src/lib/state/shared/words/text.ts';
import { outsideTaker } from '../../../src/lib/state/workbench/layout/open/untitled/dropped.ts';
import Files from '../../../src/lib/views/sources/files/Files.svelte';
import { clientContext, emptyClient } from '../../fixtures/client.ts';

const { config } = loadConfig(engineDir());
setCatalog(textCatalog(config));
setGlyphs(glyphCatalog(config));

/** jsdom's document of a page, typed by the one use made of it, since the package has no types. */
const { JSDOM: Parsed } = createRequire(import.meta.url)('jsdom') as {
    JSDOM: new (html: string) => { window: Window };
};

/** The Files view drawn into a document, beside a part of the page that is no view's. */
function drawn(): Document {
    const { body } = render(Files, {
        props: { instance: { id: 'files-1', view: 'files', state: null } },
        context: clientContext(emptyClient())
    });
    return new Parsed(`<main>${body}</main><aside data-outside></aside>`).window.document;
}

/** The element a selector names in the drawn document, which must be there. */
function part(document: Document, selector: string): Element {
    const found = document.querySelector(selector);
    if (found === null) throw new Error(`nothing drawn at ${selector}`);
    return found;
}

describe('a drop from Finder on the Files view', () => {
    it('is the view anywhere on it, and the pane elsewhere', () => {
        const document = drawn();
        const editors = [...document.querySelectorAll('.files *')].find(
            (one) => one.textContent.trim() === t('files.editors')
        );
        const parts = [
            part(document, 'section.pane'),
            part(document, '.viewbar'),
            part(document, '.files'),
            editors ?? null
        ];
        expect(parts.map((one) => outsideTaker(['Files'], null, one))).toEqual([
            'view',
            'view',
            'view',
            'view'
        ]);
        expect(outsideTaker(['Files'], null, part(document, '[data-outside]'))).toBe('pane');
    });
});
