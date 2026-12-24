// Layer 2, client state tests. A tab that reads a session takes the session's new name, whichever
// page holds it, and a tab named after something else keeps its own.
//
// What this does NOT cover: the write of each answered state to the layout, which the page does on
// a `sessions` message.

import { describe, expect } from 'vitest';
import { renamedTabs } from '../../../../src/lib/state/workbench/layout/tabs/tab-names.ts';
import { emptyTab } from '../../../../src/lib/state/sessions/terminal/terminal-tabs.ts';
import { it } from '../../../fixtures/scratch.ts';

const SESSION = '3f2504e0-4f89-11d3-9a0c-0305e82c3301';
const NAMED = [{ id: SESSION, title: 'Oculus' }];

/** A Terminal tab reading the session, or one of its subagents, under an old name. */
function reading(agent = '') {
    return { ...emptyTab('t'), transcript: { session: SESSION, agent }, label: 'Old name' };
}

describe('the name of a tab that reads a session', () => {
    it('follows the session, and leaves the rest of the state', () => {
        const pin = { session: SESSION, label: 'Old name', closed: ['details'] };
        const tabs = [
            { id: 'transcript', view: 'terminal', state: reading() },
            { id: 'details', view: 'session-detail', state: pin }
        ];
        expect(renamedTabs(tabs, NAMED)).toEqual([
            { id: 'transcript', state: { ...reading(), label: 'Oculus' } },
            { id: 'details', state: { ...pin, label: 'Oculus' } }
        ]);
    });

    it('leaves a tab that has the name, shows a terminal, reads a subagent or a session not listed', () => {
        const shell = { ...reading(), terminals: ['a1a1a1-claude'], shown: 'a1a1a1-claude' };
        const tabs = [
            { id: 'same', view: 'terminal', state: { ...reading(), label: 'Oculus' } },
            { id: 'shell', view: 'terminal', state: shell },
            { id: 'agent', view: 'terminal', state: reading('a1') },
            { id: 'gone', view: 'session-detail', state: { session: 'other', label: 'Old name' } },
            { id: 'following', view: 'session-detail', state: {} },
            { id: 'file', view: 'source', state: { session: SESSION, label: 'notes.md' } }
        ];
        expect(renamedTabs(tabs, NAMED)).toEqual([]);
    });
});
