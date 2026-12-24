// Layer 3, primitive. A short field of Markdown as the words a reader sees, on one line, for a
// tooltip, which draws characters and no markup. It reads the text by the block rule that
// ui/html/html.ts draws a long field with, and leaves out the marks of emphasis, code and links and
// the `$` around mathematics inside a line; HTML in the text stays as written.

import { decodeHTMLStrict } from 'entities';
import { Marked } from 'marked';
import { FIELD_RULE } from './html.ts';

/** What this file reads of a token: the text as written, its words, and the tokens it holds. */
type Held = { type: string; raw: string; text?: string; tokens?: Held[]; items?: Held[] };

/**
 * Mathematics inside a line: text between two `$` or two `$$` that touch it, the last before a
 * space, a mark of punctuation or the end, so `$5 and $10` is two prices and `$5 (US$)` one.
 */
const MATHS = /(\${1,2})(?![\s$])((?:\\.|[^\\$\n])+)(?<!\s)\1(?=[\s.,:;?!]|$)/;

/** Where mathematics may start: anywhere but after a letter, a digit, a backslash or a `$`. */
const MATHS_START = new RegExp(`(?<![\\w\\\\$])${MATHS.source}`);

const MATHS_HERE = new RegExp(`^${MATHS.source}`);

const EVERY_MATHS = new RegExp(MATHS_START.source, 'g');

/**
 * The reader of a field. Mathematics is a token of its own, and is masked by as many characters
 * where the reader looks for the end of an emphasis, so no mark inside it is Markdown.
 */
const reader = new Marked(FIELD_RULE, {
    hooks: {
        emStrongMask: (src: string) =>
            src.replace(EVERY_MATHS, (maths) => `[${'a'.repeat(maths.length - 2)}]`)
    },
    extensions: [
        {
            name: 'maths',
            level: 'inline',
            start: (src: string) => MATHS_START.exec(src)?.index,
            tokenizer(src: string) {
                const found = MATHS_HERE.exec(src);
                return found === null
                    ? undefined
                    : { type: 'maths', raw: found[0], text: found[2] };
            }
        }
    ]
});

/** The marks that hold words inside a line; any other token that holds tokens is a block. */
const MARKS = ['strong', 'em', 'del', 'link', 'image'];

/**
 * The words of one token: a space for a line break, else those of the tokens it holds, else its
 * text, else what was written. A block has a space after it, and so has a token written up to the
 * end of its line.
 */
function wordsOf(token: Held): string {
    if (token.type === 'br') return ' ';
    const held = token.tokens ?? token.items;
    if (held !== undefined) {
        const words = held.map(wordsOf).join('');
        return MARKS.includes(token.type) ? words : `${words} `;
    }
    const text = token.text ?? token.raw;
    const words = token.type === 'text' ? decodeHTMLStrict(text) : text;
    return token.raw.endsWith('\n') ? `${words} ` : words;
}

/** The words of a short field of Markdown, each line break and run of spaces as one space. */
export function fieldWords(text: string): string {
    return reader.lexer(text).map(wordsOf).join('').replace(/\s+/g, ' ').trim();
}
