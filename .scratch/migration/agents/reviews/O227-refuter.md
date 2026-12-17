# O227, refuted

Worktree `/Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O227`, base 1c5a6c236. Nothing in the worktree was changed. `git status --short` lists the same 6 untracked paths after the review as before it.

## Verification lines (rerun by the reviewer, verbatim)

The checks ran over the 53 files the step changes. The list came from `git diff 1c5a6c236 --name-only` plus the untracked files outside `.scratch/` and `docs/diagrams/`.

```
Checking formatting...
All matched files use Prettier code style!
prettier exit=0
eslint exit=0
ascii exit=0
```
(The ASCII gate is the spec's perl line over those files. It printed no line.)

```
1797513829542 COMPLETED 4808 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
check exit=0
```

```
unused exit=0
104c104
< src/lib/server/sessions/fold.ts: EDIT_TOOLS, FILE_TOOLS, spentTokens
---
> src/lib/server/sessions/fold.ts: FILE_TOOLS, spentTokens
107c107
< src/lib/server/sessions/record.ts: MAX_FILES, MAX_TURNS, MAX_AGENTS, TITLE_CHARS, title
---
> src/lib/server/sessions/record.ts: MAX_TURNS, MAX_AGENTS, TITLE_CHARS, title
diff exit=1
```
(The diff only removes names. The script reports values only, so exported types with no importer are outside it; see Standards.)

The brief's vitest list was run three times, with `env -u TMPDIR nice -n 10 npx vitest run --maxWorkers=4 --reporter=dot <the brief's nine paths>`. The load average was 17.02.
- First run, default timeouts: ` Test Files  5 failed | 33 passed (38)` / `      Tests  5 failed | 384 passed (389)`. The tail it printed shows `tests/checks/source/keys.test.ts:676 'has a reader for every catalog key'`.
- Second run, default timeouts, filtered for failures: `FAIL |unit| tests/checks/source/catalog-file-keys.test.ts > catalog file keys > has a reader for every top-level key of every catalog file` / `Error: Test timed out in 5000ms.` and `FAIL |unit| tests/checks/tree/boundaries.test.ts > layer boundaries > holds across src/lib` / `Error: Test timed out in 5000ms.`
- Third run, with `--testTimeout 300000 --hookTimeout 300000`:
```
 Test Files  38 passed (38)
      Tests  389 passed (389)
```

The import rules, `tests/checks/imports/` with the same long timeouts:
```
 Test Files  3 passed (3)
      Tests  29 passed (29)
```

`sh utils/tree/folder-check.sh`: `folder-check exit=0`.

Commands the report quotes, rerun:
- `grep -rn "ch_branch\|branch_new_label\|ch_repo" src config --exclude=local.yml`: no output, exit 1.
- `grep -n "tl_tools\|tl_files" -r src config --exclude=local.yml`: no output, exit 1.
- `grep -rn "New branch\|new-branch\|tl_tools\|Press again" docs`: no output, exit 1.
- `sed -n 197,200p .scratch/migration/orchestrator-state.md`: prints the open-items heading and its rule paragraph only, as the report quotes.
- C14: `diff` of the `if (shape === ` and `ch_reading` lines of `ChangesRepository.svelte` between base and built: `C14 diff exit=0`.
- `grep -n -i "session list\|Sessions list\|Timeline\|update task" docs/data-map.md`: lines 24, 73, 228, 256, 279 and 289, none about the Sessions list, Changes or Timeline.
- `npm run diagrams` was not run, because it writes files (see Declined to judge). The committed `docs/diagrams/layers.dot` diff changes edge labels only (`server to data` 708 to 712, `state to data` 608 to 611, `views to data` 28 to 27, `views to state` 1699 to 1703, `views to ui` 1132 to 1129).

## Verdicts per item of "What to build"

- 1. An agent's edited files are the session's: holds. `agent-usage.ts` `noteEdits`/`ownFiles`, `fold.ts` `EDIT_TOOLS`/`toolPath`/`toolUseShape` reused, `record.ts` `realPath`, and `newestFiles`/`MAX_SESSION_FILES` as the one cap. The files are kept on the reader's `Held` per watch, never on the `Acc`, so a restart reads each transcript from the start. The cache version is the `readerDigest` and rises with the code. Two findings below: the cost of `gone` is not measured, and files the server's caps drop are not counted.
- 2. The session filter counts them: holds. `changes-folds.ts` `sessionEdits`, `inRepository`, `agentsByPath`, `unchangedFiles`; "Changed by" through `ChangeRow` `note` under both scopes.
- 3. The repository drawn as the Repositories view draws it: holds with findings. `RepoHead.svelte` is shared, `RepoBody` takes `tree` and `between`, `Changes` takes `bare`, `sectionKeyRows` gives the parent, and the section ids are folded closed at first through `changes:section:<id>:open`. The open commit is in `ChangesView.commit`, `repo-asks.ts` is moved, the head comments are rewritten and the keys are removed. Findings: a row with no name for a session with no workspace, and the aria levels of the section heads.
- 4. The Timeline row: partial. It departs from the brief's literal rule, and the departure is disclosed as judgment call 1. The tools and files counts are gone and the tooltip order is right. Under `.head { flex: 1 1 16em }` the prompt is cut while the figures still show whenever the row is wider than 16em plus the figures, where the brief says the prompt is cut "only once the figures are gone".
- 5. Resume in one press from the menu: holds. `armedResume` is gone from `SessionList.svelte`, `SessionWorkspace.svelte` and `session-list.ts`. `DetailsSection.svelte:127` keeps `sessions.resume_confirm`.
- 6. (brief) Head comments true: violated in part. `branch-state.ts:1-3` (a changed file) is false. `SessionPicker.svelte:4-5` is made false by the change. Both are under Standards.
- 6. (added, update tasks): holds at the level of the code. There are two open points. Whether a live update-task session records `firstPrompt` is not verified. Whether "folded group" means closed at first is an interpretation the report does not state (Spec).

## Verdicts per case (judged by reading; the case programs were deleted)

- C1: met. `sessionEdits` takes the agent's files and the session's own, and `changedBy` gives the line for the agent's file only.
- C2: met. One key per real path, names in start order (`agentEdits` reverses the newest-first list).
- C3: met. `Held.offset` and `Held.files` persist across scans of one watch.
- C4: met. With no `edited` the agent gets no `files` key, and the session's own files are untouched.
- C5: met. `codexAgentRecord(...)?.files`.
- C6: met. An agent file that is not `gone` and has no change lands in `unchangedFiles`, once by its real key.
- C7: met by reading. The look is owed.
- C8: met by reading. `Repo.svelte:177` `<RepoHead {name} {git} />` draws the same `TreeItem` props as the base. `DepositRepo.svelte` is unchanged, and the `RepoBody` default path only adds an `undefined` `between`. The look is owed.
- C9: met. `RepoTop` hands `listed`/`hidden` to `CommitBox`, as the base `ChangesRepo` did.
- C10: partial. The departure is described under item 4.
- C11: met by reading (`fileLine`, `tip`). See Behaviour for the symlinked-workspace limit.
- C12: met.
- C13: met.
- C14: partial. The five "said" rows are unchanged (diff exit 0). For a session with no workspace, the row above them now has an empty name (Behaviour 1).
- C15: met. The server keeps only files whose `gitRoot` is the session's root, and the client also excludes `worktreesDir` and linked worktrees.
- C16: met. On the server the file is either excluded (a different root) or marked `gone`, and with no change it is dropped.
- C17: met. `realOf` keys by the real path.
- C18: met. `Held` lives per watch, so a new watch reads from offset 0.
- C19: met. `turn.files` is filled only from the session's own calls.
- C20: met. `branchOf`.
- C21: met. With no agents the union is the session's own edited files.
- C22: met at the level of the functions. The live session is not verifiable here (Declined).
- C23: met. `updateTaskOf` requires the prompt to equal the catalog sentence exactly, after trimming.
- C24: met. `tasks` is null when no row is a task's.
- C25: met. The fold key is `tasks` in the pane's `folded`.
- C26: met at the level of the functions, with three limits. The case input (205 of the session's own edited files) is never sent by the server, whose `finish()` keeps at most 200 `record.files`, reads included, so the line can only appear when agents' files push the union past 200. The line is drawn without a heading when no unchanged file is listed (Behaviour 3). `notListed` and `hidden` never count one file in both: `past` files are kept out of `paths`, and `unchangedFiles` sends a past file with a change to `hidden` and one without to `notListed`. `hidden` counts rows, so one file partly staged counts twice there; that counting was there before this step.

## Spec

1. The added item 6 says "a folded group", and the build starts the group open. `list-rows.svelte.ts:76-80` builds the group and `SessionWorkspace.svelte:120` `fold.open(group.key)`, so it is open until the reader folds it. The plan line (plan.md:1930) and `O227-added.md` both say "a folded group 'Update tasks'". The report's judgment call 14 says only "the same group row as a workspace's (count badge, fold)" and does not name the starting state. Failure scenario: if "folded" meant closed at first, every update-task session opens expanded in the list, against the ruling, and nobody has been asked about it.

2. The send-back's goal, "so no file the session or its agents touched goes uncounted", is met for the union the client builds only.
   - `agent-usage.ts:899-902`: `const oldest = held.files.keys().next(); if (held.files.size > MAX_SESSION_FILES && oldest.done !== true) { held.files.delete(oldest.value);` drops an agent's files past 200 with no count.
   - `record.ts` `finish()` and `prune()` drop a session's own files past 200, reads included, with no count. That behaviour is older than this step.
   - The report's sentence "With 205 files, the 5 past the cap are counted ... so no file goes uncounted" rests on an input the server never sends.
   - Failure scenario: a builder agent that edits 230 files loses its 30 oldest files from Changes, with no line counting them.
   - Item 1 of the brief itself asks for the per-agent cap "as a session's are", so the clash is between the brief and the send-back. It is for the orchestrator to settle.

3. Item 4 departs from the brief's literal text (disclosed, judgment call 1). `TimelineTurns.svelte:240` `flex: 1 1 16em`. A user-visible layout rule that differs from the brief needs the orchestrator's ruling before landing.

## Proof

1. The report opens with history: "The first hand-off of this report said the count of the unchanged files past the cap was not built and put it to the user as a decision; it is now built, and that decision is no longer open." The spec's report rule asks for the end state only.
2. The report says "the full round was run 6 times over the step". `spec.md` (Token discipline) says the brief's list is never run as a whole before the last round, and that the last round runs once. Six whole rounds is a finding.
3. Three greps the spec asks to see in a report are not quoted: the grep of added comment lines and test titles for history words (the reviewer's grep of the added comment lines found only present-tense "now" and "before" in the sense of "prior to", so no defect); the grep made before writing a helper (`realPath` collides, see Standards 4); the grep made after the `MAX_FILES` rename.
4. The spec asks for every new id and key to be checked for being empty, duplicated or colliding. The report does so for `tasks` only. `changes:section:<id>:open`, the `changes:` commit-folder prefix, `commit` in the tab state, `firstPrompt`, `files` on `SessionAgent` and `gone` on `SessionFile` are not addressed. The reviewer's reading found no collision.
5. The report gives the wrong reason for `views/shared/card/pane-fold.ts` ("head comments and the detached words"). The change adds a `keys()` member to `PaneFold` (`pane-fold.ts:29-30, 55`), which `ChangesSection.svelte` needs for `sectionsCollapsed(fold.keys())` and `picking`.
6. The C26 case input is a record the server never sends (Spec 2), and the report does not say so.

## Standards

1. `src/lib/views/shared/changes/branch-state.ts:1-3` says the Repositories view is "the one view that draws a branch line". That is false: `RepoRow.svelte` is also drawn by `views/boards/deposits/DepositList.svelte:194` and draws `branchState(git)` at `RepoRow.svelte:177`. It also draws a sync button, not a "line". Failure scenario: a reader changing `branchState` misses the Deposits list.
2. `src/lib/views/shared/sessions/SessionPicker.svelte:4-5`, "The menu lists its groups and the sessions in each as the Sessions list draws them (state/sessions/folds.ts `listedGroups`)", is made false by added item 6. The Sessions list now draws update-task sessions under "Update tasks", while the picker keeps them under their workspace (judgment call 16). The file is not changed, and the report does not name it.
3. Exported types with no importer outside their own file: `src/lib/state/sessions/folds.ts:292` `export type TaskSplit`; `changes-folds.ts:178` `export type AgentEdits`; `changes-folds.ts:206` `export type SessionEdits`. The spec says such an export is removed or made local.
4. `src/lib/server/sessions/record.ts:439` `export function realPath(path: string): string` takes the name of `src/lib/server/core/paths.ts:62` `export function realPath(path: string, native = false): string | null`, which resolves the whole path and answers null when it cannot; the new one resolves only the folder and never answers null. Failure scenario: a later server module imports the wrong `realPath`. A distinct name avoids it.
5. A `sed -i ''` was run on a scratch case file (report, "Programs that changed files"). The spec counts `sed -i` as a script needing approval. It was confined to `.agents/scratch/` and named in the report.

The layer and import rules hold: `boundaries.test.ts` passes under long timeouts, `tests/checks/imports/` passes, and `views/sessions/session-list/list-rows.svelte.ts` imports only `state/` and `views/shared/`.

## Behaviour

1. A session with no workspace gets a repository row with an empty name. `ChangesRepository.svelte:116-117`: `const name = $derived(workspace === '' ? '' : (repositoryLabels([workspace], gitFor)[workspace] ?? workspace));`, passed to `<RepoHead {name} ...>` at `:197-203` as the `TreeItem` label. The base drew "The repository" there. Failure scenario: a glyph-only row whose accessible name is empty, with "This session names no workspace folder." under it.
2. The five section heads sit at aria level 1 inside the session's tree, under the repository row at level 2 (judgment call 5; `TreeSection`'s head level is fixed). Failure scenario: a screen reader announces Graph to Worktrees as top-level items, though they are drawn and walked as children of the repository row.
3. The line "N more files not listed" ignores the fold and the heading. `ChangesUnchanged.svelte:118-125` draws it whether "Touched, no change now" is open or closed, and that group starts closed. With no unchanged file listed it stands alone at depth 1 under the Worktrees section, with no heading. Failure scenario: an indented line under a closed group, or a lone "3 more files not listed" with nothing saying what files it counts.
4. The `gone` mark adds an `existsSync` per edited file to every scan, and its cost is not measured: `codex.ts:413-418` `settleCodexFiles` checks each edited file (up to 200) of every Codex record; `agent-usage.ts:334` checks each listed agent file of every Claude record; `settleAgents` runs for every session the scan folds (`transcripts.ts:358, 453, 484`). Failure scenario: thousands of `stat` calls on every sessions-watch scan in a workspace with many Codex sessions.
5. The Timeline infers the workspace's real path from the session's files instead of reading it (`TimelineTurns.svelte:120-128`, judgment call 6). Failure scenario: a session whose workspace was recorded as a linked path and whose files were all named by their real paths writes every file in full in the tooltip, where the brief asks for the relative form.
6. `firstPrompt` is added to every session record on the wire, cut to null past 1000 characters (`record.ts:526-530`, `FIRST_PROMPT_CHARS`). The client-side matching needs the field; any bound above the sentence's length works; the match reads the one catalog key `server.task.update_task` through `t()`; a prompt naming the file in other words does not match. None of this is a defect.

## Files changed outside the brief's path list

| File | Needed by | Reason given in the report |
|---|---|---|
| `server/sessions/group.ts` | item 1, `gitRoot` export | yes |
| `server/sessions/stores/codex.ts` | item 2, the `gone` mark for Codex agents | yes |
| `server/sessions/stores/transcripts.ts` | item 2, the call of `settleCodexFiles` | yes |
| `data/model/index.ts` | items 1 and 6, re-exports; `AppRow` moved out for the 880 rule | yes |
| `data/model/model-entities.ts` | the size rule | yes |
| `data/model/apps/model-apps.ts` | the size rule | yes |
| `state/client/selectors.svelte.ts` | item 1, re-exports `newestFiles` | yes |
| `state/sources/repositories/answers.ts` | item 3, `branchesOf` lost its only reader | yes |
| `views/shared/card/pane-fold.ts` | item 3, `keys()` added | the reason given is wrong (Proof 5) |
| `views/shared/changes/branch-state.ts` | item 3, head comment | given; the new comment is false (Standards 1) |
| `views/shared/changes/branch-words.ts` | item 3, head comment | yes |
| `data/model/machine/model-tasks.ts` | added item 6 | yes |
| `server/machine/runs/schedules/task.ts` | added item 6 | yes |
| `server/machine/runs/schedules/watch.ts` | added item 6 | yes |
| `server/sessions/record.ts` | items 1 and 6 | yes |
| `data/model/model-sessions.ts` | items 1 and 6 | yes |

## HELP.md, data-map.md, decks.md (named, not rewritten)

- `docs/HELP.md:229`, "The sessions are grouped by workspace, in the order of the workspace's folders, other groups after them by name; inside a group pinned first, then by start time, newest first.", is made false by added item 6. The report names it.
- `docs/data-map.md` and `docs/decks.md`: no sentence is made false.
- Head comment made false, not named in the report: `src/lib/views/shared/sessions/SessionPicker.svelte:4-5` (Standards 2).

## Declined to judge

- Cases C1 to C6, C15 to C18, C20, C21 and C22 to C26 as runs: the builder's case programs were deleted, and rerunning them needs files written to disk. Each is judged by reading.
- C22, live: whether a session the update tray starts records its first message as a person's prompt (`fold.ts` `saidByHuman`), so the live record carries `firstPrompt`. If it does not, no live session ever enters "Update tasks". The look must settle it.
- C7, C8, C10 and C14, the drawn panes and the narrow and wide Timeline: the look on 8790.
- `npm run diagrams`: it writes files.

Usage: a09aea9ce6fbd953f, claude-opus-5-5, 285684 tokens, 71 tool uses, 1001 s

## Repair round 1, refuted

O227 is not ready to land as it stands. Round 1 closes every finding of the first review, and every check passes (four files timed out under load and passed when rerun alone). Four new findings are open:
- **R-B1 (Behaviour):** a file an agent edited and that was deleted later stays listed.
- **R-Sp1 (Spec):** the round adds a line to `docs/HELP.md` that no ruling of Axel's names.
- **R-St1 and R-St2 (Standards):** four edited comments are not rewrapped, and the report names a write to "the scratchpad".

Worktree: `.agents/worktrees/migration-O227`, base 1c5a6c236. Snapshot of the round: `.agents/worktrees/migration-O227-round-1`. Nothing was changed.

### Verification (rerun by the reviewer)

The round's delta was read in two parts:
- Each path of `files.txt`: `diff -u` of the snapshot's copy against the worktree's file.
- Each path changed now that `files.txt` does not list: its part of `git diff 1c5a6c236`. `comm` of `git status --short` against `files.txt` lists exactly the eight paths the brief gives: `docs/HELP.md`, `src/lib/server/sessions/stores/changes.ts`, `src/lib/ui/tree/TreeSection.svelte`, `graph/CommitFiles.svelte`, `graph/CommitRow.svelte`, `graph/graph-rows.ts`, `graph/GraphHead.svelte`, `sessions/SessionPicker.svelte`. No path of `files.txt` is unchanged now.

The checks ran over the 61 changed files that are neither deleted nor under `.scratch/` or `docs/diagrams/`:

```
$ nice -n 10 npx prettier --check <61 files>
Checking formatting...
All matched files use Prettier code style!
prettier exit=0
$ ... | xargs nice -n 10 npx eslint        (the 61 files less .md/.yml)
eslint exit=0
$ LC_ALL=C perl -ne '<spec.md ASCII gate>' <61 files>
ascii exit=0
$ nice -n 10 npm run check
1797521063380 COMPLETED 4808 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
check exit=0
$ nice -n 10 sh utils/unused-exports.sh > unused-now.txt; diff ../O227-base/unused-exports.txt unused-now.txt
unused exit=0
104c104
< src/lib/server/sessions/fold.ts: EDIT_TOOLS, FILE_TOOLS, spentTokens
---
> src/lib/server/sessions/fold.ts: FILE_TOOLS, spentTokens
107c107
< src/lib/server/sessions/record.ts: MAX_FILES, MAX_TURNS, MAX_AGENTS, TITLE_CHARS, title
---
> src/lib/server/sessions/record.ts: MAX_TURNS, MAX_AGENTS, TITLE_CHARS, title
diff exit=1          (names removed only; no line added)
$ env -u TMPDIR nice -n 10 npx vitest run --maxWorkers=4 --reporter=dot <the brief's nine paths>     (load average 10.51)
 FAIL  |unit| tests/checks/source/catalog-file-keys.test.ts > ... Error: Test timed out in 5000ms.
 FAIL  |unit| tests/checks/source/comment-width.test.ts > ... Error: Test timed out in 5000ms.
 FAIL  |unit| tests/checks/source/keys.test.ts > ... Error: Test timed out in 5000ms.
 FAIL  |unit| tests/checks/tree/boundaries.test.ts > ... Error: Test timed out in 5000ms.
 Test Files  4 failed | 34 passed (38)
      Tests  4 failed | 385 passed (389)
```

The four failures were timeouts with no assertion error. Each file was rerun alone with `--maxWorkers=2 --testTimeout 60000`:

```
tests/checks/source/catalog-file-keys.test.ts   Test Files  1 passed (1)   Tests  1 passed (1)
tests/checks/source/comment-width.test.ts       Test Files  1 passed (1)   Tests  2 passed (2)
tests/checks/source/keys.test.ts                Test Files  1 passed (1)   Tests  11 passed (11)
tests/checks/tree/boundaries.test.ts            Test Files  1 passed (1)   Tests  11 passed (11)
```

Other checks:

```
$ sh utils/tree/folder-check.sh
folder-check exit=0
$ wc -l   (the files nearest the size limit)
878 src/lib/data/model/model-sessions.ts      519 src/lib/views/shared/changes/graph/Graph.svelte
$ env -u TMPDIR nice -n 10 npx vitest run --maxWorkers=2 --testTimeout 60000 tests/server/machine/runs/schedules/watch.test.ts tests/server/machine/runs/schedules/run.test.ts
 Test Files  2 passed (2)      Tests  4 passed (4)
```

Commands the round 1 report quotes, rerun:

```
$ grep -rn "\bTaskSplit\b\|\bAgentEdits\b\|\bSessionEdits\b" src tests | awk -F: '{print $1}' | sort | uniq -c
   2 src/lib/state/sessions/folds.ts
   6 src/lib/views/shared/sessions/sections/changes/changes-folds.ts        (as quoted)
$ grep -rn MAX_FILES src tests config docs README.md --exclude=local.yml
   writing/folder.ts:10,48,199,220,223 and search/query.ts:60,208           (as quoted)
$ grep -rn "changes:section:" src tests          changes-folds.ts:20 and :75   (as quoted)
$ grep -rn "tasks:open" src tests config --exclude=local.yml
   changes-folds.ts:16, session-list.ts:10, session-list.ts:39               (as quoted)
$ grep -rn "\brangeFor\b" src tests              graph-rows.ts and Graph.svelte only (as quoted)
$ (base copy) for n in groupOpen cappedFiles inRealFolder createGoneChecks GoneChecks rangeOf subjectOf filesLeftOut workspaceReal; ... | wc -l
   3 0 0 0 0 101 2 0 0                                                       (as quoted)
$ (base copy) grep -rn "existsSync" src/lib/server/sessions
   8 lines; the report quotes 4 (see R-P1)
$ (base copy) grep -rn "\.slice(0, MAX_FILES)\|MAX_FILES)" src/lib/server/sessions     record.ts:457, 460, 513 (as quoted)
$ (base copy) grep -rn "function rangeFor\|function subjectOf" src/lib/views/shared/changes    Graph.svelte:247, 255 (as quoted)
$ history-word grep over added comment lines: git diff 1c5a6c236 -U0 -- src tests config, plus the three new files
   the same 8 hits the report quotes, each judged correctly; no test title added
$ grep -rn "New branch\|new-branch\|tl_tools\|Press again" docs          no output, exit 1
$ grep -rn "ch_branch\|branch_new_label" src config --exclude=local.yml   no output, exit 1
$ grep -rn "tl_tools\|tl_files" src config --exclude=local.yml           no output, exit 1
$ grep -rn "ch_repo\b" src config --exclude=local.yml
   ChangesRepository.svelte:8, :120; config/text/views/sessions/changes.yml:142
$ the set of t('sessions.ch_*') keys in ChangesRepository.svelte, base against built: diff exit=0
$ the open-items section of the state file: empty on main (now at orchestrator-state.md:210, not 197; no decision rests on the line number)
```

### Verdicts

Items of the brief's "What to build" (item 6 of `O227-added.md` included):

- 1, an agent's edited files are the session's: holds. `agent-usage.ts` `noteEdits` uses the one `EDIT_TOOLS` list and `inRealFolder`; the files are kept on the per-watch `Held`, never on the `Acc`; the cap is `MAX_SESSION_FILES`, and what it drops is counted (`held.left` by repository, `SessionAgent.filesLeftOut` at `agent-usage.ts:341-342`, and `record.ts` `cappedFiles`, `prune` and `finish` for the session's own files); the cache version is `readerDigest` over the reader's source, and `rehydrate` fills a missing field from `newAcc`'s default.
- 2, the session filter counts them: violated in part, Behaviour R-B1. The union, the "Changed by" line, the repository filter and the count of the files the caps drop are right (`changes-folds.ts` `sessionEdits`, `session-changes.svelte.ts` `notListed`). The rule "an agent's file that no longer exists and has no change is left out" now fails for a file deleted after the agent's transcript stopped growing.
- 3, the repository drawn as the Repositories view draws it: holds. The row of a session with no workspace is named by `t('sessions.ch_repo')` (`ChangesRepository.svelte:118-121`), and the section heads carry aria level 3 (`ChangesRepository.svelte:233` `level: 3`, then `RepoSections` `level`, then each section's `TreeSection` `level`, then its rows at `level + 1`). The Repositories and Deposits panes keep level 1 by default: every default equals the base's literal (`CommitRow` 2, `GraphHead` 2, `CommitFiles` 3, `TreeSection` 1).
- 4, the Timeline row: holds. `TimelineTurns.svelte:229` `.head { flex: 1 1 auto }`, under `.line { flex-wrap: wrap; height: <row>; overflow: hidden }`, with `.fig { flex: 0 0 auto }`: the figures go whole to the hidden second line before `.tx` is cut. `RowButton` is a column flex container, so `.line` stretches to the row's width.
- 5, Resume in one press from the menu: holds (unchanged by the round).
- 6 of the brief, head comments true and HELP.md not rewritten: violated in part, Spec R-Sp1. `branch-state.ts:1-3` is now true against `RepoRow.svelte:174-193`, and `SessionPicker.svelte:4-9` is true (`folds.ts:299` `splitTasks`). The round adds `docs/HELP.md:230`. The wrapping defects are under Standards R-St1.
- 6 of `O227-added.md`, update tasks: holds. `session-list.ts:39` `TASKS_FOLD = 'tasks:open'`, read through `groupOpen` (`:46-48`) in `listRows` (`:87`) and `SessionWorkspace.svelte:122`; `foldOfRow` (`:69-71`) maps the group's row to that key. Whether a live update-task session records `firstPrompt` is under "Declined to judge".

Cases of the brief's "Cases":

- C1: met by reading. `sessionEdits` takes the agent's files and the session's own files, and `changedBy` gives the line only for the agent's file.
- C2: met. One key per real path, and the names in start order (`agentEdits` reverses the list).
- C3: met. `Held.offset` and `Held.files` persist across the scans of one watch.
- C4: met. An agent with no edits takes no `files` and no `filesLeftOut`.
- C5: met. `codexAgentRecord(...)?.files` and its `filesLeftOut`.
- C6: met. The file lands in `unchangedFiles` once, by its real key.
- C7: met by reading. The look is owed.
- C8: met by reading. Every level and prop default equals the base's literal, and `DepositRepo.svelte` is unchanged. The look is owed.
- C9: met. `RepoTop` hands `listed` and `hidden` to `CommitBox`.
- C10: met by reading the CSS (item 4). The look is owed.
- C11: met by reading. `fileLine` uses `record.workspaceReal`, which `group.ts:127-132` resolves with `core/paths.ts` `realPath`.
- C12: met.
- C13: met.
- C14: met. The `sessions.ch_*` key set of `ChangesRepository.svelte` equals the base's (diff exit 0), and the row of a session with no workspace reads "The repository" again.
- C15: met. The file is out by repository.
- C16: met. The file is out by repository (its `gitRoot` is the worktree's).
- C17: met. `realOf`.
- C18: met. `Held` is per watch.
- C19: met. `turn.files` holds only the session's own calls.
- C20: met. `branchOf`.
- C21: met.
- C22: met at the level of the functions. The live session is not verifiable (Declined).
- C23: met.
- C24: met.
- C25: met. The key `tasks:open` is held while the group is open, so a closed group stays closed on redraw, and an opened one stays open.
- C26: met by reading. `record.ts` `cappedFiles`, `prune` and `finish` count the session's own edited files the cap drops; `agent-usage.ts` `noteEdits` counts an agent's dropped files by repository; `notListed` adds both counts; the line is drawn inside the open group "Touched, no change now", whose row is drawn whenever the count is above 0 (`ChangesUnchanged.svelte:72-127`, `changes-folds.ts` `changesRows`). The builder's server program is deleted, so its printed 5 and 10 were not rerun; they agree with the code read.

### 1. Spec

- R-Sp1, `docs/HELP.md:230`: "+- The sessions an update task started are taken out of their workspaces into the group Update tasks, drawn after the workspaces' groups and closed until you open it, each named as the update tray names its task. The session picker of a session view keeps them under their workspace."
  - What is wrong: `agents/spec.md` ("What every package obeys", the rule on `docs/HELP.md`, `docs/data-map.md` and `docs/decks.md`) allows a step to add to `docs/HELP.md` only when it is the step whose brief is to write the page, or for a line Axel ruled into the step's brief. The line comes from item 9 of the round brief, which is the orchestrator's text. `grep -n "HELP.md" .scratch/migration/plan.md` shows no ruling of Axel's for this line under O227, 927 or 929. The builder followed the round brief; the clash is between the round brief's item 9 and `spec.md`. The O197 landing took out a bullet the same way (open item 796).
  - Failure scenario: the Help page gains a sentence Axel never ruled on, against his rule for that page.
  - Verdict: item 6 of the brief, violated in part.

### 2. Proof

- R-P1, report "Repair round 1", the greps of item 12: "$ grep -rn "existsSync" src/lib/server/sessions" followed by four lines.
  - What is wrong: the command prints 8 lines on the base copy; four of them are the `import { existsSync ... }` lines of `group.ts:19`, `cache.ts:16`, `transcript-routes.ts:14` and `background.ts:26`, so the quote is not verbatim. No decision rests on it: the conclusion that no existence cache existed holds on the full output.
  - Failure scenario: a reader checking the quote against a rerun finds a different output and must work out which lines were dropped.
  - Verdict: none.

### 3. Standards

- R-St1, four comments the round edited are not rewrapped as whole paragraphs at 100 columns (`agents/spec.md`, "What every package obeys": "A comment edited by the step is rewrapped as a whole paragraph at 100 columns, so no line inside a sentence ends short."):
  - `src/lib/views/shared/sessions/sections/changes/changes-folds.ts:17`: "// the tree: `changes:repository`,"
  - `src/lib/views/shared/sessions/sections/changes/ChangesSection.svelte:10`: "    // a count. The section is one stop of the focus"
  - `src/lib/views/shared/sessions/sections/changes/ChangesRepository.svelte:8`: "    // with the words of `sessions.ch_repo`. At its right, at full strength, the"
  - `src/lib/server/sessions/stores/changes.ts:60`: " * scan to scan, and the background pass is started after each scan,"
  - The round's delta shows each break was made by the round's edit; `tests/checks/source/comment-width.test.ts` checks only the maximum width, so it passes.
  - Failure scenario: a reader meets broken paragraphs in four head comments, and the next edit has to rewrap them.
  - Verdict: none.
- R-St2, report "Repair round 1", last paragraph: "under that folder and the scratchpad, `>` redirects wrote the file lists, `unused-now.txt`, `docs-before.txt` and `diagrams.txt`".
  - What is wrong: `agents/spec.md` "Where you work" says a builder writes nothing outside its worktree, "not the session scratchpad". No delivered file is affected.
  - Failure scenario: none for the code; the breach goes unrecorded if it is read as `.agents/scratch/`.
  - Verdict: none.

### 4. Behaviour

- R-B1, `src/lib/server/sessions/stores/agent-usage.ts:292` "if (consumed > 0) for (const one of held.files.values()) one.gone = undefined;" and `:361` "one.gone ??= !existsSync(one.file.real);". The same holds for Codex records: `codex.ts:436-445` keeps the answer per rollout size.
  - What is wrong: whether a file exists is asked once and asked again only when that agent's own transcript grows. Once an agent has finished, its transcript never grows, so the answer is fixed for the life of the watch, which is the server's scan thread (`stores/changes.ts` `createScanner`). Before the round, `gone` was asked on every scan. The report does not state this change. The round brief's item 7 asked for this mechanism, so this is a clash between round item 7 and brief item 2 ("an agent's file that no longer exists and has no change is left out too").
  - Failure scenario: a builder agent writes `src/new.ts`, a new untracked file, and finishes. The main session then runs `rm src/new.ts`. The file is gone and holds no change, but "Touched, no change now" keeps listing `src/new.ts` until the oculus server restarts. A Codex agent's file deleted after its rollout stopped growing stays listed the same way.
  - Verdict: item 2, violated in part.

### Declined to judge

- The builder's case programs (`client-rows.ts`, `c26-server.ts`, `gone-checks.ts`, `real-workspace.ts` and the earlier rounds'): deleted, and a rerun would write files. Each case was judged by reading.
- `npm run diagrams`: it writes files. The round's delta of `docs/diagrams/*.dot` changes edge labels only (views/shared to state 604 to 605, views to state 1703 to 1704).
- The report's history grep "`git diff -U0` against main": a git command outside the allowed three. It was run in the allowed form `git diff 1c5a6c236 -U0`, with the same hits.
- C7, C8, C10 and C14 as drawn, and C22 live (whether a session the update tray starts records `firstPrompt`, so that it enters "Update tasks"): settled at the look on 8790.
- Whether the Timeline's figures show often enough in use: with `flex: 1 1 auto` the figures are hidden on every row whose prompt's first line does not fit beside them. This is the brief's rule, stated in the report; whether it reads well is a judgment for the look.

Reviewer usage: a2df51e55a2722701, claude-opus-5-5, 241475 tokens, 60 tool uses, 724 s.
