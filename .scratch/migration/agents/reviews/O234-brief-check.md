# Brief check of O234 (`.scratch/migration/agents/briefs/O234.md`), main at 5252db85b, read-only

Sources read: the brief in full; `plan.md` line 3 (goal), line 2017 (O234's step line), line 2018 (Step 0), lines 4229-4245 (Rulings 951, 954, 955, 958, 959, 960, 962, and 961 as now written); `orchestrator-state.md` (open items and closed items, lines 186-210, which in the working tree show open item 961 closed as ruled (c): a third group "To fix"); `agents/spec.md` in full; `agents/guarded.md` at G1, G2, G7; and the tree.

The findings that should be settled before dispatch, most serious first:

1. **The Files section's editor path is missing from the write list, and so is its saved shape.** Item 12 asks for a cluster file opened in the editor, with Save writing over `ssh`. Today the editor reads and saves through other code:
   - `src/lib/data/helpers/files/address.ts` (roots `:oculus`, `:local`);
   - `src/lib/server/files/source/source.ts` (the base-hash `changed` refusal, the history copy, the atomic rename);
   - `src/lib/state/sessions/source/source.svelte.ts` and `draft.ts`;
   - `src/lib/views/sources/file/File.svelte`, which is 517 lines against the 520 limit.
   
   None of these is on the write list. A cluster root in a saved editor tab would be a new key shape in a saved record, and the brief does not name it.
2. **The new route clashes with two guarded rules.** G2 says "A path outside the folders of the workspace is refused", and every cluster path is outside them. G7 says "A value that reaches a command is passed as an argument, never put into a shell string", but item 12 quotes paths into a remote shell string. The brief names no guarded entry for the new route, and spec.md says "A step that needs a new entry stops and asks Axel for it".
3. **Item 12 asks for more operations than ruling 962 names.** The ruling lists "one run per list, read, write, rename and delete". Item 12 asks for "the same rows, menus, keys, drag, rename, delete, new file and editor as the Files view". The Files view's menus also hold Move to Trash, Delete for good, copy and paste, upload, new folder and undo (`src/lib/server/files/fs/ops.ts:2-39`). The brief does not say what each of these does on a cluster. A permanent remote delete with no Trash and no undo is a destructive action, and the brief does not decide its confirmation.
4. **The Live HPC fold state lives outside the write list.** It is `src/lib/state/system/machine/hpc/hpc.ts:193-225` (`HpcViewState { capacity, sinfo, recent, login }`, `parseHpcState`, `toggledHpcState`). Item 3's eight folding sections need new keys there.
5. **The focus_lanes finding cannot be made where the brief puts it.** `vocabFindings(config, fileOf, catalog)` (`sections/vocab.ts:239`) sees only the config: no projects and no words of each hub. It also runs for another hub only when that hub sets a vocab key (`data/index.ts:670-672`). The rule it would replace, `unplaced`, is in `src/lib/state/boards/focus.ts:539`, also outside the write list, and it places a project by lane chips as well as by stage.
6. **The deposit mark does not hold what item 15 says it holds.** `DepositMark = { tag: DepositTag | null; changes: number }` (`model-deposits.ts:70`) has one tag, the first that applies, and no count of commits not pushed. The brief says the mark carries "the commits not pushed". It also does not say whether a `never_fetched` or `reproduction` tag alone draws a line.
7. **"The command center holds two groups" is wrong as written.** The command center today draws Overdue, Needs attention, Deadlines & dates, Refresh live data and Snoozed (`CommandCenterView.svelte:2-5`). Read literally, item 14 removes three of them. The brief does not say where At a glance stands among these groups.
8. **The status strip for entries with no status has no word to use.** The bar has no "No" status slice: it drops entries with no status (`bar.ts:548`, `.filter((one) => one !== '')`). Its only "No" slice is "No funding", which is about funding (`bar.ts:566`). Decision 3 is also an unruled visible part.
9. **The days box and the Settings row would accept different values for one setting.** `slurm.days` has `min: 0` (`config/options/behavior.yml:806`), while decision 1 refuses 0. That file is not on the write list.
10. **The new `layout.yml` key has no name, and its option file is not on the write list.** `config/options/layout.yml` "Every option of defaults/layout.yml described once" is not on the write list, and the brief names neither the key nor its option entry.
11. **Item 7 points the builder at the wrong view.** It calls `Workbenches.svelte` "the Pages view". The Pages view is `src/lib/views/system/workbench/Pages.svelte` (`id: 'pages'`), which is the model the step line names ("as Pages").
12. **The brief carries no before and after lines.** spec.md requires them word for word, and only item 1 has a sketch. That sketch exists only in the brief: `grep -rln 'bttd-lfprobe' .scratch/` gives `.scratch/migration/agents/briefs/O234.md` alone, so what Axel saw for ruling 954 "as sketched" is not recorded in the ledger.

## Names

Commands:
```
git grep -n 'parseHpcState\|HpcViewState' -- src tests
git grep -n 'NarrowRow' -- src tests config docs README.md
git grep -n -E "\bBEFORE\b|\bAFTER\b|attentionRun|laterRows|attentionRows|hasCommandRows|week\.(behind|unplaced)|..." -- src tests docs README.md config/text config/defaults
git grep -n '\bunplaced(\|manifestsBehind\|unplacedRow\|\.unplaced\b\|\.behind\b' -- src tests
git grep -n -i 'needs input\|needing input\|waiting for input\|needs_input\|idle_prompt' -- src tests config docs README.md ':!config/local.yml' ':!config/options/local.yml'
git grep -n -i 'newest 40\|40 finished\|last 40\|NarrowRow\|two-line row\|two lines a row\|narrow pane\|narrow form' -- src tests config docs README.md
git grep -n 'stale_lag_days' -- config src docs
git grep -n 'LOCAL_ROOT' / 'readCapped\|fileBytesUrl\|FS_PATH' -- src
```

Hits outside "Paths this step writes":

- `src/lib/state/system/machine/hpc/hpc.ts:188-225`: the head comment says the pane "keeps ... whether its capacity, finished jobs and Login node groups are open", with keys `capacity`, `sinfo`, `recent`, `login`. Made false: item 3 needs a fold per section (Pending, Running, Finished, Cluster capacity, disk, Login node, Log, Files, and the cluster heading). Must change; not on the list.
- `src/lib/state/boards/focus.ts:533-552`, `unplaced()`: "the board is not showing them". Item 15 moves this rule into a config-check finding, and the data layer cannot import it from the state layer. It is also read by `src/lib/state/boards/focus/filter.ts:638` (on the list). Must change or move; not on the list.
- `config/options/behavior.yml:802-808`, `slurm.days` with `min: 0`. This disagrees with decision 1 (refuse below 1). Made inconsistent; not on the list.
- `config/options/layout.yml` (head: "Every option of defaults/layout.yml described once"). Item 14's new key under the Focus page's entry needs an option entry, and `catalogs.ts:192` reports a key no option describes as a finding. Made false; not on the list.
- `src/lib/data/helpers/files/address.ts:10-22` (the special roots `:oculus` and `:local`), `src/lib/server/files/source/source.ts:1-30`, `src/lib/server/files/source/local-root.ts`, `src/lib/server/files/files.ts`, `src/lib/state/sessions/source/source.svelte.ts`, `src/lib/state/sessions/source/draft.ts`, `src/lib/views/sources/file/File.svelte:101,159` (517 lines). These are the editor's read and save path, which item 12's "opens in the editor through the same transport, its Save writing over ssh" has to reach. Not on the list.
- `src/lib/data/model/machine/model-deposits.ts:60-70` (`DepositMark`). It holds no count of commits not pushed, which item 15 requires. Must change if the line keeps its words; not on the list, and neither is `src/lib/server/git/deposit/compare/checks.ts`, where the mark is computed.
- `src/lib/server/content/audit/rules.ts:147-152` and `src/lib/server/content/audit/projects.ts:236-244`. These are read only, and remain true.
- `docs/HELP.md:566`: "In a narrow pane each job takes two lines; its other fields show on hover and in its fold." Made false. It is not written by rule, and item 16 sends it to the report.
- `docs/HELP.md:104` (the command center's description) and `README.md:38` (the alt text "its command center of deadlines and dates"): still true.
- `config/options/behavior.yml:569`, `focus.stale_lag_days`: "before the audit and the Focus board call the manifest behind". Still true: the project card on the Focus lanes still draws the behind chip (`ProjectCard.svelte:412-414`).
- `src/lib/state/sessions/terminal/session/heading.svelte.ts:7` and `src/lib/state/workbench/navigation/notice-sources.ts:17,76-81`. These treat `idle_prompt` on their own terms, separate from `needsInput`, and remain true.
- `src/lib/views/sessions/session-list/session-list.ts:95-107` and `SessionList.svelte:3`: they say "needs input", and remain true under the new meaning.
- `src/lib/ui/frame/Pane.svelte:9`: remains true.
- `src/lib/views/shared/card/pane-fold.ts`: used as is for the fold state of Settings and the collection view, and true.

Hits inside the list that item 16's comment list leaves out: `src/lib/state/workbench/rail-badges/rail-badges.svelte.ts:354-356`, "the list draws for a live session whose latest hook is a notification", is made false by item 13. Item 16 names rail-badges only "at `depositLines`".

## The step line

Each requirement of "What to build" maps to a part of the step line, `plan.md:2017`:

- (1) maps to item 1. The disk and Log sections' narrow form is in neither the line nor the brief.
- (2) maps to item 2.
- (3) maps to item 3.
- (4) maps to item 4.
- (5) maps to item 5.
- (6) maps to item 6.
- (7) maps to item 7. The line says "as Pages", but the brief points to `Workbenches.svelte`, which is not the Pages view (see Premises).
- (8) maps to item 8.
- (9) maps to item 9.
- (10) maps to item 10.
- (11) maps to item 11.
- (12) maps to item 12.
- "Runs after O229" holds: O229 is booked as landed on 2026-12-18 (`plan.md` line 1990 area).
- Item 959 maps to item 13.
- The docs-ahead defect maps to item 15, first bullet.
- Item 958 maps to item 14.
- The focus_lanes defect maps to item 15, second bullet.
- The deposits defect and 960 map to item 15, third bullet.
- Ruling 962 maps to item 12.

Every part of the line is served. Item 16 serves no part of the line; it is the standing docs rule. Decision 1's refusal below 1 is in no part of the line.

## Premises

The checks rerun, compared with the brief:

- `wc -l` of the hpc files: 122, 241, 194, 224, 132, 111, 256, 242. Matches.
- `Hpc.svelte:28-66`: `NARROW_EM = 40`, `narrow`. Matches.
- `parse.ts:151-152`: `.sort((a, b) => b.end.localeCompare(a.end))` then `.slice(0, 40);`; fields at 139-149. Matches.
- `config/options/behavior.yml:802-808`: `slurm.days`, with the help quoted. Matches, but the same block holds `min: 0`, which the brief does not mention and decision 1 contradicts.
- `TreeSection.svelte:1-10`. Matches.
- **"Workbenches.svelte (the Pages view)": wrong.** `head -12 src/lib/views/system/workbench/Pages.svelte` gives `id: 'pages', label: 'views.pages'`. `Workbenches.svelte` registers `id: 'workbenches'` and draws `<Pane title={t('views.workbenches')}>` at line 206. `Pages.svelte:15-31` is the Pages view: "The pages stand in three folding sections ... (ui/tree/TreeSection.svelte, folded through the pane's state by views/shared/card/pane-fold.ts) ... Each page is one explorer row". Item 7's model and read item 4 should name `Pages.svelte`.
- `TreeActions.svelte:46-50`: `display: var(--actions-display, none)`. Matches. `Watch.svelte:59-68` and `Breakpoints.svelte:242` pass `showActions`. Matches.
- `rooted-tree.svelte.ts:25-36` imports from `$lib/state/sources/fs` and `fs-transport`. Matches; the module file is `fs.svelte.ts`. `fs-transport.ts:347`: `export const FS_PATH = '/api/fs';`. Matches.
- `ssh.ts`: `SSH_PROGRAM` at line 44, `sshArgs` at 61, `run` at 89. Matches. `run` has no input stream and decodes each stdout chunk with `String(part)` (line 102). The brief does not say this.
- `List.svelte:1-27` head comment, including `GroupHead`, `SubHead`, `folded`, `unfold` and `kept`. Matches.
- `Collection.svelte`: 484 lines, `<Pane title={title()} toolbar={tools} {bar}>` at line 416, line 2 of the bar at 38-40. Matches. `Pane.svelte:9` (`titled: false`). Matches.
- `Catalogue.svelte`: 417 lines, `GroupHead` at 256 and 274, `SubHead` at 297. Matches.
- `Apps.svelte:156`: `<span class="state">{appStateWords(row)}</span>`. Matches.
- `RecoverLog.svelte:13`: `<div class="head">{t('recover.log')}</div>`. Matches.
- `command-lines.ts:31-35` (`BEFORE`, `AFTER`) and `CommandCenter.svelte:162-167`. Match.
- **`CommandCenterView.svelte` head, lines 4-12: incomplete in the brief.** Lines 2-5 say "The groups are Overdue, Needs attention, Deadlines & dates, Refresh live data and Snoozed", which the brief does not mention. Item 14's "The command center holds two groups" contradicts this.
- `ticker.ts:162-167`; `behind` and `unplaced` at 580-581 (the brief says 580). Matches.
- `grep -n -i 'command\|attention' config/defaults/layout.yml` prints nothing: layout.yml holds no command-center list. Matches.
- `projects.ts:236-244` holds `audit.msg_docs_ahead`. Matches. The plan line cites 238-247.
- `vocab.ts:53`: `const LANES = 'focus_lanes';`. Matches. **The implied premise fails:** `vocabFindings(config, fileOf, catalog)` (line 239) sees no projects, so the finding item 15 asks for ("naming the stage and the projects") cannot be made there without a new input.
- `rules.ts:147-152` (the lanes' chips). Matches.
- `rail-badges.svelte.ts:548-566` (`depositLines`, `gitWork(byKey(states, row.mirror) ...)`). Matches. `model-deposits.ts:60-70`. Matches, but `DepositMark` is `{ tag, changes }` alone, with no count of commits not pushed, against the brief's "the commits not pushed".
- `stage.ts:145` (`changeCount`). Matches.
- `folds.ts:128-130`: `return row.live && row.hook?.event === 'notification';`. Matches. `hooks.ts:47-48` (`waitsOnReader`). Matches. `heading.svelte.ts:31` is the import of `waitsOnReader`. Matches.
- **Item 11's "the word the bar's No slice already uses": no such slice.** `bar.ts:548` reads `const words = [...countsOf(entries, statusRule).keys()].filter((one) => one !== '');`, and the only "No" slice is `t('collection.no_funding')` (`bar.ts:566`), "No funding". Decision 3 and the case "an entry with no status in the last strip" rest on this missing premise.
- `ls docs/adr` gives "No such file or directory". Matches.
- Folder fill: `src/lib/views/system/machine/hpc`, `src/lib/server/machine/hpc` and `src/lib/views/boards/focus` each hold 10 tracked items (`git ls-files <dir> | ... | sort -u | wc -l`), so any new file goes into a new subfolder. The brief does not say this; spec.md covers it.

## Cases and checks

Inconsistent with the rules file:

- **No before and after lines.** spec.md says "A step that changes what a reader sees lists each change in the open items ... The brief carries the lines word for word". The brief carries none. `grep -n -i 'before and after\|before:' briefs/O234.md` finds only line 189, the Report part. The state file's open items hold none for O234. The following visible parts are never given before and after lines:
  - the Settings strips and file boxes;
  - the collection status strips;
  - the Catalogue rows;
  - the Apps line;
  - the Debug and Recover changes;
  - At a glance and where it stands;
  - the focus_lanes finding's words;
  - the days box refusal words;
  - the Files section's note line;
  - the remote delete confirmation.
  
  Decision 3 (the No strip) is a visible part Axel has not ruled on, which spec.md says is "its own question to him".
- **Tests have no guarded entry.** spec.md: "A test exists only as the test of one entry of `agents/guarded.md` ... A step that needs a new entry stops and asks Axel for it". The cases on quoting a file name with a space or a quote, on one `ssh` run per operation, on the token guard, and on a path leaving the home folder touch G1, G2 and G7. G2 ("A path outside the folders of the workspace is refused") and G7 ("A value that reaches a command is passed as an argument, never put into a shell string") are contradicted by item 12. The brief names no entry, no exception, and no case-run program in place of tests. This is a rule clash to settle before dispatch.
- **Case "The days box given 14 ... the Settings row shows 14".** Read with item 2, the value 0 is refused by the box while the Settings row for the same key accepts it (`min: 0`). The case encodes two rules for one setting.

Cases that ask the builder to check a place the step does not change:

- "the audit's `audit.msg_docs_ahead` finding as today": `projects.ts` is unchanged.
- "the Settings row shows 14": the Settings row's code is unchanged.
- "The Files view's own tree: unchanged (its tests pass unchanged)": `Files.svelte` is unchanged. This one is warranted, since the tree model it uses changes.

## The question

The goal the step serves is the plan's line 3: oculus carries the migrated views as `DESIGN.md` and the rulings say. Here that means a narrow Live HPC that reads like the other explorers, Focus's command center as ruled in 958, 959 and 960, and the headings consistent across views.

Cases:

- **parse.ts with 57 and with 0 finished jobs.** Can pass without the goal: no. Nothing after `parseSacct` cuts the list (`git grep -n 'slice(0'` over hpc gives only `parse.ts:152`).
- **The outcome words.** Yes. The listed states pass while `CANCELLED` with exit `0:15`, an exit such as `1:9`, and states with no catalog word (`NODE_FAIL`, `PREEMPTED`, `DEADLINE`, `BOOT_FAIL`) stay undecided.
- **Time with the fraction; Start unknown.** Yes. A limit of `UNLIMITED` or in day form (`2-00:00:00`) and a job past its limit are untested.
- **39em and 41em.** No, by the look.
- **The days box.** Yes. The case checks the file and the Settings row, not the value the poll uses. With a hub value in force, or with the box writing a scope that something else overrides, Finished does not change. The check should read the `days` the poll uses (`poll.ts:666`).
- **Section order and folds.** No, by the look; but the store holding the folds is outside the write list (`hpc.ts`).
- **Buttons on hover.** No, by the look.
- **Settings strip and search; table of contents.** No.
- **Settings file box.** Yes. The search today does not match a file's description (`search.ts:20-31` `answers` reads row fields only), so the case can pass with the box opened by hand at the look.
- **Collections.** Yes. It passes while a status not among the options, the Funding view's "No funding" card and an empty strip are undecided, and the "No" word has no premise.
- **The Catalogue and Apps looks; Recover by reading.** No.
- **Live HPC Files.** Yes. A unit run against a stand-in `run` proves the count of runs and the text of the quoting, not that the remote shell reads the command as meant. Editor Save over `ssh` cannot pass without the paths named under Names. The look on a live cluster is the only proof, and the brief names none for this item.
- **Sessions.** No.
- **Focus groups.** Yes. It passes with Overdue, Deadlines & dates, Refresh live data and Snoozed removed ("holds two groups"), or with At a glance placed anywhere.
- **Docs ahead: no Focus row.** No.
- **The focus_lanes finding.** Yes. The config check has no projects to name, so a builder can only meet it by widening the check's inputs. The case does not say which hub's projects are checked against which hub's lanes.
- **Deposits.** Yes. `changes: 3` passes, but a deposit both uncommitted and unpushed shows one tag, so "counted as the Deposits view counts it" can hold while the line's words lose the count of commits to push.

The check on the step line ("looked at before landing" for item 7, and the plan's verify at landing): can pass without the goal for every item that has no look named, items 12, 14 and 15 among them.

Each item of "What to build":

- **Items 1 and 3.** Yes, with the folds stored outside the write list.
- **Item 2.** Yes, as above.
- **Items 4 and 5.** Item 5: yes, since search does not reach descriptions.
- **Items 6, 8, 9 and 10.** No.
- **Item 7.** Yes, if built after `Workbenches.svelte` rather than the Pages view.
- **Item 11.** Yes.
- **Item 12.** Yes.
- **Item 13.** No.
- **Item 14.** Yes.
- **Item 15.** Yes, for its second and third bullets.
- **Item 16.** No.

## Implied inputs

Each input below happens in practice or costs something when answered wrong, and is missing from "Cases". Each has the expected result to state.

Live HPC jobs:

- `CANCELLED by n` with exit `0:15`, which scancel produces. Expected: grey "Cancelled, signal 15", or "Cancelled" alone; the brief must say which.
- An exit with both a code and a signal non-zero (`1:9`). Expected: one rule, both shown or the signal first.
- End states with no catalog word (`NODE_FAIL`, `PREEMPTED`, `BOOT_FAIL`, `DEADLINE`, `REVOKED`, `SPECIAL_EXIT`, and an unknown one). Expected: a catalog word each, in red; an unknown state shown as its raw word in red.
- Limit `UNLIMITED` or `NOT_SET`, a limit in day form, and time past the limit. Expected: no fraction when there is no limit; a fraction above 100% shown as is.
- A window of thousands of finished jobs (`slurm.days` up to 3650, option `max: 3650`). Expected: all drawn, with the render cost measured or the list virtualised. The `hpc` channel then carries every job each poll.
- Several clusters: each Finished heading has a box, and all of them write one global `slurm.days`. Expected: changing one changes every cluster's window, said on the box or decided.
- A days box given `7.5`, an empty value, or more than 3650. Expected: each refused with its reason, matching the option's `whole: true` and `max: 3650`.
- A hub's `.oculus/config.yml` or the machine file setting `slurm.days`, which may override the workspace value. Expected: the box writes the scope in force, or says it is overridden.
- The disk and Log sections in a narrow pane. Expected: their narrow form stated.

Live HPC Files over `ssh`:

- File names holding a newline, a leading `-`, `$`, a backtick or `*`. Expected: quoted and passed after `--`; a listing format that survives a newline.
- A non-UTF-8 file, a binary file, or a file of several GB opened in the editor. `run` buffers stdout without limit and decodes it chunk by chunk with `String(part)`, which splits multi-byte characters. Expected: refused as binary, or capped as `readCapped` caps it; decoded from the whole buffer.
- A file changed on the cluster since it was read, then saved. Expected: refused as `changed`, as `source.ts` does by hash.
- Delete with no Trash and no undo. Expected: a confirmation naming the file, and no undo record. This is a destructive action the brief does not decide.
- Copy and paste, new folder, upload by a drop from the desktop, a drag between the local Files tree and the cluster tree, Reveal in Finder, Open in Terminal, git and problem marks, bookmarks and notes. All are "the same menus" but outside the five ruled operations. Expected: each stated as kept (with its `ssh` run), left out, or disabled.
- A write refused because the cluster's home quota is full, which has happened on this cluster. Expected: the note line says the failure and the tree keeps its listing.
- A path leaving the home folder (`..`, an absolute path, a link pointing out of home). Expected: allowed, or refused, as decided.
- When the tree reads the cluster again: there is no watcher on the cluster, and a job writes files. Expected: re-listed on unfold, after each operation, and on a Refresh control.
- An editor tab of a cluster file restored after a restart with the cluster down, or after the cluster is removed from `slurm.resource`. Expected: the tab says the failure and keeps any unsaved text.
- Many folder expansions, each a new `ssh` login (`ControlPath=none`, `ssh.ts:40`), against the cluster's limit on logins. Expected: the cost stated, or listings batched.

Focus:

- A view named in both lists, or twice in one list, and the list key missing. Expected: each a finding of the config check.
- A hub or workspace overriding the lists. Expected: replaced whole, as `counts` is.
- The Focus filter's hidden count, `filter.ts:571-574`, which still subtracts `week.behind` and `week.unplaced`. Expected: rewritten with the two rows gone.
- O232's third group "To fix" (open item 961, now closed in the state file as (c), "O232 runs after O234"). Expected: the shape of O234's lists admits a third list with no change in code.
- A browser tab whose session runs in an oculus terminal: the heading counts it by the server's `waiting`, which a Stop sets (`hooks.ts:42-45`). Expected: the heading stays as it is, and the difference from Focus is stated.
- A deposit tagged `never_fetched` or `reproduction` with no changes. Expected: no line; a reproduction behind is O232's "To fix".
- A deposit both uncommitted and unpushed. Expected: the line still says the commits to push.
- No marks yet at the server's start. Expected: no line until the first run of the checks ends.

Collections:

- A status word not among the options. Expected: its own strip after the options' strips.
- A status with no entry, or all of its entries filtered out by the bar. Expected: strip not drawn.
- The Funding view's "No funding" card. Expected: its strip stated.
- The projects collection (`status.chips` and `status.line`, no `status` field). Expected: one grid, as today.

Settings:

- A search that matches a file's description but no row of its group. Expected: the group and the box stay shown, with the description open.

## ADRs

The folder does not exist: `ls docs/adr` gives "ls: docs/adr: No such file or directory", and `git ls-files | grep -i '/adr/'` prints nothing.

## Dictated text

Each line was found with `grep -n '<text>' .scratch/migration/agents/briefs/O234.md`:

- Line 57, "last [n] days": holds.
- Line 31, "exit code n" and "signal n": holds.
- Lines 36-52, the sketch lines ("Start ~14:20   Reason Priority", "Time 0:00 / 20:00   main-cpu", "1 node, 4 CPU, 0 GPU, 8G   Prio 1203", "Started 11:02", "Time 1:28 / 10:00 (15%)   main-gpu", "Completed", "Ran 16:10   Ended 01:52", "Mem 12G of 32G (38%)   CPU 85%", "Failed, exit code 1"): hold (ASCII, no em dash, no "not X but Y"). The "(-)" marks stand for the fold glyph, which spec.md, What every package obeys, requires from `glyphs.yml`. The ledger does not record whether this is the sketch Axel ruled on ("as sketched", 954).
- Line 85, "Completed", "Cancelled", "Failed, exit code 1", "Out of memory, signal 9", "Timeout": hold.
- Line 86, "Time 1:28 / 10:00 (15%)": holds.
- Lines 58 and 89, the section names "Pending, Running, Finished, Cluster capacity, disk, Login node, Log and Files": holds. "disk" matches the existing catalog word (`config/text/views/system/machine/hpc.yml:37`, `disk: disk`).
- Lines 70 and 72, "Needs attention" and "At a glance": hold.
- Line 68, `row.live && waitsOnReader(row.hook)`: holds.
- Line 145, "the word of the bar's No slice": breaks spec.md, What every package obeys ("A step line, an option and a brief name every part a reader will see in plain words: what is drawn, where and what it says"). It names a word that does not exist (`bar.ts:548`, `:566`).

## Declined to judge

- Whether the sketch in the brief matches what Axel saw when he ruled 954 and 955. It is in no committed or ledger file (`grep -rln 'bttd-lfprobe' .scratch/` gives the brief alone).
- Whether the Focus behind-row condition (`manifestsBehind`, live stages, `focus.stale_lag_days`) and the audit's `msg_docs_ahead` (audit scope, `lag > 0 && when !== ''`) cover the same projects in every hub. Both read `focus.stale_lag_days` (`focus-lanes.ts:111`, `rules.ts:185`); whether their project scopes agree was not run.
- Whether a remote write over `ssh` can keep "A write that edits a file's text re-parses its own result" and the atomic rename of `source.ts`. That is a design call for the orchestrator.

Usage: a3d5a0f30f36bcb42, claude-opus-5-5, 237739 tokens, 81 tool uses, 594 s

## Closed


Closed by changes to the brief, under rulings 961 (c), 965, 966 and 967, before the preparation commit:

1. The editor path: item 12's bullet "The editor" gives a cluster file a root of its own beside `:oculus` and `:local`, Save over `ssh` refused as `changed` by hash, no history copy, a restored tab with its cluster down; `address.ts`, `source/**`, `files.ts`, `source.svelte.ts`, `draft.ts` and `views/sources/file/**` are on the write list, with the 520-line rule for `File.svelte`.
2. The guarded rules: ruling 965 Q1 (b) gives guarded entry G169 (numbered G169 since G77 is taken) and the exceptions in G2 and G7; "What is on the tree" names them, item 12 states G169's three rules, and the Cases name G169, G1, G7, G2 and G28 as the tests.
3. The operations: ruling 965 Q2 (a); item 12's "Operations" and "Left out" bullets list each one, Delete for good with its confirmation naming the file.
4. The fold store: `hpc.ts` is on the write list; item 3 names the folds, their defaults and the old held shape.
5. The focus_lanes finding: item 15 makes it an audit finding of kind `manifest` from the rule `unplaced` holds, with `focus.ts`, `filter.ts:571-574` and `src/lib/server/content/audit/**` on the write list (decision 7).
6. The deposit mark: item 15 adds `ahead` to `DepositMark`, computed in `checks.ts`, both on the write list; the line's words and the `never_fetched` and `reproduction` tags are stated (decision 8).
7. The command center's groups: ruling 965 Q3 (a); item 14 gives the seven groups in order, the four kept as today.
8. The no-status strip: ruling 965 Q4 (a); item 11 heads it "No status" and gives a status outside the options its own strip.
9. The days box: item 2 reads the option entry's `min`, `max` and `whole`, so the box and the Settings row accept the same values (decision 1); `config/options/behavior.yml` stays unchanged.
10. The `layout.yml` key: ruling 967 (a); item 14 dictates `command_center:` with its three lists, and `config/options/layout.yml` is on the write list.
11. Item 7 and read item 5 name `Pages.svelte`.
12. Before and after lines: the brief's section "Visible changes, before and after"; the sketch of item 1 is the one rulings 954 and 955 were given on.

The Names hits: `rail-badges.svelte.ts:354-356`, `focus.ts`, `model-deposits.ts`, `address.ts`, `ssh.ts` and `hpc.ts` join item 16's comment list; `docs/HELP.md:566` is named in item 16's "Doc text". The Premises: the brief now reads on main at 6afa56b33 and states `run`'s missing input stream and its decoding per chunk, the full set of command-center groups and the bar's lack of a "No" slice. The Cases: the days box case checks the poll's value and a hub override; the settings box case matches a description alone (item 5 widens `search.ts`); the case on `msg_docs_ahead` no longer asks about `projects.ts` alone. The Implied inputs: each listed input is now a case or a bullet of items 1, 2, 11, 12, 14 and 15 with its result. The dictated lines added after the check (the outcome words, "No status", "Go to folder", the delete confirmation, the `command_center` block, the before and after lines) are ASCII, carry no em dash or contrast form and hold against `spec.md`.
