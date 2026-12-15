# O221 builder report

Everything in the brief is done, under the orchestrator's cases ruling (`agents/briefs/O221-cases.md`) and the repair round 1 ruling (`agents/briefs/O221-round-1.md`). The look on cases 18 to 27 is the landing's: the builder runs no page.

Four points the orchestrator should know before reading on, each detailed in its section:

- `tests/server/machine/runs/lint/eslint-life.test.ts` changed this round (its import of `steppedClock`, no assertion), and it was not run on the tree before that change. It passes after it.
- `tests/fixtures/doubles.ts` received this round's `armed` addition through an inline `python3` program rather than the Edit tool; spec.md names that a script. It is the only file so changed, and its content is what is quoted under Repair round 1, item 3.
- In the first run the builder ran `git grep -n show_title`, which the brief's item 9 asks for and spec.md's git rule does not allow (St5 below). This round used `grep -rn` instead.
- This round the builder wrote one file outside the worktree: the text of the rewrapped git.ts paragraph, computed into `wrap.txt` in the session scratchpad and pasted into git.ts with the Edit tool. The file is deleted (`ls` of the scratchpad no longer lists it).

## Open items of the state file

`sed -n 176,189p .scratch/migration/orchestrator-state.md` prints the heading, nine empty lines and the closing paragraph; the list holds no item:

```
## Open items (only what Axel must rule on; every report tells him these in plain words, decisions first, until he has ruled)

An entry leaves this list for the closed log the moment Axel rules on it. What a review or a look found and no brief covered is not an open item: it is folded into an existing step in `plan.md` (Z468), never booked as a step of its own.
```

## Repair round 1

Each finding of `O221-refuter.md`, with what closed it.

### 1. P1: the case-run programs quoted in source, rerun

Both programs were rerun after this round's changes, in the form of the first report, and their source, command and output are quoted in full under "The cases' first run" (cases 11 to 17, and case 15). The programs, their config and their scratch folders are deleted.

### 2. P2: `--no-optional-locks` in `statusIn`

The run first. The case-run program `.agents/scratch/locks.ts`, in full:

```ts
// Case-run program for finding P2 of O221's repair round 1: whether `git status`, run with the
// arguments `statusIn` gives it, rewrites a repository's `.git/index` after a file's time changed
// and its content did not, without `--no-optional-locks` and with it. Writes only under
// .agents/scratch, and prints what it finds.

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, realpathSync, statSync, utimesSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const scratch = realpathSync(import.meta.dirname);
const repo = mkdtempSync(join(scratch, 'locks-repo-'));
const git = (args: string[]): string =>
    execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8' });

git(['init', '-q', '-b', 'main']);
git(['config', 'user.email', 'case@example.invalid']);
git(['config', 'user.name', 'case']);
writeFileSync(join(repo, 'a.py'), 'print(1)\n');
git(['add', 'a.py']);
git(['commit', '-q', '-m', 'First']);

const index = join(repo, '.git', 'index');
const seen = (): string =>
    `${createHash('sha1').update(readFileSync(index)).digest('hex').slice(0, 12)} mtime ${statSync(index).mtimeMs}`;
const STATUS = ['status', '--porcelain=v1', '-z', '--untracked-files=all', '--no-renames'];

let when = 1_700_000_000;
for (const [label, before] of [
    ['without --no-optional-locks', []],
    ['with --no-optional-locks', ['--no-optional-locks']],
    ['without --no-optional-locks, again', []]
] as const) {
    when += 1000;
    utimesSync(join(repo, 'a.py'), when, when);
    const start = seen();
    const output = git([...before, ...STATUS]);
    const end = seen();
    console.log(`${label}: status output ${JSON.stringify(output)}`);
    console.log(`   index before ${start}`);
    console.log(`   index after  ${end}`);
    console.log(`   index rewritten: ${start !== end}`);
}
```

Command: `S=$PWD/.agents/scratch && TMPDIR=$S GIT_CEILING_DIRECTORIES=$S nice -n 10 node .agents/scratch/locks.ts`. Output, on the tree before the fix (the program runs git itself, so the result does not depend on the fix):

```
without --no-optional-locks: status output ""
   index before 6bff48071442 mtime 1797350188279.9192
   index after  f7986b20ef6d mtime 1797350188595.966
   index rewritten: true
with --no-optional-locks: status output ""
   index before f7986b20ef6d mtime 1797350188595.966
   index after  f7986b20ef6d mtime 1797350188595.966
   index rewritten: false
without --no-optional-locks, again: status output ""
   index before f7986b20ef6d mtime 1797350188595.966
   index after  4a79aabd8b2e mtime 1797350188636.34
   index rewritten: true
```

So `git status` with `statusIn`'s arguments rewrites `.git/index` when a tracked file's time changed and its content did not, and with `--no-optional-locks` it does not. The program's git commands run on its own scratch repository, which it creates with `git -C`; no git command ran on the worktree.

The fix, `src/lib/server/git/deposit/deposit-git.ts:386-394`:

```ts
    // Without optional locks, since a status read otherwise rewrites the mirror's own index
    // whenever a file's time changed and its content did not.
    const read = ['-C', at.dir, '--no-optional-locks', ...args];
    if (at.git !== undefined) {
        const done = await at.git(read, TIMEOUT_MS, at.signal);
        ...
    }
    const child = spawn(GIT, [...at.credentials.args(), ...read], {
```

Both paths (the runner `Where` carries and the spawned git) take the flag. The checks reach `statusIn` through `changeCount` (`index/stage.ts:145`) and `statusOf` (`index/stage.ts:123-125`). `deposit-git.ts`'s head comment ("never of its checkout, its own index, a branch or a tag", line 46) is now true for the status read too.

`grep -rln statusIn tests` names `tests/server/git/git-write.test.ts` (it tests git-write.ts's own `statusIn`, run here anyway). The deposit tests the ruling names, `deposit-rows.test.ts`, `deposit-compare.test.ts` and `compare/checks.test.ts`, and `git-write.test.ts` are in the last round's item 4 run, which passes.

### 3. St1: one stepped clock

The reuse grep, run before the merge: `grep -rn "steppedClock\|SteppedClock" tests src | grep -v "^tests/server/git/deposit/compare/checks.test.ts"` printed:

```
tests/server/machine/runs/lint/lint-fixture.ts:64:export function steppedClock(): Clock & {
tests/server/machine/runs/lint/eslint-life.test.ts:27:    steppedClock
tests/server/machine/runs/lint/eslint-life.test.ts:46:    const clock = steppedClock();
tests/fixtures/doubles.ts:4:// time the case moves forward (`steppedClock`), a terminal driver that runs no tmux, the git
tests/fixtures/doubles.ts:71:/** A clock holding a time the test moves forward, `steppedClock`'s. */
tests/fixtures/doubles.ts:72:export type SteppedClock = Clock & {
tests/fixtures/doubles.ts:86:export function steppedClock(): SteppedClock {
```

What changed:
- `tests/fixtures/doubles.ts`: `SteppedClock` gains `armed: (ms: number) => Promise<void>`, with the doc comment "Settle once a timer is set to run `ms` from the time it is set, so a case moves the clock only after the call it means to run exists." `steppedClock()` keeps a list of waiters and settles each one whose `ms` a new `setTimeout` matches, as the lint copy did. The timer order is the doubles' one: a move runs the timers it reaches in the order they fall due, each seeing the time at its own due time.
- The count of timers still set has one name, `held`. `checks.test.ts` reads it; `eslint-life.test.ts` reads no count (the lint copy's `pending` had no reader: `grep -rn "pending()" tests/server/machine/runs/lint/` printed nothing).
- `tests/server/machine/runs/lint/lint-fixture.ts`: its `steppedClock` (43 lines) is removed.
- `tests/server/machine/runs/lint/eslint-life.test.ts`: `import { steppedClock } from '../../../../fixtures/doubles.ts';` replaces `steppedClock` in its import from `./lint-fixture.ts`.

After the change: `grep -rn "steppedClock" tests/server/machine/runs/lint/` printed only `eslint-life.test.ts:18` (the import) and `:46` (the call). `env -u TMPDIR nice -n 10 npx vitest run --maxWorkers=4 --reporter=dot --testTimeout=60000 tests/server/machine/runs/lint/eslint-life.test.ts tests/server/git/deposit/compare/checks.test.ts`: `Test Files  2 passed (2)`, `Tests  14 passed (14)`. `eslint-life.test.ts` does not depend on the lint copy's order: it passes on the doubles' clock with no assertion changed.

### 4. St2: the git.ts paragraph rewrapped

`src/lib/server/root/watch/git.ts:56-74` is now one paragraph wrapped at 100 columns, the short line "read ran out of time." and the break before "An event at a folder's" gone. Three lines end early (81, 85 and 82 columns) because the next word is a code span or a path that does not fit: `` `{ root, folders }` ``, `(files/project/make.ts,` and `` `.oculus/settings.yml`, ``. The comment-width test passes (item 4).

### 5. St3: the head comment of paths.ts

`grep -rn "helpers/files/paths" src/lib/server` printed:

```
src/lib/server/content/images.ts:56:import { hubFolderIn } from '../../data/helpers/files/paths.ts';
src/lib/server/content/docs.ts:67:import { hasHiddenSegment } from '../../data/helpers/files/paths.ts';
src/lib/server/machine/processes/read.ts:8:import { deepestHolding } from '../../../data/helpers/files/paths.ts';
src/lib/server/machine/lsp/adapters/yaml/hub-keys.ts:35:import { diskPath } from '../../../../../data/helpers/files/paths.ts';
src/lib/server/machine/hpc/submit.ts:28:import { deepestHolding } from '../../../data/helpers/files/paths.ts';
src/lib/server/git/git-diffs.ts:30:import { changeUnder } from '../../data/helpers/files/paths.ts';
src/lib/server/git/commit/folder-commit.ts:29:import { changeUnder } from '../../../data/helpers/files/paths.ts';
src/lib/server/git/deposit/compare/checks.ts:35:// (data/helpers/files/paths.ts `foldersNamedUnder`), so the row's count follows the same writes as
src/lib/server/git/deposit/compare/checks.ts:69:import { foldersNamedUnder } from '../../../../data/helpers/files/paths.ts';
src/lib/server/git/commit/folder-changes.ts:14:import { changeUnder } from '../../../data/helpers/files/paths.ts';
```

Each import was read at its use: `images.ts:401` (the folder of a hub's picture setting), `docs.ts:670,678` (a document path of the engine folder through a dot or `node_modules` segment), `hub-keys.ts:105,194,206` (the disk file of an indexed file), `read.ts` and `submit.ts` (the deepest project folder holding a path), `git-diffs.ts:84`, `folder-changes.ts:54` and `folder-commit.ts:61,85` (a change under a folder). The head comment (`paths.ts:5-16`) now names the six functions with their readers: `hubFolderIn` (images.ts), `hasHiddenSegment` (docs.ts), `diskPath` (hub-keys.ts), `deepestHolding` (processes/read.ts, hpc/submit.ts), `changeUnder` (git-diffs.ts, commit/folder-changes.ts, commit/folder-commit.ts) and `foldersNamedUnder` (compare/checks.ts).

### 6. St4: the missing parts of the report

All four are below: the history-word grep under "Checks of spec.md", the reuse grep under item 3 above, the run counts under "How many times the checks ran", and the slow tag of `checks.test.ts` under "Checks of spec.md".

### 7. St5: the `git grep` clash

The brief's item 9 says "`git grep -n show_title` showing so", and `agents/spec.md` ("Where you work") allows a builder `git status`, `git diff` and `git show` only. In the first run the builder ran `git grep -n show_title`; that is outside spec.md. This round uses `grep -rn` (item 8 below), and no `git grep` ran.

### 8. B1: the whole-root re-check stated

Under "Visible changes", Part A, as rows "A whole-root message" and "A deposit route action that writes the code folder".

## The cases' first run

The unchanged tree is the worktree at main's head (`1f3d51f21`, as the brief reads it) with only the new test added.

### Cases 1 to 10: rows of the new test, run on the unchanged tree

The test is one `it` in the describe 'what a run of the deposit checks covers and what it survives' of `tests/server/git/deposit/compare/checks.test.ts`: 'checks a made deposit again with no fetch once the writes the files channel names in its code folder pause, one row per stream of messages'. Each row runs over a hub of its own (projects `one`, `two` and `bare`, `bare` pointing at a mirror that is not made), on `steppedClock` from `tests/fixtures/doubles.ts`, stepped from 0 to 25000 ms by 500 ms. The runs are read off the `deposits` channel. Each row also expects zero timers left and an unchanged `FETCH_HEAD` time.

Command: `env -u TMPDIR nice -n 10 npx vitest run tests/server/git/deposit/compare/checks.test.ts --maxWorkers=4 -t "one row per stream of messages"`. Output, as printed (glyphs named):

```
 <heavy right-pointing angle quotation mark ornament> |unit| tests/server/git/deposit/compare/checks.test.ts (7 tests | 1 failed | 6 skipped) 6985ms
     <multiplication sign> checks a made deposit again with no fetch once the writes the files channel names in its code folder pause, one row per stream of messages 6278ms

 FAIL  |unit| tests/server/git/deposit/compare/checks.test.ts > what a run of the deposit checks covers and what it survives > checks a made deposit again with no fetch once the writes the files channel names in its code folder pause, one row per stream of messages
AssertionError: expected [ { <ellipsis>(5) }, { <ellipsis>(5) }, { <ellipsis>(5) }, <ellipsis>(7) ] to deeply equal [ { <ellipsis>(5) }, { <ellipsis>(5) }, { <ellipsis>(5) }, <ellipsis>(7) ]

- Expected
+ Received

@@ -1,79 +1,44 @@
  [
    {
      "fetched": false,
      "name": "a write in a code folder, run once the quiet has passed",
      "one": {
-       "changes": 1,
-       "tag": "uncommitted",
+       "changes": 0,
+       "tag": null,
      },
-     "runs": [
-       {
-         "at": 3000,
-         "ids": [
-           "hub:one",
-         ],
-       },
-     ],
+     "runs": [],
      "timers": 0,
    },
    {
      "fetched": false,
      "name": "a message every two seconds for twenty seconds, run at each most wait",
      "one": {
-       "changes": 1,
-       "tag": "uncommitted",
+       "changes": 0,
+       "tag": null,
      },
-     "runs": [
-       {
-         "at": 10000,
-         "ids": [
-           "hub:one",
-         ],
-       },
-       {
-         "at": 20000,
-         "ids": [
-           "hub:one",
-         ],
-       },
-     ],
+     "runs": [],
      "timers": 0,
    },
    {
      "fetched": false,
      "name": "five messages inside one quiet",
      "one": {
-       "changes": 1,
-       "tag": "uncommitted",
-     },
-     "runs": [
-       {
-         "at": 5000,
-         "ids": [
-           "hub:one",
-         ],
+       "changes": 0,
+       "tag": null,
      },
-     ],
+     "runs": [],
      "timers": 0,
    },
    {
      "fetched": false,
      "name": "one message naming folders of two code folders",
      "one": {
-       "changes": 1,
-       "tag": "uncommitted",
+       "changes": 0,
+       "tag": null,
      },
-     "runs": [
-       {
-         "at": 3000,
-         "ids": [
-           "hub:one",
-           "hub:two",
-         ],
-       },
-     ],
+     "runs": [],
      "timers": 0,
    },
    {
      "fetched": false,
      "name": "a message naming only folders outside every code folder",
@@ -86,22 +51,14 @@
    },
    {
      "fetched": false,
      "name": "a message naming no folders, over a root that holds code folders",
      "one": {
-       "changes": 1,
-       "tag": "uncommitted",
-     },
-     "runs": [
-       {
-         "at": 3000,
-         "ids": [
-           "hub:one",
-           "hub:two",
-         ],
+       "changes": 0,
+       "tag": null,
      },
-     ],
+     "runs": [],
      "timers": 0,
    },
    {
      "fetched": false,
      "name": "a message with the empty root",

 Test Files  1 failed (1)
      Tests  1 failed | 6 skipped (7)
```

Row by row, on the unchanged tree:

- Case 1 (a write in a code folder): failed. No run; `one` stays `{changes:0, tag:null}`. The row expects one run at 3000 holding `hub:one`, `one` at `{changes:1, tag:"uncommitted"}` and no fetch.
- Case 2 (messages every 2000 ms from 0 to 18000): failed. No run; the row expects runs at 10000 and 20000.
- Case 3 (five messages from 0 to 2000): failed. No run; the row expects one run at 5000.
- Case 4 (one message naming two code folders): failed. No run; the row expects one run at 3000 holding `hub:one` and `hub:two`.
- Case 5 (folders outside every code folder, `projects/one` and the hub's top): matched (no run expected, none given).
- Case 6 (a message naming no folders): failed. No run; the row expects one run at 3000 holding both projects.
- Case 7 (the empty root `{ root: '', workspaces: true }`): matched (no run).
- Case 8 (the code folder of `bare`, whose mirror is not made): matched (no run).
- Case 9 (closed at 1000, before the quiet ends): matched (no run).
- Case 10 (a message published before the checks start, handed to the reader by the replay): matched (no run).

Cases 5 and 7 to 10 pass on the unchanged tree because nothing there runs the checks after a message. They are rows of the input and guard the pass-overs the change adds.

After the change, the whole file passes in the last round's item 4 run, the new test among its tests.

### Cases 11 to 14, 16 and 17: by reading on the unchanged tree, then by a quoted run

First run on the unchanged tree, by reading: `grep -n "hub.read(\['portfolio'\]\|'files'" src/lib/server/git/deposit/compare/checks.ts` printed only

```
485:    const unread = hub.read(['portfolio'], ...
```

So no `files` message started a run of the checks for any of these cases.

After the change, the case-run program `.agents/scratch/cases.run.ts` ran under its own config. The config, `.agents/scratch/vitest.cases.config.ts`, in full:

```ts
// The config the case-run program of O221 runs under: its one file, in node.
import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: { include: ['.agents/scratch/cases.run.ts'], environment: 'node' }
});
```

The program, `.agents/scratch/cases.run.ts`, in full:

```ts
// Case-run program for cases 11, 12, 13, 14, 16 and 17 of O221: the check after a write, heard on
// the `files` channel, over a fixture hub and mirror under the system temporary folder. It prints
// what each case gives and asserts nothing.

import { execFileSync } from 'node:child_process';
import { realpathSync, renameSync, symlinkSync } from 'node:fs';
import { join } from 'node:path';
import { Hub } from '../../src/lib/server/core/channels.ts';
import { watchDepositChecks } from '../../src/lib/server/git/deposit/compare/checks.ts';
import { ignoreText } from '../../src/lib/server/git/deposit/deposit-tree.ts';
import { steppedClock } from '../../tests/fixtures/doubles.ts';
import {
    depositTarget,
    gitIn,
    isolateDepositGit,
    offlineOptions,
    writeInside
} from '../../tests/fixtures/hubs/deposit-world.ts';
import { it, scratchDir } from '../../tests/fixtures/scratch.ts';
import { TEXT } from '../../tests/server/text.ts';

isolateDepositGit();

const CODE = { 'README.md': '# dep\n', 'a.py': 'print(2)\n' };

function manifest(id: string, status: string): string {
    return [
        `id: ${id}`,
        'tier: research',
        'stage: exploring',
        `title: "The title of ${id}"`,
        'status:',
        '  line: "the line"',
        'code_availability:',
        `  status: ${status}`,
        '  repo: dep',
        'reproduced:',
        '  status: reproduced',
        '  date: 2026-01-01',
        '  commit: ""',
        ''
    ].join('\n');
}

it('prints cases 11 to 17', async () => {
    const dir = realpathSync(scratchDir('o221-cases-'));
    const hubDir = join(dir, 'hub');
    const mirrors = join(dir, 'mirrors');
    const projects: Record<string, string> = { one: 'deposited', two: 'deposited', waits: 'pending' };
    for (const [id, status] of Object.entries(projects)) {
        writeInside(dir, hubDir, `projects/${id}/project.yml`, manifest(id, status));
        for (const [path, body] of Object.entries(CODE)) {
            writeInside(dir, hubDir, `projects/${id}/code/${path}`, body);
        }
    }
    const target = depositTarget(dir, hubDir, { scan: [{ dir: 'projects' }] });
    const ignore = ignoreText(
        join(hubDir, 'projects', 'one', 'code'),
        target.config.layout.depositIgnored,
        TEXT['server.deposit.ignore_header']
    );
    const bare = join(dir, 'remote', 'dep.git');
    const other = join(dir, 'other');
    execFileSync('git', ['init', '-q', '--bare', '-b', 'main', bare]);
    execFileSync('git', ['init', '-q', '-b', 'main', other]);
    writeInside(dir, other, '.gitignore', ignore);
    for (const [path, body] of Object.entries(CODE)) writeInside(dir, other, path, body);
    gitIn(other, 'add', '-A');
    gitIn(other, 'commit', '-q', '-m', 'First');
    gitIn(other, 'remote', 'add', 'origin', bare);
    gitIn(other, 'push', '-q', 'origin', 'main');
    execFileSync('git', ['clone', '-q', bare, join(mirrors, 'dep')]);
    gitIn(join(mirrors, 'dep'), 'fetch', '-q', 'origin');

    const hub = new Hub();
    const clock = steppedClock();
    const starts: string[] = [];
    const seen = { running: false, ended: (): void => undefined };
    hub.read(['deposits'], (message) => {
        const payload = message.payload as { running: boolean };
        if (payload.running && !seen.running) starts.push(`run at ${clock.at()}`);
        seen.running = payload.running;
        if (!payload.running) seen.ended();
    });
    const settle = async (): Promise<void> => {
        for (;;) {
            await new Promise<void>((done) => setImmediate(done));
            if (!seen.running) return;
            await new Promise<void>((done) => (seen.ended = done));
        }
    };
    const checks = watchDepositChecks({
        hub,
        deposit: () => ({ ...offlineOptions(mirrors, target), into: target }),
        file: join(dir, 'checks.json'),
        reaudit: () => undefined,
        log: (line) => console.log(`   log: ${line}`),
        clock
    });
    const step = async (ms: number): Promise<void> => {
        for (let gone = 0; gone < ms; gone += 500) {
            clock.advance(500);
            await settle();
        }
    };
    const show = (label: string): void => {
        console.log(`${label}: ${starts.splice(0).join(', ') || 'no run'}`);
        const marks = checks.marks();
        const results = checks.results();
        for (const id of ['hub:one', 'hub:two', 'hub:waits']) {
            const result = results[id];
            console.log(
                `   ${id}: mark ${JSON.stringify(marks[id])} verdict ${result === undefined ? 'none' : JSON.stringify(result.deposit)}`
            );
        }
    };
    const files = (root: string, folders?: string[]) =>
        hub.publish('files', folders === undefined ? { root } : { root, folders });

    await checks.checkAll(false);
    starts.splice(0);
    show('after the first run');

    writeInside(dir, hubDir, 'projects/waits/code/new.py', 'print(9)\n');
    files(hubDir, ['projects/waits/code']);
    await step(3000);
    show('case 11, a write in the code folder of a pending project');

    writeInside(dir, hubDir, 'projects/one/code/src/new.py', 'print(3)\n');
    const all = checks.checkAll(false);
    writeInside(dir, hubDir, 'projects/one/code/src/later.py', 'print(4)\n');
    files(hubDir, ['projects/one/code/src']);
    await step(3000);
    await all;
    await settle();
    show('case 12, a message while a run of every project is in flight');

    writeInside(dir, hubDir, 'projects/two/code/__pycache__/a.cpython-312.pyc', 'x');
    files(hubDir, ['projects/two/code/__pycache__']);
    await step(3000);
    show('case 13, a write only inside __pycache__ of a code folder');

    writeInside(dir, hubDir, 'projects/two/code/b.py', 'print(5)\n');
    files(hubDir, ['projects/two/code']);
    files(join(hubDir, 'projects', 'two', 'code'), ['']);
    await step(3000);
    show('case 14, one write heard from two roots, one inside the code folder');

    const link = join(dir, 'linked');
    symlinkSync(hubDir, link);
    writeInside(dir, hubDir, 'projects/two/code/c.py', 'print(6)\n');
    files(link, ['projects/two/code']);
    await step(12_000);
    show('case 17, a message whose root is a link to the hub');

    renameSync(
        join(hubDir, 'projects', 'two', 'project.yml'),
        join(hubDir, 'projects', 'two', 'project.yml.gone')
    );
    files(hubDir, ['projects/two/code']);
    await step(3000);
    show('case 16, a deposit removed between runs, a message for its old code folder');

    checks.close();
    console.log(`timers left: ${clock.held()}`);
}, 120_000);
```

Command: `S=$PWD/.agents/scratch; TMPDIR=$S GIT_CEILING_DIRECTORIES=$S nice -n 10 npx vitest run --config .agents/scratch/vitest.cases.config.ts --root . --silent=false --reporter=verbose`, rerun after this round's changes. Output, as printed (the blank lines and the `stdout | ...` headers between blocks removed):

```
 RUN  v4.1.11 /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O221
after the first run: no run
   hub:one: mark {"tag":"reproduction","changes":0} verdict {"state":"current"}
   hub:two: mark {"tag":"reproduction","changes":0} verdict {"state":"current"}
   hub:waits: mark {"tag":null,"changes":0} verdict none
case 11, a write in the code folder of a pending project: run at 3000
   hub:one: mark {"tag":"reproduction","changes":0} verdict {"state":"current"}
   hub:two: mark {"tag":"reproduction","changes":0} verdict {"state":"current"}
   hub:waits: mark {"tag":"uncommitted","changes":1} verdict none
case 12, a message while a run of every project is in flight: run at 3500, run at 6000
   hub:one: mark {"tag":"uncommitted","changes":2} verdict {"state":"behind","paths":[{"letter":"A","path":"src/later.py"},{"letter":"A","path":"src/new.py"}]}
   hub:two: mark {"tag":"reproduction","changes":0} verdict {"state":"current"}
   hub:waits: mark {"tag":"uncommitted","changes":1} verdict none
case 13, a write only inside __pycache__ of a code folder: run at 9000
   hub:one: mark {"tag":"uncommitted","changes":2} verdict {"state":"behind","paths":[{"letter":"A","path":"src/later.py"},{"letter":"A","path":"src/new.py"}]}
   hub:two: mark {"tag":"reproduction","changes":0} verdict {"state":"current"}
   hub:waits: mark {"tag":"uncommitted","changes":1} verdict none
case 14, one write heard from two roots, one inside the code folder: run at 12000
   hub:one: mark {"tag":"uncommitted","changes":2} verdict {"state":"behind","paths":[{"letter":"A","path":"src/later.py"},{"letter":"A","path":"src/new.py"}]}
   hub:two: mark {"tag":"uncommitted","changes":1} verdict {"state":"behind","paths":[{"letter":"A","path":"b.py"}]}
   hub:waits: mark {"tag":"uncommitted","changes":1} verdict none
case 17, a message whose root is a link to the hub: no run
   hub:one: mark {"tag":"uncommitted","changes":2} verdict {"state":"behind","paths":[{"letter":"A","path":"src/later.py"},{"letter":"A","path":"src/new.py"}]}
   hub:two: mark {"tag":"uncommitted","changes":1} verdict {"state":"behind","paths":[{"letter":"A","path":"b.py"}]}
   hub:waits: mark {"tag":"uncommitted","changes":1} verdict none
case 16, a deposit removed between runs, a message for its old code folder: run at 27000
   hub:one: mark {"tag":"uncommitted","changes":2} verdict {"state":"behind","paths":[{"letter":"A","path":"src/later.py"},{"letter":"A","path":"src/new.py"}]}
   hub:two: mark undefined verdict none
   hub:waits: mark {"tag":"uncommitted","changes":1} verdict none
timers left: 0
 <check mark> .agents/scratch/cases.run.ts > prints cases 11 to 17 2309ms
 Test Files  1 passed (1)
      Tests  1 passed (1)
```

What each case shows:

- Case 11 (a project whose status is `pending`, so it carries no `shipped`): one run. Its mark is read again, from `{null, 0}` to `{"uncommitted", 1}`, and it gets no verdict.
- Case 12: the program writes `src/new.py`, asks `checkAll(false)`, writes `src/later.py` and publishes a message while that run is in flight. The run of every project is drawn at 3500, and the waiting run after it at 6000; the 3500 comes from the program, which moves the clock one step before the run's first push lands. The waiting run reads the file written while the first run was in flight: `src/later.py` is in `hub:one`'s verdict, which now has 2 changes.
- Case 13 (a write only inside `__pycache__`): one run at 9000. `hub:two` stays at 0 changes and its verdict stays `current`.
- Case 14 (one write heard from two roots: the hub, and the code folder itself as a root naming `''`): one run, at 12000.
- Case 17 (a message whose root is a symlink to the hub): no run, checked on the stepped clock through 12000 ms, past the most wait. `foldersNamedUnder` compares the root's spelling with `Deposit.code`'s and does not resolve links.
- Case 16 (`projects/two/project.yml` renamed away, then a message for its old code folder): one run, at 27000. It drops `hub:two`'s mark and result (`mark undefined verdict none`).

### Case 15: the brief's rule got it wrong; the ruling and the run after it

The brief's premise was that the git watcher drops `.git/objects` events. In `src/lib/server/root/watch/git.ts` at main's head, those events were dropped only from the question whether git's state must be read again (`relevant`); every event still added its folder to the `files` window.

The case-run program `.agents/scratch/case15.ts`, in full:

```ts
// Case-run program for case 15 of O221: which `files` messages the git watcher publishes when git
// writes objects into a mirror that lies under a watched root beside a code folder, as `~` holds
// `~/.oculus/deposits` and a hub's code folders. It prints each message and whether
// `foldersNamedUnder` reaches the code folder with it. Writes only under .agents/scratch.

import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, realpathSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { foldersNamedUnder } from '../../src/lib/data/helpers/files/paths.ts';
import { Hub } from '../../src/lib/server/core/channels.ts';
import { gitCredentials } from '../../src/lib/server/core/git/credentials.ts';
import { watchGit } from '../../src/lib/server/root/watch/git.ts';

const scratch = realpathSync(join(import.meta.dirname));
const root = realpathSync(mkdtempSync(join(scratch, 'case15-root-')));
const outside = realpathSync(mkdtempSync(join(scratch, 'case15-outside-')));
const code = join(root, 'hub', 'projects', 'p', 'code');
const mirror = join(root, '.oculus', 'deposits', 'dep');
mkdirSync(code, { recursive: true });
const names: string[] = [];
for (let i = 0; i < 100; i++) {
    writeFileSync(join(code, `f${i}.py`), `print(${i})\n`);
    names.push(`f${i}.py`);
}
execFileSync('git', ['init', '-q', mirror]);

const hub = new Hub();
const heard: unknown[] = [];
hub.read(['files'], (message) => heard.push(message.payload), false);
const watcher = watchGit(hub, {
    always: root,
    depth: () => 0,
    worktreesDir: () => '.worktrees',
    credentials: gitCredentials(() => [])
});
const pause = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** git update-index --add over the code folder's files into the mirror, a temporary index outside. */
function hashCode(index: string): void {
    execFileSync(
        'git',
        ['--git-dir', join(mirror, '.git'), '--work-tree', code, 'update-index', '--add', '-z', '--stdin'],
        { cwd: code, input: names.join('\0') + '\0', env: { ...process.env, GIT_INDEX_FILE: index } }
    );
}

function report(phase: string): void {
    console.log(`== ${phase}: ${heard.length} message(s)`);
    for (const one of heard.splice(0)) {
        const files = one as { root: string; folders?: string[] };
        const shown = files.folders === undefined ? '(no folders)' : JSON.stringify(files.folders.slice(0, 4)) + ` (${files.folders.length} folders)`;
        const objects = (files.folders ?? []).some((folder) => folder.includes('.git/objects'));
        console.log(`   root=${files.root === root ? '<root>' : files.root} folders=${shown} reaches code folder: ${foldersNamedUnder(files.root, files.folders, code)} names .git/objects: ${objects}`);
    }
}

await pause(3000);
report('start');
execFileSync('git', ['-C', mirror, 'hash-object', '-w', '--stdin'], { input: 'one blob\n' });
await pause(3500);
report('A: one new loose object written into the mirror');
hashCode(join(outside, 'index-1'));
await pause(3500);
report('B: update-index --add of 100 code files, new blobs into the mirror');
hashCode(join(outside, 'index-2'));
await pause(3500);
report('C: the same update-index again, every blob already held (freshened only)');
watcher.close();
process.exit(0);
```

Command: `S=$PWD/.agents/scratch && TMPDIR=$S GIT_CEILING_DIRECTORIES=$S nice -n 10 node .agents/scratch/case15.ts`. The program waits in real time, since the events come from the operating system's file watch; it is a case-run program, not a test. On the unchanged tree the program (in the form of that run, before the `names .git/objects` column was added and with `foldersNamedUnder` imported from `files-named.ts`) printed:

```
== start: 1 message(s)
   root=<root> folders=[".oculus/deposits/dep/.git",".oculus/deposits/dep/.git/objects"] (2 folders) reaches code folder: false
== A: one new loose object written into the mirror: 1 message(s)
   root=<root> folders=[".oculus/deposits/dep/.git/objects",".oculus/deposits/dep/.git/objects/20"] (2 folders) reaches code folder: false
== B: update-index --add of 100 code files, new blobs into the mirror: 2 message(s)
   root=<root> folders=(no folders) reaches code folder: true
   root=<root> folders=[".oculus/deposits/dep/.git/objects",".oculus/deposits/dep/.git/objects/2a",".oculus/deposits/dep/.git/objects/59",".oculus/deposits/dep/.git/objects/ba"] (8 folders) reaches code folder: false
== C: the same update-index again, every blob already held (freshened only): 1 message(s)
   root=<root> folders=(no folders) reaches code folder: true
```

A run of the checks writes objects into more than 64 object folders, the watcher then publishes a whole-root message `{ root }`, and that message reaches every code folder under the root; freshening objects git already holds does the same (phase C). With `~` a workspace root, every run of the checks would start the next run three seconds later, without end.

The orchestrator's ruling (`O221-cases.md`): option (a). The git watcher leaves out of the `files` window every event whose path runs through a `.git/objects` folder, at any depth below the root; the git re-read and `touch` stay as they are, and the comments are rewritten. Case 15 is checked by this program, rerun after the change; no test is kept for it, and the program is deleted after the run.

Rerun after this round's changes, same command, the program as quoted:

```
== start: 0 message(s)
== A: one new loose object written into the mirror: 0 message(s)
== B: update-index --add of 100 code files, new blobs into the mirror: 0 message(s)
== C: the same update-index again, every blob already held (freshened only): 0 message(s)
```

By reading, the checks write in three places, and now in no others: objects, into the mirror's `.git/objects`, which the window now leaves out; a temporary index under the system temporary folder, outside every root; and the results file under `~/.oculus`, which holds no code folder. Their status read of a mirror (`statusIn`) now runs with `--no-optional-locks` (Repair round 1, item 2), so it no longer rewrites the mirror's own `.git/index`. So a run of the checks gives no message that reaches a code folder.

### Case 2: the ruling

The ruling's text replaces the brief's: "Messages for one project every 2000 ms of the fake clock, from 0 to 18000: one run at each most wait while the messages go on (at 10000 and at 20000), and one after the last message's quiet only when that quiet ends before the next most wait; never one per message." The row publishes at 0, 2000, ..., 18000 and expects runs at 10000 and 20000. The last message's quiet would end at 21000, after the most wait that started at 10000 has already run the check at 20000, so no third run comes.

### Cases 18 to 27: by reading the unchanged views

- Case 18: `Deposits.svelte`'s toolbar held New Deposit, Fetch All, Toggle Filters, Show and then `ViewTools`; at a narrow width its overflow popover held the four as well.
- Case 19: the DEPOSITS head drew its name and count, and nothing else.
- Case 20: Show was a text button "Show" whose hover was `deposits.show_title`, "The rows the list shows, by their deposit status and whether they need attention".
- Cases 21 and 22: with no row left, an `Empty` sentence replaced the whole list, so no DEPOSITS section was drawn.
- Case 23: no control on the head.
- Case 24: the toolbar drew Fetch All and `ViewTools`.
- Case 25: Fetch All turned while `pressed || checking()`.
- Case 26: the head had no tab stops.
- Case 27: a save in a code folder changed nothing on the row until the next run (start, automatic fetch, Fetch All, or an action on the deposit).

## DONE / NOT DONE

Every check below was run from the worktree's root after the last change, over the 26 files `.agents/scratch/changed.lst` held (every path `git status --short` lists under `src`, `tests` and `config` but the deleted `files-named.ts`, plus `DepositTools.svelte`).

| Item | State | Command and output |
| --- | --- | --- |
| Part A, items 1 to 5 | DONE | the new test passes (item 4); `cases.run.ts` and `case15.ts` printed what is quoted above |
| Part A, item 6 | DONE | `grep -rn "show_title\|files-named" src config docs README.md tests --exclude=local.yml`: no output, exit 1 |
| Part A, item 7 | DONE | read; `docs/HELP.md:153` is in "Doc text" |
| Cases ruling, case 15 | DONE | `case15.ts` rerun: 0 messages in every phase |
| Part B, items 8 to 15 | DONE | read; `show_title` grep above, exit 1 |
| Round 1, P2 | DONE | `locks.ts` quoted; `deposit-git.ts:386-394`; deposit tests in item 4 pass |
| Round 1, St1 | DONE | `grep -rn "steppedClock" tests/server/machine/runs/lint/`: only `eslint-life.test.ts:18` and `:46`; `eslint-life.test.ts` passes in item 4 |
| Round 1, St2, St3 | DONE | comment-width passes in item 4; the paths grep is quoted above |
| 1. prettier, eslint | DONE | `All matched files use Prettier code style!`, `prettier exit=0`; `eslint exit=0` |
| 2. ASCII gate | DONE | no output, `ascii exit=0` |
| 3. `npm run check` | DONE | `COMPLETED 4801 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`, `check exit=0` |
| 4. 18 test files | DONE | `Test Files  4 passed (4)`, `Tests  24 passed (24)` for the four files rerun at `--testTimeout=60000`; the other 14 passed in the first run (below) |
| 4. folder check | DONE | `sh utils/tree/folder-check.sh`: no output, `folder-check exit=0` |
| 5. 57 other test files | DONE | `--testTimeout=60000`: `Test Files  57 passed (57)`, `Tests  583 passed (583)` |
| 6. unused exports | DONE | 330 lines; `diff .agents/scratch/unused-exports-base.txt .agents/scratch/unused-now.txt`: no output, `diff exit=0` |
| 7. diagrams | DONE | `npm run diagrams`: `diagrams exit=0`; `npx vitest run --testTimeout=60000 tests/checks/diagrams/diagrams.test.ts`: `Test Files  1 passed (1)`, `Tests  47 passed (47)` |
| 8. item 8 grep | DONE | 173 hits outside `docs/diagrams`, every hit read; the sentences made false are rewritten (list below) |

The ASCII gate command: `LC_ALL=C perl -ne 'my $l = $_; $l =~ s/\xC3[\x80-\xBF]//g if $ARGV =~ m{^config/}; print "$ARGV:$.:$_" if $l =~ /[^\x20-\x7E\n]/; close ARGV if eof' $(cat .agents/scratch/changed.lst)`.

Item 4's files: the brief's twelve, the cases ruling's three (`git-scan-depth.test.ts`, `workspace-follow.test.ts`, `served-roots.test.ts`), and this round's `tests/server/machine/runs/lint/eslint-life.test.ts`, `tests/server/git/deposit/deposit-compare.test.ts` and `tests/server/git/git-write.test.ts`. Its first run, `env -u TMPDIR nice -n 10 npx vitest run --maxWorkers=4 --reporter=dot <the 18 files>`: `Test Files  4 failed | 14 passed (18)`, `Tests  6 failed | 155 passed | 2 skipped (163)`; all six failures `Error: Test timed out in 5000ms.`, in `catalog-file-keys.test.ts`, `history.test.ts`, `deposit-rows.test.ts` (two) and `compare/checks.test.ts` (two: 'gives each row its verdict and its finding, and keeps the results in the results file' and 'reads a verdict for a project whose last fetch failed once a Fetch of the Deposits view goes through'). Those four files were rerun with `--testTimeout=60000`, as the brief allows, and passed (row above). The two skipped tests are `config-folder.test.ts`'s `it.skipIf(!REAL.asked)` cases (lines 534 and 710), which run only against the real hub.

Item 5's 57 files: every `*.test.ts` outside `tests/checks/` that `grep -rlE "<module>(\.ts|\.svelte)?['\"]" tests` names for a changed module (`compare/checks`, `deposit/deposit-git`, `process/server-context`, `watch/git`, `helpers/files/paths`, `life/present.svelte`, `latex/latex.svelte`, `terminal/commands.svelte`, `sources/files.svelte`, `system/deposit.svelte`, `system/docs.svelte`, `debug/debug.svelte`, `tree/TreeItem`, `tree/TreeSection`, `deposits/Deposits`, `deposits/DepositList`, `deposits/DepositTools`, `deposits/deposit-show`, `fixtures/doubles`, `files-named`, `lint-fixture`), less item 4's files, plus `tests/server/root/watch/settings-watch.test.ts`: `tests/data/helpers/hub-names.test.ts`, `tests/routes/docs/memories.test.ts`, `primary-key.test.ts`, `wallpaper.test.ts`, `tests/routes/files/fs.test.ts`, `tests/routes/git/clone.test.ts`, `credentials.test.ts`, `untracked.test.ts`, `tests/routes/hubs/hub-routing.test.ts`, `hub-secrets.test.ts`, `make.test.ts`, `tests/routes/machine/commands.test.ts`, `cpp.test.ts`, `debug.test.ts`, `schedules.test.ts`, `tests/routes/replace/writing-fix.test.ts`, `tests/routes/sessions/website.test.ts`, `tests/server/accounts/connect/account-rows.test.ts`, `accounts.test.ts`, `oauth.test.ts`, `tests/server/accounts/mail/routes.test.ts`, `tests/server/files/open-files.test.ts`, `tests/server/git/clone-exclude.test.ts`, `clone.test.ts`, `folder.test.ts`, `refs/cherry-pick.test.ts`, `tests/server/git/deposit/compare/code-tree.test.ts`, `deposit-commit.test.ts`, `deposit-index.test.ts`, `deposit-remote.test.ts`, `deposit.test.ts`, `tests/server/machine/apps/tools/terminals/terminals-page.test.ts`, `tests/server/machine/apps/tools/workspace.test.ts`, `tests/server/machine/apps/watch-no-primary.test.ts`, `tests/server/machine/hpc/submit-files.test.ts`, `tests/server/machine/pty/agent-pane.test.ts`, `channel-resize.test.ts`, `channel.test.ts`, `ended.test.ts`, `pane-screen.test.ts`, `sessions.test.ts`, `tests/server/machine/runs/lint/eslint-trust.test.ts`, `lint-route.test.ts`, `writing.test.ts`, `tests/server/machine/runs/schedules/approval.test.ts`, `file.test.ts`, `record.test.ts`, `run.test.ts`, `watch.test.ts`, `tests/server/root/eslint-switch.test.ts`, `vite-restart.test.ts`, `watch/settings-watch.test.ts`, `tests/state/client/held-unsaved.test.ts`, `tests/state/sessions/served-roots.client.test.ts`, `terminal/grid-size.test.ts`, `tests/state/system/deposit-route.test.ts`, `tests/ui/controls/editor/lsp-transport.test.ts`.

Item 8: the sentences rewritten are in `checks.ts` (head comment), `deposit-git.ts:39-46` and `:386-387`, `server-context.ts:216-220`, `config/options/behavior.yml:95`, `paths.ts:5-16` and its `files` paragraph, `Deposits.svelte` (the toolbar paragraph and the limited tab's sentence), `DepositList.svelte` (head comment), `deposit-show.svelte.ts:1-3`, `TreeItem.svelte:26-28`, `TreeSection.svelte:42-44` and `git.ts` (head comment and `heard`). Every other hit stays true, among them `deposit-routes.ts`, `mirror-root.ts`, `autofetch.ts`, `git-start.ts`, `deposit.svelte.ts:74`, `deposit-words.ts`, `Section.svelte:12-14`, `config/text/views/boards/deposits.yml:28,35`, `config/text/server.yml:469`, `docs/HELP.md:150` and `:215`, `docs/templates.md:394-422` and `docs/data-map.md:144`.

`npm run diagrams` rewrote ten files under `docs/diagrams/` (`channels`, `layer-server`, `layer-state`, `layer-views`, `layers`, each `.dot` and `.svg`), by line numbers and counts only.

### How many times the checks ran

- The last round, after this round's last change, ran once: prettier `--check` once, eslint once, the ASCII gate once, `npm run check` once, item 4 once with the default timeout and once more for its four timed-out files with `--testTimeout=60000`, `folder-check.sh` once, item 5 once, `unused-exports.sh` once, `npm run diagrams` once and its test once, the item 8 grep once.
- No whole-suite command ran in the step: no `npm run test:quick`, `npm test`, `npm run test:checks`, `npm run test:landing`, `npm run test:slow`, and no `npx vitest run` without a file named.

### Checks of spec.md

The history-word grep over the comment lines and test titles the step added or changed, `{ git diff -U0 -- src tests config | grep '^+' | grep -v '^+++'; sed 's/^/+/' src/lib/views/boards/deposits/DepositTools.svelte; } | grep -E "^\+\s*(//|\*|/\*\*|#)|^\+.*\b(it|describe)\(" | grep -inE "before|used to|no longer|still|always has been|always had|as before|previously|the step adds|after this package lands"`:

```
57:+// manifest, and before the first run none is held. The projects a message reaches wait together:
63:+ * Milliseconds of quiet after the last `files` message that reached a code folder before its
72:+    /** Milliseconds of quiet after a write before its check; `QUIET_MS` when absent. */
142:+    // row is closed. A tab limited to a project draws Fetch All before them. In a tab that lists
194:+    /** Publish the messages before the checks start, so their reader is handed the last at once. */
```

Each hit is time order inside the behaviour described (a run before the first, a quiet before a check, a control drawn before others, messages published before a start), never a comparison with an earlier state of the code. No hit names history. The history test passes (item 4).

The slow tag: `grep -n "module-tag" tests/server/git/deposit/compare/checks.test.ts` prints

```
26:// @module-tag slow: its cases run real git over fixture mirrors, so npm test leaves it out.
```

So the new test sits in a file `npm test` leaves out (`package.json:15`, `vitest run --tagsFilter '!slow' --exclude 'tests/checks/**'`). It cannot move to a file `npm test` runs: its rows run the real checks over fixture mirrors with git. It was run alone with `npx vitest run` in every run quoted here.

## Files with line counts

From `wc -l` after the last change; changes from `git diff --numstat -- src tests config`. The brief names no base copy, so the list is made from `git status --short` and `git diff`.

| File | Lines | Change |
| --- | --- | --- |
| `src/lib/server/git/deposit/compare/checks.ts` | 599 | +91 -1 |
| `src/lib/data/helpers/files/paths.ts` | 367 | +99 -5 |
| `src/lib/state/shared/answers/files-named.ts` | deleted (85 at HEAD) | -85 |
| `src/lib/server/root/watch/git.ts` | 844 | +41 -22 |
| `src/lib/server/git/deposit/deposit-git.ts` | 737 | +15 -11 |
| `src/lib/server/root/process/server-context.ts` | 237 | +2 -1 |
| `src/lib/state/life/present.svelte.ts` | 848 | +1 -2 |
| `src/lib/state/sessions/latex/latex.svelte.ts` | 735 | +1 -2 |
| `src/lib/state/sessions/terminal/commands.svelte.ts` | 876 | +1 -1 |
| `src/lib/state/sources/files.svelte.ts` | 158 | +1 -2 |
| `src/lib/state/system/deposit.svelte.ts` | 536 | +1 -1 |
| `src/lib/state/system/docs.svelte.ts` | 416 | +1 -1 |
| `src/lib/state/system/machine/debug/debug.svelte.ts` | 842 | +1 -2 |
| `src/lib/ui/tree/TreeItem.svelte` | 486 | +2 -1 |
| `src/lib/ui/tree/TreeSection.svelte` | 124 | +2 -1 |
| `src/lib/views/boards/deposits/Deposits.svelte` | 511 | +63 -70 |
| `src/lib/views/boards/deposits/DepositList.svelte` | 243 | +32 -2 |
| `src/lib/views/boards/deposits/DepositTools.svelte` | 100 | new |
| `src/lib/views/boards/deposits/deposit-show.svelte.ts` | 216 | +3 -3 |
| `config/catalogs/glyphs.yml` | 286 | +2 |
| `config/catalogs/icons.yml` | 285 | +2 |
| `config/options/behavior.yml` | 2205 | +1 -1 |
| `config/text/views/boards/deposits.yml` | 94 | -1 |
| `tests/server/git/deposit/compare/checks.test.ts` | 870 | +225 -5 |
| `tests/fixtures/doubles.ts` | 172 | +67 -5 |
| `tests/server/machine/runs/lint/lint-fixture.ts` | 238 | -43 (round 1 write list) |
| `tests/server/machine/runs/lint/eslint-life.test.ts` | 157 | +2 -2 (round 1 write list) |
| `docs/diagrams/*` (10 files, generated) | as `npm run diagrams` writes them | counts and line numbers |

Every `.ts` file is at or under 880 lines and every component at or under 520. No changed file is listed in `utils/tree/size-allow.txt`. `src/lib/data/helpers/files/` keeps its ten entries.

Edits to existing test code, from `git diff tests/`:

- `checks.test.ts`, `beforeAll`: before `dir = scratchDir('oculus-deposit-checks-');`; after `dir = realpathSync(scratchDir('oculus-deposit-checks-'));`, with a comment saying a published `files` message then names a folder as `Deposit.code` does.
- `checks.test.ts`, `ownHub`: before `function ownHub(name: string, projects: readonly string[]): WriteTarget`; after a third parameter `repos: Readonly<Record<string, string>> = {}`, each project's manifest given `repo: repos[project]`, its doc comment naming the mirror `repos` names. Existing callers pass two arguments and get what they got.
- `checks.test.ts`: a new head-comment paragraph on the `files` streams; imports `realpathSync`, `statSync`, `DepositMark`, `FilesPayload` and `steppedClock` added.
- `tests/fixtures/doubles.ts`: the head comment names `steppedClock`; new `SteppedClock` type (`at`, `advance`, `held`, `armed`) and `steppedClock()`, whose doc comment says how it differs from `manualClock`.
- `tests/server/machine/runs/lint/lint-fixture.ts`: its exported `steppedClock()` (`advance`, `pending`, `armed`) removed.
- `tests/server/machine/runs/lint/eslint-life.test.ts`: `steppedClock` imported from `../../../../fixtures/doubles.ts` in place of `./lint-fixture.ts`.

No existing assertion, allow list or predicate changed.

## Judgment calls

1. **Show's stand-in glyph** is `"=v"`. Before it was added, `grep -cF ': "=v"' config/catalogs/glyphs.yml` printed 0, and `grep -nF '"=v"'` and `grep -nF "'=v'"` over the file printed nothing.
2. **The two waits as options**: `quiet?: number` and `mostWait?: number` of `DepositChecksOptions`, named as `lockWait` is, defaulting to `QUIET_MS = 3000` and `MOST_WAIT_MS = 10_000`.
3. **What a message is matched against**: the code folders of the rows the last run read that have a made mirror and that `hasDeposit` holds for, built in `run()` from the same `mirrors` map the marks are read from.
4. **Fetch All on the head is `compact`**, as the brief says a head's control is; in a tab limited to one project the toolbar's Fetch All keeps `small`.
5. **The empty sentence is wrapped in `<li role="none">`** inside the section's list, so it stays valid list markup with no list item read out. The look on landing confirms how it draws.
6. **The empty sentence is chosen by the derived value `none`**, with the same conditions as the code it replaces: `deposits.empty` when no deposit exists, `repositories.all_closed` when rows are left but all are closed, otherwise `deposits.none_shown`, or `deposits.none_shown_hidden` when the filter bar is hidden.
7. **A tab limited to one project** keeps its two sentences in place of the list (`deposits.project_gone`, `repositories.all_closed`): item 11 covers only a tab of every deposit, and the screen list says "as now" for a tab opened for one project.
8. **`inObjectStore` in git.ts** is a module-level function splitting the path on `/` and `\`, so a Windows path from `fs.watch` is matched too. It drops an event whose path runs through `.git/objects` at any depth, the folder `.git/objects` itself included.
9. **The comment reflow in deposit-git.ts** reaches line 46 from line 39, by reflow only.
10. **The moved helpers are unchanged** (`segments`, `holds`, `resolved`, `folderOf`, `namedFolders`); none collides with a `paths.ts` name. None replaces a `paths.ts` function: `foldedPath` splits on `/` only and adds a leading `/`, while `segments` and `resolved` also read `\` and answer without a leading `/`, so their answers differ for `a\b` and for a relative path.
11. **The one stepped clock's count is named `held`**, the name `checks.test.ts` reads; the lint copy's `pending` had no reader.
12. **`steppedClock.advance` runs timers in due order**, each seeing the time at its own due time: a timer set at 2000 for 3000 ms runs at 5000, not at the end of the step.
13. **The reason for `--no-optional-locks`** sits as a two-line comment above the argument list that carries it, since one clause beside the flag inside the array would pass the 100-column line.

## Visible changes, before and after, for the look

### Part B, the Deposits view

**Case 18. Toolbar of a tab listing every deposit, at about 285 px.** State: open the Deposits view from the Explorer page and narrow the pane to about 285 px. Before: New Deposit, Fetch All, Toggle Filters, Show, View as List/Tree and `...`, the overflow popover holding the four as well. After: View as List/Tree and `...` only; the `...` menu holds Pull, Push, Fetch, Sync, Publish Branch, the stashes, the tags, and Reopen Closed Repositories while a row is closed, and no Fetch All, Toggle Filters, Show or status ticks.

**Case 19. The DEPOSITS header.** State: the same tab, the pointer away from the header; then fold the section. Before: the name and the count. After: the name and the count, then four icon buttons at full strength, open or folded: New Deposit (`+`); Fetch All (the fetch icon, hover "Fetch every deposit with a remote, then read the tag of every row again"); Toggle Filters (the sliders icon); Show (the list-filter icon).

**Case 20. Show.** State: hover Show, then open it. Before: a text button "Show", hover "The rows the list shows, by their deposit status and whether they need attention". After: an icon button whose hover and accessible name are "Show"; its menu holds the status ticks and Needs attention.

**Case 21. No row left.** State: a fresh tab, no row chosen, the filter bar hidden, every status unticked in Show. Before: "No deposit is left by what Show ticks and the filter bar keeps. Tick more statuses in Show, untick Needs attention, or press Toggle Filters and clear the filters." in place of the list, no header. After: the DEPOSITS header with its four buttons and the count 0, the same sentence under it; ticking a status back in Show brings the rows back.

**Case 22. Every row closed.** State: close every row. Before: the `repositories.all_closed` sentence in place of the list, no header. After: the header with its four buttons and the count 0, the same sentence under it; Reopen Closed Repositories shows as the toolbar's button and in its `...` menu.

**Case 23. A narrow pane.** State: narrow the pane to about 200 px. Expected: the header's name gives way to the four buttons, and no button is cut.

**Case 24. A tab opened for one project.** State: open the Deposits tab from a project card. Before and after: the toolbar draws Fetch All, View as List/Tree and `...`; the header draws no button.

**Case 25. Fetch All turning.** State: press Fetch All on the header; separately, save a file in a deposited project's code folder. After: Fetch All turns until the run of the checks ends, and a few seconds after the save it turns while the check after the save runs.

**Case 26. Keyboard focus on the header.** State: the focus on the DEPOSITS head row, then Tab; then the focus on a deposit's row, then Tab. After: from the head row, Tab moves through New Deposit, Fetch All, Toggle Filters and Show in that order; from a deposit's row they are no tab stops.

### Part A, the check after a write

**Case 27. A save in a code folder, on 8790.** State: edit and save a file in a deposited project's code folder. Before: the row's count and tag changed only at the next run (start, automatic fetch, Fetch All, or an action on the deposit). After: within about three to five seconds the row's count goes up and the tag "changes not committed" appears, and the mirror's `FETCH_HEAD` time is unchanged; with the edit put back, the next check returns the row to its earlier count and tag.

**A whole-root message.** This is the behaviour the brief's decision 3 chose; it is stated here, not changed. View: the Deposits view of a tab listing every deposit, with the hub's Repositories view open beside it. State: in the hub's Repositories view, Stage, Commit, Pull or Discard on a watched root that holds deposited projects' code folders; or let an automatic fetch of that root run. Before: the deposit rows changed only at the next run of the checks. After: each such action, and each automatic fetch of the root, makes the git watcher send a whole-root `files` message (`refresh` in `git.ts`, called by the git route's `refresh` at `src/routes/api/(git)/git/+server.ts:43-44` and by the automatic fetch), and about 3 s later the checks run for every made deposit under that root, with no fetch; Fetch All on the DEPOSITS header turns during that run, and each row's count and tag are read again.

**A deposit route action that writes the code folder.** Also stated, not changed. View: the Deposits view, a deposit chosen. State: Take into Code Folder, or Discard in the deposit's Changes, on a deposit whose code folder lies under a watched root. Before: the deposit route ran the project's checks once after the action. After: the deposit route still runs them after the action, and the write to the code folder gives a `files` message that runs a second check of the project about 3 s later; Fetch All on the header turns during each of the two runs.

### The git watcher's `.git/objects` events, by the cases ruling

1. **A folder inside `.git/objects` in the Files view.** State: open a repository's `.git/objects` folder, or a folder under it, in the Files view with hidden folders shown, then run a git command that writes objects (a commit, a fetch). Before: the listing refreshed. After: those writes do not refresh it; it shows new objects when it is read again. The same holds for the `.git` folder's listing when `.git/objects` itself is created.
2. **Large object writes reach no follower.** State: a pull, a fetch or a run of the deposit checks that writes into more than 64 object folders under a workspace root. Before: the watcher sent a whole-root `files` message, and every follower of the channel (the Files view, the Changes group, LaTeX, Present, Debug, the docs reader and the deposit checks) took every folder of that root as changed. After: no such message; the writes git's index, refs or work tree make in the same change are still heard.

### The status read of a mirror, by repair round 1

Nothing is drawn differently. A run of the deposit checks no longer rewrites a mirror's `.git/index` or writes `.git/index.lock`, so a Stage, Commit or Take in a deposit is never refused for a lock a check holds.

## Anything in the brief that was wrong or impossible

1. **Case 15's premise.** The brief said the git watcher drops `.git/objects` events (git.ts head comment, "`.git/objects` is dropped with them"). That held only for the git re-read; the `files` window took every event. The first run above shows the whole-root message after a run's object writes. Ruled option (a), built, rerun with 0 messages.
2. **Case 2's expected runs.** As written ("for 20000 ms ... one after the last message's quiet"), it gave runs at 10000 and 20000 and no third. Ruled as quoted above.
3. **Item 9 asks for `git grep`**, which spec.md's git rule does not allow a builder (Repair round 1, item 7).
4. **Verify item 4 under load.** Several of its tests do not finish within 5000 ms at four workers; the brief's `--testTimeout=60000` rerun is quoted.
5. **Case 15's reading in the first report missed the status read.** `statusIn` ran `git status` without `--no-optional-locks` and could rewrite a mirror's index; fixed in repair round 1, item 2.

## Doc text

`grep -n "the checks also run at start" docs/HELP.md` prints:

```
153:- Pull, stashes, tags, branches and worktrees act on the mirror only; a commit on a mirror is made and sent through the deposit's own route: Commit and its list, Sync Changes, Publish Branch, the Graph's Push and Publish Branch, Continue of a rebase, and the `...` menu's Push, Sync, Publish Branch and Push Tags. Check Deposits fetches every mirror with a remote, then compares what each code folder would ship with `origin/main` and the project's `reproduced.commit` with the deposit; the checks also run at start and after each automatic fetch, and a hub turns them off with `audit: { deposit_freshness: false }`.
```

Replacement line:

```
- Pull, stashes, tags, branches and worktrees act on the mirror only; a commit on a mirror is made and sent through the deposit's own route: Commit and its list, Sync Changes, Publish Branch, the Graph's Push and Publish Branch, Continue of a rebase, and the `...` menu's Push, Sync, Publish Branch and Push Tags. Fetch All, on the DEPOSITS section's header, fetches every mirror with a remote, then compares what each code folder would ship with `origin/main` and the project's `reproduced.commit` with the deposit; the checks also run at start, after each automatic fetch, and a few seconds after the writes to a file of a project's code folder pause, that last run with no fetch, and a hub turns them off with `audit: { deposit_freshness: false }`.
```

The line also names a control "Check Deposits", which nothing draws: `grep -rn "Check Deposits" src config --exclude=local.yml` printed nothing, and the control is `deposits.fetch_all`, "Fetch All". The replacement names it Fetch All.

No other line of `docs/HELP.md` is made false. `docs/HELP.md:150` ("the project boards' filter bar under the toolbar", "Toggle Filters, left of Show") stays true, and so does `docs/HELP.md:215` ("then runs the deposit checks").
