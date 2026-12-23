// Layer 2, client state. Why the server refused a press in the Usage view, in the catalog's words:
// Refresh, and the connecting and disconnecting of a folder. `said` is what the system said of it,
// a path or tmux's own words, which the sentence quotes.

import { z } from 'zod';
import { optionalTextShape, readAs } from '../../../../data/shapes/shapes.ts';
import { t } from '../../../shared/words/text.ts';

/** What the routes answer a refusal with: its word and what the system said, absent for no text. */
const refusalShape = z.object({ error: optionalTextShape, said: optionalTextShape });

/**
 * The words for a refused answer's body; a body with none of the routes' words is the request
 * failing.
 */
export function refusalText(body: unknown): string {
    const { error, said = '' } = readAs(refusalShape, body) ?? {};
    switch (error) {
        case 'forbidden':
            return t('usage.refusal_forbidden');
        case 'bad body':
        case 'bad account':
            return t('usage.refusal_bad_request');
        case 'account not found':
            return t('usage.refusal_not_found');
        case 'bad folder':
            return t('usage.refusal_bad_folder');
        case 'record unreadable':
            return t('usage.refusal_record_unreadable', said);
        case 'record unwritable':
            return t('usage.refusal_record_unwritable', said);
        case 'not stopped':
            return said === ''
                ? t('usage.refusal_not_stopped')
                : t('usage.refusal_not_stopped_said', said);
        default:
            return t('usage.refusal_failed');
    }
}
