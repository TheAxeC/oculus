# O228 builder report

Everything in the brief is done, with one brief item that was impossible as written: C7 to C10 are rows of G139's test `tests/data/website/cv-fields.test.ts`, not of `tests/data/hubs/website-files.test.ts`, because that file cannot take them under the 880-line rule (evidence under "Anything in the brief wrong or impossible"). Three files outside the step's path list are changed: `src/lib/server/content/audit/website/site.ts` (the new audit key in its key type), and the head comments of `src/lib/views/shared/card/pane-fold.ts` and `src/lib/state/sessions/terminal/terminal-lists.ts`, which the change made false. The look at the running app is not taken (DOM behaviour is left to the look, as the launch rules say).

## Open items of the state file

The state file's "Open items" section holds no entry. Its text, verbatim (`sed -n 205,207p .scratch/migration/orchestrator-state.md`):

```
## Open items (only what Axel must rule on; every report tells him these in plain words, decisions first, until he has ruled)

An entry leaves this list for the closed log the moment Axel rules on it. What a review or a look found and no brief covered is not an open item: it is folded into an existing step in `plan.md` (Z468), never booked as a step of its own.
```

## The orchestrator's ruling on the case handed back

C4b contradicted item 2's fold sentence. The ruling (`.scratch/migration/agents/briefs/O228-cases.md`) is (a), and item 2's fold sentence is replaced by: "The fold holds the group's shells other than the head, and every other process whose nearest ancestor in the group that is a shell or the head is a shell other than the pane process. The walk up from a process stops at the head: what the head started, and what those processes started, is never folded unless a shell between it and the head is. A process the pane shell started directly that is no shell stays outside the fold, under the head, with what it started." The choices the ruling confirmed stand: a weight written as digits ("0") is a whole number; C9's finding is the audit key `audit.msg_cv_weight`; a wrong `order` is the reader's field problem at `website.cv_sections[n].order`, the row kept.

The rule as built, `src/lib/state/system/machine/processes/processes.ts:133-147`:

```ts
function folded(
    row: ProcessRow,
    parts: { pane: ProcessRow; head: ProcessRow },
    byPid: Map<number, ProcessRow>
): boolean {
    if (row.shell) return true;
    const seen = new Set<number>([row.pid]);
    for (let up = byPid.get(row.ppid); up !== undefined; up = byPid.get(up.ppid)) {
        if (up === parts.head) return false;
        if (up.shell) return up !== parts.pane;
        if (seen.has(up.pid)) return false;
        seen.add(up.pid);
    }
    return false;
}
```

The head is not passed through `folded` (`split` skips it), so "a shell other than the head" holds for a shell pane that is its own head.

## The cases: first run on the unchanged tree, and run on the built tree

Command of both runs, from the worktree's root: `S=$PWD/.agents/scratch/tmp; TMPDIR=$S GIT_CEILING_DIRECTORIES=$S CASES=<first|built> nice -n 10 npx vitest run --config .agents/scratch/vitest.config.ts --root . --silent=false --reporter=verbose --hookTimeout=120000`. The first run's program (`first.case.test.ts`) is the one quoted in the hand-back report; the built run's program (`built.case.test.ts`) and the config are quoted at the end of this report. Both ended `Tests  1 passed (1)`; `.agents/scratch/` is removed.

Output of the first run, on the unchanged tree, as printed:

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
```

Output of the run on the built tree, as printed (`grep -E "^C[0-9]|Tests  "` over the run):

```
C1 terminalSession of t1 | "Fix deposits"
C1 session running | name: "Fix deposits" | head: /bin/zsh | rows:  | fold: none
C1 no session | name: "0e56d5-shell" | head: /bin/zsh | rows:  | fold: none
C1 neither name nor title | name: "t1" | head: /bin/zsh | rows:  | fold: none
C2 | name: "0e56d5-shell" | head: claude --resume x | rows: caffeinate -i -t 300 | fold: 5 shell processes: /bin/zsh, /bin/sh -c exec 3<&0; git status, git status, /bin/zsh -c source snapshot, head -
C3 | name: "0e56d5-shell" | head: claude --resume y | rows:  | fold: 2 shell processes: /bin/sh -c x, git log
C4 | name: "0e56d5-shell" | head: /bin/zsh | rows:  | fold: none
C4a list with comment and blank lines | names: ["bash","sh","zsh"]
C4a login shell | name: "0e56d5-shell" | head: claude | rows:  | fold: 1 shell process: -zsh
C4a no readable list | name: "0e56d5-shell" | head: /bin/zsh | rows: claude, /bin/sh -c x | fold: none
C4a this machine's list, read by liveDeps | ["bash","csh","dash","ksh","sh","tcsh","zsh"]
C4a server rows, the list above | -zsh: shell true, claude: shell false, /bin/sh -c x: shell true
C4a server rows, no readable list | -zsh: shell false, claude: shell false, /bin/sh -c x: shell false
C4b | name: "0e56d5-shell" | head: claude | rows: npm run dev | fold: 1 shell process: /bin/zsh
C4b equal start, lower pid first | name: "0e56d5-shell" | head: npm run dev | rows: claude | fold: 1 shell process: /bin/zsh
C14 | name: "0e56d5-shell" | head: claude --resume z | rows:  | fold: 2 shell processes: /bin/zsh -c source snapshot, bash code/hpc/test_run_all.sh
C4c | count: 7 | stop question: End the terminal 'Fix deposits' (claude --resume x, pid 101)? Every process under it ends with it, including any started there by hand.
C5 | rail: Research, Sources, Old rail | workbenches: oculus | own: Alpha notes, Zeta notes
C5 no workbench | own
C6 today 14:05 | "14:05"
C6 16 Dec this year | "16 Dec"
C6 16 Dec 2025 | "16 Dec 2025"
C6 no time | "" | not a time | ""
C6 load | current Page 1 | Page 1=set
C6 new page | current Two | Page 1=set, Two=set
C6 switch | current Page 1 | first page's time moved on: true
C6 close the current page | current Two | its time before the close: 2026-12-17T13:16:43.001Z | after: 2026-12-17T13:16:43.014Z | later than the closed page's: true | Page 1=set, Two=set
C6 the store's own save, read back | [true,true]
C6 saved and read back | "2026-12-17T14:05:00.000Z"
C6 an older saved page with no time | ["id","label","workbench"]
C11 setting | findings naming cv_fields or prefer: [["website.cv_fields.rank","key website.cv_fields.rank is not one the hub's settings file takes; it is not applied"]]
C11 manifest | findings on weighted (cv: rank: 3) and weighed (cv: weight: 3): [["/projects/active/weighted/project.yml","cv.rank","key cv.rank is not declared by the schema of this file"]]
C12/C13 | schema names: ["hub-config","workspace"]
C12 hub three parts | []
C12 hub other part | [[3,"literature.prefer.other","key literature.prefer.other is not declared by the schema of this file"]]
C13 workspace root | []
C13 workspace other state key | [[9,"settings.arrangements.manual.root.view[0].state.nowhere","key settings.arrangements.manual.root.view[0].state.nowhere is not declared by the schema of this file"]]
      Tests  1 passed (1)
```

Each case, by its name, first run then built run:

- C1. First run: the unchanged `arrange()` takes no session; a record with neither name nor title gave the empty text. Built: `terminalSession` (the one function `terminalChoices` uses) finds the session titled "Fix deposits" for the terminal whose pane pid is the record's pid, and the group is named "Fix deposits"; with no session, "0e56d5-shell"; with neither name nor title, the id "t1".
- C2. First run: head the pane `/bin/zsh`, every process a plain row. Built: head `claude`; the fold holds `zsh`, `sh -c`, `git`, `zsh -c` and `head -` (5 shell processes); `caffeinate` under the head outside the fold.
- C3. First run: head the pane `claude`, plain rows. Built: head the pane `claude`; the `sh -c` and the `git` it started are in the fold.
- C4. Both runs: head `zsh`, no other row; built: no fold.
- C4a. First run: `-zsh` heads its group; `grep -rn "etc/shells" src tests config` printed nothing. Built: `-zsh` is a shell and folds under `claude`; a list with `#` lines and a blank line names `bash`, `sh`, `zsh` only; with no readable list no row is a shell, the head is the pane and there is no fold; the server's own rows (`readProcesses`) carry `shell` from the list it is handed; `liveDeps().shells()` read this machine's `/etc/shells` (read only).
- C4b. First run: head the pane. Built: head `claude` (started 10:00:00), `npm run dev` (10:00:05) under the head outside the fold, the pane `zsh` in the fold; at an equal start the lower PID heads.
- C4c. First run: count 7, question named the pane. Built: count 7 (every process of the group, the fold included), and the question names the group's name and the head's command and PID.
- C5. First run, a reading: `Pages.svelte:217` drew one flat list. Built, a run of `pageGroups`: Rail pages in the rail's order (Research, Sources) with the page whose button is gone (Old rail) after them, Workbenches (oculus), Your pages by name (Alpha notes, Zeta notes); with no rail page and no workbench only `own` is returned, so the empty groups are not drawn.
- C6. First run: a saved page's `shown` was dropped by `parseLayout`. Built: `shownText` gives "14:05", "16 Dec", "16 Dec 2025", and "" for no time and for a text that is no time; the load, a new page, a switch and the close of the current page each set the current page's time; the store's pages and a stamped page survive the save and the read; an older saved page with no time reads with no `shown` key. G29's test run is in the verification table.
- C7 to C10. Rows of G139's test `tests/data/website/cv-fields.test.ts`, describe "the order of a CV section's rows and the weight of a row"; their red run on the unchanged tree and their green run are in the next section.
- C11. First run: no finding for `website.cv_fields.rank` or `cv: rank: 3`. Built: the setting `website.cv_fields.rank` is a finding of the setting findings ("is not one the hub's settings file takes; it is not applied"), the manifest's `cv.rank` is a finding of the manifest schema, and `cv: weight: 3` gives none. No code reads either old name (`grep -rn "cv_rank\|cv\.rank\|cv_fields\.rank\|CV place" src tests config docs README.md --exclude=local.yml` printed nothing, exit 1).
- C12. First run: `literature.prefer` refused with its three parts. Built: the three parts validate (`[]`); `prefer: { other: 1 }` is refused at `literature.prefer.other`.
- C13. First run: `state.root` refused. Built: the tab validates (`[]`); another state key (`nowhere`) is still refused.
- C14. First run: plain rows. Built: head `claude`; the `zsh -c` and the `bash` script it started are in the fold (2 shell processes).

## G139's rows C7 to C10, red on the unchanged tree and green on the built tree

The red run on the unchanged tree was made over a copy of the base tree under `.agents/scratch/base-tree` (the base copy's `src`, `config`, `tests` and `utils`, the worktree's `package.json`, `vite.config.ts`, `tsconfig.json`, `.npmrc` and `assets`, `node_modules` linked to the worktree's), with the built `tests/data/website/cv-fields.test.ts` copied in; `diff -rq ../O228-base/src .agents/scratch/base-tree/src` printed nothing. Command, from that copy: `TMPDIR=$S GIT_CEILING_DIRECTORIES=$S nice -n 10 npx vitest run tests/data/website/cv-fields.test.ts --reporter=verbose --hookTimeout=120000 --testTimeout=120000`. The failing lines, as printed:

```
 <multiplication sign> |unit| tests/data/website/cv-fields.test.ts > the field names of the website CV come from the settings > the rows of cv_entry_fields write the from field as the key, and own: false leaves the own field out 12ms
 <multiplication sign> |unit| tests/data/website/cv-fields.test.ts > the order of a CV section's rows and the weight of a row > under order by_hand the rows with a weight come highest first, 0 and below included, then the rows with none newest first 3ms
 <multiplication sign> |unit| tests/data/website/cv-fields.test.ts > the order of a CV section's rows and the weight of a row > under order by_date the rows go newest first by their period's end, an open end newest and a year or a month its last day, and their weights are not read 5ms
 <multiplication sign> |unit| tests/data/website/cv-fields.test.ts > the order of a CV section's rows and the weight of a row > under order by_date rows of one end go by their start, latest first, the rows with no period after the dated ones and rows the dates leave equal in the order read 5ms
 <multiplication sign> |unit| tests/data/website/cv-fields.test.ts > the order of a CV section's rows and the weight of a row > a row of cv_sections with no order is by_hand 4ms
 <multiplication sign> |unit| tests/data/website/cv-fields.test.ts > the order of a CV section's rows and the weight of a row > an order that is neither by_date nor by_hand is a field problem naming the row, and the row is read as by_hand and written 6ms
 <multiplication sign> |unit| tests/data/website/cv-fields.test.ts > the order of a CV section's rows and the weight of a row > a weight that is no whole number is a finding naming the entry and the field, and the row is read as having none 3ms
 <multiplication sign> |unit| tests/data/website/cv-fields.test.ts > the order of a CV section's rows and the weight of a row > a supervision entry with students puts them in the students section without naming a section, and an entry with neither is on no section 3ms
AssertionError: expected [ { 'x-title': 'Moved' }, <horizontal ellipsis>(2) ] to deeply equal [ { <horizontal ellipsis>(3) }, { state: 'shown' }, <horizontal ellipsis>(1) ]
AssertionError: expected [ '2025', '-1', '3', '2026', '0', '1' ] to deeply equal [ '3', '1', '0', '-1', '2026', '2025' ]
AssertionError: expected [ '2022-12/2023-01', '2023-05', <horizontal ellipsis>(2) ] to deeply equal [ '2025/..', '2022/2024', <horizontal ellipsis>(2) ]
AssertionError: expected [ 'none', '2020/2024', <horizontal ellipsis>(3) ] to deeply equal [ '2024 first', '2024 second', <horizontal ellipsis>(3) ]
AssertionError: expected [ '1', '2' ] to deeply equal [ '2', '1' ]
AssertionError: expected [] to deeply equal [ [ <horizontal ellipsis>(2) ] ]
AssertionError: expected [ '2.5', 'high', '1' ] to deeply equal [ '1', 'high', '2.5' ]
AssertionError: expected [] to deeply equal [ { title: 'Ana Rivera', <horizontal ellipsis>(1) } ]
 Test Files  1 failed (1)
      Tests  8 failed | 22 passed (30)
```

(`<multiplication sign>` and `<horizontal ellipsis>` stand for the glyphs vitest prints.) The seven rows map to the cases: C7 is the first; C8 the second and third; C9 the fourth (no order), fifth (`order: newest`) and sixth (`2.5`, `high`); C10 the seventh. The eighth failure is the rewritten row of `cv_entry_fields` (talks newest first), which rests on the new order.

On the built tree the same file is in the verification run below (24 files passed).

Edits to existing assertions of `cv-fields.test.ts`, each before and after:

- "the rows of cv_lists say the lists read ...": the `jobs` rows `[First, A job (2020)]` to `[A job (2020), First]`; "a period role left empty ...": `[First, A job]` to `[A job, First]`. The weights read highest first (2 before 0).
- "the rows of cv_entry_fields write the from field ...": `[Moved, talk-one (2021), talk-two]` to `[talk-one (2021), talk-two, Moved]`: no weight, newest first, then the order read (collections before the career file).
- The career fixture's `'x-cv_rank': 2` and `'x-cv_rank': 0` to `'x-cv_weight'`.
- "a manifest's cv_hide and a key no setting names are held by projectCv ...": input `rank: '2'` expecting `rank: 2` to input `weight: '2'` expecting `weight: '2'`; and "a title and a rank not of their shape are left out of the record" (`projectCv({ title: 4, rank: 'first', about: 5 })` to `{ about: 5 }`) to "a title not of its shape is left out of the record, and a weight is held as written for the CV to read" (`projectCv({ title: 4, weight: 'first', about: 5 })` to `{ weight: 'first', about: 5 }`). A weight that is no whole number is a finding of the CV builder naming the entry and the field, so `projectCv` hands the value on as written.

`tests/data/hubs/website-files.test.ts` is unchanged (`diff ../O228-base/tests/data/hubs/website-files.test.ts tests/data/hubs/website-files.test.ts` printed nothing). None of its rows rests on the old CV order: its CV rows passed on the built tree, and its row "the entries of a section come by the record's rank" is about `publication.rank`, which stays.

## DONE / NOT DONE

| Item | State | Proof |
| --- | --- | --- |
| 1. Processes, the group's name | DONE | case C1, built run |
| 2. Processes, head and fold (as ruled) | DONE | cases C2, C3, C4, C4a, C4b, C4c, C14, built run |
| 3. Processes, the columns | DONE | reading of `ProcessTable.svelte`; the drawn table is left to the look, not verified |
| 4. Pages, three groups | DONE | case C5, built run; the drawn list is left to the look, not verified |
| 5. Pages, last shown | DONE | case C6, built run; G29's test in the run below |
| 6. The CV's order | DONE | C7 to C10 red then green; case C11 |
| 7. The schema findings | DONE | cases C12, C13 |
| 8. Docs and catalog words | DONE | `docs/templates.md`, `config/text/views/system/audit.yml`; HELP.md and data-map.md sentences named below |
| prettier, eslint, character set | DONE | output below |
| `npm run check` | DONE | `COMPLETED 4807 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS` |
| unused exports | DONE | `diff` against the base list printed nothing, exit 0 |
| vitest list | DONE | `Test Files  24 passed (24)`, `Tests  433 passed | 9 skipped (442)` |
| `npm run diagrams` | DONE | exit 0; six diagram files changed |
| Runs of the last round | 1 | one run of each command after the last change to the tree; whole-suite commands run: 0; `npm run test:quick` run: 0 |

The last round's commands and output, from the worktree's root, over the 33 changed files (`git status --short` less `.scratch/` and `docs/diagrams/`, written to `.agents/scratch/changed.txt`):

```
$ xargs npx prettier --check < .agents/scratch/changed.txt
Checking formatting...
All matched files use Prettier code style!
prettier exit 0
$ grep -E "\.(ts|svelte)$" .agents/scratch/changed.txt | xargs npx eslint
eslint exit 0
$ xargs sh -c 'LC_ALL=C perl -ne '"'"'my $l = $_; $l =~ s/\xC3[\x80-\xBF]//g if $ARGV =~ m{^config/}; print "$ARGV:$.:$_" if $l =~ /[^\x20-\x7E\n]/; close ARGV if eof'"'"' "$@"' sh < .agents/scratch/changed.txt
ascii exit 0
$ npm run check
1797512879210 COMPLETED 4807 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
check exit 0
$ sh utils/unused-exports.sh > .agents/scratch/unused-after.txt; diff ../O228-base/unused-exports.txt .agents/scratch/unused-after.txt
unused exit 0
diff exit 0
$ npm run diagrams
diagrams exit 0
$ (unset TMPDIR; nice -n 10 npx vitest run tests/data/hubs/website-files.test.ts tests/data/website/ tests/routes/sessions/website.test.ts tests/state/sessions/source/website-store.test.ts tests/checks/config/ tests/checks/tree/boundaries.test.ts tests/checks/tree/size.test.ts tests/checks/source/comment-width.test.ts tests/checks/source/catalog-file-keys.test.ts tests/state/workbench/navigation/pages.test.ts tests/state/workbench/layout/saved/ tests/data/sources/config/catalog/options-schema.test.ts tests/data/sources/config/catalog/options.test.ts tests/checks/source/keys.test.ts --hookTimeout=120000 --testTimeout=120000)
 Test Files  24 passed (24)
      Tests  433 passed | 9 skipped (442)
vitest exit 0
```

The character-set gate printed no line; its exit status is 0. The nine skipped tests are the real-hub cases of `tests/checks/config/integrity.test.ts` (seven) and `config-folder.test.ts` (two), skipped because `OCULUS_TEST_HUB` is not set (`npx vitest run tests/checks/config/ --reporter=verbose` prints each as "skipped: OCULUS_TEST_HUB is not set"); the research hub may not be read in this step. The touched entries' tests are in this run: G139 (`website-files.test.ts`, `cv-fields.test.ts`, `paper-fields.test.ts` under `tests/data/website/`), G29 (`tests/state/workbench/layout/saved/`), G13's schema tests (`options-schema.test.ts`, `options.test.ts`, `config-folder.test.ts`, `config.test.ts` under `tests/checks/config/`) and G74 (`pages.test.ts`). `tests/checks/diagrams/diagrams.test.ts` gave `Tests  47 passed (47)` after the diagrams were written. G29's `tests/state/workbench/debug-record.test.ts` ran in `npx vitest run tests/state/workbench ...` (`Test Files  16 passed (16)`, `Tests  297 passed (297)`) after the layout changes.

The diagrams `npm run diagrams` changed: `docs/diagrams/layers.dot`, `layers.svg`, `layer-state.dot`, `layer-state.svg`, `layer-views.dot`, `layer-views.svg` (`git status --short docs/diagrams`).

## Files changed

`for d in src tests utils config; do diff -rq O228-base/$d migration-O228/$d; done`, from `.agents/worktrees`, each with its line count in the base and in the worktree (`wc -l`):

```
src/lib/data/model/machine/model-machine.ts      865      867
src/lib/data/model/model-entities.ts      828      831
src/lib/data/snapshot/normalise-parts/publication.ts       88       89
src/lib/data/sources/config/catalog/schemas/engine.ts      338      364
src/lib/data/sources/config/settings/files.ts      696      707
src/lib/server/content/audit/website/cv.ts      650      722
src/lib/server/content/audit/website/site.ts      129      130
src/lib/server/machine/processes/live.ts       17       35
src/lib/server/machine/processes/read.ts      124      133
src/lib/server/machine/processes/table.ts       96      127
src/lib/state/client/context.ts      879      880
src/lib/state/sessions/terminal/terminal-lists.ts      246      246
src/lib/state/system/machine/processes/processes.svelte.ts      105      113
src/lib/state/system/machine/processes/processes.ts      149      250
src/lib/state/workbench/layout/model.ts      438      449
src/lib/state/workbench/layout/saved/saved.ts      676      680
src/lib/state/workbench/layout.svelte.ts      874      880
src/lib/state/workbench/navigation/pages.ts      755      814
src/lib/views/shared/card/pane-fold.ts       55       56
src/lib/views/system/machine/processes/ProcessTable.svelte      205      261
src/lib/views/system/machine/processes/Processes.svelte      133      145
src/lib/views/system/workbench/Pages.svelte      362      427
tests/data/website/cv-fields.test.ts      513      683
tests/fixtures/hubs/demo/.oculus/data/academic/career.yml      175      175
tests/fixtures/hubs/website-hub.ts      632      632
config/defaults/behavior.yml     1049     1049
config/options/behavior.yml     2205     2210
config/options/layout.yml      350      351
config/schemas/manifest-schema.yml      139      139
config/text/views/system/audit.yml       90       91
config/text/views/system/machine/processes.yml       57       60
config/text/views/system/workbench.yml      322      327
```

Outside those folders: `docs/templates.md` (2274 lines) and the six diagram files. `git diff --stat`: `39 files changed, 998 insertions(+), 308 deletions(-)`. `src/lib/state/workbench/layout.svelte.ts` and `src/lib/state/client/context.ts` are at 880 lines, the limit; no comment was shortened and no code compacted to stay under it (`git diff` of both adds lines only, besides the changed lines).

No file was added. `src/lib/server/machine/processes/ps.ts`, `src/lib/state/sessions/source/website.svelte.ts`, `src/lib/data/shapes/hub-keys.ts` and `config/text/views/academic/career.yml` of the path list are unchanged: the shells are read in `live.ts` and marked in `read.ts`, and the other three read the roles through `CV_FIELD_ROLES` (`hub-keys.ts:151`) or name no role (`grep -n "cv_fields\|rank\|weight"` over them prints no role name).

## Judgment calls the brief left open

- A group whose pane process is not in the read keeps the drawn head it had and has no fold.
- The time a page is stamped with at load is held in the page state and written by the next save; a load writes nothing.
- The Command column has `min-width: 12em` so it cannot collapse when the folder is long; the `28em` cap moved from the command cell to the folder cell.
- The fold row stands after the head's rows outside the fold, and the folded rows are drawn indented under it.
- A running session with an empty title gives the group the terminal's label, as item 1 orders it, where `terminalChoices` would show the session's id.
- The Pages view's groups are open at first (the brief says the Processes fold is closed at first and says nothing of the Pages groups); `usePaneFold` keeps the folded ones in the pane's state.
- The manifest's weight key is the fixed word `weight`, the key `manifest-schema.yml` declares, not a word of `website.cv_fields`.
- A student's own period sorts the student's row when it reads, else the supervision entry's period.
- An `order` row field is drawn by the Settings row editor with the option words as the catalog writes them, `by_date` and `by_hand`.
- The career rows of `docs/templates.md` and of the demo hub's `career.yml` read "The row's weight in its section, a whole number; higher comes first.", the career file's word "row" in place of "entry"; the three collection templates carry the approved help "The entry's weight in its CV section, a whole number; higher comes first." word for word.
- `config/text/views/academic/career.yml` holds no sentence about the CV's order or rank, so it is unchanged.

## Visible changes, before and after, by the screen list

Processes view:

1. Headline, app hosts and "read at" footer: unchanged.
2. Group name row: before "0e56d5-shell"; after "Fix deposits" when a session runs in the terminal, else the terminal's title, else its name, else its id.
3. Group rows: before the pane process (`/bin/zsh`) first with Stop, then every other process as a plain row; after the program first (`claude --resume ...`) with Stop, its other processes under it (`caffeinate`), then a fold row with a chevron reading "5 shell processes", closed at first, which opens to the shell processes indented. The Stop question: before "End the terminal '0e56d5-shell' (/bin/zsh, pid 100)? ..."; after "End the terminal 'Fix deposits' (claude --resume x, pid 101)? ...".
4. Columns: before PID, Parent, User, Started, CPU, Memory, Command (cell capped at 28em), Folder; after Command (the width left, at least 12em), PID, Parent, User, Started, CPU, Memory, Folder (cell capped at 28em).
5. Matched processes body: the same columns as item 4.

Pages view:

1. Before one flat list in the page list's order; after three folding section heads, "Rail pages", "Workbenches" and "Your pages", each with its count, open at first, a group with no page not drawn.
2. Each row: unchanged (name, rail key, dirty mark, Rename, Reset and Close under the pointer).
3. Before nothing at the row's right; after the last-shown time, muted: "14:05" for today, "16 Dec" for an earlier day this year, "16 Dec 2025" for another year, nothing for no time.

Settings view, Website section:

1. A row of `website.cv_sections`: before the fields key, fields, period, record_fields; after also `order`, a choice of `by_date` or `by_hand`, empty allowed.
2. The setting row `website.cv_fields.rank` ("The field a collection entry or a career row holds its place in its section in, lowest first. ...") becomes `website.cv_fields.weight` ("The field a collection entry or a career row holds its weight in its CV section in, a whole number; in a section ordered by_hand, higher comes first. A value that is no whole number is a finding of the audit and reads as none. ..."). The project form's field: before "CV place", help "The place of the row in the CV's projects, lowest first, as a whole number."; after "CV weight", help "The row's weight in the CV's projects, a whole number; higher comes first.".
3. The research hub's data: the orchestrator's rewrite at landing (next section).
4. A supervision entry with students and no `cv_section`: before off the CV; after its students are on the CV in the students section.

Findings (Audit, Website): a new finding, "the row <place> holds in <field> a weight that is no whole number, so its section places it as a row with no weight: write a whole number such as 2 or -1, or take the field out".

Problems view: before "Property prefer is not allowed" and "Property root is not allowed"; after neither is raised (C12, C13). Until the research hub is rewritten, its `website.cv_fields.rank` and each manifest's `cv.rank` are findings (C11).

## What the orchestrator must rewrite at landing

In the research hub (not read by this step; the names come from the brief):

- `.oculus/config.yml`: `website.cv_fields.rank: cv_rank` becomes `website.cv_fields.weight: cv_weight`.
- `.oculus/config.yml`, each row of `website.cv_sections`: news and students get `order: by_date`; every other section gets `order: by_hand` (or none, which reads as by_hand).
- `.oculus/data/academic/career.yml`, `education.yml`, `events.yml` and `funding.yml`: each `schema:` row `field: cv_rank` becomes `field: cv_weight` with label "CV weight" and help "The entry's weight in its CV section, a whole number; higher comes first."; each entry's `cv_rank: <n>` becomes `cv_weight: <m>` with the numbers turned over so that higher comes first (the old order was lowest first), and the entries of news and students lose their numbers.
- `career.yml`'s list rows: a row's index in its list no longer places it; a row with no weight goes newest first by its period, so each row whose place today comes from its index needs a weight for its section to print as it prints today.
- Each manifest's `cv: rank: <n>` becomes `cv: weight: <m>`, numbers turned over the same way (16 manifests in the hub, by the brief's count).
- A supervision entry with students and no `cv_section` now puts its students on the CV; the before and after comparison of the CV shows any such entry.

In oculus: `.oculus/project.yml`'s `cv: rank: 9` becomes `cv: weight: <m>` on the same turned-over scale as the hub's projects.

## Sentences of docs/HELP.md and docs/data-map.md the change makes false

- `docs/data-map.md:419`: "| `cv.*` | the CV's projects row: `title`, `url`, `when`, `about`, `role`, `hide`, `cv_hide`, `rank`; any other key is held as written |": the key is `weight`, a whole number, higher first.
- `docs/data-map.md:161`: "website.cv_sections:      # the CV's sections in order, each with its fields, period and record fields": a row also takes `order`.
- `docs/HELP.md:528`: "The pages, the rail's and your own. A press on a page's row shows that page.": the list now stands in three groups, Rail pages, Workbenches and Your pages, and each row shows when it was last shown.

Read and still true: `docs/HELP.md:540` (every key of `website.cv_fields` a word), `docs/HELP.md:550` (the Processes view's contents), `docs/data-map.md:164`, and `docs/data-map.md:204` ("the forty keys of `website.cv_fields`": 40 roles, `awk '/CV_FIELD_ROLES = \[/,/\]/' src/lib/data/model/model-entities.ts | grep -o "'[a-z_]*'" | wc -l` printed 40).

## Comments and catalog sentences read against spec.md

The history-word grep over every added line, `git diff -U0 -- src tests config docs/templates.md | grep -E "^\+" | grep -v "^+++" | grep -n -i -E "\bbefore\b|used to|no longer|\bstill\b|always has been|always had|as before|previously|the step adds|after this package lands"`, printed three lines:

```
292:+     * good read count after a failed one, and none count before the first read; a host that ended
459:+ * itself, becomes an empty added pane: the rest of the arrangement is still the one the viewer
674:+         mark that says closing it loses that text, before the close is pressed. -->
```

All three are lines of existing sentences rewrapped with the paragraph they stand in (`processes.svelte.ts`, `saved.ts`, `Pages.svelte`), and each says what happens in what order at run time, not what the code once was. No hit is history.

Head comments and doc comments rewritten for the change: `processes.ts` (head, `TerminalNames`, `groupName`, `headOf`, `folded`, `split`, `arrange`, `toggledShells`), `processes.svelte.ts` (head, the count), `ProcessTable.svelte` (head), `Processes.svelte` (head), `table.ts` (head, `shellNames`, `isShell`), `live.ts` (head), `read.ts` (head), `model-machine.ts` (`ProcessRow.shell`), `cv.ts` (head, `Row`, `byDate`, `byHand`, `weightOf`, `add`, `collections`, `students`, `section`), `files.ts` (`cvSectionShape`), `publication.ts` (head), `model-entities.ts` (`ProjectCv.weight`), `model.ts` (`Page.shown`, `stampShown`), `saved.ts` (head), `layout.svelte.ts` (head, `pages`), `pages.ts` (head, `pageGroups`, `shownText`), `Pages.svelte` (head), `engine.ts` (`groupEntries`, `hubConfigSchema`), `pane-fold.ts` (head: the Pages view's groups and the LaTeX Structure and Symbols sections, all section heads of a tree, added to its list), `terminal-lists.ts` (head: the Processes view names a terminal by its label only when no session runs there). Read and still true: `session-link.ts` (head), `shell/panes/pane-view.ts:44-48` (a page with no name is numbered by its place in the whole page list, which `pageGroups` keeps), `ui/tree/TreeSection.svelte` (head), `docs/apps.md:514`, `README.md:51`.

Catalog sentences added: `processes.shells` (`one`, `other`), `workbench.pages_group_rail`, `pages_group_workbenches`, `pages_group_own`, `pages_shown_day`, `pages_shown_year`, `audit.msg_cv_weight`, the option help of `website.cv_sections[].order` and of `website.cv_fields.weight`, and the manifest field's label and help. None departs from spec.md's rules; the two `pages_shown_*` keys are bare placeholders (`'{0} {1}'`, `'{0} {1} {2}'`) so the order of day, month and year is the catalog's, and the month word comes from the catalog's `sessions.tl_months`.

The rename grep, `grep -rn "cv_rank\|cv\.rank\|cv_fields\.rank\|CV place" src tests config docs README.md --exclude=local.yml`, printed nothing (exit 1). `grep -rn "rankOf\|cv_weight\|cv\.weight\|cv_fields\.weight" src tests config docs README.md --exclude=local.yml` finds the new names in `cv.ts`, `site.ts`, `website-hub.ts`, the demo `career.yml`, `cv-fields.test.ts`, `behavior.yml`, `manifest-schema.yml`, `audit.yml` and `docs/templates.md`, and `rankOf` only in `src/lib/state/sources/explorer/acts/workspaces.ts`, a function of its own that orders workspace matches.

## Anything in the brief wrong or impossible

- C4b against item 2's fold sentence: handed back and ruled (a), above.
- "C7 to C10 are rows of `tests/data/hubs/website-files.test.ts`": impossible under spec.md's size rule. The base file is 854 lines (`wc -l ../O228-base/tests/data/hubs/website-files.test.ts`), with the seven rows and their helpers it was 998, and `tests/checks/tree/size.test.ts` refused it ("tests/data/hubs/website-files.test.ts is 998 lines, over the line and not on the list"; `grep -c "website-files" utils/tree/size-allow.txt` prints 0, and the list may not be loosened). The rows stand in `tests/data/website/cv-fields.test.ts`, which `guarded.md:236` names as G139's test ("`tests/data/website/cv-fields.test.ts`, every row") and the path list names; it is 683 lines.
- The path list lacks `src/lib/server/content/audit/website/site.ts`, whose `ProblemKey` union must hold `'audit.msg_cv_weight'` for `cv.ts` to push the finding the ruling names; one line is added there.
- The path list lacks `src/lib/views/shared/card/pane-fold.ts` and `src/lib/state/sessions/terminal/terminal-lists.ts`, whose head comments the change made false (the Pages view now folds through `usePaneFold` with TreeSection heads; the Processes view now names a terminal by its session first); their comments are rewritten and nothing else changes.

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
                    include: [`.agents/scratch/${process.env.CASES ?? 'built'}.case.test.ts`]
                }
            }
        ]
    };
    return resolved;
});
```

`.agents/scratch/built.case.test.ts`:

```ts
// Case-run program of O228, run on the built tree: prints each case's result, asserts nothing.
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { it } from 'vitest';
import { engineDir, loadConfig, textCatalog } from '../../src/lib/data/sources/config.ts';
import { plural, setCatalog } from '../../src/lib/state/shared/words/text.ts';
import { arrange, type TerminalNames } from '../../src/lib/state/system/machine/processes/processes.ts';
import { createProcesses } from '../../src/lib/state/system/machine/processes/processes.svelte.ts';
import { terminalLabel } from '../../src/lib/state/sessions/terminal/terminal-lists.ts';
import { terminalSession } from '../../src/lib/data/model/machine/session-link.ts';
import { isShell, shellNames, type Entry } from '../../src/lib/server/machine/processes/table.ts';
import { readProcesses } from '../../src/lib/server/machine/processes/read.ts';
import { liveDeps } from '../../src/lib/server/machine/processes/live.ts';
import { parseLayout, serialiseLayout } from '../../src/lib/state/workbench/layout/saved/saved.ts';
import { defaultPages, newPage } from '../../src/lib/state/workbench/layout/model.ts';
import { pageGroups, shownText } from '../../src/lib/state/workbench/navigation/pages.ts';
import { createChecker, checkDocument } from '../../src/lib/data/snapshot/schema/check.ts';
import { copyHub, indexedOnce, published } from '../../tests/data/hubs/hubs-fixture.ts';
import { admittedPage, openLayout } from '../../tests/state/workbench/layout/layout-fixture.ts';
import type { Page } from '../../src/lib/state/workbench/layout/model.ts';
import type { ProcessRow, SessionRecord, Terminal } from '../../src/lib/data/model/index.ts';

const { config } = loadConfig(engineDir());
const catalog = textCatalog(config);
setCatalog(catalog);
const say = (line: string): void => console.log(line);
const base = join(process.cwd(), '.agents/scratch/tmp');

/** A shells list with comment lines and a blank line, in the form of the machine's /etc/shells. */
const LIST = '# List of acceptable shells\n#\n# comment\n\n/bin/bash\n/bin/sh\n/bin/zsh\n';
const SHELLS = shellNames(LIST);

function row(pid: number, ppid: number, command: string, started = '2026-12-17T10:00:00.000Z', shells = SHELLS): ProcessRow {
    return { pid, ppid, user: 'u', started, cpu: 0, memory: 0, command, folder: '', shell: isShell(command, shells), terminal: 't1' };
}

function record(over: Partial<Terminal>): Terminal {
    return { id: 't1', name: '0e56d5-shell', title: '', pid: 100, command: 'zsh', foreign: false, resumes: null, cwd: '', agent: null, ...over } as Terminal;
}

function names(held: Terminal | null, session: { title: string } | null = null): TerminalNames {
    return { terminalById: (id) => (id === 't1' ? held : null), label: terminalLabel, sessionOf: () => session };
}

const list = (rows: ProcessRow[]): string => rows.map((one) => one.command).join(', ');

function show(label: string, rows: ProcessRow[], held: Terminal | null, session: { title: string } | null = null): void {
    const { groups } = arrange(rows, names(held, session));
    for (const group of groups) {
        const fold = group.fold.length === 0 ? 'none' : `${plural('processes.shells', group.fold.length, group.fold.length)}: ${list(group.fold)}`;
        say(`${label} | name: ${JSON.stringify(group.name)} | head: ${group.head.command} | rows: ${list(group.rows)} | fold: ${fold}`);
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

function page(id: string, label: string, over: Partial<Page> = {}): Page {
    return { ...newPage(label), id, ...over };
}

it('O228 cases, built tree', async () => {
    // C1: the name, through terminalSession's rule over a record whose pid is the pane's.
    const terminal = record({});
    const records = [{ id: 's1', pid: 100, tool: 'claude', cwd: null, live: true, title: 'Fix deposits' }] as unknown as SessionRecord[];
    const running = terminalSession(terminal, [terminal], records);
    say(`C1 terminalSession of t1 | ${JSON.stringify(running === null ? null : running.title)}`);
    show('C1 session running', [row(100, 1, '/bin/zsh')], terminal, running);
    show('C1 no session', [row(100, 1, '/bin/zsh')], terminal, null);
    show('C1 neither name nor title', [row(100, 1, '/bin/zsh')], record({ name: '' }), null);
    show('C2', C2_ROWS, record({}));
    show('C3', [row(100, 1, 'claude --resume y'), row(101, 100, '/bin/sh -c x'), row(102, 101, 'git log')], record({ command: 'claude' }));
    show('C4', [row(100, 1, '/bin/zsh')], record({}));
    say(`C4a list with comment and blank lines | names: ${JSON.stringify([...SHELLS])}`);
    show('C4a login shell', [row(100, 1, '-zsh'), row(101, 100, 'claude')], record({}));
    const none = new Set<string>();
    show('C4a no readable list', [row(100, 1, '/bin/zsh', undefined, none), row(101, 100, 'claude', undefined, none), row(102, 101, '/bin/sh -c x', undefined, none)], record({}));
    say(`C4a this machine's list, read by liveDeps | ${JSON.stringify([...liveDeps(() => []).shells()])}`);
    const entry = (pid: number, ppid: number, command: string): Entry => ({ pid, ppid, user: 'u', started: '2026-12-17T10:00:00.000Z', cpu: 0, memory: 0, command });
    const table = [entry(100, 1, '-zsh'), entry(101, 100, 'claude'), entry(102, 101, '/bin/sh -c x')];
    for (const [label, shells] of [['the list above', SHELLS], ['no readable list', none]] as const) {
        const read = await readProcesses({ table: () => Promise.resolve(table), panes: () => Promise.resolve([{ session: 's', terminal: 't1', usage: false, pid: 100 }]), folders: () => Promise.resolve(new Map()), projects: () => [], shells: () => shells }, []);
        say(`C4a server rows, ${label} | ${read.rows.map((one) => `${one.command}: shell ${String(one.shell)}`).join(', ')}`);
    }
    show('C4b', [
        row(100, 1, '/bin/zsh'),
        row(101, 100, 'npm run dev', '2026-12-17T10:00:05.000Z'),
        row(102, 100, 'claude', '2026-12-17T10:00:00.000Z')
    ], record({}));
    show('C4b equal start, lower pid first', [
        row(100, 1, '/bin/zsh'),
        row(101, 100, 'npm run dev'),
        row(102, 100, 'claude')
    ], record({}));
    show('C14', [
        row(100, 1, 'claude --resume z'),
        row(101, 100, '/bin/zsh -c source snapshot'),
        row(102, 101, 'bash code/hpc/test_run_all.sh')
    ], record({ command: 'claude' }));
    const store = createProcesses(
        { processes: () => ({ status: 'ok', updated: 'x', rows: C2_ROWS, agents: 1, projects: 0 }), appHosts: () => null } as never,
        { ...names(record({}), { title: 'Fix deposits' }), endTerminals: () => undefined }
    );
    const group = store.arranged().groups[0];
    say(`C4c | count: ${store.count()} | stop question: ${store.stopAsk(group).message}`);

    // C5: two rail pages, a rail page whose button is gone, one workbench, one own page.
    const pages = [
        page('p1', 'Zeta notes'),
        page('p2', 'Sources', { rail: 'sources' }),
        page('p3', 'Old rail', { rail: 'gone' }),
        page('p4', 'oculus', { folder: { root: 'hub', path: 'oculus' } }),
        page('p5', 'Research', { rail: 'research' }),
        page('p6', 'Alpha notes')
    ];
    const grouped = pageGroups(pages, ['research', 'sources', 'system']);
    say(`C5 | ${grouped.map((one) => `${one.key}: ${one.pages.map((p) => p.name).join(', ')}`).join(' | ')}`);
    say(`C5 no workbench | ${pageGroups([page('p1', 'Mine')], ['research']).map((one) => one.key).join(', ')}`);

    // C6: the words of a time, then the store's stamps.
    const now = new Date(2026, 11, 17, 15, 0);
    const at = (...parts: [number, number, number, number, number]) => new Date(...parts).toISOString();
    say(`C6 today 14:05 | ${JSON.stringify(shownText(at(2026, 11, 17, 14, 5), now))}`);
    say(`C6 16 Dec this year | ${JSON.stringify(shownText(at(2026, 11, 16, 9, 0), now))}`);
    say(`C6 16 Dec 2025 | ${JSON.stringify(shownText(at(2025, 11, 16, 9, 0), now))}`);
    say(`C6 no time | ${JSON.stringify(shownText(undefined, now))} | not a time | ${JSON.stringify(shownText('yesterday', now))}`);
    const client = admittedPage();
    const { layout } = client;
    openLayout(layout);
    const stamps = (): string => layout.pages().map((one) => `${one.label}=${one.shown === undefined ? 'none' : 'set'}`).join(', ');
    say(`C6 load | current ${layout.currentPage().label} | ${stamps()}`);
    const first = layout.currentPage();
    const before = first.shown;
    layout.openPage('Two');
    say(`C6 new page | current ${layout.currentPage().label} | ${stamps()}`);
    await new Promise((resolve) => setTimeout(resolve, 5));
    layout.switchPage(first.id);
    say(`C6 switch | current ${layout.currentPage().label} | first page's time moved on: ${String(layout.currentPage().shown !== before)}`);
    const twoBefore = layout.pages().find((one) => one.label === 'Two')?.shown ?? '';
    layout.openPage('Three');
    const threeTime = layout.currentPage().shown ?? '';
    await new Promise((resolve) => setTimeout(resolve, 5));
    layout.closePage(layout.currentPage().id);
    const after = layout.currentPage().shown ?? '';
    say(`C6 close the current page | current ${layout.currentPage().label} | its time before the close: ${twoBefore} | after: ${after} | later than the closed page's: ${String(after > threeTime)} | ${stamps()}`);
    const fresh = defaultPages('One');
    const stamped = { ...fresh, pages: fresh.pages.map((one) => ({ ...one, shown: '2026-12-17T14:05:00.000Z' })) };
    say(`C6 the store's own save, read back | ${JSON.stringify(parseLayout(serialiseLayout({ ...fresh, pages: layout.pages(), current: layout.currentPage().id, floats: [] }))?.pages.map((one) => one.shown !== undefined))}`);
    const read = parseLayout(serialiseLayout(stamped));
    say(`C6 saved and read back | ${JSON.stringify(read?.pages[0]?.shown)}`);
    const older = parseLayout(serialiseLayout(defaultPages('One')));
    say(`C6 an older saved page with no time | ${JSON.stringify(Object.keys(older?.pages[0] ?? {}))}`);

    // C11 to C13 over a copy of the demo hub.
    mkdirSync(base, { recursive: true });
    const hub = copyHub(base, `c11-${Date.now()}`);
    appendFileSync(join(hub, '.oculus/config.yml'), '\nwebsite:\n  cv_fields:\n    rank: cv_rank\nliterature:\n  prefer:\n    fields: [crossref]\n    abstract: [crossref]\n    pdf: [crossref]\n');
    mkdirSync(join(hub, 'projects/active/weighted'), { recursive: true });
    writeFileSync(join(hub, 'projects/active/weighted/project.yml'), 'id: weighted\ntitle: Weighted\nstage: building\ntier: research\ncv:\n  rank: 3\n  title: A tool\n');
    mkdirSync(join(hub, 'projects/active/weighed'), { recursive: true });
    writeFileSync(join(hub, 'projects/active/weighed/project.yml'), 'id: weighed\ntitle: Weighed\nstage: building\ntier: research\ncv:\n  weight: 3\n  title: Another tool\n');
    const loaded = loadConfig(engineDir(), { hub });
    const settingFindings = loaded.findings.filter((one) => /cv_fields|prefer/.test(`${one.key} ${one.message}`));
    say(`C11 setting | findings naming cv_fields or prefer: ${JSON.stringify(settingFindings.map((one) => [one.key, one.message]))}`);
    const snap = published([{ name: 'hub', dir: hub }], 'hub').snapshot;
    const manifest = snap.findings.filter((one) => one.file.includes('weighted') || one.file.includes('weighed'));
    say(`C11 manifest | findings on weighted (cv: rank: 3) and weighed (cv: weight: 3): ${JSON.stringify(manifest.map((one) => [one.file.replace(hub, ''), one.key, one.message]))}`);
    const projects = snap.entities?.projects ?? [];
    void projects;

    const { schemas } = indexedOnce([{ name: 'hub', dir: hub }], 'hub');
    const schemaNames = Object.keys(schemas.texts).filter((one) => /hub-config|workspace/.test(one));
    say(`C12/C13 | schema names: ${JSON.stringify(schemaNames)}`);
    const checker = createChecker();
    const hubName = schemaNames.find((one) => one.endsWith('hub-config')) ?? '';
    const workspaceName = schemaNames.find((one) => one.endsWith('workspace')) ?? '';
    const check = (name: string, text: string): string =>
        JSON.stringify(checkDocument({ name, file: 'f.yml', text }, schemas.texts, checker, catalog).map((one) => [one.line, one.key, one.message]));
    say(`C12 hub three parts | ${check(hubName, 'literature:\n  prefer:\n    fields: [crossref, openalex]\n    abstract: [openalex]\n    pdf: [unpaywall]\n')}`);
    say(`C12 hub other part | ${check(hubName, 'literature:\n  prefer:\n    other: 1\n')}`);
    say(`C13 workspace root | ${check(workspaceName, 'folders:\n  - { name: hub, path: ~/hub }\nsettings:\n  arrangements:\n    manual:\n      root:\n        kind: pane\n        view:\n          - { view: document, state: { root: cathedra, path: docs/user/manual.html, label: "Cathedra manual" } }\n')}`);
    say(`C13 workspace other state key | ${check(workspaceName, 'folders:\n  - { name: hub, path: ~/hub }\nsettings:\n  arrangements:\n    manual:\n      root:\n        kind: pane\n        view:\n          - { view: document, state: { nowhere: 1 } }\n')}`);
}, 120000);
```

The program's temporary hubs were made under `.agents/scratch/tmp`, the base-tree copy under `.agents/scratch/base-tree`; both went with `.agents/scratch/`, which is removed.

## What happens next

The step is ready for its review. At landing the orchestrator rewrites the research hub's keys and oculus's `.oculus/project.yml` as listed above and compares the hub's CV section by section, and the look checks the Processes table, the fold, the Pages groups and the last-shown times on the running app.

## Repair round 1

Every item of `.scratch/migration/agents/briefs/O228-round-1.md` is built. The pruning of the Processes view's saved folds in the pane and the minute clock's tick on the Pages view are DOM behaviour, left to the look and not verified; their pure parts are run below.

### Items

1. Proof 1, DONE. A row of G139's test `tests/data/website/cv-fields.test.ts`, "a career row's weight places it, highest first, against its place in the file and its date": the career list `positions` holds "First in the file, newer" (`when: '2024'`, `cv_weight: 1`) and then "Second in the file, older" (`when: '2019'`, `cv_weight: 4`), and the experience section must print the second first. On a copy of the base tree under `.agents/scratch/base-tree` (the base copy's `src`, `config`, `tests`, `utils`, the worktree's `package.json`, `vite.config.ts`, `tsconfig.json`, `.npmrc`, `assets`, `node_modules` linked; `diff -rq ../O228-base/src .agents/scratch/base-tree/src` printed nothing) with the built test file copied in, `npx vitest run tests/data/website/cv-fields.test.ts -t "career row's weight" --reporter=verbose --hookTimeout=120000 --testTimeout=120000` printed:

   ```
    <multiplication sign> |unit| tests/data/website/cv-fields.test.ts > the order of a CV section's rows and the weight of a row > a career row's weight places it, highest first, against its place in the file and its date 11ms
   AssertionError: expected [ 'First in the file, newer', <horizontal ellipsis>(1) ] to deeply equal [ 'Second in the file, older', <horizontal ellipsis>(1) ]
         Tests  1 failed | 30 skipped (31)
   ```

   On the built tree, the same command printed:

   ```
    <check mark> |unit| tests/data/website/cv-fields.test.ts > the order of a CV section's rows and the weight of a row > a career row's weight places it, highest first, against its place in the file and its date 6ms
         Tests  1 passed | 30 skipped (31)
   ```

2. Standards 1, DONE. The head comment of `src/lib/views/shared/card/pane-fold.ts` names the section heads of a tree that fold through it as the Pages view's groups alone; the LaTeX sections, which keep their own `closed` key (`Latex.svelte:57-65`), are not named. The paragraph is rewrapped whole.
3. Standards 2, DONE. `src/lib/state/shared/words/format.ts` exports `monthWord(date)`, the one lookup of `sessions.tl_months`; `dayLine` and `shownText` (`src/lib/state/workbench/navigation/pages.ts`) both call it, and `grep -rn "tl_months" src/lib` finds it in `format.ts` alone (the head comment and `monthWord`). The head comment of `format.ts` names "a month's word" among its conversions.
4. Standards 3, DONE. `src/lib/data/helpers/dates.ts` exports `OPEN_END = '9999-99-99'`, which `lastDay` uses, and `cv.ts` imports it in place of its own constant.
5. Standards 4, DONE. The head comment of `src/lib/views/system/machine/processes/Processes.svelte` and the `cv_sections` paragraph of `docs/templates.md` (the commented `website:` block, from "`cv_sections` are the sections" to "it is one finding of the audit.") are rewrapped whole at 100 columns; every line ends where the next word would pass column 100.
6. Behaviour 1, DONE. `keptShells(open, groups)` in `src/lib/state/system/machine/processes/processes.ts` keeps the names of `open` some group of the read is called. `Processes.svelte` runs it in an effect after each good read (`status` `ok`) once the sessions payload has come, and writes the pane's `shells` back when it drops a name, every other key of the pane's state kept. The sessions payload holds the terminals and the session titles the groups are named by, so a read that comes before it, when every group is named by its terminal id, drops no fold. The cases the keying by name gives:
   - Two groups of one name share one fold: opening either opens both.
   - A group whose name changes (a session sets or changes its title, ends, or the name falls back to the label or the id) starts closed, and its old name is dropped at the next good read.
   - No group has an empty name: `groupName` falls back to the terminal id.
7. Behaviour 3, DONE. `Pages.svelte` runs `startMinuteClock` while mounted and reads `shownText(page.shown, now)` with `now` derived from `minuteNow()`, so the time moves with the minute clock and a page shown yesterday reads as a date after midnight. The head comment says so.

Case run of the pure parts, `.agents/scratch/round1.case.test.ts` run with `S=$PWD/.agents/scratch/tmp; TMPDIR=$S GIT_CEILING_DIRECTORIES=$S CASES=round1 nice -n 10 npx vitest run --config .agents/scratch/vitest.config.ts --root . --silent=false --reporter=verbose --hookTimeout=120000` (the config is the one quoted above with `round1` as its default):

```
item 6 | group names: ["Fix deposits","Fix deposits","t3"]
item 6 | kept of ["Fix deposits","Gone group","t3"]: ["Fix deposits","t3"]
item 6 | kept of [] : []
item 3 | monthWord(16 Dec 2026): "Dec" | dayLine: "Tue 15 Dec"
item 3 | shownText 16 Dec this year: "16 Dec"
item 7 | shown 23:10 on 16 Dec, read at 23:59 the same day: "23:10" | read at 00:01 the next day: "16 Dec"
item 4 | OPEN_END: 9999-99-99
      Tests  1 passed (1)
```

The program, `.agents/scratch/round1.case.test.ts`:

```ts
// Case-run program of O228 repair round 1: prints each result, asserts nothing.
import { it } from 'vitest';
import { engineDir, loadConfig, textCatalog } from '../../src/lib/data/sources/config.ts';
import { setCatalog } from '../../src/lib/state/shared/words/text.ts';
import { arrange, keptShells } from '../../src/lib/state/system/machine/processes/processes.ts';
import { monthWord, dayLine } from '../../src/lib/state/shared/words/format.ts';
import { shownText } from '../../src/lib/state/workbench/navigation/pages.ts';
import { OPEN_END } from '../../src/lib/data/helpers/dates.ts';
import type { ProcessRow, Terminal } from '../../src/lib/data/model/index.ts';

setCatalog(textCatalog(loadConfig(engineDir()).config));
const say = (line: string): void => console.log(line);

function row(pid: number, ppid: number, command: string, terminal: string, shell = false): ProcessRow {
    return { pid, ppid, user: 'u', started: '2026-12-17T10:00:00.000Z', cpu: 0, memory: 0, command, folder: '', shell, terminal };
}

function record(id: string, title: string): Terminal {
    return { id, name: id, title, pid: 0, command: 'zsh', foreign: false, resumes: null, cwd: '', agent: null } as Terminal;
}

it('O228 round 1 cases', () => {
    const records: Record<string, Terminal> = { t1: record('t1', 'Fix deposits'), t2: record('t2', 'Fix deposits'), t3: record('t3', '') };
    const rows = [row(100, 1, '/bin/zsh', 't1', true), row(101, 100, 'claude', 't1'), row(200, 1, '/bin/zsh', 't2', true), row(201, 200, 'claude', 't2'), row(300, 1, '/bin/zsh', 't3', true)];
    const { groups } = arrange(rows, { terminalById: (id) => records[id] ?? null, label: (held) => held.title || held.name, sessionOf: () => null });
    say(`item 6 | group names: ${JSON.stringify(groups.map((one) => one.name))}`);
    say(`item 6 | kept of ["Fix deposits","Gone group","t3"]: ${JSON.stringify(keptShells(['Fix deposits', 'Gone group', 't3'], groups))}`);
    say(`item 6 | kept of [] : ${JSON.stringify(keptShells([], groups))}`);
    say(`item 3 | monthWord(16 Dec 2026): ${JSON.stringify(monthWord(new Date(2026, 11, 16)))} | dayLine: ${JSON.stringify(dayLine(new Date(2026, 11, 15, 9).toISOString()))}`);
    say(`item 3 | shownText 16 Dec this year: ${JSON.stringify(shownText(new Date(2026, 11, 16, 9).toISOString(), new Date(2026, 11, 17, 15)))}`);
    say(`item 7 | shown 23:10 on 16 Dec, read at 23:59 the same day: ${JSON.stringify(shownText(new Date(2026, 11, 16, 23, 10).toISOString(), new Date(2026, 11, 16, 23, 59)))} | read at 00:01 the next day: ${JSON.stringify(shownText(new Date(2026, 11, 16, 23, 10).toISOString(), new Date(2026, 11, 17, 0, 1)))}`);
    say(`item 4 | OPEN_END: ${OPEN_END}`);
}, 120000);
```

### Checks, one run each after the last change of the round

Over the ten files the round changes (listed below, written to `.agents/scratch/round1.txt`):

```
$ xargs npx prettier --check < .agents/scratch/round1.txt
Checking formatting...
All matched files use Prettier code style!
prettier exit 0
$ grep -E "\.(ts|svelte)$" .agents/scratch/round1.txt | xargs npx eslint
eslint exit 0
$ xargs sh -c 'LC_ALL=C perl -ne '"'"'my $l = $_; $l =~ s/\xC3[\x80-\xBF]//g if $ARGV =~ m{^config/}; print "$ARGV:$.:$_" if $l =~ /[^\x20-\x7E\n]/; close ARGV if eof'"'"' "$@"' sh < .agents/scratch/round1.txt
ascii exit 0
$ npm run check
1797517120730 COMPLETED 4807 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
check exit 0
$ sh utils/unused-exports.sh > .agents/scratch/unused-after.txt; diff ../O228-base/unused-exports.txt .agents/scratch/unused-after.txt
unused exit 0
diff exit 0
$ npm run diagrams
diagrams exit 0
$ (unset TMPDIR; nice -n 10 npx vitest run tests/data/hubs/website-files.test.ts tests/data/website/ tests/routes/sessions/website.test.ts tests/state/sessions/source/website-store.test.ts tests/checks/config/ tests/checks/tree/boundaries.test.ts tests/checks/tree/size.test.ts tests/checks/source/comment-width.test.ts tests/checks/source/catalog-file-keys.test.ts tests/state/workbench/navigation/pages.test.ts tests/state/workbench/layout/saved/ tests/data/sources/config/catalog/options-schema.test.ts tests/data/sources/config/catalog/options.test.ts tests/checks/source/keys.test.ts tests/checks/diagrams/diagrams.test.ts --testTimeout=20000 --hookTimeout=120000)
 Test Files  25 passed (25)
      Tests  481 passed | 9 skipped (490)
vitest exit 0
```

The character-set gate printed no line. No file timed out, so none was rerun alone. The nine skipped tests are the real-hub cases, skipped while `OCULUS_TEST_HUB` is unset. `npm run diagrams` adds to `docs/diagrams/channels.dot` and `channels.svg` the edge `"ch sessions" -> "views/system/machine"`, the Processes view reading the sessions payload (`diff` of the sorted edge lines of `git show HEAD:docs/diagrams/channels.dot` and the written file prints that one line). The history-word grep over the added lines prints the same three lines as in the section above, each a run-time order.

### Paths changed in the round

With their line counts (`wc -l`):

```
src/lib/data/helpers/dates.ts      201
src/lib/server/content/audit/website/cv.ts      719
src/lib/state/shared/words/format.ts      167
src/lib/state/workbench/navigation/pages.ts      814
src/lib/views/shared/card/pane-fold.ts       56
src/lib/state/system/machine/processes/processes.ts      260
src/lib/views/system/machine/processes/Processes.svelte      161
src/lib/views/system/workbench/Pages.svelte      433
tests/data/website/cv-fields.test.ts      699
docs/templates.md     2273
docs/diagrams/channels.dot
docs/diagrams/channels.svg
```

`src/lib/data/helpers/dates.ts` and `src/lib/state/shared/words/format.ts` are outside the step's first path list; items 3 and 4 name them. `.agents/scratch/` is removed.
