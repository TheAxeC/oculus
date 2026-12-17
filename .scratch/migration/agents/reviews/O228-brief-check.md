# Brief check: O228

Brief check of O228 (`~/workspace/oculus/.scratch/migration/agents/briefs/O228.md`), read against main at 77c6001be (`git rev-parse HEAD`: 77c6001be7bbb9bb892774cd38922fd0a7098d93). Nothing was changed anywhere. One note on scratch: `/private/tmp/claude-502/s/422489677454/scratchpad/o228/` holds my read-only helper `cvorder.py` and `manifests.txt` (a list of the hub's project.yml paths); nothing in either repository was written.

Note on the ledger state: `plan.md` and `orchestrator-state.md` carry uncommitted changes (`git status --short`: ` M .scratch/migration/orchestrator-state.md`, ` M .scratch/migration/plan.md`, `?? .../briefs/O228.md`). At HEAD, `git show HEAD:.scratch/migration/plan.md | grep -c O228` prints `0`, and the committed state file still lists 912 and 914 as open. The brief says "read on main at 77c6001be", but its step line, rulings and closed items exist only in the working copy. I read the working copy.

## Names

Grep run: `grep -rn "cv_rank\|cv\.rank\|cv_fields\.rank\|cv_weight\|cv\.weight" --exclude=local.yml src tests config docs utils README.md .oculus`, plus `grep -rnw rank` over src, config, docs and tests, plus reads of each file.

Hits outside the brief's "Paths this step writes":

1. `src/lib/data/snapshot/normalise-parts/publication.ts:7` (head comment: "`title` and `rank` of a `cv:`") and `:73-81` (`rank: field(rankShape, map.rank)` on a manifest's `cv:` record). This module reads `cv.rank` and is not in the write list. The rename makes the comment and the read false: `cv.ts:486` reads `record.rank`, which this module produces. The brief's own grep pattern misses it.
2. `.oculus/project.yml:33` (`rank: 9` under `cv:`), tracked in the oculus repository (`git ls-files .oculus` lists it). Not in the write list and not named anywhere in the brief. After the change it carries an undeclared `cv.rank` that nothing reads.
3. `docs/data-map.md:419`, the row "`cv.*` | ... `hide`, `cv_hide`, `rank`". The change makes it false. The file is in the write list, but `spec.md:74` forbids a step to rewrite `docs/HELP.md` or `docs/data-map.md` unless Axel ruled the line into the brief. The approved screen list names no doc line, so brief part 8 and the write list clash with the rules file (see "Cases and checks").
4. `docs/templates.md`: the brief cites only `:1762, 1815, 1862`. The file also has `:596` (the commented hub config example `rank: cv_rank`), `:2081` (prose "`cv_rank` orders the rows of a section") and `:2111, 2125, 2139` (career schema rows, help "The row's place in its section, a whole number."). The change makes each false. They are inside the write list (whole file) but not in the brief's text.
5. `tests/data/hubs/website-files.test.ts`. This is G139's test, and G139's Code line names `cv.ts`, `publication.ts` and `settings/files.ts` (`guarded.md:235-236`). It builds the CV from `tests/fixtures/hubs/website-hub.ts` (`rank: cv_rank` at `:111`) and has the rule "the settings' ten rows write the CV the hub gives" (`:542`). It is not in the write list and not in "Verify before you report", although `spec.md:60` says a step touching an entry's code runs that entry's test. Removing the career index as a rank can change what it expects. Not run.
6. `ProcessGroup.name`, `.head` and `.rows` are also read by `src/lib/state/system/machine/processes/processes.svelte.ts:80` (the tab badge count, `group.head.pid > 0 ? 1 : 0` plus `group.rows.length`) and `:100` (`stopAsk` naming `group.name`, `group.head.command`, `group.head.pid`). Not in the write list. A new fold list or a new head changes what `count()` counts and what the Stop question names.
7. The wiring of the name source: `src/lib/state/client/context.ts:429-433` hands `createProcesses` the functions `terminalById` and `terminalLabel`. To name a group by its session it must also hand the records or `sessionOfTerminal`. Not in the write list.
8. The shell mark has to cross the wire. The client's `arrange()` cannot read `/etc/shells`, so a row needs a shell flag or the payload needs the list. `ProcessRow` and `ProcessesPayload` live in `src/lib/data/model/machine/model-machine.ts:17-49`, and the read's dependencies are built in `src/lib/server/machine/processes/live.ts:10`. Neither is in the write list, and the wire change is not in "Decisions taken in this brief" (`spec.md:18` names a wire format as a user-visible shape).
9. Pages `shown`: the saved page shape is `src/lib/state/workbench/layout/saved/saved.ts:107-116` (`savedPageShape`, G29's Code). The page switch is `src/lib/state/workbench/layout.svelte.ts:531-537` (`switchPage`; also `addPage` at `:526-528`). The brief covers both only as "the layout files ... named by the builder". `layout.svelte.ts` is 874 lines (`wc -l`), so a stamp there passes 880 and forces a split under `spec.md:48`. The brief does not warn of this.
10. The column order: `SORT_KEYS` (`processes.ts:123`) and `columns` (`ProcessTable.svelte:28-37`) are in the write list. No other hit.
11. `website.cv_sections` row keys: `src/lib/data/sources/config/settings/files.ts:381-386` (`cvSectionShape`, in the list), `config/options/behavior.yml:249-268` (in the list), `tests/fixtures/hubs/website-hub.ts:171` (in the list), `tests/data/hubs/website-files.test.ts:662-680` (not in the list; it builds `cvSections` rows), `docs/templates.md:468` (in the list file).
12. The `literature.prefer` schema: `engine.ts:220-237`, `hub-keys.ts:161` (both in the list). The catalog holds three parts, not two: `config/options/behavior.yml:1609` (fields), `:1614` (abstract) and `:1619` (pdf, which the brief does not name). The hub sets all three (`.oculus/config.yml:235-239`). A script over `hub-keys.ts` against `config/options/*.yml` finds `literature.prefer` as the only hub key described by parts today.
13. An arrangement tab's `state`: `config/options/layout.yml:337-350` (in the list). No other hit.

## The step line

Step line (`plan.md:1931`), mapped to "What to build":
- "open item 912 (a) on Processes": items 1, 2, 3.
- "Pages in three folding groups, rail, workbenches and own": item 4.
- "a last-shown time on each row (914 (a))": item 5.
- "the hub-config schema describing `literature.prefer`": item 7.
- "an arrangement tab's `state` describing `root` (923)": item 7.
- "the CV order and weights of 907 (a)": item 6. The data half of 907 (a), "`cv_rank` renamed once in the data files" and "news and students by date", is left to the orchestrator at landing (brief `:13`, report shape `:165`).
- "Its screen list is owed before /spec": met by the Rulings line "O228 screen list (2026-12-17): approved as given" (`plan.md:4109`).

Every part of the line has a requirement. Item 8 (docs) serves no part of the line directly.

The screen list in the brief (`:26-45`) matches `plan.md:4110-4113` word for word. A comparison of the 13 items shows them identical except for a trailing period after each item.

## Premises

1. "a page with no Terminal view open may hold no record (`:52-56`), which is how a group reads '0e56d5-shell'". **Does not reproduce.**
   - The record comes from the sessions channel. `terminals.svelte.ts:444-446`: `terminals()` returns `readTerminals(entities.sessions()?.terminals)`; `:449-452`: `terminalById` searches that list. Every page subscribes to `sessions` at mount (`src/routes/+page.svelte:300-322`, `connect(['portfolio','config','sessions',...])`), whether or not a Terminal view is open.
   - The real cause: the terminal's name is its id. `src/lib/server/machine/pty/sessions.ts:82` says "The name a terminal gets when the starter named nothing is its id", and `:401` sets `name: named === '' ? id : named`. `tmux show-options -t oculus-0e56d5-shell | grep @oculus` prints nothing (no `@oculus_name`, no `@oculus_title`); the same holds for `oculus-683fb0-shell`. `terminalLabel` returns the name when the title is empty (`terminal-lists.ts:68-70`).
   - The Sessions view's own Terminals row draws the same `terminalLabel(entry)` (`TerminalRows.svelte:65`), so it also reads "0e56d5-shell". The name "Fix deposits" would be the title of the session running in that terminal. The rule already exists in `terminalChoices` (`src/lib/state/sessions/folds.ts:353-412`, through `terminalSession` in `session-link.ts:61`).
   - The cited lines are also off. The comment is `processes.ts:53-58`, and the "no record" sentence is `:55-56`.
2. "The group's head is the terminal's pane process (`:96-97`)". Holds in substance; the lines are `:98-99` and `:104`.
3. The process tree, checked read only with `tmux ls`, `tmux list-panes -F '#{pane_pid} #{pane_current_command}'`, `pgrep -P` and `ps -o pid=,ppid=,command=`:
   - Four sessions exist: `oculus-0e56d5-shell`, `oculus-683fb0-shell`, `oculus-9525c8-claude`, `oculus-e94e94-claude`.
   - Pane 7521 `/bin/zsh` has the child `4766 7521 claude --resume 506b5ad3-...`. That child's children are 21518 and 45725 `/bin/sh -c exec 3<&0; ...`, 25881 `/bin/zsh -c source .../shell-snapshots/...` and 99325 `caffeinate -i -t 300`. Matches the brief.
   - Pane 645 is `claude --resume 12d0cdec-...`. Its children are 2784 `/bin/sh -c ...` and 29651 `caffeinate`. `git` (2785) is a grandchild under 2784, not a child as the brief says.
   - Not in the brief: pane 94707 `/bin/zsh` (683fb0), whose tty holds `40928 94707 claude --resume` (`ps -t ttys002`); pane 95169 `claude --resume bfdc3090-...` with the child `/bin/zsh -c source ...`, whose child is `bash code/hpc/test_run_all.sh`.
4. `ProcessTable.svelte` is 205 lines (`wc -l`: 205). Columns at `:28-37`: holds. The group name row is `:85-87`; the brief says `:84-86`, and `:84` is the `<tbody>`.
5. Pages: `Page` at `model.ts:139-148`: holds. No last-shown field: holds.
6. CV:
   - `section()` `:491-497`, `:373`, `:437`, `:486`, `:371`, `:389-391`: all hold (`sed -n 350,500p cv.ts`).
   - `behavior.yml:311-316`, defaults `:58` and `manifest-schema.yml:125` (label "CV place"): hold.
   - `cv_sections` holds `key`, `fields`, `period`, `record_fields` (`behavior.yml:249-268`): holds.
   - The file list of `grep -rln "cv_rank\|cv\.rank\|cv_fields" src tests config docs --exclude=local.yml` (18 files) matches the brief's list plus `cv.ts`. That grep misses `publication.ts` and `.oculus/project.yml` (see Names 1 and 2).
7. Schema findings:
   - `engine.ts:220-237` and `hub-keys.ts:161`: hold.
   - "the catalog describes only `literature.prefer.fields` and `literature.prefer.abstract` (`:1609, 1614`)" is **wrong**: `literature.prefer.pdf` stands at `:1619`, and the hub sets `pdf:` (`.oculus/config.yml:239`).
   - `layout.yml:337-350` lists follow, id, path, label and engine: holds.
   - Workspace file lines 66-67 hold `{ view: document, state: { root: cathedra, ... } }` and `{ ... root: game-engine ... }`: holds. Both folders are listed (`research-hub.yml:4-5`).
   - I did not run the schema check, so "flagged" is read from the code, not reproduced.
8. "No guarded entry of `agents/guarded.md` is known to name these files" (`:22`). **Wrong.** `grep -n` on `guarded.md`:
   - G139 Code (`:235`): `audit/website/` (`cv.ts`), `normalise-parts/publication.ts`, `settings/files.ts`; Test `tests/data/hubs/website-files.test.ts` (`:236`).
   - G140 (`:238-239`): `website.svelte.ts`, Test `tests/routes/sessions/website.test.ts`.
   - G13 (`:273-274`): the config readers under `src/lib/data/sources/config/`, which holds `engine.ts`.
   - G29 (`:107-109`): `src/lib/state/workbench/layout/saved/`, Test `tests/state/workbench/layout/saved/layout-saved.test.ts`.
   - G74 (`:309-311`): `navigation/pages.ts`, with `tests/state/workbench/navigation/pages.test.ts`.
   - G146 (`:458`): `processes/agents.ts` and `session-link.ts`.
9. "no test covers these modules today": `grep -rl "machine/processes" tests` prints `tests/checks/config/config-folder.test.ts` and `tests/server/machine/pty/agent-pane.test.ts`. Holds.
10. The report shape (`:165`) says "the one manifest's `cv.rank`". **Wrong.** A `yaml.safe_load` over the hub's 120 `project.yml` files finds 16 manifests with a `cv:` record carrying `rank` (5 to 20; e.g. `side-projects/software/fl-kit-elixir-federated-learning-kit/project.yml 5`, `projects/coauthor/published/2016/chi-household-survival/project.yml 13`). Over `~/workspace/*/.oculus/project.yml` it adds `oculus/.oculus/project.yml 9`.
11. Brief `:122`: "a row with no `order` is `hand`, which is what every section is today". Not accurate. Today's order is lowest rank first, then read order, with a career row's index as its rank. That is not `hand` (highest weight first, then newest first), so a hub left as it is would reorder.

## Cases and checks

1. **C1 rests on premise 1.** It tests a terminal "the page holds no Terminal-view record for". In practice that record is the sessions payload's own terminal. The real failing case is a record that is present, has name equal to its id and an empty title, and runs a session with a title. C1 does not cover it.
2. **Tests without a guarded entry (`spec.md:60`).** That rule allows a test only as the test of a `guarded.md` entry; a step needing a new entry stops and asks Axel. The brief asks for:
   - new test files for C1 to C4 under `tests/state/system/machine/processes/` and `tests/server/machine/processes/` (no entry covers `processes.ts`, `read.ts` or `table.ts`; `grep -n processes guarded.md` hits only G55 prose and G146's `agents.ts`);
   - the grouping test of C5 and the time test of C6 (G74 covers `fileOfTab` only; G29 covers the saved layout);
   - schema rows C12 and C13 in `options-schema.test.ts`, which no entry names (`grep -n options-schema guarded.md`: no hit).
   
   The brief names no entry and no stop.
3. **Folder size (`spec.md:49`).** `git ls-files tests/state/system | cut -d/ -f4 | sort -u | wc -l` prints `10`. Creating `tests/state/system/machine/` makes 11, which `utils/tree/folder-check.sh` refuses, and `tests/checks/tree/size.test.ts` is in the verify list. `tests/server/machine` holds 8, so `processes/` fits there.
4. **Docs rewrite (`spec.md:74`).** Part 8 and the write list ask the builder to rewrite `docs/HELP.md` and `docs/data-map.md`. The rules file forbids this except for a line Axel ruled into the brief, and no line was ruled.
5. **C2** asks for a test with "a fixed shells list". Consistent with the rules. Its tree is simplified: git is a grandchild in reality.
6. **C11** has no "A test" and no stated check. It asks the builder to show that a stale `website.cv_fields.rank` is a finding. That place is changed by the step (through `CV_FIELD_ROLES`, `model-entities.ts:275-278`), so it is in scope. The check should be named.
7. **C7 to C10** say "A test of `cv.ts`" without naming the file. G139's test is `tests/data/hubs/website-files.test.ts`, which is neither in the write list nor in the verify list. The write list names `cv-fields.test.ts`, which no `guarded.md` line names by file; its head comment claims G139.
8. **C6** ("showing a page sets its time and the layout writes it") lands in the layout store (`layout.svelte.ts`, a runes file) and G29's saved reader. Neither is named in the write list nor in the verify list; `tests/state/workbench/layout/saved/layout-saved.test.ts` (G29's test) is missing from the verify list.
9. **Verify list.** Every named file and folder exists (`ls`): `tests/data/website/`, `tests/routes/sessions/website.test.ts`, `tests/state/sessions/source/website-store.test.ts`, `tests/checks/config/`, `tests/checks/tree/boundaries.test.ts`, `tests/checks/tree/size.test.ts`, `tests/checks/source/comment-width.test.ts`, `tests/checks/source/catalog-file-keys.test.ts`, `tests/state/workbench/navigation/pages.test.ts`, `tests/data/sources/config/catalog/options-schema.test.ts`, `utils/unused-exports.sh`. `package.json` holds the `check`, `diagrams` and `test:quick` scripts. Missing from the list: `tests/data/hubs/website-files.test.ts` (G139) and `tests/state/workbench/layout/saved/` (G29).
10. Verify item 2 (new rows run on the unchanged tree and seen failing) runs new tests against unchanged code. It breaks nothing and matches `spec.md:71`.

## The question

The goal is the approved O228 screen list.

1. **What to build 1 and C1: yes, they could pass without the goal.** "The terminal id is drawn only for a terminal no such data names" is met by a record whose name is the id, so the 0e56d5 group would still read "0e56d5-shell". The goal needs the session's title for a terminal running a session. C1 checks only the null-record path, which the live data does not produce.
2. **Item 2: yes.**
   - The brief's shell test (base name in `/etc/shells`) leaves `head -` outside the fold, and brief `:124` keeps non-shells "under the head outside the fold". Screen list item 3 names `head -` among the processes folded. `cat /etc/shells` lists only `/bin/bash, csh, dash, ksh, sh, tcsh, zsh`. `caffeinate` and `git` also stay outside the fold.
   - With `/etc/shells` unreadable, nothing folds and every check still passes.
3. **Item 3: partly.** "Command takes the width left" is a CSS outcome only the look shows. The brief does not mention `.wide { max-width: 28em }` (`ProcessTable.svelte:178-180`), which caps the command cell. If it is kept, every unit check passes while Command stays narrow.
4. **Item 4 and C5: no gap found**, apart from the stray rail page's place, which the screen list does not rule (914's option (a) had proposed a separate "Not on the rail" group).
5. **Item 5 and C6: yes, for a page shown in another year.** "16 Dec" is ambiguous and nothing rules it. For today's and the earlier days' forms, C6 covers it.
6. **Item 6 and C7 to C10: yes.**
   - No case or check compares the hub's CV before and after the landing rewrite, and screen list item 3 requires "every section prints in the order it prints today". A check on the hub copy at landing would hold that goal: the Audit's Website section shows `_data/data.yml` unchanged after the rewrite.
   - "Newest first" is undefined for spans (start or end, open end, year against month precision), and so is the tie order for equal periods and equal weights. The cases still pass with any of these choices.
7. **Item 7 and C12: yes.** C12 uses fields and abstract only, while the Problems-view goal is the hub's file, which also sets `pdf` (`.oculus/config.yml:239`). C12 should use the hub's three parts.
8. **C13: no gap** for the screen list item.
9. **Item 8: not a goal item**, and it clashes with `spec.md:74`.

## Implied inputs

Each is an input the step implies but never states. Its expected result is given where the brief or a ruling fixes one.

1. **A shell terminal with no title and no session** (683fb0 between agents; `name` = id). The Sessions view row reads the id (`TerminalRows.svelte:65`), so the group would read "683fb0-shell" as today. The screen list's example "zsh 2" does not match anything the Sessions view draws (`grep` of the session-list catalogs and folds finds no numbered terminal name). This has happened; it needs a ruling or the `terminalChoices` rule.
2. **A terminal running a session with an empty title.** `terminalChoices` uses the session id. Unstated.
3. **A terminal record with neither name nor title** (`name: ''`). `terminalLabel` gives `''`, an empty heading. Expected: the id.
4. **A group whose pane process is missing from the table.** The head is drawn from the record with pid 0 (`drawnHead`, `processes.ts:65-77`), is not drawn (`ProcessTable.svelte:88`), and Stop disappears. Unstated where the fold and the other rows go.
5. **`/etc/shells` missing or unreadable.** Expected under the brief's rule: no shells, head = the pane process, no fold. Unstated whether that is a finding.
6. **`/etc/shells` comment and blank lines.** Present on this machine: four `#` lines and a blank line (`cat /etc/shells`). Must be skipped.
7. **A login shell shown as `-zsh`.** Base name `-zsh` is not in the list, so it would become the head. Expected: a shell.
8. **A pane shell with two non-shell children** (a background job started before `claude`), or two children started in the same second (`lstart` has second precision, `table.ts:2-3`). "Oldest" then picks the job, or ties.
9. **A program run by a shell interpreter** (`bash code/hpc/test_run_all.sh` under `/bin/zsh -c`, live under pane 95169). It is a shell, so the running script is folded away. Unstated whether that is wanted.
10. **A `claude` pane whose children are `zsh -c` and `sh -c`** (every live session). C3 states the head but not the fold's content. Expected: those shells in the fold, their non-shell grandchildren (git) outside it.
11. **The fold's open state of a terminal that ended.** Its key stays in the tab state. Unstated.
12. **A page shown in another year.** Unruled visible form (see "The question" 5).
13. **The page on screen at load, and a page made current by closing another or by `addPage`.** Unstated whether these stamp `shown`.
14. **A saved `shown` that does not read.** Expected under "no conversion": draws none.
15. **A collection entry or manifest whose weight is a non-integer text** ("2.5", "high"). `rankOf` (`cv.ts:143-147`) falls back to no weight. Unstated whether that is a finding; it silently moves the row.
16. **Weight 0 and negative weights.** `cv-fields.test.ts:107` holds `x-cv_rank: 0`. Under `hand`, 0 sorts among the weights. Unstated.
17. **Equal weights in a `hand` section.** Tie order unstated.
18. **Equal periods in a `date` section.** Tie order unstated. This has happened: the hub's news has four 2025 events whose ranks 3 to 6 are at read positions 10, 9, 12, 13 (output of `cvorder.py`), so ties broken by read order swap two of them.
19. **"Newest" for a span.** Start or end, an open end (`2025/..`), year against month precision (`2022/2024` against `2022-12/2023-01`). This has happened (the hub's experience and projects).
20. **A hand section mixing career rows and collection entries.** The hub's extracurricular holds `degrees.7` and `awards.6` among education entries. Expected: weights decide whatever the source.
21. **An `order` value that is neither `date` nor `hand`.** `cvSectionShape` refusing the row would drop the whole section from the CV (`files.ts:381-386`). Unstated.
22. **A `date` section whose student rows take their own period, else the entry's.** This has happened: in the hub the internship `2027-07/2027-09` would come before the five `2026/2027` students if newest means latest start.
23. **A workspace tab whose `state.root` names a folder not in the workspace.** Unstated whether the schema refuses it or the view draws its missing line.
24. **A hub's `literature.prefer.pdf`.** Present in the hub; C12 omits it.

## ADRs

None. `ls docs/adr` prints "No such file or directory". `grep -n -i -w adr .agents/plan.yaml .scratch/migration/orchestrator-state.md` prints nothing. The step touches no ADR.

## Dictated text

The brief has no character outside ASCII: `LC_ALL=C grep -n '[^ -~]' O228.md` prints nothing.

- `'{0} shell process'` and `'{0} shell processes'` (`grep -n "shell process" O228.md`: `:52`; the screen list's "3 shell processes" at `:29` fixes the plural form). Holds against `spec.md:21,44,51`. The words are fixed by the screen list. Under the brief's definition they do not cover `head -`, which the screen list puts in the fold (see "The question" 2).
- "The entry's weight in its CV section, a whole number; higher comes first." (`:40`). Holds. Fixed by the screen list, item 2 of the Settings section.
- "The row's weight in the CV's projects, a whole number; higher comes first." (`:56`). Holds. The brief's own text, listed under its Decisions (`:125`); not fixed by the screen list.
- "CV weight" (`:40`, `:56`, `:125`). Holds. Fixed by the screen list for the entry field; for the manifest field it is the brief's decision.
- "Rail pages", "Workbenches", "Your pages" (`:34`, `:54`, `:68`). Hold. Fixed by the screen list.
- `date` and `hand` (`:56`, `:122`). ASCII and plain, but they break `spec.md:62` (the builder builds exactly the screen list). The screen list's Order choice reads "by date" / "by hand" (`:39`). A Settings choice draws its fixed words as written: `offers.ts:61-62` (`items: [...(spec.options ?? [])]`), with labels only from a source (`:48`). So the row would show "date" and "hand". Brief `:122` calls them "the words of the approved screen list", which they are not. The value words are not fixed by the screen list; the visible words "by date" and "by hand" are.

## Judgments

1. **Head row: yes**, for the four live sessions, provided "oldest" is read by start time.
   - Pane 7521 (`/bin/zsh`) has one child, `4766 claude --resume ...`, which is not in `/etc/shells`, so the head is `claude`. Pane 94707 (`/bin/zsh`) holds `40928 94707 claude --resume` (`ps -t ttys002`), so the head is `claude`.
   - Panes 645 and 95169 are `claude --resume ...`, no shell, so the pane process is the head.
   - `caffeinate`, `git` and the `sh`/`zsh -c` wrappers are children of claude, not of the pane shell, so they never compete.
   - It fails for a pane shell holding an earlier non-shell child (Implied inputs 8) and for a login shell `-zsh` (Implied inputs 7).
2. **CV order: only if the landing rewrite writes a weight on every row of the experience and education sections.** "Keeping their numbers" cannot be taken literally, since the order flips to highest first. Reading the hub with `cvorder.py`, which applies today's `cv.ts` rule (lowest rank first, then read order, career index as rank, read order funding, events, education, manifests, career):
   - These sections keep today's order if the existing numbers are inverted (weight = max + 1 - rank): grants (4 rows), projects (20 rows: 4 funding entries and 16 manifests), academic (9), service (5), extracurricular (8, two of them career rows). Every row there has a number.
   - References (4 career rows, no number, no date) keep the read order ("neither, in the order read").
   - Awards (6 career rows, no number) keep their order by date, since their dates fall strictly (2025-06-01 down to 2016-02-01).
   - **Education breaks.** `degrees.0` carries `cv_rank: 8` and is last today; `degrees.1` to `.6` have no number and rank by index. Under `hand`, `degrees.0` would print first.
   - **Experience breaks.** Its 8 rows have no number, and today's index order is not newest first by any reading: `positions.3` `2022/2024` against `positions.4` `2022-12/2023-01` by start; `positions.4` (end 2023-01) against `positions.5` (end 2023-05) by end.
   - News and students under `date` lose today's order: two 2025 news rows swap under read-order ties, and the internship `2027-07/2027-09` leads the students if newest means latest start. Whether screen list item 3's "every section" includes these two is for Axel.
3. **The sessions channel: yes, it is a real source the Processes view already reads without a Terminal view.**
   - Every page subscribes to `sessions` at mount (`src/routes/+page.svelte:300-322`).
   - `src/lib/state/sessions/terminals.svelte.ts:444-446` reads `entities.sessions()?.terminals`, `:449-452` is `terminalById` over it, and `:479` gives `records: () => entities.sessions()?.records ?? []`.
   - `context.ts:429-433` already hands `terminals.terminalById` to `createProcesses`.
   - The session a terminal runs comes from `terminalSession` (`src/lib/data/model/machine/session-link.ts:61-68`, exported at `model/index.ts:740`) or `sessionOfTerminal` (`open-session.ts:150-154`).
   - The record is missing only before the first sessions message, or when the server sends no terminals list (`server/sessions/stores/changes.ts:153`, `terminals === null`).

## Declined to judge

- Whether the hub-config schema and the workspace schema produce the two Problems lines today. I read `engine.ts` and `layout.yml` but ran no schema check: it needs a test file inside the repository, which I may not write.
- The live sessions payload: whether the claude session in 0e56d5 has a title, and what the Sessions view draws for it. Reading it needs the running server's API and its token.
- Whether `website-files.test.ts` turns red under the career-index change. Not run, since the code is not built.
- Whether the ruling "Paths only in the workspace file" (`plan.md:4103`) covers a fixed OS path in server code (`/etc/shells`). The ruling's text is about settings and data files. I judge it likely out of scope, but only Axel's reading settles it.
- The order of `this.input.collections` in `cv.ts`. I assumed the `config/defaults/sources.yml` order (funding, events, education). If the real order differs, only read positions within a section change; the conclusions of judgment 2 do not depend on it.

Usage: agent ad7cc3973bebf323e, claude-opus-5-5, 282038 tokens, 131 tool uses, 815 s.

## Closed

Each finding is closed by a change to `agents/briefs/O228.md`, or to `agents/guarded.md` where named.

- Note on the ledger state: the preparation commit carries `plan.md` and the state file.
- Names 1 (`publication.ts`): on the path list; item 6 renames `cv.rank` there and keeps `publication.rank`.
- Names 2 (`.oculus/project.yml`): rewritten by the orchestrator at landing with the hub's manifests, since its new weight depends on the hub's numbers; "Where you work" and the report shape say so.
- Names 3 and Cases and checks 4 (`docs/data-map.md`, `docs/HELP.md`): off the path list; item 8 and the report name their false sentences.
- Names 4 (`docs/templates.md` lines): listed under "What is on the tree" and item 8.
- Names 5 and Cases and checks 7 and 9 (G139's test): `website-files.test.ts` on the path list and the verify list; C7 to C10 are its rows; G139's text in `agents/guarded.md` rewritten for the new order.
- Names 6 (`processes.svelte.ts`): on the path list; item 2 and C4c keep the count and the Stop question.
- Names 7 (`context.ts`): on the path list; item 1 says what it hands.
- Names 8 (the shell mark across the wire): `model-machine.ts` and `live.ts` on the path list; item 2 and the decisions name the `ProcessRow` field.
- Names 9 (`saved.ts`, `layout.svelte.ts` at 874 lines): on the path list with the size split; G29's test in the verify list.
- Names 10, 11, 13: no change needed.
- Names 12 and Premises 7 (`literature.prefer.pdf`): the premise, item 7 and C12 name the three parts.
- Premises 1 and Cases and checks 1 and The question 1: the premise states the real cause (a terminal named by its id); item 1 names the group by `terminalChoices`'s rule; C1 is the present-record case.
- Premises 2, 3, 4: line numbers and the tree corrected in the premise; C2 rebuilt on the real tree.
- Premises 8 (guarded entries): listed under "What is on the tree", with the test rule.
- Premises 9: no change needed.
- Premises 10 (16 manifests): stated under "What is on the tree"; the report shape says "each manifest".
- Premises 11 and Judgments 2 (today's order is not `by_hand`): the decision line rewritten; the hub's order is kept by the landing rewrite the screen list rules (numbers inverted, weights written where a section needs them, ties ordered in the file), checked by the orchestrator's comparison of the hub's CV before and after.
- Cases and checks 2 and 3 (tests without an entry, the folder count): no new test file; every case but C7 to C10 is a quoted run.
- Cases and checks 5: C2 uses the real tree.
- Cases and checks 6: C11 names its runs.
- Cases and checks 8: C6 names the routes and G29's test.
- Cases and checks 10: no change needed.
- The question 2 (`head -` outside the fold): item 2's fold holds the shells and everything they started; C2 and C14.
- The question 3 (`.wide` cap): item 3 removes it.
- The question 4: the stray rail page stays last in Rail pages, as item 4 says.
- The question 5 (another year): item 5 and C6 add the year.
- The question 6 (span order, ties): item 6 defines "newest" and the ties; C8; the landing comparison holds the screen list's "every section prints in the order it prints today".
- The question 7: C12 uses three parts.
- The question 9: item 8 rewritten.
- Implied inputs 1, 2, 3: item 1 and C1. 4: item 2 keeps the head from the record as now (no change). 5, 6, 7: C4a. 8: C4b. 9, 10: C14 and C2. 11: the fold's state is keyed by the group's name; a group gone draws nothing. 12: C6. 13: item 5. 14: item 5. 15, 16, 17: item 6, C7, C9. 18, 19, 22: item 6's definition of newest and ties, and the landing comparison. 20: item 6 (weights decide whatever the source). 21: item 6 and C9. 23: item 7. 24: C12.
- Dictated text, `date` and `hand`: the values are `by_date` and `by_hand`, the screen list's words in the catalog's form, since a Settings choice draws its option words as written.
- Declined to judge, the `/etc/shells` path: a fixed path of the operating system read by the server is not a setting or data file the ruling "Paths only in the workspace file" covers.
