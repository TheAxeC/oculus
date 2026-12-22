// Layer 2, server tests. The reason a failed program gives comes back whole, whatever its length:
// git's from a read (core/git/run.ts), from a write (git/git-write.ts), from a clone and its GitHub
// CLI (git/clone/clone-git.ts) and from a deposit and its GitHub CLI (git/deposit/deposit-git.ts),
// the Claude CLI's for a suggested message (git/commit/git-message.ts), ripgrep's for a search
// (files/search/search.ts) and ps's for the Processes view (machine/processes/ps.ts). git, gh and
// the CLI are one shell script that writes a reason on its error stream and fails; ripgrep is the
// real one, given files that are not there.

import { chmodSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, vi } from 'vitest';
import { emptyQuery } from '../../../src/lib/data/helpers/search/query.ts';
import { run as readGit } from '../../../src/lib/server/core/git/run.ts';
import { runRipgrep, runSearch } from '../../../src/lib/server/files/search/search.ts';
import { cloneGh, cloneGit } from '../../../src/lib/server/git/clone/clone-git.ts';
import { suggestMessage } from '../../../src/lib/server/git/commit/git-message.ts';
import { gh, initMirror } from '../../../src/lib/server/git/deposit/deposit-git.ts';
import { revParse } from '../../../src/lib/server/git/git-write.ts';
import { readTable } from '../../../src/lib/server/machine/processes/ps.ts';
import { noCredentials } from '../../fixtures/doubles.ts';
import { it, scratchDir } from '../../fixtures/scratch.ts';
import { TEXT } from '../text.ts';

/** A reason of a thousand characters whose end tells a whole one from a cut one. */
const REASON = `${'r'.repeat(996)} end`;

/** A folder holding `git`, `gh`, `claude` and `ps`, each a program that fails with `reason`. */
function failingPrograms(reason: string): string {
    const dir = scratchDir('oculus-reason-');
    for (const name of ['git', 'gh', 'claude', 'ps']) {
        const file = join(dir, name);
        writeFileSync(file, `#!/bin/sh\nprintf '%s\\n' '${reason}' >&2\nexit 3\n`);
        chmodSync(file, 0o755);
    }
    return dir;
}

afterEach(() => {
    vi.unstubAllEnvs();
});

describe('the reason a failed program gives', { tags: ['slow'] }, () => {
    it('is whole from git, a clone, a deposit and the GitHub CLI', async () => {
        const dir = failingPrograms(REASON);
        vi.stubEnv('PATH', `${dir}:${process.env.PATH ?? ''}`);
        const credentials = noCredentials();
        const where = { dir, mirrors: dir, text: TEXT, credentials };
        const said = {
            read: (await readGit(credentials, dir, ['rev-parse', 'HEAD'], 5000)).text,
            write: (await revParse({ root: dir, credentials }, ['HEAD'])).error,
            clone: (await cloneGit(credentials)(['clone', 'a', 'b'], 5000)).error,
            cloneList: (await cloneGh(['repo', 'list'], 5000)).error,
            deposit: (await initMirror(where)).error,
            depositHub: (await gh(['repo', 'view'], 5000)).error
        };
        expect(said).toEqual({
            read: REASON,
            write: REASON,
            clone: REASON,
            cloneList: REASON,
            deposit: REASON,
            depositHub: REASON
        });
    });

    it('is whole from the program that suggests a commit message', async () => {
        const dir = failingPrograms(REASON);
        const at = { root: dir, credentials: noCredentials() };
        const diff = () => Promise.resolve({ ok: true, output: 'a change', error: '' });
        const done = await suggestMessage(at, 'Write it', TEXT, join(dir, 'claude'), { diff });
        expect(done.error).toBe(REASON);
    });

    it('is the last line ripgrep wrote, whole, however much it wrote before it', async () => {
        const dir = scratchDir('oculus-reason-search-');
        const last = Array.from({ length: 5 }, () => 'z'.repeat(199)).join('/');
        const missing = [...Array.from({ length: 200 }, (_, at) => `gone-${String(at)}`), last];
        const said = await runSearch(
            [{ key: 'hub', dir }],
            { ...emptyQuery(), q: 'x' },
            {
                run: (folder, _args, onLine, signal) =>
                    runRipgrep(folder, ['--threads=1', '--', 'x', ...missing], onLine, signal),
                skipFolders: []
            }
        );
        expect(said).toEqual({
            ok: false,
            error: `rg: ${last}: IO error for operation on ${last}: No such file or directory (os error 2)`
        });
    });

    it('is whole from ps', async () => {
        const reason = REASON.repeat(3);
        const env = { PATH: `${failingPrograms(reason)}:${process.env.PATH ?? ''}` };
        await expect(readTable({ env })).rejects.toMatchObject({ detail: 3, said: reason });
    });
});
