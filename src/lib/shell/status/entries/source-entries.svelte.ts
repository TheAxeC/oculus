// Layer 3, shell. The status bar's items for the source tab on screen, VS Code's editor items: the
// caret line's blame in a file of a repository, the caret's line and column, the indentation, the
// encoding, the line endings and the language mode. The blame is drawn whether or not the tab draws
// blame in its gutter, as VS Code's `git.blame.statusBarItem.enabled` is on by default. They are
// made from what the tab publishes to state/workbench/navigation/editor-status.svelte.ts, and every
// change they offer is asked of the tab through the same store, since the tab holds the text and
// the shell does not.
//
// The blame item opens the commit that last changed the caret's line in the Repositories view's
// graph, which the tab does, since it holds the blame. The caret item and the language item open
// the palette, the one quick input Oculus has: as Go to Line, a colon, and on the language list. A
// file a language server serves also draws its items before the language
// (language-entries.svelte.ts). The other three open a list over the item. A tab that may not write
// its file draws no caret and offers no change of its text: its indentation list offers no
// conversion, its line endings list holds the one the file has, and each item's tooltip says why. A
// tab whose indentation is not known yet draws no indentation item.

import type { MenuItem } from '$lib/ui/menu/menu-items';
import type { EditorStatus } from '$lib/state/workbench/navigation/editor-status.svelte';
import {
    INDENT_SIZES,
    type Indent,
    type LineEnding
} from '$lib/state/workbench/navigation/editor-text';
import { caretWords, indentWords, languageName } from '$lib/state/workbench/navigation/status';
import { t } from '$lib/state/shared/words/text';
import { useState } from '$lib/state/client/use';
import { itemName } from '../status-items';
import type { StatusEntry } from './entry';

/** The source tab whose items the bar draws, and what its items open. */
export type SourceInput = {
    /** The source tab on screen, by its instance id. */
    instance: string;
    status: EditorStatus;
    /** Open the palette on a query. */
    onpalette: (prefill: string) => void;
    /** Open the palette as Go to Line, which the caret item does. */
    ongoto: () => void;
};

const ENDINGS: LineEnding[] = ['LF', 'CRLF'];

/** Each line ending's own words. */
function endingWords(ending: LineEnding): string {
    return ending === 'LF' ? t('statusbar.line_ending_lf') : t('statusbar.line_ending_crlf');
}

/** The widths of one indentation kind, the one in force checked. */
function widths(indent: Indent, tabs: boolean): MenuItem[] {
    return INDENT_SIZES.map((size) => ({
        id: `${tabs ? 'tabs' : 'spaces'}:${size}`,
        label: t('statusbar.indent_width', size),
        active: indent.tabs === tabs && indent.size === size
    }));
}

/** The indentation list over the indentation in force. */
function indentChoices(indent: Indent, writable: boolean): MenuItem[] {
    return [
        {
            id: 'spaces',
            label: t('statusbar.indent_using_spaces'),
            active: !indent.tabs,
            items: widths(indent, false)
        },
        {
            id: 'tabs',
            label: t('statusbar.indent_using_tabs'),
            active: indent.tabs,
            items: widths(indent, true)
        },
        ...(writable
            ? [
                  { id: 'to-spaces', label: t('statusbar.indent_to_spaces') },
                  { id: 'to-tabs', label: t('statusbar.indent_to_tabs') }
              ]
            : [])
    ];
}

/** The source tab's own items, none while no source tab is on screen. */
export function sourceEntries(input: () => SourceInput | null): {
    readonly entries: StatusEntry[];
} {
    const {
        editorStatus: { ask },
        appTools
    } = useState();

    const entries = $derived.by(() => {
        const source = input();
        return source === null ? [] : made(source);
    });

    function made({ instance, status, onpalette, ongoto }: SourceInput): StatusEntry[] {
        /** A choice of the indentation list: a width to indent with, or a conversion. */
        function indentPicked(id: string): void {
            if (id === 'to-spaces' || id === 'to-tabs') {
                ask(instance, { kind: 'convert', tabs: id === 'to-tabs' });
                return;
            }
            const [kind, width] = id.split(':');
            const size = Number(width);
            if (!INDENT_SIZES.some((one) => one === size)) return;
            ask(instance, { kind: 'indent', indent: { tabs: kind === 'tabs', size } });
        }

        function endingPicked(id: string): void {
            const ending = ENDINGS.find((one) => one === id);
            if (ending === undefined || ending === status.ending || !status.writable) return;
            ask(instance, { kind: 'ending', ending });
        }

        const made: StatusEntry[] = [];
        if (status.blame !== '') {
            made.push({
                id: 'blame',
                name: itemName('blame'),
                glyph: 'blame',
                label: status.blame,
                title: t('statusbar.blame_tip'),
                attention: null,
                row: status.blame,
                act: () => ask(instance, { kind: 'commit' })
            });
        }
        if (status.caret !== null) {
            const caret = caretWords(status.caret);
            made.push({
                id: 'caret',
                name: itemName('caret'),
                glyph: 'caret',
                label: caret,
                title: t('statusbar.caret_tip'),
                attention: null,
                row: caret,
                act: ongoto
            });
        }
        if (status.indent !== null) {
            const words = indentWords(status.indent);
            made.push({
                id: 'indent',
                name: itemName('indent'),
                glyph: 'indent',
                words,
                label: itemName('indent'),
                title: status.writable ? t('statusbar.indent_tip') : t('statusbar.indent_readonly'),
                attention: null,
                row: words,
                list: { items: indentChoices(status.indent, status.writable), pick: indentPicked }
            });
        }
        made.push({
            id: 'encoding',
            name: itemName('encoding'),
            glyph: 'encoding',
            words: t('statusbar.encoding'),
            label: itemName('encoding'),
            title: t('statusbar.encoding_tip'),
            attention: null,
            row: t('statusbar.encoding'),
            list: {
                items: [
                    {
                        id: 'utf-8',
                        label: t('statusbar.encoding'),
                        active: true,
                        title: t('statusbar.encoding_tip')
                    }
                ],
                pick: () => undefined
            }
        });
        made.push({
            id: 'line_ending',
            name: itemName('line_ending'),
            glyph: 'line_ending',
            words: endingWords(status.ending),
            label: itemName('line_ending'),
            title: status.writable
                ? t('statusbar.line_ending_tip')
                : t('statusbar.line_ending_readonly'),
            attention: null,
            row: endingWords(status.ending),
            list: {
                items: (status.writable ? ENDINGS : [status.ending]).map((ending) => ({
                    id: ending,
                    label: endingWords(ending),
                    active: ending === status.ending,
                    title: status.writable ? undefined : t('statusbar.line_ending_readonly')
                })),
                pick: endingPicked
            }
        });
        const language = languageName(status.language, appTools.languages.names());
        made.push({
            id: 'language',
            name: itemName('language'),
            glyph: 'language',
            label: language,
            title: t('statusbar.language_tip'),
            attention: null,
            row: language,
            press: t('statusbar.press_language'),
            act: () => onpalette(':language ')
        });
        return made;
    }

    return {
        get entries() {
            return entries;
        }
    };
}
