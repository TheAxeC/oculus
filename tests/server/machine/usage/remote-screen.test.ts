// Layer 2, server. The state of a remote folder whose Claude lost its connection and got it back:
// Claude may leave its Reconnected line alone on the screen, with no capacity line under it, and a
// Disconnect of such a folder still asks, since sessions may run in it.

import { describe, expect, it } from 'vitest';
import { runningState } from '../../../../src/lib/server/machine/usage/remote/screen.ts';
import { setCatalog } from '../../../../src/lib/state/shared/words/text.ts';
import { remoteQuestion } from '../../../../src/lib/state/system/machine/usage/remote-words.ts';

setCatalog({ 'usage.remote_question_uncounted': 'Disconnect {0}?' });

const BACK = '[17:39:55] Reconnected after 26s\n';

describe('a remote folder after a lost connection', () => {
    it('is connected with its sessions not counted, and Disconnect asks', () => {
        const state = runningState(BACK);
        expect(state).toEqual({ state: 'connected', sessions: null });
        const folder = { folder: '/work/hub', terminal: 'aaaaaa-claude', ...state };
        expect(remoteQuestion(folder, 'hub')).toBe('Disconnect hub?');
    });

    it('takes the count of a capacity line under it', () => {
        expect(runningState(`${BACK}\n    Capacity: 2/32\n`)).toEqual({
            state: 'connected',
            sessions: 2
        });
    });

    it('is connecting while the connection is lost again', () => {
        expect(runningState(`${BACK}| Reconnecting\n`)).toEqual({ state: 'connecting' });
    });
});
