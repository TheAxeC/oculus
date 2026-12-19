// Layer 2, client state, pure. What a refused mute reads as, the rows the search of Focus's
// findings section keeps, the card id of each row, and the one way a place that draws findings
// gathers its rows under a key (the record, the setting, the app they are about).
//
// The endpoint answers one word (`invalid`, `unwritable`) and the page never draws it: the view
// shows a sentence of its own for each, and this is the map from word to sentence for the mute. A
// word this does not know gets the general sentence, so a refusal the endpoint grows later reads
// as a refusal rather than as a word out of the wire.

import { t } from '../../shared/words/text.ts';

/** What the write endpoint answered, as much of it as the sentence depends on. */
export type MuteAnswer = {
    ok: boolean;
    /** The one word the endpoint refused with, absent when it wrote. */
    error?: string;
    /** True when the request never reached the server. */
    network?: boolean;
};

/** The sentence one answer reads as, and the empty string for a mute that was written. */
export function muteMessage(answer: MuteAnswer): string {
    if (answer.ok) return '';
    if (answer.network === true) return t('audit.failed_network');
    if (answer.error === 'invalid') return t('audit.failed_invalid');
    if (answer.error === 'unwritable') return t('audit.failed_file');
    return t('audit.failed_other');
}

/**
 * The rows a search keeps: every one whose place (the file's name under its root, or the audit's
 * place), key or message holds it, case aside. An empty search keeps every row.
 */
export function findingSearch<T extends { place: string; key: string; message: string }>(
    rows: readonly T[],
    search: string
): T[] {
    const wanted = search.trim().toLowerCase();
    if (wanted === '') return [...rows];
    return rows.filter((row) =>
        `${row.place} ${row.key} ${row.message}`.toLowerCase().includes(wanted)
    );
}

/**
 * The card id of each finding of a list, in the list's order: the signature for the first finding
 * that has it and `<signature>:<n>` for the n-th (from 2). Two findings of one signature are two
 * rows, and the keyboard's cursor and the arrow keys name a row, so each row needs an id of its
 * own; the mute control sends the signature, which is what the mute list holds.
 */
export function cardIds(findings: readonly { signature: string }[]): string[] {
    const seen = new Map<string, number>();
    return findings.map(({ signature }) => {
        const count = (seen.get(signature) ?? 0) + 1;
        seen.set(signature, count);
        return count === 1 ? signature : `${signature}:${String(count)}`;
    });
}

/** Add one row to the list a map holds under a key, after the rows already there. */
export function addRow<T>(held: Map<string, T[]>, key: string, row: T): void {
    held.set(key, [...(held.get(key) ?? []), row]);
}
