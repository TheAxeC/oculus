# O228 builder report: handed back after the cases' first run

NOT done: every item of "What to build" (1 to 8). The step is handed back before any code change, as the launch prompt and `spec.md` "Read first" item 1 require, because case C4b contradicts the fold rule of "What to build" item 2. No file under `src`, `config` or `docs` is changed. What is done: the first run of every case on the unchanged tree (quoted below), and G139's test rows C7 to C10 written and run red on the unchanged tree.

## Open items of the state file

The state file's "Open items" section holds no entry. Its text, verbatim (`sed -n 205,207p .scratch/migration/orchestrator-state.md`):

```
## Open items (only what Axel must rule on; every report tells him these in plain words, decisions first, until he has ruled)

An entry leaves this list for the closed log the moment Axel rules on it. What a review or a look found and no brief covered is not an open item: it is folded into an existing step in `plan.md` (Z468), never booked as a step of its own.
```

## The case the brief's rules get wrong: C4b against item 2's fold

The rule, "What to build" item 2: "The fold holds the group's shells other than the head and every process a folded shell started, at any depth, other than the head: the wrappers and what they run, such as `head -` and `git` under `sh -c`".

The case, C4b: "A pane shell with two children that are no shell, started at 10:00:00 and 10:00:05: the head is the first; the second is under the head outside the fold."

The contradiction: the pane shell is a shell and not the head, so by the rule it is in the fold (C2 confirms it: the fold of C2 holds `zsh`, the pane). The second child is a process that folded shell started, at depth one, and it is not the head. By the rule it is in the fold; C4b puts it outside. No reading of item 2 gives C4b's result.

A second point of the same sentence that C2 settles only by a reading: in C2 `caffeinate` is a child of `claude` (the head), which the pane `zsh` (a folded shell) started, so `caffeinate` is a process a folded shell started "at any depth". C2 puts it outside the fold, and the decision bullet ("a child of the head that no shell started stays outside it") agrees. That holds only if "at any depth" means a descent that does not pass through the head. I read it so; it is no conflict once read that way, but the ruling below fixes it in words.

Result on the unchanged tree (case-run program below, line `C4b`): `head: /bin/zsh | rows: npm run dev, claude`; the unchanged tree has no fold and heads the group by the pane process.

Options for the orchestrator:

- (a) The fold holds the group's shells other than the head, and every other process whose nearest ancestor in the group that is a shell or the head is a shell other than the pane process; a process the pane shell started directly that is no shell (the head, and any second program such as C4b's `npm run dev`) stays outside the fold, under the head, with what it started. C2 gives `zsh`, `sh`, `git`, `zsh -c`, `head -` (5) with `caffeinate` outside; C4b gives the second child outside; C14 gives the script inside (it is itself a shell, `bash`). Pros: C2, C3, C4, C4a, C4b and C14 all hold as written; a program the pane shell runs is never hidden in a fold named "shell processes". Cons: the rule sentence of item 2 is reworded.
- (b) Keep item 2's sentence as written and change C4b: the second child folds. Pros: the rule stays one sentence. Cons: a second program started from the terminal's shell (a dev server started before `claude`) is hidden in the fold under the words "N shell processes", which the screen list's item 3 ("the shell processes ... folded under it") does not describe.

Recommended (a). (b) is the lazy option: it changes the case to fit the sentence and hides a program the reader runs.

## The cases' first run

Command, from the worktree's root: `S=$PWD/.agents/scratch/tmp; TMPDIR=$S GIT_CEILING_DIRECTORIES=$S CASES=first nice -n 10 npx vitest run --config .agents/scratch/vitest.config.ts --root . --silent=false --reporter=verbose`. The program and its config are quoted at the end of this report and removed from the worktree with `.agents/scratch/`. Output, as printed (the vitest banner removed):

```
C1 | the arrange() of the unchanged tree takes no session reader: arrange(rows, terminalById, label)
C1 record name=id, title empty | name: "0e56d5-shell" | head: /bin/zsh | rows: 
C1 record with neither name nor title | name: "" | head: /bin/zsh | rows: 
C2 | name: "0e56d5-shell" | head: /bin/zsh | rows: claude --resume x, caffeinate -i -t 300, /bin/sh -c exec 3<&0; git status, git status, /bin/zsh -c source snapshot, head -
C3 | name: "0e56d5-shell" | head: claude --resume y | rows: /bin/sh -c x, git log
C4 | name: "0e56d5-shell" | head: /bin/zsh | rows: 
C4a login shell | name: "0e56d5-shell" | head: -zsh | rows: claude
C4b | name: "0e56d5-shell" | head: /bin/zsh | rows: npm run dev, claude
C14 | name: "0e56d5-shell" | head: claude --resume z | rows: /bin/zsh -c source snapshot, bash code/hpc/test_run_all.sh
C4c | count: 7 | stop question: End the terminal '0e56d5-shell' (/bin/zsh, pid 100)? Every process under it ends with it, including any started there by hand.
C6 | a saved page carrying shown, read back: ["id","label","workbench"]
C11 setting | findings naming cv_fields or prefer: []
C11 manifest | findings on weighted (cv: rank: 3) and probe (cv: nonsense: 1): [["/projects/active/probe/project.yml","cv.nonsense","key cv.nonsense is not declared by the schema of this file"]]
C12/C13 | schema names: ["hub-config","workspace"]
C12 hub three parts | [[2,"literature.prefer","key literature.prefer is not declared by the schema of this file"]]
C12 hub other part | [[2,"literature.prefer","key literature.prefer is not declared by the schema of this file"]]
C13 workspace root | [[9,"settings.arrangements.manual.root.view[0].state.root","key settings.arrangements.manual.root.view[0].state.root is not declared by the schema of this file"]]
 <check mark> |case-unit| .agents/scratch/first.case.test.ts > O228 cases, first run 5662ms
      Tests  1 passed (1)
```

(`<check mark>` stands for vitest's check mark glyph.)

Each case, by its name:

- C1. Run (lines `C1`). The unchanged `arrange()` has no reader of the session a terminal runs: a record named by its id with an empty title gives "0e56d5-shell", and a record with neither name nor title gives the empty text, not its id. The session case cannot be run before the change, since nothing hands `arrange()` a session.
- C2. Run (line `C2`). The head is the pane `/bin/zsh`; every other process is a plain row; there is no fold.
- C3. Run (line `C3`). The head is the pane `claude`; the `sh -c` and `git` are plain rows.
- C4. Run (line `C4`). The head is `zsh`, no other row.
- C4a. Run (line `C4a login shell`): `-zsh` heads its group, `claude` is a plain row. Reading: `grep -rn "etc/shells" src tests config` prints nothing (exit 1), so no code reads a shells list. The machine's `/etc/shells` (`cat /etc/shells`) holds four `#` lines, one blank line and `/bin/bash`, `/bin/csh`, `/bin/dash`, `/bin/ksh`, `/bin/sh`, `/bin/tcsh`, `/bin/zsh`.
- C4b. Run (line `C4b`): the head is the pane `zsh`; both children are plain rows. The case is handed back (section above).
- C4c. Run (line `C4c`): the count is 7, every process of the group; the question names the group's name and the pane's command and pid.
- C5. Reading: `src/lib/views/system/workbench/Pages.svelte:217` draws `{#each shown as page, at (page.id)}` over `pages()` as one flat list; no grouping function exists (`grep -n "shown" src/lib/state/workbench/layout/model.ts` finds no page field of that name).
- C6. Run (line `C6`): a saved page carrying `shown` is read back with the keys `id`, `label`, `workbench` alone; `parseLayout` drops the field (`saved.ts:107-116`, `savedPageShape`, and `:543`, a page is built from id, label and workbench). No code sets or draws a last-shown time.
- C7 to C10. Rows of G139's test, below.
- C11. Run (lines `C11`). With `website.cv_fields.rank` set in the hub's `.oculus/config.yml`, `loadConfig` gives no finding naming it (the key is in the hub list). A manifest with `cv: rank: 3` gives no finding (`cv.rank` is declared), while the probe manifest with `cv: nonsense: 1` gives `key cv.nonsense is not declared by the schema of this file`, which shows the manifest check closes `cv:` to its declared keys.
- C12. Run (lines `C12`). The generated `hub-config` schema refuses `literature.prefer` with its three parts as the research hub sets them, and refuses `prefer: { other: 1 }` the same way: the key is not declared at all.
- C13. Run (line `C13`). The generated `workspace` schema refuses `state.root` of a `document` tab.
- C14. Run (line `C14`): the head is the pane `claude`; the `zsh -c` and the `bash` script are plain rows.

No other case is found wrong by the brief's rules.

## G139's rows, run on the unchanged tree

Seven rows added to `tests/data/hubs/website-files.test.ts` (C7 at `:582`; C8 at `:599` and `:614`; C9 at `:630`, `:642` and `:660`; C10 at `:678`), with the helpers `withEntries`, `academicTitles` and `academic`; `withEntry` now calls `withEntries`. Three rows of `tests/data/website/cv-fields.test.ts` (G139's test file too) that rest on the old order are rewritten, the field `x-cv_rank` renamed `x-cv_weight` in its career fixture, and its two `projectCv` rows rewritten for a `weight` held as written.

Command: `(unset TMPDIR; nice -n 10 npx vitest run tests/data/hubs/website-files.test.ts --maxWorkers=4 --reporter=verbose)`. The failing lines, as printed:

```
 <multiplication sign> |unit| tests/data/hubs/website-files.test.ts > the website files the hub gives > under order by_hand the rows with a weight come highest first, 0 and below included, then the rows with none newest first 15ms
 <multiplication sign> |unit| tests/data/hubs/website-files.test.ts > the website files the hub gives > under order by_date the rows go newest first by their period's end, an open end newest and a year or a month its last day, and their weights are not read 4ms
 <multiplication sign> |unit| tests/data/hubs/website-files.test.ts > the website files the hub gives > under order by_date rows of one end go by their start, latest first, the rows with no period after the dated ones and rows the dates leave equal in the order read 3ms
 <multiplication sign> |unit| tests/data/hubs/website-files.test.ts > the website files the hub gives > a row of cv_sections with no order is by_hand 6ms
 <multiplication sign> |unit| tests/data/hubs/website-files.test.ts > the website files the hub gives > an order that is neither by_date nor by_hand is a field problem naming the row, and the row is read as by_hand and written 6ms
 <multiplication sign> |unit| tests/data/hubs/website-files.test.ts > the website files the hub gives > a weight that is no whole number is a finding naming the entry and the field, and the row is read as having none 3ms
 <multiplication sign> |unit| tests/data/hubs/website-files.test.ts > the website files the hub gives > a supervision entry with students puts them in the students section without naming a section, and an entry with neither is on no section 3ms
AssertionError: expected [ '2025', '-1', '3', '2026', '0', '1' ] to deeply equal [ '3', '1', '0', '-1', '2026', '2025' ]
AssertionError: expected [ '2022-12/2023-01', '2023-05', <horizontal ellipsis>(2) ] to deeply equal [ '2025/..', '2022/2024', <horizontal ellipsis>(2) ]
AssertionError: expected [ 'none', '2020/2024', <horizontal ellipsis>(3) ] to deeply equal [ '2024 first', '2024 second', <horizontal ellipsis>(3) ]
AssertionError: expected [ '1', '2' ] to deeply equal [ '2', '1' ]
AssertionError: expected [] to deeply equal [ [ <horizontal ellipsis>(2) ] ]
AssertionError: expected [ '2.5', 'high', '1' ] to deeply equal [ '1', 'high', '2.5' ]
AssertionError: expected [] to deeply equal [ { title: 'Ana Rivera', <horizontal ellipsis>(1) } ]
 Test Files  1 failed (1)
      Tests  7 failed | 63 passed (70)
```

(`<multiplication sign>` and `<horizontal ellipsis>` stand for the glyphs vitest prints.)

Command: `(unset TMPDIR; nice -n 10 npx vitest run tests/data/website/cv-fields.test.ts --maxWorkers=4 --reporter=verbose)`. Output, the failing lines:

```
 <multiplication sign> |unit| tests/data/website/cv-fields.test.ts > the field names of the website CV come from the settings > the rows of cv_entry_fields write the from field as the key, and own: false leaves the own field out 8ms
AssertionError: expected [ { 'x-title': 'Moved' }, <horizontal ellipsis>(2) ] to deeply equal [ { <horizontal ellipsis>(3) }, { state: 'shown' }, <horizontal ellipsis>(1) ]
 Test Files  1 failed (1)
      Tests  1 failed | 22 passed (23)
```

The other rewritten rows of `cv-fields.test.ts` pass on the unchanged tree, each for a reason the report states plainly: the two `jobs` expectations ("the rows of cv_lists say ..." and "a period role left empty ...") give A job before First on the unchanged tree too, since the unchanged code reads no `x-cv_weight` and ranks the career rows by their index, which is the same order; the two `projectCv` rows pass because the unchanged `projectCv` already holds a `weight` key as written (`heldKeys`).

## DONE / NOT DONE

| Item | State | Proof |
| --- | --- | --- |
| First run of every case on the unchanged tree | DONE | the case-run program above, `Tests  1 passed (1)` |
| G139 rows C7 to C10 written and run on the unchanged tree | DONE | `Tests  7 failed | 63 passed (70)` |
| cv-fields.test.ts rows resting on the old order rewritten | DONE | `Tests  1 failed | 22 passed (23)` on the unchanged tree |
| What to build 1 to 8 | NOT DONE | handed back over C4b, before any code change |
| Verify before you report, last round | NOT DONE | not run; nothing of the build exists. Runs of the last round: 0. Whole-suite commands run: 0 |

## Files changed

`for d in src tests utils config; do diff -rq O228-base/$d migration-O228/$d; done`, from `.agents/worktrees`:

```
Files O228-base/tests/data/hubs/website-files.test.ts and migration-O228/tests/data/hubs/website-files.test.ts differ
Files O228-base/tests/data/website/cv-fields.test.ts and migration-O228/tests/data/website/cv-fields.test.ts differ
```

`git diff --stat`: `tests/data/hubs/website-files.test.ts | 156 ++++++++++++++++++++++++++++++++--`, `tests/data/website/cv-fields.test.ts | 27 +++---`, `2 files changed, 165 insertions(+), 18 deletions(-)`. Both are on the write list.

Edits to existing assertions (from `git diff`), each before and after:

- `cv-fields.test.ts`, the `jobs` rows of "the rows of cv_lists say the lists read ...": `[First, A job (2020)]` to `[A job (2020), First]`; of "a period role left empty ...": `[First, A job]` to `[A job, First]`. The weights read highest first.
- `cv-fields.test.ts`, "the rows of cv_entry_fields write the from field ...": `[Moved, talk-one (2021), talk-two]` to `[talk-one (2021), talk-two, Moved]`: no weight, newest first, then the order read (collections before the career file).
- `cv-fields.test.ts`, the career fixture `'x-cv_rank': 2` and `'x-cv_rank': 0` to `'x-cv_weight'`.
- `cv-fields.test.ts`, "a manifest's cv_hide and a key no setting names are held by projectCv ...": input `rank: '2'` expecting `rank: 2` to input `weight: '2'` expecting `weight: '2'`; and "a title and a rank not of their shape are left out of the record" (`projectCv({ title: 4, rank: 'first', about: 5 })` to `{ about: 5 }`) to "a title not of its shape is left out of the record, and a weight is held as written for the CV to read" (`projectCv({ title: 4, weight: 'first', about: 5 })` to `{ weight: 'first', about: 5 }`). Why: a weight that is no whole number is a finding of the CV builder naming the entry and the field (item 6), so `projectCv` hands the value on as written instead of dropping it.

## Judgment calls the brief left open, made in the rows so far

- G139's rows read a weight of digits as a whole number ("0" in C7), as the entry form writes a weight as text.
- C9's non-whole-number finding is the new audit sentence `audit.msg_cv_weight` with the arguments place and field word (`[place, 'cv_weight']`); the key and its words are not written yet.
- An `order` that is neither value is reported as the reader's field problem at `website.cv_sections[<n>].order` (the setting findings of `settingFindings`), the row kept, which `checkedRows`' `lenient` list in `reader.ts:133` already gives.

## Anything in the brief wrong or impossible

- C4b against item 2, above.

## The case-run program

`.agents/scratch/vitest.config.ts`:

```ts
import { defineConfig } from 'vitest/config';
import base from '../../vite.config.ts';

export default defineConfig(async (env) => {
    const resolved = await (typeof base === 'function' ? base(env) : base);
    resolved.test = {
        ...resolved.test,
        expect: { requireAssertions: false },
        projects: [
            {
                extends: true,
                test: {
                    name: 'case-unit',
                    environment: 'node',
                    include: [`.agents/scratch/${process.env.CASES ?? 'first'}.case.test.ts`]
                }
            }
        ]
    };
    return resolved;
});
```

`.agents/scratch/first.case.test.ts`:

```ts
// Case-run program of O228, first run on the unchanged tree: prints each case's result, asserts
// nothing.
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { it } from 'vitest';
import { engineDir, loadConfig, textCatalog } from '../../src/lib/data/sources/config.ts';
import { setCatalog } from '../../src/lib/state/shared/words/text.ts';
import { arrange } from '../../src/lib/state/system/machine/processes/processes.ts';
import { createProcesses } from '../../src/lib/state/system/machine/processes/processes.svelte.ts';
import { terminalLabel } from '../../src/lib/state/sessions/terminal/terminal-lists.ts';
import { parseLayout, serialiseLayout } from '../../src/lib/state/workbench/layout/saved/saved.ts';
import { defaultPages } from '../../src/lib/state/workbench/layout/model.ts';
import { createChecker, checkDocument } from '../../src/lib/data/snapshot/schema/check.ts';
import { copyHub, indexedOnce, published } from '../../tests/data/hubs/hubs-fixture.ts';
import type { ProcessRow, Terminal } from '../../src/lib/data/model/index.ts';

const { config } = loadConfig(engineDir());
const catalog = textCatalog(config);
setCatalog(catalog);
const say = (line: string): void => console.log(line);
const base = join(process.cwd(), '.agents/scratch/tmp');

function row(pid: number, ppid: number, command: string, started = '2026-12-17T10:00:00.000Z'): ProcessRow {
    return { pid, ppid, user: 'u', started, cpu: 0, memory: 0, command, folder: '', terminal: 't1' };
}

function record(over: Partial<Terminal>): Terminal {
    return { id: 't1', name: '0e56d5-shell', title: '', pid: 100, command: 'zsh', ...over } as Terminal;
}

function show(label: string, rows: ProcessRow[], held: Terminal | null): void {
    const { groups } = arrange(rows, (id) => (id === 't1' ? held : null), terminalLabel);
    for (const group of groups) {
        say(`${label} | name: ${JSON.stringify(group.name)} | head: ${group.head.command} | rows: ${group.rows.map((one) => one.command).join(', ')}`);
    }
}

const C2_ROWS = [
    row(100, 1, '/bin/zsh'),
    row(101, 100, 'claude --resume x'),
    row(102, 101, 'caffeinate -i -t 300'),
    row(103, 101, '/bin/sh -c exec 3<&0; git status'),
    row(104, 103, 'git status'),
    row(105, 101, '/bin/zsh -c source snapshot'),
    row(106, 105, 'head -')
];

it('O228 cases, first run', () => {
    say('C1 | the arrange() of the unchanged tree takes no session reader: arrange(rows, terminalById, label)');
    show('C1 record name=id, title empty', [row(100, 1, '/bin/zsh')], record({}));
    show('C1 record with neither name nor title', [row(100, 1, '/bin/zsh')], record({ name: '' }));
    show('C2', C2_ROWS, record({}));
    show('C3', [row(100, 1, 'claude --resume y'), row(101, 100, '/bin/sh -c x'), row(102, 101, 'git log')], record({ command: 'claude' }));
    show('C4', [row(100, 1, '/bin/zsh')], record({}));
    show('C4a login shell', [row(100, 1, '-zsh'), row(101, 100, 'claude')], record({}));
    show('C4b', [
        row(100, 1, '/bin/zsh'),
        row(101, 100, 'npm run dev', '2026-12-17T10:00:05.000Z'),
        row(102, 100, 'claude', '2026-12-17T10:00:00.000Z')
    ], record({}));
    show('C14', [
        row(100, 1, 'claude --resume z'),
        row(101, 100, '/bin/zsh -c source snapshot'),
        row(102, 101, 'bash code/hpc/test_run_all.sh')
    ], record({ command: 'claude' }));
    const store = createProcesses(
        { processes: () => ({ status: 'ok', updated: 'x', rows: C2_ROWS, agents: 1, projects: 0 }), appHosts: () => null } as never,
        { terminalById: (id) => (id === 't1' ? record({}) : null), label: terminalLabel, endTerminals: () => undefined }
    );
    const group = store.arranged().groups[0];
    say(`C4c | count: ${store.count()} | stop question: ${store.stopAsk(group).message}`);

    const pages = defaultPages('One');
    const stamped = { ...pages, pages: pages.pages.map((page) => ({ ...page, shown: '2026-12-17T14:05:00.000Z' })) };
    const read = parseLayout(serialiseLayout(stamped as never));
    say(`C6 | a saved page carrying shown, read back: ${JSON.stringify(Object.keys(read?.pages[0] ?? {}))}`);

    mkdirSync(base, { recursive: true });
    const hub = copyHub(base, `c11-${Date.now()}`);
    appendFileSync(join(hub, '.oculus/config.yml'), '\nwebsite:\n  cv_fields:\n    rank: cv_rank\nliterature:\n  prefer:\n    fields: [crossref]\n    abstract: [crossref]\n    pdf: [crossref]\n');
    mkdirSync(join(hub, 'projects/active/weighted'), { recursive: true });
    writeFileSync(join(hub, 'projects/active/weighted/project.yml'), 'id: weighted\ntitle: Weighted\nstage: building\ntier: research\ncv:\n  rank: 3\n  title: A tool\n');
    mkdirSync(join(hub, 'projects/active/probe'), { recursive: true });
    writeFileSync(join(hub, 'projects/active/probe/project.yml'), 'id: probe\ntitle: Probe\nstage: building\ntier: research\ncv:\n  nonsense: 1\n');
    const loaded = loadConfig(engineDir(), { hub });
    const settingFindings = loaded.findings.filter((one) => /cv_fields|prefer/.test(`${one.key} ${one.message}`));
    say(`C11 setting | findings naming cv_fields or prefer: ${JSON.stringify(settingFindings.map((one) => [one.key, one.message]))}`);
    const snap = published([{ name: 'hub', dir: hub }], 'hub').snapshot;
    const manifest = snap.findings.filter((one) => one.file.includes('weighted') || one.file.includes('probe'));
    say(`C11 manifest | findings on weighted (cv: rank: 3) and probe (cv: nonsense: 1): ${JSON.stringify(manifest.map((one) => [one.file.replace(hub, ''), one.key, one.message]))}`);

    const { schemas } = indexedOnce([{ name: 'hub', dir: hub }], 'hub');
    const names = Object.keys(schemas.texts).filter((one) => /hub-config|workspace/.test(one));
    say(`C12/C13 | schema names: ${JSON.stringify(names)}`);
    const checker = createChecker();
    const hubName = names.find((one) => one.endsWith('hub-config')) ?? '';
    const workspaceName = names.find((one) => one.endsWith('workspace')) ?? '';
    const check = (name: string, text: string): string =>
        JSON.stringify(checkDocument({ name, file: 'f.yml', text }, schemas.texts, checker, catalog).map((one) => [one.line, one.key, one.message]));
    say(`C12 hub three parts | ${check(hubName, 'literature:\n  prefer:\n    fields: [crossref, openalex]\n    abstract: [openalex]\n    pdf: [unpaywall]\n')}`);
    say(`C12 hub other part | ${check(hubName, 'literature:\n  prefer:\n    other: 1\n')}`);
    say(`C13 workspace root | ${check(workspaceName, 'folders:\n  - { name: hub, path: ~/hub }\nsettings:\n  arrangements:\n    manual:\n      root:\n        kind: pane\n        view:\n          - { view: document, state: { root: cathedra, path: docs/user/manual.html, label: "Cathedra manual" } }\n')}`);
}, 120000);
```

The program's temporary hubs and the watcher's state folders were made under `.agents/scratch/tmp`, which goes with `.agents/scratch/` before this hand-back.

## What happens next

On the orchestrator's ruling on C4b, the build of items 1 to 8 runs from this worktree, the rows above already in place, and the full report replaces this one.
