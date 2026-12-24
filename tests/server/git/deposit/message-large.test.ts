// Layer 2, server tests. A suggested commit message (server/git/commit/git-message.ts) for a change
// the Claude CLI does not take whole, and the reason shown when it gives no message at all. The
// CLI is a shell script that refuses, on its output as the CLI does, every input holding a changed
// line.

import { chmodSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect } from 'vitest';
import { changeList, suggestMessage } from '../../../../src/lib/server/git/commit/git-message.ts';
import type { Outcome } from '../../../../src/lib/server/git/git-write.ts';
import { noCredentials } from '../../../fixtures/doubles.ts';
import { it, scratchDir } from '../../../fixtures/scratch.ts';
import { TEXT } from '../../text.ts';

const DIFF = [
    'diff --git a/kept.txt b/kept.txt',
    'index 1..2 100644',
    '--- a/kept.txt',
    '+++ b/kept.txt',
    '@@ -1,2 +1,3 @@',
    ' same',
    '-old',
    '+new',
    '+-- more',
    '@@ -9 +10 @@',
    '--- a rule',
    '+another',
    'diff --git a/gone.pdf b/gone.pdf',
    'deleted file mode 100644',
    'Binary files a/gone.pdf and /dev/null differ',
    ''
].join('\n');

const LIST = [
    'diff --git a/kept.txt b/kept.txt',
    'index 1..2 100644',
    '--- a/kept.txt',
    '+++ b/kept.txt',
    '3 insertions(+), 2 deletions(-)',
    'diff --git a/gone.pdf b/gone.pdf',
    'deleted file mode 100644',
    'Binary files a/gone.pdf and /dev/null differ',
    ''
].join('\n');

/** What a suggestion for a change answers when the CLI is the script `body`. */
function suggested(body: string, change = DIFF): Promise<Outcome> {
    const dir = scratchDir('oculus-message-');
    const program = join(dir, 'claude');
    writeFileSync(program, `#!/bin/sh\n${body}\n`);
    chmodSync(program, 0o755);
    const at = { root: dir, credentials: noCredentials() };
    const diff = () => Promise.resolve({ ok: true, output: change, error: '' });
    return suggestMessage(at, 'Write it', TEXT, program, { diff });
}

describe('a suggested message for a change the CLI refuses', () => {
    it('lists each changed file with its head and its counts of lines', () => {
        expect(changeList(DIFF)).toBe(LIST);
    });

    it('is written from the list of the changed files', async () => {
        const done = await suggested(
            'in=$(cat)\ncase "$in" in *"+new"*) echo "Prompt is too long"; exit 1;; esac\nprintf "%s" "$in"'
        );
        expect(done).toEqual({ ok: true, output: LIST.trim(), error: '' });
    });

    it('gives the reason the CLI writes on its output, and never the command', async () => {
        const said = await suggested('cat > /dev/null\necho "The limit is reached"\nexit 1');
        expect(said.error).toBe('The limit is reached');
        const unread = await suggested('echo "Not signed in"\nexit 1', `${DIFF}${'+'.repeat(4e6)}`);
        expect(unread.error).toBe('Not signed in');
        const silent = await suggested('cat > /dev/null\nexit 1');
        expect(silent.error).toBe('The claude command failed');
    });
});
