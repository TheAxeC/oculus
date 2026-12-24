// Layer 2, client state. The words and colours of the Usage view's Remote Control section: how a
// folder stands, what Disconnect asks when it ends running sessions, and the choices of Add folder.

import type { RemoteFolder } from '../../../../data/model/index.ts';
import { plural, t } from '../../../shared/words/text.ts';
import type { FsRoot } from '../../../sources/explorer/view/place.ts';

/** Why a folder is not connected, in Oculus's words or in Claude's own. */
function whyWords(folder: Extract<RemoteFolder, { state: 'ended' }>): string {
    if (folder.why === 'login') return t('usage.remote_why_login');
    if (folder.why === 'folder_gone') return t('usage.remote_why_folder_gone');
    if (folder.why === 'not_started') return t('usage.remote_why_not_started');
    if (folder.why === 'not_running') return t('usage.remote_why_not_running');
    return folder.said;
}

/** How a folder stands: its words, and the colour of its dot and of the words. */
export function remoteStanding(folder: RemoteFolder): { words: string; tone: string } {
    switch (folder.state) {
        case 'connected':
            return {
                words:
                    folder.sessions === null
                        ? t('usage.remote_connected_uncounted')
                        : plural('usage.remote_connected', folder.sessions, folder.sessions),
                tone: 'green'
            };
        case 'connecting':
            return { words: t('usage.remote_connecting'), tone: 'amber' };
        case 'asking':
            return { words: t('usage.asking'), tone: 'amber' };
        case 'ended':
            return { words: t('usage.remote_ended', whyWords(folder)), tone: 'red' };
    }
}

/**
 * The question Disconnect asks of a folder, by the name the row gives it: how many running
 * sessions it ends, or that it ends any that run while their number is not known. Null when none
 * runs, which is disconnected at once.
 */
export function remoteQuestion(folder: RemoteFolder, name: string): string | null {
    if (folder.state !== 'connected' || folder.sessions === 0) return null;
    if (folder.sessions === null) return t('usage.remote_question_uncounted', name);
    return plural('usage.remote_question', folder.sessions, folder.sessions, name);
}

/** The folders of the open workspace that are not among an account's remote folders. */
export function foldersLeft(roots: readonly FsRoot[], remote: readonly RemoteFolder[]): FsRoot[] {
    const held = new Set(remote.map((one) => one.folder));
    return roots.filter((one) => !held.has(one.dir) && !held.has(one.real ?? ''));
}
