// Layer 3, shared view helper tests. Where a link between documents opens, read from the document
// that holds it: the Help view, a document of the engine or a document of a workspace folder, in
// the space the linking document is read in, over hand-built answers with the engine folder at
// `tools/oculus` in the folder and with the engine outside the folder.

import { describe, expect, it } from 'vitest';
import { docLinkOf, openingOf } from '../../../../src/lib/views/shared/prose/doc-link.ts';

/** What an openingOf call reads of a document answer. */
type Doc = { engine: boolean; engineAt: string; engineRoot: string; root: string; manual: string };

/**
 * The answer of a document of the workspace folder `root`, the engine folder at `engineAt` in the
 * same folder, or in no folder when `engineAt` is empty.
 */
function folderDoc(engineAt: string, root = 'hub'): Doc {
    const manual = engineAt === '' ? '' : `${engineAt}/docs/HELP.md`;
    return { engine: false, engineAt, engineRoot: engineAt === '' ? '' : root, root, manual };
}

/**
 * The answer of a document of the engine, the engine folder at `engineAt` in the workspace folder
 * `engineRoot`.
 */
function engineDoc(engineAt: string, engineRoot = 'hub'): Doc {
    return {
        engine: true,
        engineAt,
        engineRoot: engineAt === '' ? '' : engineRoot,
        root: '',
        manual: 'docs/HELP.md'
    };
}

const ROWS = [
    {
        row: 'a link of a folder document that climbs out of the folder opens nothing',
        doc: folderDoc('tools/oculus'),
        from: 'docs/AGENT-APPROACH.md',
        href: '../../x.md',
        opens: null
    },
    {
        row: 'a link of a folder document that climbs out of the folder opens nothing with the engine outside it',
        doc: folderDoc(''),
        from: 'docs/AGENT-APPROACH.md',
        href: '../../x.md',
        opens: null
    },
    {
        row: 'a link of a folder document to another document of the folder opens it',
        doc: folderDoc('tools/oculus'),
        from: 'docs/AGENT-APPROACH.md',
        href: 'RESEARCH-APPROACH.md',
        opens: { kind: 'hub', path: 'docs/RESEARCH-APPROACH.md', root: 'hub' }
    },
    {
        row: 'a link of a folder document to the manual opens the Help view',
        doc: folderDoc('tools/oculus'),
        from: 'docs/AGENT-APPROACH.md',
        href: '../tools/oculus/docs/HELP.md',
        opens: { kind: 'help' }
    },
    {
        row: 'a link of a folder document into the engine folder opens the engine document',
        doc: folderDoc('tools/oculus'),
        from: 'docs/AGENT-APPROACH.md',
        href: '../tools/oculus/docs/apps.md',
        opens: { kind: 'engine', path: 'docs/apps.md' }
    },
    {
        row: 'an engine link to the manual opens the Help view',
        doc: engineDoc('tools/oculus'),
        from: 'docs/apps.md',
        href: 'HELP.md',
        opens: { kind: 'help' }
    },
    {
        row: 'an engine link to an engine document opens it with the engine outside every folder',
        doc: engineDoc(''),
        from: 'docs/HELP.md',
        href: 'apps.md',
        opens: { kind: 'engine', path: 'docs/apps.md' }
    },
    {
        row: 'an engine link out of the engine opens a folder document at its place in the folder',
        doc: engineDoc('tools/oculus'),
        from: 'docs/apps.md',
        href: '../../../x.md',
        opens: { kind: 'hub', path: 'x.md', root: 'hub' }
    },
    {
        row: 'a link between documents of a second folder opens a document of that folder',
        doc: folderDoc('', 'lab'),
        from: 'docs/AGENT-APPROACH.md',
        href: 'RESEARCH-APPROACH.md',
        opens: { kind: 'hub', path: 'docs/RESEARCH-APPROACH.md', root: 'lab' }
    },
    {
        row: 'an engine link out of the engine opens a document of the folder that holds the engine',
        doc: engineDoc('tools/oculus', 'lab'),
        from: 'docs/apps.md',
        href: '../../../x.md',
        opens: { kind: 'hub', path: 'x.md', root: 'lab' }
    },
    {
        row: 'an engine link out of the engine and the folder opens nothing',
        doc: engineDoc('tools/oculus'),
        from: 'docs/apps.md',
        href: '../../../../x.md',
        opens: null
    },
    {
        row: 'an engine link out of the engine opens nothing with the engine outside every folder',
        doc: engineDoc(''),
        from: 'docs/apps.md',
        href: '../../x.md',
        opens: null
    },
    {
        row: 'an engine link into a dot folder opens nothing with the engine outside every folder',
        doc: engineDoc(''),
        from: 'docs/HELP.md',
        href: '../.scratch/x.md',
        opens: null
    }
];

describe('where a link between documents opens', () => {
    it.each(ROWS)('$row', ({ doc, from, href, opens }) => {
        const link = docLinkOf(href, from);
        expect(link).not.toBeNull();
        expect(link === null ? 'no link' : openingOf(link, doc)).toEqual(opens);
    });
});
