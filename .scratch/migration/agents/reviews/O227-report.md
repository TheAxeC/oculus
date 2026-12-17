# O227 builder report

Everything in the brief is done, item 6 of `O227-added.md` and the send-back (`O227-send-back.md`, the line "N more files not listed" with case C26) included; see "Sent back" at the end. The first hand-off of this report said the count of the unchanged files past the cap was not built and put it to the user as a decision; it is now built, and that decision is no longer open.

## Open items of the state file

## Open items (only what Axel must rule on; every report tells him these in plain words, decisions first, until he has ruled)

An entry leaves this list for the closed log the moment Axel rules on it. What a review or a look found and no brief covered is not an open item: it is folded into an existing step in `plan.md` (Z468), never booked as a step of its own.

(The section holds nothing else: `sed -n 197,200p .scratch/migration/orchestrator-state.md`.)

## Cases: first run on the base copy beside the built tree

Every case script lives under `.agents/scratch/` and writes only there. The base runs set `CASE_ROOT=/Users/axelfaes/workspace/oculus/.agents/worktrees/O227-base`; the built runs leave it unset. Commands, from `.agents/scratch/`:

- server: `CASE_ROOT=<base> TMPDIR=$PWD nice -n 10 node --import ./loader.mjs server-cases.ts` and the same without `CASE_ROOT`
- client: the same with `client-cases.ts`
- item 6: the same with `tasks-cases.ts` (the built run piped through `sed 's#<scratch folder>/##'`, which only shortens the scratch path in the tree rows)

The node warning line `ExperimentalWarning: stripTypeScriptTypes is an experimental feature` is filtered out with `grep -v`.

### Server read (C1, C2, C3, C4, C15, C16, C17, C18)

Base:

```
tree: /Users/axelfaes/workspace/oculus/.agents/worktrees/O227-base
C1/C2/C4/C15/C16/C17 readSession of the fixture: each agent, oldest first
  ag1 agentId=a1 files=none
  ag2 agentId=a2 files=none
  ag3 agentId=a3 files=none
  ag4 agentId=- files=none
  session own edited: ["repo/src/f.ts","repo/src/c.ts","repo/src/b.ts"]
C3 one watch, two scans, the transcript grown between them
  read from byte: [0,3088]
  first scan files: no edited field
  second scan files: no edited field
C18 a restart: a new watch reads each agent transcript from its start
  files after the first scan: no edited field offsets [0]
  reader digest base=98aac61ba420d49a tree=0b231e0a3b31fd86
```

Built:

```
tree: /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O227
C1/C2/C4/C15/C16/C17 readSession of the fixture: each agent, oldest first
  ag1 agentId=a1 files=["repo/src/f.ts real=repo/src/f.ts x1","repo/.agents/worktrees/gone/src/y.ts real=repo/.agents/worktrees/gone/src/y.ts x1 gone","repo/src/c.ts real=repo/src/c.ts x1","repo/src/a.ts real=repo/src/a.ts x1"]
  ag2 agentId=a2 files=["repo/src/c.ts real=repo/src/c.ts x1"]
  ag3 agentId=a3 files=none
  ag4 agentId=- files=none
  session own edited: ["repo/src/f.ts","repo/src/c.ts","repo/src/b.ts"]
C3 one watch, two scans, the transcript grown between them
  read from byte: [0,3088]
  first scan files: ["repo/src/f.ts","repo/.agents/worktrees/gone/src/y.ts","repo/.agents/worktrees/migration-O226/src/x.ts","repo/src/c.ts","repo/src/a.ts"]
  second scan files: ["repo/src/g.ts","repo/src/f.ts","repo/.agents/worktrees/gone/src/y.ts","repo/.agents/worktrees/migration-O226/src/x.ts","repo/src/c.ts","repo/src/a.ts"]
C18 a restart: a new watch reads each agent transcript from its start
  files after the first scan: ["repo/src/g.ts","repo/src/f.ts","repo/.agents/worktrees/gone/src/y.ts","repo/.agents/worktrees/migration-O226/src/x.ts","repo/src/c.ts","repo/src/a.ts"] offsets [0]
  reader digest base=98aac61ba420d49a tree=0b231e0a3b31fd86
```

Reading: ag1 edited `src/a.ts`, `src/c.ts`, `src/f.ts` (through the symlinked folder `link/`, written with its real path), a file of the worktree `migration-O226` and a file of a removed worktree; it read `src/g.ts`. The finished record keeps on ag1 only the files of the session's repository, the removed worktree's file marked `gone`; the worktree file `x.ts` is left out (C15). ag3 only read a file and ag4 has no transcript: both carry none, and the session's own files are unchanged (C4). The second scan reads from byte 3088, the end of the first (C3). A fresh watch reads from 0 (C18), and the session cache's version, `readerDigest` over the reader modules' source, differs from the base's, so a cached entry of the older shape is read again.

### Client filter, "Changed by" line, menu words, branch words (C1, C2, C5, C6, C13, C15, C16, C17, C20, C21)

Base:

```
tree: /Users/axelfaes/workspace/oculus/.agents/worktrees/O227-base (session alone)
C1 agent edited src/a.ts, the session src/b.ts, both changed
  {"rows":["src/b.ts"],"count":1,"tips":["src/b.ts: (no Changed by line)"],"unchanged":[]}
C2 src/c.ts edited by the session and two agents (records list agents newest first)
  {"rows":["src/c.ts"],"count":1,"tips":["src/c.ts: (no Changed by line)"],"unchanged":[]}
C5 a Codex session whose agent record edited src/x.ts
  {"rows":[],"count":0,"tips":[],"unchanged":[]}
C6 an agent edited src/d.ts, which holds no change now
  {"rows":[],"count":0,"tips":[],"unchanged":[]}
C6 gone: agent files not on the disk, src/h.ts with no change and src/k.ts deleted (a change)
  {"rows":[],"count":0,"tips":[],"unchanged":[]}
C21 gone: a Codex session own file src/m.ts marked gone with no change stays under Touched
  {"rows":[],"count":0,"tips":[],"unchanged":["src/m.ts"]}
C15 an agent edited the worktree file .agents/worktrees/migration-O226/src/x.ts (changed there)
  {"rows":[],"count":0,"tips":[],"unchanged":[]}
C16 an agent file of a removed worktree .agents/worktrees/gone/src/y.ts
  {"rows":[],"count":0,"tips":[],"unchanged":[]}
C17 /tmp/f from the session and /private/tmp/f from an agent, the repository at /private/tmp
  {"rows":["f"],"count":1,"tips":["f: (no Changed by line)"],"unchanged":[]}
C21 a session with no agents: src/b.ts changed and edited, src/e.ts edited and unchanged
  {"rows":["src/b.ts"],"count":1,"tips":["src/b.ts: (no Changed by line)"],"unchanged":["src/e.ts"]}
C13 resume item words: not armed, then armed after one pick
  ["Resume in a terminal","Press again to run the agent again in /repo"]
C20 branchOf a detached HEAD
  ["01234567","detached"]
```

Built:

```
tree: /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O227/ (union of the session and its agents)
C1 agent edited src/a.ts, the session src/b.ts, both changed
  {"rows":["src/a.ts","src/b.ts"],"count":2,"tips":["src/a.ts: Changed by: builder of O226","src/b.ts: (no Changed by line)"],"unchanged":[]}
C2 src/c.ts edited by the session and two agents (records list agents newest first)
  {"rows":["src/c.ts"],"count":1,"tips":["src/c.ts: Changed by: builder of O226, reviewer"],"unchanged":[]}
C5 a Codex session whose agent record edited src/x.ts
  {"rows":["src/x.ts"],"count":1,"tips":["src/x.ts: Changed by: worker"],"unchanged":[]}
C6 an agent edited src/d.ts, which holds no change now
  {"rows":[],"count":0,"tips":[],"unchanged":["src/d.ts"]}
C6 gone: agent files not on the disk, src/h.ts with no change and src/k.ts deleted (a change)
  {"rows":["src/k.ts"],"count":1,"tips":["src/k.ts: Changed by: builder"],"unchanged":[]}
C21 gone: a Codex session own file src/m.ts marked gone with no change stays under Touched
  {"rows":[],"count":0,"tips":[],"unchanged":["src/m.ts"]}
C15 an agent edited the worktree file .agents/worktrees/migration-O226/src/x.ts (changed there)
  {"rows":[],"count":0,"tips":[],"unchanged":[]}
C16 an agent file of a removed worktree .agents/worktrees/gone/src/y.ts
  {"rows":[],"count":0,"tips":[],"unchanged":[]}
C17 /tmp/f from the session and /private/tmp/f from an agent, the repository at /private/tmp
  {"rows":["f"],"count":1,"tips":["f: Changed by: builder"],"unchanged":[]}
C21 a session with no agents: src/b.ts changed and edited, src/e.ts edited and unchanged
  {"rows":["src/b.ts"],"count":1,"tips":["src/b.ts: (no Changed by line)"],"unchanged":["src/e.ts"]}
C13 resume item words: not armed, then armed after one pick
  ["Resume in a terminal","Resume in a terminal"]
C20 branchOf a detached HEAD
  ["01234567","detached"]
```

C21 (a session with no agents) prints the same rows, count and Touched list as the base.

### Item 6 (C22, C23, C24, C25)

Base:

```
tree: /Users/axelfaes/workspace/oculus/.agents/worktrees/O227-base
server sentence: "Do the update task described in .oculus/tasks/news.md, following it step by step."
C22 server record firstPrompt: no firstPrompt field
C22 a task session started for news, beside an ordinary one
  [{"name":"hub","rows":["Do the update task described in .oculus/tasks/news.md, follo","do the work"]}]
C23 a prompt naming .oculus/tasks/news.md in other words
  [{"name":"hub","rows":["Please look at .oculus/tasks/news.md and do it","do the work"]}]
C24 no task session
  groups: ["hub"]
  tree rows: ["list","group:/Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O227/.agents/scratch/tasks-box/hub","session:other-1","session:plain-1"]
C25 the task group folded, the state written, the list drawn again from it
  pane state after the fold: {"folded":["tasks"]}
  tree rows drawn again: ["list","group:/Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O227/.agents/scratch/tasks-box/hub","session:task-1","session:plain-1"]
```

Built:

```
tree: /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O227
server sentence: "Do the update task described in .oculus/tasks/news.md, following it step by step."
C22 server record firstPrompt: "Do the update task described in .oculus/tasks/news.md, following it step by step."
C22 a task session started for news, beside an ordinary one
  [{"name":"hub","rows":["do the work"]},{"name":"Update tasks","rows":["News sweep"]}]
C23 a prompt naming .oculus/tasks/news.md in other words
  [{"name":"hub","rows":["Please look at .oculus/tasks/news.md and do it","do the work"]}]
C24 no task session
  groups: ["hub"]
  tree rows: ["list","group:tasks-box/hub","session:other-1","session:plain-1"]
C25 the task group folded, the state written, the list drawn again from it
  pane state after the fold: {"folded":["tasks"]}
  tree rows drawn again: ["list","group:tasks-box/hub","session:plain-1","group:tasks"]
```

How the case is built: the sentence is made by the server's own `words(catalog, 'server.task.update_task', '.oculus/tasks/news.md')`, a transcript whose first prompt is that sentence is read by the tree's `readSession`, and the rows are the test fixture's `record` with the server record's `firstPrompt` and `title`. The groups are built with `listGroups`, `splitTasks`, `updateTaskOf` (the sentence through the client `t('server.task.update_task', file)`) and `listRows`, the calls `list-rows.svelte.ts` makes; the row name is `pairLabel` with `taskHubOf`, which is what `schedule.taskLabel` returns (`schedule.svelte.ts:809`). `useListRows` itself needs a Svelte component context, so the case runs its calls, not the module. C25 folds through `foldedWith`, writes the state as JSON, reads it back with `instanceFolded` and draws again: the group head `group:tasks` stays and its row `session:task-1` is not drawn. In C24 no `group:tasks` row is drawn. Not verified, left to the look: that a session started from the update tray writes its first prompt as a person's prompt in the transcript (`saidByHuman`), so the live record carries `firstPrompt`; no transcript of the user's is read here.

### Cases checked by reading the markup

- C4: in the server run above, ag3 (only read `src/a.ts`) and ag4 (no transcript) print `files=none`, and the session's own list is the base's.
- C7: `ChangesRepository.svelte:197` draws `<RepoHead ...>` as a row of the section's tree with the switch in its actions, then `<RepoBody ...>` at `:206` with `tree={{ nav, picked, onpress, onrows }}` (`:243`) and `between={hiddenLine}` (`:242`), the hidden line being the snippet at `:184` (`plural('sessions.ch_hidden', ...)`). `grep -rn "ch_branch\|branch_new_label\|ch_repo" src config --exclude=local.yml` prints nothing. The live look at the research hub's session is not verified, left to the look.
- C8: `Repo.svelte:179` is `<RepoHead {name} {git} />`, which draws the TreeItem the base drew in place (heading, the repositories glyph, the branch through `branchOf`); `DepositRepo.svelte` is not in the `diff -rq` list. The Repositories view's rows are kept by `repositoryKeyRows` defaults. The drawn panes are not verified, left to the look.
- C9: `RepoTop.svelte:83` is `<CommitBox {root} {git} {folder} {held} {listed} {hidden} />`, handing the session's `listed` and `hidden` to the same `CommitBox` the base's `ChangesRepo.svelte` drew, whose button counts `listed` while staged files are hidden.
- C10: `TimelineTurns.svelte:227-268`: `.line` is `display: flex; flex-wrap: wrap; height: calc(var(--tree-row) * var(--text-scale, 1)); overflow: hidden`; `.head` (time and prompt) is `flex: 1 1 16em`; `.fig` is `white-space: nowrap`; `.tx` has `text-overflow: ellipsis`. The figures wrap whole onto the hidden second line when the row is narrower than 16em of prompt plus the figures, and the prompt is cut only below that. The tools and files counts are not drawn (`grep -n "tl_tools\|tl_files" -r src config --exclude=local.yml` prints nothing). The narrow and wide pane are not verified, left to the look.
- C11: `fileLine` (`TimelineTurns.svelte:131-138`) writes a path under the session's workspace relative to it, comparing real paths too, else the path whole; `tip` (`:156-161`) joins the prompt, the files one per line, then the cache note.
- C12: the figures of every row, "Before the first prompt" included, are `figures(row)` (`:103-108`): the minutes, then the cost where it is priced.
- C13: the client run above prints "Resume in a terminal" before and after a pick. `resume()` (`SessionList.svelte:261-263`) calls `resumeTerminal` once. `DetailsSection.svelte:127` keeps `t('sessions.resume_confirm', record.cwd ?? '')`.
- C14: the five said rows are unchanged: `diff` of the `if (shape === ...)` and `ch_reading` lines of `ChangesRepository.svelte` between base and built exits 0 (`unplaced` -> `ch_noworkspace`, `missing` -> `ch_nofolder`, `none` -> `ch_norepo`, a failed read -> `ch_failed`, else `ch_reading`).
- C19: `turn.files` is filled only by `turnFile`, called from the session's own tool calls (`fold.ts:401`, `codex.ts:332`); `agent-usage.ts` does not call it, so a turn whose only edits are its agents' lists no file in the tooltip, and those files are in Changes through the agents' files.

## DONE / NOT DONE

| Item | State | Evidence |
|---|---|---|
| 1. An agent's edited files are the session's | DONE | server run above; the count of the rest past the cap in "Sent back" (C26) |
| 2. The session filter counts them | DONE | client run C1, C2, C5, C6, C15, C16, C17, C21 |
| 3. The repository drawn by the Repositories view's parts | DONE | readings C7, C8, C9, C14; looks owed |
| 4. The Timeline row | DONE | readings C10, C11, C12, C19; look owed for widths |
| 5. Resume in one press from the menu | DONE | client run C13, reading C13 |
| 6. Head comments of the changed files | DONE | each changed file's head read; list below |
| Added item 6. Update tasks group | DONE | item 6 run C22 to C25 |
| prettier | DONE | `All matched files use Prettier code style!`, `prettier exit=0` |
| eslint | DONE | `eslint exit=0` (no output) |
| ASCII gate over the changed files | DONE | printed no line; `ascii exit=0` |
| npm run check | DONE | `1797512453988 COMPLETED 4808 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`, `check exit=0` |
| unused exports against the base | DONE, no new line | `unused exit=0`; the diff prints only two removed names, below |
| vitest list | DONE | `Test Files  38 passed (38)`, `Tests  389 passed (389)` |
| npm run diagrams | DONE | `diagrams exit=0`; 8 files under `docs/diagrams/` changed, below |
| Runs of the last round | 1 | the round ran once after the last change; the full round was run 6 times over the step |

The commands of the last round, from the worktree's root, with `TMPDIR` and `GIT_CEILING_DIRECTORIES` set to `.agents/scratch` (TMPDIR unset for vitest):

```
F=$(cat .agents/scratch/files.txt)   # the 53 changed files, listed under "Files"
nice -n 10 npx prettier --check $F
nice -n 10 npx eslint <F without the .yml files>
LC_ALL=C perl -ne 'my $l = $_; $l =~ s/\xC3[\x80-\xBF]//g if $ARGV =~ m{^config/}; print "$ARGV:$.:$_" if $l =~ /[^\x20-\x7E\n]/; close ARGV if eof' $F
nice -n 10 npm run check
nice -n 10 sh utils/unused-exports.sh > .agents/scratch/unused-now.txt; diff ../O227-base/unused-exports.txt .agents/scratch/unused-now.txt
nice -n 10 npx vitest run --maxWorkers=2 --testTimeout=120000 tests/server/sessions/ tests/state/sessions/ tests/views/shared/changes/ tests/state/sources/repositories/ tests/checks/tree/boundaries.test.ts tests/checks/tree/size.test.ts tests/checks/source/comment-width.test.ts tests/checks/source/catalog-file-keys.test.ts tests/checks/source/keys.test.ts
nice -n 10 npm run diagrams
```

The vitest line carries `--maxWorkers=2 --testTimeout=120000`, which the brief's line does not: the machine's load average was 19.48 (`uptime` at 13:46), and the check tests that read the whole tree run past vitest's default 5000 ms per test under that load. No test's assertion is changed by the flags.

The unused-exports diff:

```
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

`EDIT_TOOLS` is now imported by `agent-usage.ts`, and `MAX_FILES` is gone (its value is `MAX_SESSION_FILES` of `data/model/model-sessions.ts`).

`npm run diagrams` printed the diagrams it wrote and changed these files (`git status --short docs` before and after):

```
>  M docs/diagrams/layer-server.dot
>  M docs/diagrams/layer-server.svg
>  M docs/diagrams/layer-state.dot
>  M docs/diagrams/layer-state.svg
>  M docs/diagrams/layer-views.dot
>  M docs/diagrams/layer-views.svg
>  M docs/diagrams/layers.dot
>  M docs/diagrams/layers.svg
```

Only edge counts change (for example `"views to state"` 1699 to 1703, `"state to data"` 608 to 611, `"folder server/sessions to layer data"` 19 to 21).

## Files, with line counts (base -> built)

From `diff -rq O227-base migration-O227 -x node_modules -x .svelte-kit -x .agents -x .git -x unused-exports.txt` and `wc -l` on each side. The base copy holds `config/`, `src/` and `tests/` only, so the eight `docs/diagrams/` files above are not in this list.

```
config/text/views/sessions/changes.yml 160 -> 161
config/text/views/sessions/session-list.yml 76 -> 77
config/text/views/sessions/timeline.yml 24 -> 18
src/lib/data/model/apps/model-apps.ts 298 -> 362
src/lib/data/model/index.ts 880 -> 832
src/lib/data/model/machine/model-tasks.ts 40 -> 50
src/lib/data/model/model-entities.ts 828 -> 865
src/lib/data/model/model-sessions.ts 861 -> 870
src/lib/server/machine/runs/schedules/task.ts 229 -> 222
src/lib/server/machine/runs/schedules/watch.ts 802 -> 803
src/lib/server/sessions/fold.ts 411 -> 422
src/lib/server/sessions/group.ts 429 -> 433
src/lib/server/sessions/record.ts 554 -> 561
src/lib/server/sessions/stores/agent-usage.ts 232 -> 335
src/lib/server/sessions/stores/codex.ts 463 -> 480
src/lib/server/sessions/stores/transcripts.ts 701 -> 704
src/lib/state/client/selectors.svelte.ts 874 -> 876
src/lib/state/sessions/folds.ts 413 -> 484
src/lib/state/sources/repositories/answers.ts 364 -> 350
src/lib/state/sources/repositories/change-tree.ts 388 -> 410
src/lib/views/sessions/session-list/SessionList.svelte 511 -> 474
src/lib/views/sessions/session-list/SessionWorkspace.svelte 274 -> 278
src/lib/views/sessions/session-list/list-rows.svelte.ts new -> 134
src/lib/views/sessions/session-list/session-list.ts 229 -> 231
src/lib/views/shared/card/pane-fold.ts 55 -> 58
src/lib/views/shared/changes/branch-state.ts 20 -> 20
src/lib/views/shared/changes/branch-words.ts 22 -> 23
src/lib/views/shared/changes/graph/Graph.svelte 511 -> 511
src/lib/views/shared/changes/groups/ChangeRow.svelte 393 -> 406
src/lib/views/shared/changes/groups/GroupList.svelte 483 -> 488
src/lib/views/shared/changes/pane/Changes.svelte 142 -> 196
src/lib/views/shared/changes/pane/RepoBody.svelte 175 -> 257
src/lib/views/shared/changes/pane/RepoHead.svelte new -> 78
src/lib/views/shared/changes/pane/RepoMessage.svelte 103 -> 106
src/lib/views/shared/changes/pane/RepoSections.svelte 172 -> 177
src/lib/views/shared/changes/pane/RepoTop.svelte 133 -> 141
src/lib/views/shared/changes/pane/repo-asks.ts new -> 62
src/lib/views/shared/changes/refs/Branches.svelte 153 -> 153
src/lib/views/shared/changes/refs/Stashes.svelte 101 -> 101
src/lib/views/shared/changes/refs/Tags.svelte 85 -> 85
src/lib/views/shared/changes/refs/Worktrees.svelte 287 -> 287
src/lib/views/shared/changes/refs/section.ts 30 -> 30
src/lib/views/shared/sessions/sections/AgentRows.svelte 167 -> 168
src/lib/views/shared/sessions/sections/TimelineTurns.svelte 208 -> 269
src/lib/views/shared/sessions/sections/changes/ChangesRepo.svelte 203 -> deleted
src/lib/views/shared/sessions/sections/changes/ChangesRepository.svelte 239 -> 300
src/lib/views/shared/sessions/sections/changes/ChangesSection.svelte 172 -> 209
src/lib/views/shared/sessions/sections/changes/ChangesUnchanged.svelte 114 -> 132
src/lib/views/shared/sessions/sections/changes/changes-folds.ts 169 -> 367
src/lib/views/shared/sessions/sections/changes/session-changes.svelte.ts 170 -> 197
src/lib/views/shared/sessions/sections/session-sections.ts 105 -> 143
src/lib/views/sources/repositories/Repositories.svelte 451 -> 454
src/lib/views/sources/repositories/repo/Repo.svelte 243 -> 235
src/lib/views/sources/repositories/repo/repo-asks.ts 57 -> deleted
tests/fixtures/sessions-fixture.ts 171 -> 172
```

Every file is within its limit (880 for a source file, 520 for a component): the largest are `model-sessions.ts` 870, `selectors.svelte.ts` 876, `model-entities.ts` 865 and `index.ts` 832. `src/lib/views/sessions/session-list/` holds 7 items and `src/lib/state/sessions/` stays at 10.

Programs that changed files (scripts in the spec's sense): `mv` of `views/sources/repositories/repo/repo-asks.ts` to `views/shared/changes/pane/repo-asks.ts`; `rm` of `ChangesRepo.svelte`; `npm run diagrams` (the 8 files above); and, under `.agents/scratch/` only, a `cat >>` heredoc onto `hooks.mjs`, a heredoc writing `probe.ts`, one `sed -i ''` on `server-cases.ts` (adding `gone?: boolean` to its `File` type), and the `>` redirects writing `unused-now.txt`, `status.txt` and `docs-before.txt`. Every other edit went through Edit or Write.

## Judgment calls

1. Timeline row width: the time and prompt hold at least 16em before the figures wrap away (`.head { flex: 1 1 16em }`). Read literally, "the prompt is cut only once the figures are gone" would let the prompt take its whole length first; with `flex-basis: auto` every row whose first line is longer than the pane would hide its figures, which is most rows. The other option is a smaller floor (such as 10em), which keeps the figures on narrower panes and cuts the prompt sooner.
2. The union's cap: the union of the session's and the agents' files is capped at MAX_SESSION_FILES (200), newest first, by `newestFiles`, the same function the server uses for a session's files and an agent's. Changed files past the cap are counted in "N other changed files not shown", unchanged ones in "N more files not listed" ("Sent back").
3. The cap constant moved to `data/model/model-sessions.ts` (`MAX_SESSION_FILES`, `newestFiles`) so the server and the client cap with one definition; `record.ts` imports it and its own `MAX_FILES` is gone.
4. An agent's file that is not on the disk is marked `gone` on the server (Claude agents in `agent-usage.ts`, Codex records in `codex.ts` `settleCodexFiles`), so the client leaves it out of "Touched, no change now" and still lists it when it has a change (a deletion), as item 2 asks. A session's own files are listed as before, whether or not they are on the disk (`sessionEdits` takes them with `gone: false`), so C21 prints what the base prints.
5. Sections inside the session's tree keep aria level 1 for their heads (TreeSection's level), as the section's other heads do.
6. The Timeline's real workspace, used to write a file relative to a symlinked workspace, is derived from the session's own files' real paths (`TimelineTurns.svelte` `realWorkspace`); no new request is made.
7. Files outside the brief's path list: `server/sessions/group.ts` (`gitRoot` exported for the agent read), `server/sessions/stores/codex.ts` and `transcripts.ts` (the `gone` mark on Codex records), `data/model/index.ts`, `model-entities.ts` and `apps/model-apps.ts` (types moved out of `index.ts` and `model-sessions.ts`, which were over 880 lines), `state/client/selectors.svelte.ts` (re-exports `newestFiles`, since views import only state), `state/sources/repositories/answers.ts` (`branchesOf` and its shapes removed, their only reader being the removed branch line), `views/shared/card/pane-fold.ts`, `branch-state.ts` and `branch-words.ts` (head comments and the detached words), and for item 6 `data/model/machine/model-tasks.ts`, `server/machine/runs/schedules/task.ts` and `watch.ts`, `server/sessions/record.ts`, `data/model/model-sessions.ts`, `views/sessions/session-list/list-rows.svelte.ts` (new) and `tests/fixtures/sessions-fixture.ts`.
8. `tests/fixtures/sessions-fixture.ts` gains `firstPrompt: null` in `record()`, because `SessionRecord` gains a required field and `npm run check` type-checks the fixture. No test is added or changed.
9. `RepoBody.svelte`'s head comment is rewritten here and O226 changes the same comment; the two land by a hand merge, as the brief says.
10. Item 6, the first prompt on the wire: `SessionRecord.firstPrompt` is the first prompt a person wrote, whole, or null when it is longer than 1000 characters (`FIRST_PROMPT_CHARS` in `record.ts`), so a long prompt does not ride the sessions channel. The title is cut at its own length and `lastPrompt` is the last one, so neither could carry the sentence.
11. Item 6, one sentence: the server's `TASKS_FOLDER` and `taskFile` moved from `task.ts` to `data/model/machine/model-tasks.ts`, re-exported by the model index, and `task.ts` and `watch.ts` import them from there. The client reads the sentence through `t('server.task.update_task', taskFile(task))`, the same catalog key in `config/text/server.yml` the server fills with `words`, so the words live once. `updateTaskOf` requires the first prompt, trimmed, to equal that sentence, trimmed, for a task name `isTaskName` accepts.
12. Item 6, the row's name: `schedule.taskLabel({ task, hub })`, the tray's label, with the hub found by `taskHubOf`: the offered row of the task whose settings file is `<cwd or listedUnder>/.oculus/config.yml`. A task no hub offers there is named by its task word (what `taskLabel` gives for an unknown pair).
13. Item 6, order and filter: the group's rows are pinned first, then newest start, then by id, as a workspace group orders its rows, across hubs. The group is built after the filter and the folder limit, so a filtered or limited list shows only the task sessions they keep, and the group is not drawn when none is kept.
14. Item 6, the group head: the same group row as a workspace's (count badge, fold), with no hover words, since it names no folder. Its fold key is `tasks`, which no absolute workspace path can equal.
15. Item 6, rename: a task row's menu keeps Rename; a renamed task row still shows the task's label in the list, and the new title shows where a session's title shows elsewhere (Details, the tab). The other option is to show the typed title once one is set.
16. Item 6, the Session view's picker lists sessions through `listedGroups` as before, so a task session stays under its workspace there; only the Sessions list draws the "Update tasks" group, as the added item names.

## Visible changes, before and after, part by part

Session view, Changes section:
1. Section head: before "Changes" with the count of the session's own changed files; after the same head, the count being the files the session and its agents changed.
2. Repository row: before a row "The repository" with its own name line, a "Branch" line with a menu and a "New branch" box with Create; after the Repositories view's row (repositories glyph, the repository's name, the branch muted after it, the path as hover words) with "Only this session" / "All changes" at its right, starting on "Only this session"; the Branch line and the New branch box are gone.
3. Body: before the session's own commit box and groups; after the Repositories view's body in its order: commands row, commit box, fetch-failed line and rebase/merge line when they apply, the staged, changed and new-file groups, then Graph, Stashes, Tags, Branches and Worktrees, folded closed at first.
4. Only this session: before only the files the session's own tools edited; after the union with the agents' files, each once, a row an agent changed carrying "Changed by: builder of O226, reviewer" in its tooltip.
5. Hidden line and commit: before the same muted line and commit count over the session's own files; after "N other changed files not shown" and "Commit 3 files" over the union.
6. Touched, no change now: before the session's own unchanged files; after the union's, an agent's file no longer on the disk left out.
7. Under Touched, no change now: before nothing; after, while files with no change are past the cap of 200, a muted line "3 more files not listed" (one: "1 more file not listed"), one step in under the group row, or in its place when no unchanged file is listed.

Session view, Timeline section:
1. Date line: unchanged.
2. Row: before the time, the prompt, and the tools and files counts with the length and cost; after the time, the prompt's first line cut with "...", and muted at the right "11 min" and "$1.20", which wrap away before the prompt is cut.
3. Tooltip: before the prompt and the cache note; after the prompt, the edited files one per line (relative inside the workspace), then the cache note.
4. "Before the first prompt": unchanged, one row with its length and cost.

Sessions list, a session row's menu:
1. "Resume in a terminal": before the first pick changed the words to "Press again to run the agent again in <folder>"; after one pick resumes and the words stay.
2. The Session view's Resume button: unchanged, two presses.

Sessions list, update tasks (added item 6):
1. A session an update task started: before a row in its hub's workspace group named by the prompt's opening ("Do the update task described in .oculus/tasks/news.md, follo"); after a row in the group "Update tasks", after the workspace groups and before Terminals, named by the task's tray label ("News sweep").
2. The group "Update tasks": before none; after a group row with its count badge that folds, drawn only while it holds a row, its fold kept in the pane's state under `tasks`.

## Sentences of HELP.md or data-map.md made false

- `docs/HELP.md:229`: "The sessions are grouped by workspace, in the order of the workspace's folders, other groups after them by name; inside a group pinned first, then by start time, newest first." The sessions update tasks started are now in a group "Update tasks" after the workspace groups.

`grep -rn "New branch\|new-branch\|tl_tools\|Press again" docs` prints nothing; `docs/HELP.md:304` stays true. `docs/data-map.md` holds no sentence about the Sessions list or the Changes or Timeline sections that the change makes false (`grep -n -i "session list\|Sessions list\|Timeline\|update task" docs/data-map.md`).

## Wrong or impossible in the brief

- Item 1's "the session cache's version is raised": the cache's version is `readerDigest`, computed from the source of the reader modules, so any change to them raises it; there is no constant to raise. The server run prints the base and built digests differing.
- Item 1 names `MAX_FILES` at `record.ts:35`; it is at `record.ts:32` in the base copy, and it is now `MAX_SESSION_FILES` in `data/model/model-sessions.ts`.

## Sent back

Built: the count of the rest covers the files past the cap that hold no change.

- `changes-folds.ts` `sessionEdits` returns, beside the capped `files`, the files the cap leaves out (`past`).
- `session-changes.svelte.ts` gains `notListed`: `unchangedFiles(edits.past, whole).length`, read as `unchanged` is (none while a cut list is being read uncut). The changed files past the cap stay counted in "N other changed files not shown", since they are outside the session's paths.
- `ChangesUnchanged.svelte` draws, under the group row "Touched, no change now", a muted line (`tone="muted"`, no id, so the arrows pass it as they pass the hidden line) with `plural('sessions.ch_not_listed', notListed, notListed)`: one step in under the group row, or at the group row's depth in its place when no unchanged file is listed (the group row with a count of 0 is not drawn). `ChangesSection.svelte` draws the partial when either is there.
- New key in `config/text/views/sessions/changes.yml`: `ch_not_listed` with `one: '{0} more file not listed'` and `other: '{0} more files not listed'`.
- The line shows under both "Only this session" and "All changes", as "Touched, no change now" does.

### C26, first run on the base copy beside the built tree

Command, from `.agents/scratch/`: `CASE_ROOT=/Users/axelfaes/workspace/oculus/.agents/worktrees/O227-base TMPDIR=$PWD nice -n 10 node --import ./loader.mjs c26.ts`, and the same without `CASE_ROOT`. The case builds 205 (and 200, and 201) files the session edited, file 0 the newest, every file changed in git but the `unchangedPast` oldest ones, and runs the tree's `sessionEdits`, `unchangedFiles` and `sessionPaths`, and the catalog's `plural` for the line. The base has no `sessionEdits`; its run lists the newest 200, as its server sends them (`record.ts` MAX_FILES), through its `editedFiles` and `unchangedFiles`.

Base:

```
tree: /Users/axelfaes/workspace/oculus/.agents/worktrees/O227-base
C26 205 touched files, the 3 oldest hold no change
  listed 200, Touched rows 0, line: (no such line)
C26 200 touched files, none past the cap
  listed 200, Touched rows 3, line: (no such line)
C26 one file past the cap with no change (the one: form)
  listed 200, Touched rows 0, line: (no such line)
```

Built:

```
tree: /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O227
C26 205 touched files, the 3 oldest hold no change
  listed 200, past the cap 5, Touched rows 0, line: 3 more files not listed; changes outside the session's paths (the "other changed files" line): 2
C26 200 touched files, none past the cap
  listed 200, past the cap 0, Touched rows 3, line: (no line); changes outside the session's paths (the "other changed files" line): 0
C26 one file past the cap with no change (the one: form)
  listed 200, past the cap 1, Touched rows 0, line: 1 more file not listed; changes outside the session's paths (the "other changed files" line): 0
```

With 205 files, the 5 past the cap are counted, 3 by the new line and 2 by the hidden line, so no file goes uncounted; with 200 files, no line is drawn. The drawn line in the app is not verified, left to the look.

### Checks, run once after this change

Over the 53 changed files (`.agents/scratch/files.txt`, from `git status --short`), with the commands of the last round above:

```
All matched files use Prettier code style!
prettier exit=0
eslint exit=0
ascii exit=0
1797513338513 COMPLETED 4808 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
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
 Test Files  38 passed (38)
      Tests  389 passed (389)
---- diagrams
diagrams exit=0
docs diff exit=0
```

The ASCII gate printed no line. The unused-exports diff removes names only, as before. Vitest ran with `--maxWorkers=2 --testTimeout=120000` and `TMPDIR` unset. `npm run diagrams` left the status of `docs/` as it was (the same 8 diagram files modified, `views to state` still 1703). This round ran once.

### Files changed by the send-back (base -> built)

```
config/text/views/sessions/changes.yml 160 -> 161
src/lib/views/shared/sessions/sections/changes/changes-folds.ts 169 -> 367
src/lib/views/shared/sessions/sections/changes/session-changes.svelte.ts 170 -> 197
src/lib/views/shared/sessions/sections/changes/ChangesUnchanged.svelte 114 -> 132
src/lib/views/shared/sessions/sections/changes/ChangesSection.svelte 172 -> 209
```

All edits went through Edit; under `.agents/scratch/` the `>` redirects wrote `files.txt`, `unused-now.txt` and `docs-before.txt`, and `npm run diagrams` rewrote the diagram files with unchanged content. The head comments of `ChangesUnchanged.svelte`, `ChangesSection.svelte`, `session-changes.svelte.ts` and the doc of `SessionEdits` say the new line and field.
