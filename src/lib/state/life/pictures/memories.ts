// Layer 2, client state, pure. What a refused upload and a failed read of the wall read as.
//
// The endpoint answers one word (`name`, `data`, `taken`, `unwritable`) or a sentence of its own
// for a request it would not read at all, and the page never draws either: the view shows a
// sentence of its own per refusal, and this is the map from word to sentence. A word this does not
// know gets the general sentence.

import { t } from '../../shared/words/text.ts';

/** What the upload endpoint answered, as much of it as the sentence depends on. */
export type UploadAnswer = {
    ok: boolean;
    /** The one word the endpoint refused with, absent when it wrote. */
    error?: string;
    /** True when the request never reached the server. */
    network?: boolean;
};

/** The sentence one answer reads as, and the empty string for a picture that was written. */
export function uploadMessage(answer: UploadAnswer): string {
    if (answer.ok) return '';
    if (answer.network === true) return t('memories.failed_network');
    if (answer.error === 'name') return t('memories.failed_name');
    if (answer.error === 'data') return t('memories.failed_data');
    if (answer.error === 'taken') return t('memories.failed_taken');
    if (answer.error === 'unwritable') return t('memories.failed_file');
    return t('memories.failed_other');
}

/**
 * The sentence a failed read of the wall reads as. The store holds one word for an answer that is
 * not a list of pictures and the request's own reason for everything else, so a word this knows
 * becomes its sentence and anything else is carried into the general one as written.
 */
export function readMessage(error: string): string {
    if (error === '') return '';
    const known: Record<string, string> = {
        images_not_a_list: t('memories.read_not_a_list'),
        image_without_name: t('memories.read_without_name'),
        image_name_repeated: t('memories.read_name_repeated')
    };
    return t('memories.read_failed', known[error] ?? error);
}
