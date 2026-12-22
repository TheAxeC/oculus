// Layer 2, client state, pure. What the drawn cards of a list of an editor are told apart by and
// what they draw under their controls, for Cards.svelte (views/system/workbench/editors). Every
// card has an id that is its own within the pane, which holds many lists: the file and key of the
// setting and the steps down through the nested lists to the card's place. The keyboard's cursor
// names a card by it.

import { t } from '../../../shared/words/text.ts';
import type { Step } from '../editors/draft.ts';
import type { Card, FieldSpec } from '../editors/fields.ts';
import { flowText } from '../editors/flow.ts';
import { stepsKey } from './fold.ts';

/** What the id of every card of the list at a path, and of the lists in its cards, starts with. */
export function cardsStart(base: string, path: Step[]): string {
    return `${base}|${path.length === 0 ? '' : `${stepsKey(path)}/`}`;
}

/** The place of the entry of a list a card id names, itself or by a card in it; null for none. */
export function cardPlace(start: string, id: string): number | null {
    const place = id.startsWith(start) ? parseInt(id.slice(start.length), 10) : NaN;
    return Number.isNaN(place) ? null : place;
}

/** The values a card draws under its controls for one reason, after the sentence that says it. */
export type KeptLine = { words: string; held: [name: string, text: string][] };

/**
 * What a card holds that no control of it shows: the catalog fields whose control cannot show the
 * value, the fields the catalog does not name, and the text that did not read as YAML.
 */
export function keptLines(card: Card, specs: Record<string, FieldSpec>): KeptLine[] {
    const written = Object.entries(card.kept).map(([name, held]): [string, string] => [
        name,
        flowText(held)
    ]);
    const lines: KeptLine[] = [
        {
            words: t('settings.editor_stuck'),
            held: written.filter(([name]) => Object.hasOwn(specs, name))
        },
        {
            words: t('settings.editor_kept'),
            held: written.filter(([name]) => !Object.hasOwn(specs, name))
        },
        { words: t('settings.editor_unread'), held: Object.entries(card.unread ?? {}) }
    ];
    return lines.filter((line) => line.held.length > 0);
}
