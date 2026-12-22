// Layer 2, server tests, and layer 3 for the editor's label block and scripts. The LaTeX readers
// read every file of a document whole, however large: the outline of a main file holds the sections
// of an included file past 2 MiB, the citations hold the entries of a bibliography past 8 MiB, the
// closure of a main file holds every file of a document of more than 2000 files, and the block a
// label sits in is its whole environment. A file is a main file wherever it declares its class, and
// what it asks for is read however long the comments over it are. A message of a build's log is
// read to its last line, and the numbers of a build to the last `.aux` file, however deep. The
// documents are made under the system temporary directory.

import { mkdirSync, realpathSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect } from 'vitest';
import { citationsOf } from '../../../src/lib/server/content/latex/bib.ts';
import { outlineOf } from '../../../src/lib/server/content/latex/outline.ts';
import { closureOf, rootOf } from '../../../src/lib/server/content/latex/root.ts';
import { buildState, isMainOf, mainsIn, parseLog } from '../../../src/lib/server/content/latex.ts';
import { blockOf, scriptsOf } from '../../../src/lib/ui/controls/editor/kit/latex/references.ts';
import { it, scratchDir } from '../../fixtures/scratch.ts';

/** A line of words of 1 KiB, which pads a file past a size without a section or an entry. */
const PAD = `${'word '.repeat(204)}word\n`;

/** A folder of the case's own, as the real path the readers name files by. */
function folder(): string {
    return realpathSync(scratchDir('oculus-latex-reads-'));
}

describe('the LaTeX readers', () => {
    it('outline an included file of 3 MiB', { tags: ['slow'] }, () => {
        const dir = folder();
        writeFileSync(join(dir, 'main.tex'), '\\section{Start}\n\\input{long}\n');
        writeFileSync(join(dir, 'long.tex'), `${PAD.repeat(3 * 1024)}\\section{Far down}\n`);
        const outline = outlineOf(dir, dir, join(dir, 'main.tex'));
        expect(outline.sections.map((one) => one.title)).toEqual(['Start', 'Far down']);
        expect(outline.unread).toEqual([]);
    });

    it('read the citations of a bibliography of 9 MiB', { tags: ['slow'] }, () => {
        const dir = folder();
        writeFileSync(join(dir, 'main.tex'), '\\bibliography{refs}\n');
        const entry = (key: string): string => `@article{${key},\n  title = {A title},\n}\n`;
        writeFileSync(join(dir, 'refs.bib'), `${PAD.repeat(9 * 1024)}${entry('far')}`);
        const cited = citationsOf(dir, join(dir, 'main.tex'));
        expect([cited.entries.map((one) => one.key), cited.unread]).toEqual([['far'], []]);
    });

    // The case writes and reads 2100 files, which takes more than a second, so it is tagged slow.
    it('follow a document of 2100 files to its last file', { tags: ['slow'] }, () => {
        const dir = folder();
        mkdirSync(join(dir, 'parts'));
        const count = 2100;
        writeFileSync(join(dir, 'main.tex'), '\\input{parts/p0}\n');
        for (let at = 0; at < count; at += 1) {
            const next = at + 1 < count ? `\\input{parts/p${String(at + 1)}}\n` : '';
            writeFileSync(join(dir, 'parts', `p${String(at)}.tex`), next);
        }
        const closure = closureOf(dir, join(dir, 'main.tex'));
        expect(closure.has(join(dir, 'parts', `p${String(count - 1)}.tex`))).toBe(true);
    });
});

/** The size of the pieces a file is read in from its start. */
const PIECE = 64 * 1024;

describe('a main file', () => {
    // The case parses a comment block of 80 KiB, which takes over 100 ms, so it is tagged slow.
    const LATE = 'is one whose class stands past 64 KiB, a character of three bytes on the edge';
    it(LATE, { tags: ['slow'] }, () => {
        const dir = folder();
        // The first piece ends after one byte of the euro sign of the comment.
        const comment = `% ${'x'.repeat(PIECE - 3)}\u20ac the end`;
        const magic = `${`% ${PAD}`.repeat(80)}% !TEX root = late.tex\n`;
        writeFileSync(join(dir, 'late.tex'), `${comment}\n\\documentclass{article}\n`);
        writeFileSync(join(dir, 'notes.tex'), `${PAD.repeat(80)}% \\documentclass{article}\n`);
        writeFileSync(join(dir, 'later.tex'), `${magic}\\section{A}\n`);
        expect(mainsIn(dir, 'main.tex')).toEqual(['late.tex']);
        expect([isMainOf(dir, 'late.tex'), isMainOf(dir, 'notes.tex')]).toEqual([true, false]);
        const late = join(dir, 'late.tex');
        expect(rootOf(dir, late, 'main.tex')).toEqual({ main: late, how: 'self' });
        expect(rootOf(dir, join(dir, 'later.tex'), 'main.tex')).toEqual({
            main: late,
            how: 'magic'
        });
    });

    it('is built with the program a comment past 64 KiB of comments names', () => {
        const dir = folder();
        const head = `% ${'x'.repeat(PIECE - 3)}\u20ac\n% !TEX program = xelatex\n`;
        writeFileSync(join(dir, 'main.tex'), `${head}\\documentclass{article}\n`);
        expect(buildState(dir, '', 'main.tex').program).toBe('xelatex');
    });
});

describe('a message of a build log', () => {
    it('is a warning of twelve lines whole, with the line its last one names', () => {
        const rows = Array.from({ length: 10 }, (_, at) => `(rope)   part ${String(at + 1)}`);
        const log = ['Package rope Warning: start', ...rows, '(rope)   on input line 41.', ''];
        const said = rows.map((row) => row.slice('(rope)   '.length)).join(' ');
        expect(parseLog(log.join('\n')).warnings).toEqual([
            { file: '', line: 41, message: `Package rope: start ${said} on input line 41.` }
        ]);
    });

    it('is an error with the line its tenth row names', () => {
        const rows = Array.from({ length: 8 }, (_, at) => `<argument> part ${String(at)}`);
        const log = ['! Undefined control sequence.', ...rows, 'l.73 \\nonesuch', ''];
        expect(parseLog(log.join('\n')).errors).toEqual([
            { file: '', line: 73, message: 'Undefined control sequence.' }
        ]);
    });

    it('is an error with no line when the next error opens before a row names one', () => {
        const second = ['! Missing $ inserted.', 'l.10 x_1', ''];
        const placed = ['main.tex:12: Missing $ inserted.', 'l.12 x_1', ''];
        const lines = [second, placed].map((next) =>
            parseLog(['! Too many errors.', ...next].join('\n')).errors.map((one) => one.line)
        );
        expect(lines).toEqual([
            [null, 10],
            [null, 12]
        ]);
    });
});

describe('the numbers of a build', () => {
    /** The outline of a document of one label, its number in the last of the `.aux` files named. */
    function numberIn(dir: string): string {
        writeFileSync(join(dir, 'main.tex'), '\\section{Start}\\label{sec:far}\n');
        const outline = outlineOf(dir, dir, join(dir, 'main.tex'), dir, join(dir, 'main.aux'));
        return outline.labels[0].number;
    }

    it('are read from an .aux file ten deep', () => {
        const dir = folder();
        writeFileSync(join(dir, 'main.aux'), '\\@input{part1.aux}\n');
        for (let at = 1; at < 10; at += 1) {
            const next = `\\@input{part${String(at + 1)}.aux}\n`;
            writeFileSync(join(dir, `part${String(at)}.aux`), next);
        }
        writeFileSync(join(dir, 'part10.aux'), '\\newlabel{sec:far}{{7.3}{1}}\n');
        expect(numberIn(dir)).toBe('7.3');
    });

    it('are read from two .aux files that read each other', () => {
        const dir = folder();
        writeFileSync(join(dir, 'main.aux'), '\\@input{other.aux}\n');
        writeFileSync(join(dir, 'other.aux'), '\\@input{main.aux}\n\\newlabel{sec:far}{{2}{1}}\n');
        expect(numberIn(dir)).toBe('2');
    });
});

describe('the scripts of a text', () => {
    it('hold one of 60 characters', () => {
        const long = 'k'.repeat(60);
        expect(scriptsOf(`$a_{i} + b^{${long}}$`)).toEqual(['i', long]);
    });
});

describe('the block a label sits in', () => {
    it('is its whole environment, however many lines', () => {
        const rows = Array.from({ length: 20 }, (_, at) => `a_{${String(at)}} \\\\`);
        const text = ['\\begin{align}', '\\label{eq:long}', ...rows, '\\end{align}'].join('\n');
        expect(blockOf(text, 2).text.split('\n')).toHaveLength(23);
    });
});
