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
