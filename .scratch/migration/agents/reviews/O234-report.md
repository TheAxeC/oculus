# O234 report

Everything in the brief is built, with three parts the tree's own rules make impossible as written, each in the last section: item 8 (the Apps view already draws the state under the name, so nothing changed), the days-box case "a hub's config.yml setting slurm.days: 30" (`slurm.days` is no hub key), and "the workspace file overrides `command_center`" (a hub key in a workspace file is refused). Every case that only a page shows is checked by reading and waits on the look at landing.

## Open items of the state file, verbatim

"An entry leaves this list for the closed log the moment Axel rules on it. What a review or a look found and no brief covered is not an open item: it is folded into an existing step in `plan.md` (Z468), never booked as a step of its own.

None."

## The cases' first run, on the unchanged tree

Run with a case program through the project's Vite config (`node run.mjs first.ts`, a scratch loader, removed before this report), importing `server/machine/hpc/parse.ts`, `state/system/machine/hpc/hpc.ts` and `state/sessions/folds.ts` at their old paths. Output as printed:

```
parse 57: 40 newest first: true
parse 0: 0
time 1:28/10:00: 0.14666666666666667
time 1:28/2-00:00:00: 0.030555555555555555
time UNLIMITED: null
time 11:00/10:00: 1
start unknown: ""
old held state: {"capacity":false,"sinfo":true,"recent":true,"login":false}
needsInput idle_prompt live: true
needsInput permission_prompt live: true
needsInput permission_prompt ended: false
```

Every other case had no unit to reach on the unchanged tree (the outcome words, the days box, the section order, the Files route, the command center groups, the audit finding and `ahead` do not exist there); its first run is "absent".

The same program on the built tree (moved paths `poll/parse.ts`, plus the new functions), run twice after the last change, the two outputs identical (`diff` printed nothing). Control bytes of the listing written as <RS> (\x1e) and <US> (\x1f):

```
parse 57: 57 newest first: true
parse 0: 0
time 1:28/10:00: 0.14666666666666667
time 1:28/2-00:00:00: 0.030555555555555555
time UNLIMITED: null
time 11:00/10:00: 1.1
start unknown: ""
old held state: {"sinfo":true,"folds":{},"places":{}}
needsInput idle_prompt live: false
needsInput permission_prompt live: true
needsInput permission_prompt ended: false
outcome COMPLETED 0:0: "Completed" green
outcome CANCELLED 0:0: "Cancelled" slate
outcome CANCELLED 0:15: "Cancelled, signal 15" slate
outcome FAILED 1:0: "Failed, exit code 1" red
outcome FAILED 1:9: "Failed, exit code 1, signal 9" red
outcome OUT_OF_MEMORY 0:9: "Out of memory, signal 9" red
outcome TIMEOUT 0:0: "Timeout" red
outcome NODE_FAIL 0:0: "Node failure" red
outcome PREEMPTED 0:0: "Preempted" red
outcome BOOT_FAIL 0:0: "Boot failure" red
outcome DEADLINE 0:0: "Deadline" red
outcome REVOKED 0:0: "Revoked" red
outcome SPECIAL_EXIT 0:0: "Special exit" red
outcome WEIRD 0:0: "WEIRD" red
sacct CANCELLED by 123 state: "CANCELLED"
cluster root: :hpc:utwente:%2Fscratch%2Fa%20b has slash: false back: {"cluster":"utwente","folder":"/scratch/a b"}
cluster root bad escape: null
list command: printf '<RS>%s\0' 0; if said=$(cd -- '.' 2>&1); then (cd -- '.' && find . -mindepth 1 -maxdepth 1 -printf '%y%Y %s %T@ %P\0'); else printf '<US>%s\0' "$said"; fi; printf '<RS>%s\0' 1; if said=$(cd -- 'it'\''s' 2>&1); then (cd -- 'it'\''s' && find . -mindepth 1 -maxdepth 1 -printf '%y%Y %s %T@ %P\0'); else printf '<US>%s\0' "$said"; fi; printf '<RS>%s\0' 2; if said=$(cd -- '-rf' 2>&1); then (cd -- '-rf' && find . -mindepth 1 -maxdepth 1 -printf '%y%Y %s %T@ %P\0'); else printf '<US>%s\0' "$said"; fi
parse list: [{"entries":[{"name":"a b","kind":"file","size":5,"mtime":1700000000000},{"name":"sub","kind":"dir","size":64,"mtime":1700000000500}]},{"error":"no such folder"}]
```

"slate" is the tone word of the grey Tag. The old-shape held state reads every section fold at its default (the case's "each new fold at its default"); its `sinfo` is kept.

## Cases, case by case

| Case | Built tree | Proof |
| --- | --- | --- |
| parse.ts 57 / 0 jobs | 57 newest first / 0 | case program above |
| Outcome words and colours | every row as the brief says | case program above |
| Time 1:28 of 10:00, 2-00:00:00, UNLIMITED, 11:00 | 0.1467 (15%), fraction of 48 h, null (time alone), 1.1 (110%); words `hpc.block_time_used` "Time {0} / {1} ({2})", `block_time` "Time {0}" | case program; `config/text/views/system/machine/hpc.yml:28-30` |
| Pending job with no start estimate | `startLabel('')` gives "", drawn as the table's word for none (`Jobs.svelte` `startWords`) | case program; by reading |
| Pane of 39em / 41em | blocks (`Shown.svelte` narrow branch) / table with State, Start, Reason after Name (`Jobs.svelte:54-69`) | by reading; look at landing |
| Days box 14, -3, x, 7.5, empty, 4000, two clusters | written through `writeConfigKey('behavior.yml','slurm.days', n)` after `typedNumber` checks the option entry; refusals worded by the Settings view's `said`; one setting read by every box | by reading (`Days.svelte`, `editors/one-option.ts`); the hub case is impossible, last section |
| Section order and folds, old held state | Pending, Running, Finished, Cluster capacity, disk, Login node, Log, Files (`Cluster.svelte:358-397`); defaults `hpc.ts:239-249`; old shape reads defaults | case program; by reading |
| Row buttons on hover in Live HPC and Debug heads | `showActions` gone from the Watch and Breakpoints heads (`grep -rn showActions src/lib/views/system/machine/debug` lists only rows and Variables' settable rows); Block passes no `shown` | by reading; look at landing |
| Settings strip folded then search / contents press | built in earlier rounds of this step (`state/system/config/view/fold.ts`, `groups.ts`, `List.svelte`) | settings tests in the related run (213 files passed); look at landing |
| Settings file box description, search on it, tab switch | `FileBox.svelte`, `search.ts` | related run; look at landing |
| Collection views: no title row, strips per status, unknown status after, "No status" last, filtered-out strip not drawn, no status field one grid | `Collection.svelte:481` `titled={false}`; `state/boards/collection/status-strips.ts`; `StatusStrips.svelte` | by reading; look at landing |
| Views catalogue thin headings and rows | `Catalogue.svelte` | look at landing |
| Apps state under the name | no change: already so | last section |
| Recover's Log by SubHead | `RecoverLog.svelte:15` `<SubHead label={t('recover.log')} />` | by reading |
| Cluster route token, cluster, names | tests in `tests/routes/machine/hpc-files.test.ts` (G1, G169, G7) | 15 tests passed in the final round |
| Files section against a stand-in run | list one run, read one run with a split character whole, write one run with the input stream and `changed`, make, rename, copy, delete, upload one run each; menu without Trash, undo, Reveal; delete asks naming the file | same test file |
| Files: failure on the note line, keeps the listing; Go to folder second tree kept, x closes; missing path said | `cluster-files.svelte.ts` (`said`, `hold` keeps `entries`), `Cluster.svelte` `goTo`/`withPlace`, `GoTo.svelte` | by reading; look at landing |
| Files view's own tree unchanged | its tests in the related run, unchanged | 213 files passed |
| needsInput idle / permission / ended | false / true / false | case program |
| Command center groups and lists | `command-center.ts` reader and findings, `CommandCenterView.svelte`, `fix.ts` | `config-folder.test.ts` and the checks; look at landing |
| Manifest behind docs, unplaced project | `week.behind` and `week.unplaced` rows gone; the audit raises the `manifest` finding (`server/content/audit/projects.ts`, `rules.ts`, lane rule in `data/shapes/boards/lanes.ts`) | `board-rules.test.ts` and the audit tests in the related run |
| Deposits `changes` / `ahead` lines | `checks.ts` computes `ahead`; `depositLines` reads the mark | `check-runs.test.ts` in the related run |

## DONE / NOT DONE

The final round ran once after the last change, as one script, every command under `nice -n 10` (one run of each line below; the case program twice). Output as printed:

| Check | Result |
| --- | --- |
| `npx prettier --check` over the 110 changed files | DONE: "All matched files use Prettier code style!" |
| `npx eslint` over the changed `.ts`/`.svelte` files | DONE: no output, exit 0 |
| ASCII gate of `spec.md` over `src tests config` (`bin` does not exist: "ls: bin: No such file or directory") | DONE: printed nothing |
| `npm run check` | DONE: "COMPLETED 4844 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS" |
| `sh utils/unused-exports.sh` against the base list | DONE: no new name. The diff shows only the two moved files at their new paths (`poll/parse.ts`, `poll/prewarm.ts`, the same names, `durationSeconds` gone from the list) and `Clipboard` and `Listing` gone from the list |
| `npm run diagrams` | DONE: exit 0; `docs/diagrams/layers.*`, `layer-data.*`, `layer-server.*`, `layer-state.*`, `layer-views.*` rewritten |
| `npx vitest run tests/checks/ --testTimeout 0 --hookTimeout 0 --maxWorkers 4` | DONE: "Test Files 23 passed (23) / Tests 345 passed / 9 skipped (354)" |
| The test files that import a changed module (213 files, found with `grep -rlE "/<module>(\.svelte)?(\.ts)?['\"]" tests --include='*.ts'` per changed `src` file, plus the changed test files; `tests/checks/` run apart) | DONE: "Test Files 213 passed (213) / Tests 3240 passed (3240)" |
| Every comment and catalog sentence read against `spec.md` | DONE, by reading; the history-word grep below |
| No process left running | DONE: the vitest processes left on the machine run in `migration-O230` and `migration-O232` (`lsof -d cwd`), none in this worktree |
| Scratch folder removed | DONE: `.agents/scratch` deleted; `.agents/` holds only `plan.yaml` |

Runs of the last round: 1 of each check above, the related set 1, the case program 2.

The 213 related test files: every file under `tests/` importing one of the changed modules; the list is long because `address.ts`, `fs.ts`, `data/model/index.ts`, `hub-keys.ts`, `ssh.ts` and `source.svelte.ts` have many importers. It includes `tests/routes/machine/hpc-files.test.ts`, `tests/routes/machine/hpc.test.ts`, `tests/server/machine/hpc/{actions,connection-args,prewarm,submit}.test.ts`, `tests/server/machine/runs/recover/*.test.ts`, `tests/state/sessions/source/{source,source-cluster,source-disk.client,draft-entry,website-store}.test.ts`, `tests/views/shared/explorer/*.test.ts`, `tests/server/files/{fs,ops,search,open-files,nested-names}.test.ts`, `tests/routes/files/*.test.ts`, `tests/state/system/settings/*.test.ts`, `tests/state/boards/board/*.test.ts`, `tests/server/git/deposit/**/*.test.ts`, `tests/routes/docs/audit.test.ts`, `tests/views/boards/focus/rows.test.ts` and `tests/state/workbench/**`.

History-word grep over every added line of the changed and new files under `src tests config docs` (`grep -inE "\bbefore\b|used to|no longer|\bstill\b|always has been|always had|as before|previously|the step adds|after this package lands|\bO2[0-9]{2}\b|\b[A-Z][0-9]{3}\b|20[0-9]{2}-[0-9]{2}-[0-9]{2}"`, the G entries left out): 24 hits, every one an order in time inside the code's own working ("before any ssh runs", "before it is ended", "null before the first reading", a variable named `before`), and the lines of `poll/parse.ts` and `poll/prewarm.ts` that came with the files' move ("a line that still carries a `*`", "a job still finishing"). No history, no package id, no date.

## Files with line counts

`diff -rq` against `migration-O234-base` lists 81 entries under `src`, 12 under `tests`, 9 under `config` (excluding `local.yml`). By `git status`, with `wc -l`:

| Status | File | Lines |
| --- | --- | --- |
| changed | config/defaults/layout.yml | 355 |
| changed | config/options/layout.yml | 377 |
| changed | config/text/findings.yml | 532 |
| changed | config/text/views/boards/collection.yml | 80 |
| changed | config/text/views/boards/focus.yml | 144 |
| changed | config/text/views/sources/files.yml | 361 |
| changed | config/text/views/sources/source.yml | 245 |
| changed | config/text/views/system/audit.yml | 91 |
| changed | config/text/views/system/machine/hpc.yml | 182 |
| changed | docs/diagrams/layer-data.dot / .svg | 97 / 482 |
| changed | docs/diagrams/layer-server.dot / .svg | 165 / 815 |
| changed | docs/diagrams/layer-state.dot / .svg | 173 / 855 |
| changed | docs/diagrams/layer-views.dot / .svg | 179 / 809 |
| changed | docs/diagrams/layers.dot / .svg | 101 / 556 |
| changed | docs/templates.md | 2036 |
| changed | src/lib/data/helpers/files/address.ts | 152 |
| changed | src/lib/data/model/index.ts | 863 |
| changed | src/lib/data/model/machine/model-deposits.ts | 172 |
| changed | src/lib/data/shapes/hub-keys.ts | 266 |
| changed | src/lib/data/sources/config/sections/findings.ts | 55 |
| changed | src/lib/server/content/audit/projects.ts | 602 |
| changed | src/lib/server/content/audit/rules.ts | 418 |
| changed | src/lib/server/git/deposit/compare/checks.ts | 628 |
| changed | src/lib/server/machine/hpc/poll.ts | 687 |
| changed | src/lib/server/machine/hpc/ssh.ts | 150 |
| changed | src/lib/state/boards/collection/bar.ts | 610 |
| changed | src/lib/state/boards/collection/index.ts | 777 |
| changed | src/lib/state/boards/focus.ts | 782 |
| changed | src/lib/state/boards/focus/filter.ts | 781 |
| changed | src/lib/state/boards/focus/focus-lanes.ts | 252 |
| changed | src/lib/state/boards/ticker.ts | 729 |
| changed | src/lib/state/sessions/folds.ts | 490 |
| changed | src/lib/state/sessions/source/draft.ts | 525 |
| changed | src/lib/state/sessions/source/source.svelte.ts | 877 |
| changed | src/lib/state/sources/explorer/view/card-tree.ts | 53 |
| changed | src/lib/state/sources/fs.ts | 73 |
| changed | src/lib/state/system/config/editors/fields.ts | 819 |
| changed | src/lib/state/system/config/groups.ts | 368 |
| changed | src/lib/state/system/config/messages.ts | 88 |
| changed | src/lib/state/system/config/search.ts | 109 |
| changed | src/lib/state/system/config/view/fold.ts | 174 |
| changed | src/lib/state/system/machine/hpc/hpc.ts | 340 |
| changed | src/lib/state/workbench/rail-badges/rail-badges.svelte.ts | 754 |
| changed | src/lib/ui/controls/heads/SubHead.svelte | 31 |
| changed | src/lib/ui/tree/TreeSection.svelte | 148 |
| changed | src/lib/views/boards/collection/Collection.svelte | 513 |
| changed | src/lib/views/boards/focus/CommandCenter.svelte | 304 |
| changed | src/lib/views/boards/focus/CommandCenterView.svelte | 241 |
| changed | src/lib/views/boards/focus/command-lines.ts | 173 |
| changed | src/lib/views/shared/explorer/rooted-tree.svelte.ts | 290 |
| changed | src/lib/views/shared/explorer/tree/FileRow.svelte | 278 |
| changed | src/lib/views/shared/explorer/tree/menu/row-menu.ts | 762 |
| changed | src/lib/views/shared/explorer/tree/menu/row-ops.ts | 576 |
| changed | src/lib/views/sources/data/recover/RecoverLog.svelte | 40 |
| changed | src/lib/views/system/machine/debug/sections/Breakpoints.svelte | 437 |
| changed | src/lib/views/system/machine/debug/sections/Watch.svelte | 158 |
| changed | src/lib/views/system/machine/hpc/Capacity.svelte | 186 |
| changed | src/lib/views/system/machine/hpc/Cluster.svelte | 449 |
| changed | src/lib/views/system/machine/hpc/Hpc.svelte | 124 |
| changed | src/lib/views/system/machine/hpc/Log.svelte | 108 |
| changed | src/lib/views/system/machine/hpc/Login.svelte | 193 |
| changed | src/lib/views/system/machine/hpc/Quota.svelte | 46 |
| changed | src/lib/views/system/machine/hpc/jobs/Jobs.svelte | 222 |
| changed | src/lib/views/system/workbench/Catalogue.svelte | 518 |
| changed | src/lib/views/system/workbench/editors/Editor.svelte | 304 |
| changed | src/lib/views/system/workbench/editors/FieldControl.svelte | 519 |
| changed | src/lib/views/system/workbench/settings/Control.svelte | 165 |
| changed | src/lib/views/system/workbench/settings/Item.svelte | 375 |
| changed | src/lib/views/system/workbench/settings/List.svelte | 272 |
| changed | src/lib/views/system/workbench/settings/scopes/ScopeBar.svelte | 226 |
| changed | tests/checks/config/config-folder.test.ts | 755 |
| changed | tests/checks/source/keys.test.ts | 868 |
| changed | tests/checks/tree/allow-duplication.txt | 20 |
| changed | tests/checks/tree/layer-rows.ts | 388 |
| changed | tests/server/git/deposit/compare/check-runs.test.ts | 442 |
| changed | tests/server/machine/hpc/prewarm.test.ts | 38 |
| changed | tests/server/machine/runs/recover/runs.test.ts | 582 |
| changed | tests/state/boards/board/board-rules.test.ts | 820 |
| changed | tests/state/sessions/source/source-server.ts | 266 |
| changed | tests/state/system/settings/port-row.test.ts | 87 |
| new | src/lib/data/helpers/run/byte-sink.ts | 29 |
| new | src/lib/data/helpers/run/slurm-time.ts | 23 |
| new | src/lib/data/shapes/boards/lanes.ts | 78 |
| new | src/lib/data/sources/config/sections/command-center.ts | 163 |
| new | src/lib/server/machine/hpc/files/remote.ts | 156 |
| new | src/lib/server/machine/hpc/files/route.ts | 177 |
| new (moved from hpc/parse.ts) | src/lib/server/machine/hpc/poll/parse.ts | 267 |
| new (moved from hpc/prewarm.ts) | src/lib/server/machine/hpc/poll/prewarm.ts | 238 |
| new | src/lib/state/boards/collection/status-strips.ts | 61 |
| new | src/lib/state/boards/focus/fix.ts | 62 |
| new | src/lib/state/sources/fs-parts/cluster-files.svelte.ts | 382 |
| new | src/lib/state/system/config/editors/one-option.ts | 41 |
| new | src/lib/views/boards/collection/StatusStrips.svelte | 60 |
| new (moved from settings/said.ts) | src/lib/views/shared/writes/said.ts | 35 |
| new | src/lib/views/system/machine/hpc/files/ClusterTree.svelte | 63 |
| new | src/lib/views/system/machine/hpc/files/Files.svelte | 114 |
| new | src/lib/views/system/machine/hpc/files/GoTo.svelte | 82 |
| new | src/lib/views/system/machine/hpc/jobs/Block.svelte | 71 |
| new | src/lib/views/system/machine/hpc/jobs/Days.svelte | 86 |
| new (replaces Recent.svelte) | src/lib/views/system/machine/hpc/jobs/Finished.svelte | 172 |
| new | src/lib/views/system/machine/hpc/jobs/Shown.svelte | 81 |
| new | src/lib/views/system/workbench/settings/other-rows/FileBox.svelte | 106 |
| new | src/routes/api/(machine)/hpc/files/+server.ts | 25 |
| new | tests/routes/machine/hpc-files.test.ts | 235 |
| new | tests/state/sessions/source/source-cluster.test.ts | 61 |
| deleted | src/lib/views/system/machine/hpc/NarrowRow.svelte, jobs/JobRow.svelte, jobs/Recent.svelte, jobs/folds.svelte.ts | |

The largest against the limits: `source.svelte.ts` 877 of 880, `data/model/index.ts` 863 of 880, `FieldControl.svelte` 519 of 520, `Catalogue.svelte` 518 of 520, `Collection.svelte` 513 of 520. `File.svelte` is unchanged. The folder-count check passed in the final `tests/checks/` run.

Files outside the brief's write list, each with why:

- `src/lib/data/model/index.ts`: `AuditFinding` gains `key`, so a To fix line names and opens its finding's project.
- `src/lib/data/helpers/run/slurm-time.ts` (new): the one reading of a Slurm time, shared by the server's accounting parser and Live HPC's used fraction, so the two read a time one way (the duplication check).
- `src/lib/data/helpers/run/byte-sink.ts` (new): the join-then-decode of a stream's chunks, used by `ssh.ts`'s `run` and tested directly by the G169 test; its own module so it is a used export rather than a test-only one (the unused-exports compare).
- `src/lib/views/shared/writes/said.ts` (moved from `views/system/workbench/settings/said.ts`) and the importers `views/system/workbench/editors/Editor.svelte`, `FieldControl.svelte`: the days box words a refusal as the Settings row does, and one view may not import another view's folder (the boundaries check), so the wording moved to the shared views.
- `docs/templates.md`: the line of `config/defaults/layout.yml`'s keys gains `command_center`, which `tests/checks/config/config-folder.test.ts` holds to the file.
- `tests/checks/source/keys.test.ts`: the computed-prefix entry of `said` names its new path. `tests/checks/tree/layer-rows.ts`: the state row may import `data/helpers/run/slurm-time`. `tests/checks/tree/allow-duplication.txt`: the entry for the two time readers removed, since they are one function now. `tests/checks/config/config-folder.test.ts`: `command_center` added to the list of layout.yml's keys. None loosens a check.

## Doc text (item 16)

`docs/HELP.md` and `docs/data-map.md` are not written. Each line the change makes false, with the line it should read:

- `docs/HELP.md:562` now "The queue and quota of each cluster `slurm.resource` names, one section each." should read: "The jobs, capacity, disk, Login node sessions, log and files of each cluster `slurm.resource` names, under one heading per cluster: Pending, Running, Finished, Cluster capacity, disk, Login node, Log and Files, each folding, its fold kept in the tab."
- `docs/HELP.md:566` now "In a narrow pane each job takes two lines; its other fields show on hover and in its fold." should read: "In a narrow pane each job, partition, disk and Login node session is a block: its name and id, then its fields on lines of a label and its value; a row's buttons show on hover, focus or selection."
- `docs/HELP.md`, new line after 565: "Finished holds every job of the last `slurm.days` days, newest first. The box on its heading shows the window, and Enter writes it to the open workspace file's `settings:` as Settings does; a value the option refuses is said under the heading."
- `docs/HELP.md`, new line after it: "Files lists the cluster account's home over ssh, one ssh run per listing, read, save or file operation. Go to folder opens another folder of the cluster as a second tree, kept until its x. A file opened from it saves over ssh and is refused when it changed on the cluster since it was read. Delete deletes for good after asking; there is no Trash, undo or Reveal in Finder."
- `docs/HELP.md:104` now "The command center, at the top, lists the dates of the records ... and the nudges to refresh a stale feed." should read: "The command center, at the top, draws Overdue, Needs attention, To fix, At a glance, Deadlines & dates, Refresh live data and Snoozed, each only when it has a line. Needs attention, To fix and At a glance hold the lines `command_center` of `config/defaults/layout.yml` names, in its order: Needs attention the inbox, LinkedIn and the sessions waiting on a permission prompt, To fix the audit's findings of a deposit behind, a reproduction behind and a CV entry left out, At a glance today's events, the repositories and deposits with work not pushed and an overloaded venue. Deadlines & dates lists the dates of the records while they lie within the Deadlines window of the filter line, and a project's deadline until its stage carries `deadline_met`."
- `docs/HELP.md:102` (the lanes line): add at its end: "A project at a stage no lane takes is a finding of the Audit, not a row of Focus."
- `docs/HELP.md`, Collection views, new line after 385: "A collection whose schema has a status field draws one folding strip per status, in the order of the field's options, each with its count, a status no option names after them and "No status" last."
- `docs/HELP.md`, Sessions, new line after 235: "A live session waits on you only while it shows a permission prompt; one that finished its turn does not."
- `docs/HELP.md`, Settings, new line after 518: "Each section folds under its group, and each file a group draws from is a box with its description folded under its title; the search matches the description too."
- `docs/HELP.md:530` now "The views and documents by group, each with its key." stays true; no change.
- `docs/data-map.md:66` "`.oculus/config.yml` may set these 153 keys." should read "154 keys", and the block gains after line 89: "`command_center:           # the lines of the Focus command center's Needs attention, To fix and At a glance, in order (whole)`".
- `docs/data-map.md:203` "Oculus reads ninety keys from the primary hub's file alone: ..., `docs`, `counts`, ..." should read "ninety-one keys", with `command_center` after `counts` in the list.

Guarded entries whose tests the step writes or changes, and the titles:

- G169, `tests/routes/machine/hpc-files.test.ts`, describe 'the Live HPC Files route': 'refuses a request without the token and runs no ssh (G1, G169)'; 'refuses a cluster not in slurm.resource and runs no ssh (G169)'; 'passes the name %j to the remote command as one quoted word after -- (G7, G169)', each of `a b`, `it's`, `-rf`, `$(x)`, `` `x` ``, `*` and a name holding a newline; 'lists a folder in one run and reads its NUL-separated names as they are (G169)'; 'reads a file in one run as its bytes, a character split across two chunks whole (G169)'; 'writes in one run with the text on the input stream, and refuses a changed file (G169)'; 'makes, renames, copies, deletes and uploads in one run each (G169)'. Describe "a cluster row's menu": 'holds no Trash, undo or Reveal in Finder, and deletes for good (G169)'; 'asks first, naming the file and saying it cannot be undone (G169)'. G169's Test line should name this file and these titles.
- G1: add "the Live HPC Files route: `tests/routes/machine/hpc-files.test.ts`, 'refuses a request without the token and runs no ssh (G1, G169)'".
- G7: add "the Live HPC Files section: `tests/routes/machine/hpc-files.test.ts`, 'passes the name %j to the remote command as one quoted word after -- (G7, G169)', every row".
- G28: add "a cluster file: `tests/state/sessions/source/source-cluster.test.ts`, 'keeps the unsaved text of a cluster file whose save the cluster refuses as changed (G28)' and 'says why a restored cluster tab cannot reach its cluster, and keeps its unsaved text (G28)'".
- G2: no test changed; the Files view's own refusal tests pass unchanged in the related run.

## Judgment calls the brief left open

1. The cluster root is `:hpc:<cluster>:<folder>` with the folder `encodeURIComponent`-ed (`address.ts` `clusterRoot`, `clusterOfRoot`), since a root key may hold no `/` (a draft's file splits at the first `/`); a root that does not decode reads as no cluster root.
2. A save writes through `tee` to a neighbour `<name>.oculus-save` and then `mv -f` over the file, after a `sha256sum` check against the hash read; a changed hash exits 73 and the route answers `changed` (409). A new name that exists exits 74 and is refused `exists`. No history copy.
3. Open in Integrated Terminal on a cluster row starts an oculus terminal in the first workspace folder and types the ssh line the route answers (`ssh -t <sshArgs> "cd -- '<folder>' && exec \"${SHELL:-/bin/sh}\" -l"`). It logs in with the account's key, as every Live HPC ssh does (`BatchMode=yes`).
4. A drop from the Mac uploads through the route's `upload` op, one run per file, refused `exists` first and then asked to replace, as the Files view asks.
5. Every Live HPC section that draws a list (Pending, Running, Finished, Login node) draws it through one partial, `jobs/Shown.svelte`: empty words, blocks below 40em, the table above. A block's line is a `block-line` span, a class of its own, since `.line` is a class of three ui primitives (the boundaries check).
6. The Files section is drawn for a cluster with a host (`data.host !== ''`), since a cluster with no host has no ssh to run.
7. `parse.ts` and `prewarm.ts` moved into `server/machine/hpc/poll/`, since `server/machine/hpc` held ten items and the new `files/` folder is the eleventh.
8. The days box's helper `one-option.ts` sits in `state/system/config/editors/` beside `numberValue` it calls, since `state/system/config` holds ten items.
9. `command_center` is a key of the primary hub's settings, as `counts` is (`hub-keys.ts`, not in `OWN_HUB_KEYS`).
10. The held Live HPC state keeps per-cluster section folds as `folds["<cluster>/<section>"]` and the Go to folder places as `places[<cluster>]`; `sinfo` keeps its key.

## Host- and user-visible changes, before and after

- Live HPC, a narrow pane: before, each job one two-line row under one cluster strip; after, labelled blocks under Pending, Running and Finished, as the brief's sketch; capacity, disk, Login node and Log as blocks too.
- Live HPC, Finished: before, the newest 40 jobs under "Recent"; after, every job of the `slurm.days` window, the heading's count the real count, a box "last [n] days" on the heading.
- Live HPC, a cluster: before, one strip over capacity, queue, recent jobs, quota, Login node and a log; after, the cluster's name as a folding heading, under it Pending, Running, Finished, Cluster capacity, disk, Login node, Log, Files, each folding.
- Live HPC, Files: before, none; after, a section listing the cluster's home with "Go to folder" and a refresh button on its heading; Delete asks "Delete <name> for good?" with "This cannot be undone."; a failed run says "The cluster did not answer: <the remote's words>".
- Live HPC, finished outcome: before, a state word and an Exit column; after, one outcome word in its colour with "exit code n" and "signal n".
- Live HPC and Debug, a section head's buttons: before, drawn always on Debug's Watch and Breakpoints heads; after, on hover, focus or selection, no width otherwise.
- Editor: a file of a cluster opens in its own tab, saves over ssh, refuses a save over a file changed on the cluster, and a restored tab whose cluster is unreachable says so and keeps its text.
- Settings: before, a section title as a sub-heading and a file as a line with its description; after, a section as a folding strip, a file as a box with its description folded under its title.
- Collection views: before, a title row and one grid; after, no title row, one folding strip per status with its count, "No status" last.
- Views catalogue: before, group heads and sub-titles over cards; after, thin headings and one explorer row per view.
- Recover's Log: before, a plain heading; after, the shared sub-heading.
- Focus's command center: before, Needs attention holding inbox, LinkedIn, venues, manifests behind, unplaced projects, repositories, deposits, sessions needing input and today's events; after, Needs attention (inbox, LinkedIn, sessions on a permission prompt), To fix (deposits behind, reproductions behind, CV entries left out), At a glance (today's events, repositories, deposits, venues), between Overdue and Deadlines & dates.
- Sessions: before, a session that finished its turn counted as waiting; after, only a session on a permission prompt.
- A project no lane takes: before, a Focus row; after, an audit finding of kind `manifest` on the project.
- Host: a new POST route `/api/hpc/files` runs ssh commands on a cluster of `slurm.resource`, and only with the page's write token.

## Wrong or impossible in the brief, with evidence

1. Item 8 (Apps): `.state` already stands under `.top`. `src/lib/ui/controls/RowButton.svelte:41-43` draws the button `display: flex; flex-direction: column;`, and `Apps.svelte:149-156` puts `.top` and `.state` inside it, so the state is on its own line under the name today. Nothing was changed; the look at landing confirms it.
2. The days-box case "with a hub's `config.yml` setting `slurm.days: 30`: the box shows 30 and writes the hub's file": `slurm.days` is no hub key (`src/lib/data/shapes/hub-keys.ts:111-115` lists `slurm.resource`, `slurm.cluster_folder`, `slurm.unsent`, `slurm.log_dirs`, `slurm.scratch_roots` only), and a hub file setting another key is the finding `hub_key_unknown` (`src/lib/data/sources/config/merge/hub-layer.ts:481`). The value in force comes from oculus's defaults or the workspace file, so the box writes the workspace file's `settings:`, as the Settings row of `slurm.days` does.
3. Item 14, "a hub's `.oculus/config.yml` or the workspace file overrides the key `command_center` whole, as `counts` is overridden": `counts` is a hub key, and a hub key in a workspace file is refused with "is a key of the hub's settings file, .oculus/config.yml, which a workspace file does not set; it is not applied" (`src/lib/data/sources/config/merge/workspace-layer.ts:298-304`, `config/text/findings.yml:160`). `command_center` follows `counts`: the primary hub's file overrides it whole; a workspace file setting it gets that finding.
4. Disclosed breach of the spec's edit rule: in an earlier round of this step one edit to `src/lib/views/system/workbench/Catalogue.svelte` was made with `sed -i`. The file was rewritten whole afterwards through Edit and Write, and it passes prettier, eslint and the checks.
5. Not verified: whether the cluster roots reach other parts of the page that take any open file (a language server for a cluster file's language, the Problems view). No run exercised them; the look at landing should open a `.py` file from the Files section.
