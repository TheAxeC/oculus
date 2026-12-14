# Brief check of O214 (`.scratch/migration/agents/briefs/O214.md`), read on main at 60209926b

These come first because they change how the brief can be used:
- The brief cites rulings 850, 851, 853 and 854 and the approval of the part A screen list "on main at 60209926b", but none of them is in that commit. `git diff .scratch/migration/plan.md` shows all of them as uncommitted additions in the working copy: `+- Open item 850 ...` through `+- Open item 854 ...`, `+  - Screen list approved by Axel 2026-12-14 ...`, and the rewritten step line. The brief itself is untracked: `git status --short` gives `?? .scratch/migration/agents/briefs/O214.md`. A worktree made at 60209926b would hold neither the rulings nor the brief.
- No open item 852 exists anywhere. `grep -n "852" .scratch/migration/plan.md .scratch/migration/orchestrator-state.md` finds only Z852 and P852, which are unrelated. The brief correctly cites no 852.
- plan.md has no Goal section. `grep -n "^## " .scratch/migration/plan.md` prints only "Steps, in execution order", "Could run in parallel", "Rulings", "Agents" and "Blocked, and by what". For checks 5 and (a) to (c) I used the goal as the task states it.

## 1. Names

Command: `grep -rn --exclude=local.yml -e <name> src tests config docs README.md`, run for stashTagGroups, commitRefused, mirror_commit, nothingStaged, commit_nothing_staged, show_slices, show_title, deposits.busy, deposits.cancel, deposits.done, deposits.list, pushTags and MIRROR_REFUSED. These hits fall outside "Paths this step writes", or are inside it but in a sentence the brief never names:

- `src/lib/views/shared/changes/refs/stash-tag.ts:1-8`. The head comment says "the Deposits view's without Push Tags". At :22, `stashTagGroups(sends = true)` has `Deposits.svelte:204` (`stashTagGroups(false)`) as its only `false` caller. D1 makes the sentence false and the parameter dead. The file is not in the write list.
- `src/lib/views/shared/changes/graph/GraphActions.svelte:1-7, 37, 46, 92, 102` and `Graph.svelte:10-11, 130, 385`. These draw the Graph head's Push and Publish Branch disabled under `commitRefused`. D2 makes them pressable through the deposit route, so the code and the head comments of both files change. Neither file is in the write list, and D2 cannot be built without them.
- `CommitRow.svelte:23` and `Worktrees.svelte:17` (Cherry Pick and the merge back drawn disabled): still true while agreed difference 9 stands.
- `src/lib/server/git/deposit/mirror-root.ts:5-9`: "Every deposit commit is made by the Deposits view's Commit and sent by its Push". D1 adds a deposit `pushTags` and B3/B4 add Sync and amend through the deposit route, so the sentence becomes incomplete. Not in the write list.
- `config/text/views/boards/deposits.yml:36`, `deposits.mirror_commit`: "A deposit commits with the commit box above and pushes with Push in its row's menu, after which its checks run again". E takes Push out of the row menu, so this is false. The file is in the write list, but the brief never names this key.
- `config/text/views/boards/deposits.yml:73`, `deposits.show_title`: "... and the slices and facets of the project boards". Part A makes it false. A only names keys "only they used", and Show's own title is not one of them.
- `config/text/views/boards/deposits.yml:17`, `commit_nothing_staged`, read only by `DepositRepo.svelte:120`. It becomes an orphan under B, together with the `nothingStaged` field of `CommitWay` (`CommitBox.svelte:58, 97, 160`). Both files are in the write list; the brief does not say the key and the field are removed.
- `docs/HELP.md:150`: "grouped by hub" (false after D3) and "narrows them by Needs attention, the slices and the facets of the project boards" (false after A). The brief has the builder rewrite these. That collides with spec.md:74 (see check 4).
- `tests/routes/git/deposit.test.ts` is G6's deposit-route test (guarded.md:23: "deposit push: `tests/routes/git/deposit.test.ts` ..."). Decision 3 adds `pushTags` to the deposit `CONFIRMED`, which G6 makes a unit with its own test. The file is not in the write list.
- `src/lib/state/sources/repositories/diff/subject.ts`: its `deposit` subject opens one path. D4's "Open Changes" on a group opens the diff pane over every path of the group. Not in the write list.
- `FilterBar.svelte:1-4` and `SliceLine.svelte:1-4` head comments list their callers "through the shared board bar". These are incomplete once Deposits draws BoardBar, though not false. Not in the write list.
- `src/lib/state/boards/board/filter-menu.ts:421-428`, `shownWords`: line 2 says "16 projects", where screen list (4) says "how many of the deposits are shown". See check 8.

## 2. The step line

Command: `grep -n "^- O214 " .scratch/migration/plan.md`, line 1856 of the working copy.
- (A), the bar and a smaller Show: covered by A1, A2 and A3. "The screen list is shown to Axel before /spec" was met (plan.md:1858).
- (B): Stage All then commit behind a counting confirm is B1. Suggest is B2. The Repositories commit list is B3. Sync Changes and Publish Branch with no remote are B4. "Every other part of the box as in Repositories" is B's opening line. B5 (the checks run again) is in no part of the line and comes from existing behaviour.
- (C): covered by C1 and C2. C1 goes past the line ("after a deposit's Commit") to every write the Repositories view also has. The widening rests on (D) / ruling 853.
- (D): covered by D's opening paragraph and D1 to D5.
- (E): covered by E1, E2 and E3. E3 (Close and Reopen) comes from "the Repositories row's items".
- No part of the line is left without a requirement.

## 3. Premises

Commands: `wc -l src/lib/views/boards/deposits/*`, `wc -l src/lib/views/sources/repositories/*.svelte`, `sed -n`/Read of each cited file, `grep -n` of each cited line.
- Holds: every line count; Projects.svelte:366-370; `LINE_FACETS` at filter-menu.ts:81; deposit-show.svelte.ts:183 and its head comment 10-18; Deposits.svelte:355 (`bar={view.project === '' ? undefined : bar}`); DepositRepo.svelte:120; CommitBox.svelte 129, 160, 319, 357-361 and 55-61; deposits.yml:17; stage.ts:3-7 and 16-17; commit.ts:30; Deposits.svelte:160; repositories.svelte.ts:391; changes.yml:97 (`done: Done.`); DepositList.svelte:104; RepoList.svelte:201-204; view-menu.ts:1-7 and 44-47; ACTIONS at 76-92; the guarded entries at lines 22, 104, 243, 467, 475, 479, 487 and 491; `ls docs/adr` gives "No such file or directory".
- Off: `CONFIRMED` is at deposit-routes.ts:115-123, not 113-121 (`grep -n "export const CONFIRMED" ...` gives 115).
- Off: in RepoList.svelte the row controls are described at lines 7-21 and the right-click menu at 46-53, not "6-19 and 41-48". In Deposits.svelte the `...` menu sentence is at lines 40-42, not 39-41.
- Imprecise: "Stage All ... the route's `stage` with every path". The view sends `run('stage', { all: true })` (DepositRepo.svelte:174), and the server stages the files it lists at the moment of the call (`const chosen = ask.all === true ? [...listed] : [...ask.paths]`, stage.ts:194). It does not take a list of paths from the page.
- Off: "Every other deposit action answers a sentence of the catalog". stage.ts:203 and :250 answer `done('')`. The view then shows an empty line, because `answer.output ?? t('deposits.done')` does not replace `''`.
- Incomplete: the list of guarded tests leaves several out. G6's deposit test is `tests/routes/git/deposit.test.ts`. G155's is `tests/server/git/deposit/compare/code-tree.test.ts`. G160 also has `tests/data/sources/config/settings/shown-statuses.test.ts`. G162 also has `tests/state/sources/repositories/changes/limited.test.ts` and `tests/views/shared/changes/untracked-writes.test.ts`. G162's Code line names `change-menu.ts`, which this step writes. (Commands: `sed -n "$((l+1)),$((l+2))p" guarded.md` for each entry, and `ls` of the three folders.)
- Not named: deposits.yml already has `done: Done.` (line 20), beside `git.done`.

## 4. Cases and checks against spec.md

- Brief line 118 ("Every other case of a code step is checked by a run the report quotes") conflicts with spec.md:67 and :69. A case only a page shows is checked by reading, and its proof is the look. That covers the bar's narrowing, the counts on both lines, the chosen row staying drawn, folding at a narrow width, the controls disabled during a write, Close and Reopen, and the menus' items.
- The case "A pane narrower than both lines of the bar: line 1 folds into More, line 2 into '+n'" checks FilterBar.svelte and SliceLine.svelte. This step does not change either file, and neither is in the write list.
- The case "Commit (Amend) ... the git route still refuses `commit` with amend on the mirror root (G30)" checks git-routes.ts and mirror-root.ts. This step does not change either file. G30's test is run, but the place is unchanged.
- The cases contradict each other on a closed chosen row. A3, screen list (7) and the case "A deposit chosen and then filtered out ... stays drawn" say the chosen row is drawn whatever is filtered. E3 and the case "Close Repository on a row" take a row out "as in Repositories", and Repositories.svelte:77-78 says a closed repository "is never the one shown". Nothing says which rule wins when the chosen row is closed.
- What to build A2 asks the builder to rewrite `docs/HELP.md` lines. spec.md:74 says no step rewrites `docs/HELP.md` except the step whose brief is to write it, or "a line Axel ruled into a step's brief". The brief has no ruled Help text; ruling 846 (3) shows what a ruled line looks like.
- spec.md:62 says a step that changes a view is prepared only after Axel's yes on its screen list, covering the view top to bottom. The approved list covers part A only, and brief line 32 says so. Parts B to E change the row, the row menu, the view menu, the commit box, Changes, the Graph head and the message line, and have no screen list. The look (spec.md:63) has nothing to tick for them.
- spec.md:18: Close Repository "kept in the tab's state" adds a key to a saved record under `~/.oculus` (DepositsView, deposit.svelte.ts:72-81, has no `closed` field). The brief does not name the key.
- spec.md:49: `ls src/lib/views/boards/deposits | wc -l`, `ls src/lib/views/shared/changes | wc -l` and `ls src/lib/server/git/deposit | wc -l` each print 10. Brief line 159 allows "a new file beside one of these", which would make 11 and force a folder split that moves files outside the write list. Deposits.svelte is at 459 of 520, and A, D1, E2 and E3 all add to it (a judgment that it will not fit).
- spec.md:32-33 and :91: the brief names no worktree path, no base copy path, and no base output of `utils/unused-exports.sh` to compare against (`grep -n "worktree\|base copy\|\.agents/"` finds only generic mentions).

## 5. Could each pass without the goal being reached?

- Every case: yes. The cases cover A, B1, B2, B4, C1, D1 (in part) and E2/E3. No case covers:
  - Commit and Push, Commit and Sync, or the press of Sync Changes;
  - the Graph head's pressable Push or Publish Branch (D2);
  - Changes drawn as GroupList (D4: selection, the right-click menu, Open Changes, virtual rows);
  - the row's Branch control opening Branches (E1);
  - the shell, Reveal in Finder or Add Command... (E2);
  - the one-section list (D3);
  - the message line being RepoMessage (C2).

  A build could pass every case with all of these missing.
- Case 1 ("Commit is pressable; confirm names 3; Done."): yes. It passes with the commit list absent, and with the line being the Deposits view's own line saying "Done." rather than RepoMessage.
- The Sync Changes case: yes. It checks the label and the count, not that the press runs Pull and then the deposit Push.
- The Publish Branch case: yes. It also builds in a premise that is wrong (see (a), item 1).
- The bar cases: yes. They pass with Mine on by default, or with line 2 saying "projects".
- The row menu case: yes. It passes without the Branch and Sync controls on the row.
- Close/Reopen: yes. Reopen through the view menu passes while the toolbar's Reopen Closed Repositories button and the all-closed empty state are missing.
- The step line's check: the line names none; the brief's verify list is its check.
- Verify 1 to 7: yes. Tests, prettier, eslint, ASCII, diagrams, unused exports and the grep all pass whatever the view looks like.
- What to build items:
  - A1, A2, A3: they could pass without the goal only through the Mine default and the line 2 words (check 6).
  - B1 to B4: yes, B4 through its wrong premise.
  - C2: yes, it has no case and no test.
  - D: yes. D5 is satisfied by however few differences the builder lists, and the look has no screen list for D.
  - E: yes for E1 and E2, which have no case.

## 6. Implied inputs (missing, with the expected result)

- A deposit with a remote and no upstream. This is the state right after Add Remote..., which "pushes nothing" (G161, guarded.md:491). Repositories draws Publish Branch, which pushes with `-u` (`canPublish`, repositories.ts:597-605). The brief covers only "no remote". Expected: Publish Branch, whose yes runs the deposit Push behind its confirm.
- A mirror with no commit. Adopt makes "an empty repository on `main` with no remote" (deposit.ts:405-442), so every new deposit starts this way. Expected:
  - Commit (Amend) blocked with `git.amend_none`, as Repositories does;
  - Set HEAD as Reproduced Commit disabled, as today;
  - Publish to GitHub on a mirror with nothing to push refused in plain words. The brief does not state this.
- A detached HEAD on a mirror. Repo.svelte:275 draws the branch when `git.detached || git.branch !== ''`, but DepositRepo.svelte:256 only when `git.branch !== ''`. Expected:
  - the Branch control and the head row show the first 8 characters of HEAD's commit;
  - Sync and Publish are not drawn;
  - Push is refused (G161).
- Changes not yet answered, failed (`codeLoading`, `codeError`) or with no code folder (`folder` false) when Commit is pressed with nothing staged. Expected: Commit disabled, with the reason as hover words, until Changes has answered with at least one file.
- A deposit with no mirror made. Today its row has no menu (`items = row.made ? remoteMenu(row) : []`, DepositList.svelte:114). Expected, as `repoRowMenu(present=false, ...)` gives it: Close Repository and Close Other Repositories only, plus Create Deposit.
- The chosen row closed by Close Repository (the conflict in check 4). Expected, as Repositories: the closed row is not shown, and the next row is chosen.
- Every row closed, or the one row of a limited tab closed. Expected: Repositories' `all_closed` empty state with Reopen (Repositories.svelte:387-388).
- A fresh tab's Mine only. The boards default it on (Projects.svelte head comment: "Mine only, on by default"). Deposits saves `{ mine: false, ...filter }` (deposit-show.svelte.ts:112), and ruling 843 had Mine unticked when a tab opens. The brief does not say which default holds.
- Line 2's words with nothing narrowing. `shownWords` gives "16 projects" (filter-menu.ts:425-428), while screen list (4) says "how many of the deposits are shown". Expected: unstated.
- A write of the deposit route in flight while the git route is idle, and the other way round. The commit box reads only `repositories.busy(root)` (CommitBox.svelte:124). The deposit's `running` (Deposits.svelte:116) is separate. Expected: every control disabled while either write runs.
- Commit and Push or Commit and Sync where the commit goes through and the Pull or the Push fails. Expected, as Repositories: the commit stays, and the line gives the later step's refusal. The aborted-conflict Pull refusal comes from mirror-root.ts:14-17.
- Commit (Amend) of a commit already pushed, or of the commit `reproduced.commit` names. Pushing after it needs a force, and HELP.md:214 says only a deposit's snapshot is force-pushed. Expected: the Repositories confirm, and the push refused by git in plain words. The reproduction tag would change. Unstated.
- Push Tags. The brief does not say whether it writes `code_availability` the way Push does (`recordPush`, deposit-remote.ts:53-68), or whether it joins `RECHECKED` (deposit-routes.ts:103-112). Expected: unstated.
- The route shapes for Suggest with nothing staged and for amend through the deposit route (a new action or a field). These are wire parameters (spec.md:18). Only `pushTags` is named (Decision 3).
- Reveal in Explorer View on a deposit's Changes file: the code folder's file or the mirror's? Add to .gitignore writes the code folder's `.gitignore`, which changes what the deposit ships. Neither is among "Decisions taken".
- A saved `collapsed` holding `hub:<hub>` ids after D3 makes the list one section. They are harmless leftovers, and no conversion should be written (spec.md:43).

## 7. ADRs

`ls docs/adr` gives "No such file or directory". `find . -path ./node_modules -prune -o -iname "*adr*" -print` prints nothing. `grep -n "standards" .scratch/migration/orchestrator-state.md` gives `standards: [.scratch/migration/agents/spec.md]`. No ADR touches the step.

## 8. Dictated text

- The rule of the step (`grep -n "The rule of this step" O214.md` gives line 9, with the text at line 11). Its heading says "(rulings 849, 850, 851, 853, 854), word for word". `grep -c "No difference is kept, added or decided" plan.md orchestrator-state.md` gives 0 for both, and `grep -c "in every part, except the agreed differences" plan.md` gives 0. The text is the brief's own wording presented as the rulings' words, which is a false attribution. The prose itself holds.
- The agreed differences (line 13, items at lines 17-26). They break spec.md:61, which says a visible part is never put in brackets or named by a file, key or component name:
  - item 3, "(never fetched, ...)";
  - item 4, "(with the flask icon, `reproduced`)";
  - item 6, `reproduced.commit`;
  - item 1, `deposit.shown_statuses`;
  - item 9, "(G30, ruling 829)" and "(item D)".
- The screen list (`grep -n "The screen list Axel approved" O214.md` gives line 28, with the text at line 30). It matches plan.md:1858 exactly: `diff` of the two lines prints nothing. It breaks spec.md:61 with brackets around visible parts: "(deposited, anon, pending, legacy, no deposit, no status)", "(Form to Sessions)" and "(IN REVIEW, IDEAS, PUBLICATIONS, ...)". It is Axel-approved text, so this is noted for the orchestrator, not for the builder to change.
- "Done." (lines 71 and 96) holds: `git.done` is `Done.` at changes.yml:97.
- C2 (line 72), "..., not a line of the Deposits view's own", is close to the 'not X but Y' construction spec.md:21 bans.
- A1 names a component for a visible part ("draws `BoardBar`"), which spec.md:61 bans. The step line does the same.

## (a) The agreed differences against the rulings

1. Publish Branch with no remote (B4, and item 4 through the push split) is presented as "as in Repositories". Repositories draws Publish Branch only when `git.remotes.length > 0` (repositories.ts:597-605), and with no remote `actionButton` gives `'none'` (repositories.ts:667). The visible difference is the step line's own wording. Ruling 850 says only "refuses Commit and greys Suggest while nothing is staged". No ruling of Axel's agrees a Publish Branch button where Repositories has none, and the list does not show it as a difference.
2. Agreed but left out of the list:
   - the head row above the commit box names the project by its short name with the full title on hover (O213 screen list (2), ruling 846). Repositories' head hover is the path (Repo.svelte:270);
   - the tab's count is the rows with a tag, on the tab only (ruling 830; O209 line "(ruling 830)"). Repositories counts changes and puts the count in the rail badge;
   - every push writes url, date and status into project.yml (ruling O209 push split);
   - Publish's confirm names an older reproduced commit (ruling O209 publish confirm);
   - "no message shows a config key or a file path" (O209 line, ruling 826), which limits copying Repositories' messages and hovers (Repositories row `title={root}`, RepoList.svelte:239);
   - the workbench page's Deposit tab opening the view limited to its row (ruling 822, HELP.md:64);
   - Mine unticked when a tab opens (ruling 843), which differs from the boards' default.
3. Listed without a ruling that agrees it:
   - item 9's "Cherry Pick and the merge back of a worktree ... stay drawn disabled". G30 / ruling 829 agree the server refusal, not a visible difference, and the brief's own rule says such a part is "handed back before the build with the run or the reference";
   - item 5's "group head Take All into Code Folder in place of Discard All". O209 (3) names Stage and Take per file only;
   - item 1's "a pick chooses its row with Create Deposit" and "fetches every deposit with a remote". O209 (1) says "lists every project ..." and "fetches every deposit";
   - item 10 as a whole, though it follows from the agreed actions.
4. The sources the brief cites are not the right set. "the rulings of O213 (845, 846, 847)" leaves out 841, 842 and 843 (and 844, since replaced), which O213's line cites and which are the sources of items 3, 4 and 6. It also leaves out the O213 screen list ruling (plan.md "O213 screen list"). 845 is a guarded entry with nothing visible. 822, 823 (2), 828, 830 and O207 are not cited either.
5. O213 screen list (5) placed Set HEAD as Reproduced Commit "right after Push, or after Pull when the deposit has no remote". With both leaving the row menu (E2), the brief does not say where it goes.

## (b) Requirements of the brief that bring in an unagreed difference

- B4, as in (a) 1.
- D4 names the group controls by the Deposits words "Unstage All" and "Stage All" (deposits.yml:75 and :92). Repositories says "Unstage All Changes" and "Stage All Changes" (changes.yml:117 and :106, through `git.unstage_all` and `git.stage_all`, GroupList.svelte:381, :398). The group itself is "Changes" (`deposits.code_group`, deposits.yml:14) against Repositories' "Changed" (`sessions.ch_changed`, changes.yml:125).
- D4's "Add to .gitignore (the code folder's `.gitignore`)" picks a target file that changes what the deposit ships. No ruling agrees this, and it is not in "Decisions taken".
- Decision 1 opens a shell in the mirror and offers Add Command... there, which writes `.oculus/commands.yml` into the mirror. Ruling O207 records Axel asking for "a view like Repositories for the deposits, not working inside the clones by hand", and stage.ts refuses any path whose checkout differs from its index. DepositRepo draws no CommandBar (Repo.svelte:286-290 does), so a command added there is never shown.
- Decision 2 says Clone is "the one part with no deposit counterpart". The apps' source-control rows (RepoList.svelte:346-353, Repositories.svelte:413-421) and Group by Owner (Changes.svelte:11-14) also have none.
- Agreed difference 9, as in (a) 3.

## (c) Differences between the two views that part D does not name

Deposits side first, Repositories side second.

1. Row glyph: `glyph="published"` at DepositList.svelte:128 against `glyph="repositories"` at RepoList.svelte:238. Head glyph: DepositRepo.svelte:254 against Repo.svelte:273.
2. The moving line under a row's name, and the accessible name, while an action runs: none in DepositList, against RepoList.svelte:190-196, 220, 233 and 253-256. The same on the folded section's head: RepoList.svelte:203 and 210-213.
3. A row whose read failed: DepositList.svelte:134-135 always sets `showActions` and `yielding`, and draws no badge for the failed state. RepoList.svelte:249-250 sets them only for a readable row and draws the state's badge at 332-341. Under a chosen deposit: DepositRepo.svelte:260-263 says only "no mirror" or "loading", against Repo.svelte:278-284.
4. Toolbar: Repositories.svelte:345-353 has a Reopen Closed Repositories button in the toolbar, :387-388 an all-closed empty state, and :464-472 the QuickPick. D1 names only the `...` menu item.
5. Reveal refusal line: Repositories.svelte:321-328 and 390-392. E2 adds Reveal in Finder to the deposit row with no such line.
6. Project commands bar: none in DepositRepo, against Repo.svelte:286-290. E2 adds Add Command... without it.
7. Failed fetch line: none in DepositRepo, against Repo.svelte:294-300.
8. Merge, rebase or cherry-pick in progress, with Abort and Continue: none in DepositRepo, against Repo.svelte:301-321.
9. Head branch on a detached HEAD: DepositRepo.svelte:256 against Repo.svelte:275.
10. Graph in tree mode: DepositRepo.svelte:285-309 passes no `mode`, `collapsed` or `onfolder`, so an open commit's files are never drawn as folders. Repo.svelte:362-364 passes all three.
11. Keys over Changes: DepositRepo's TreeView (:268) has no `keymap` or `onkey`, against Repo.svelte:326-327 (`picks.keymap` and `picks.keyed`, including Cmd+Enter opening a change beside the pane). D4 names Cmd and Shift selection only.
12. An empty Changes group: DepositChanges.svelte:78-83 and 159-163 put a sentence row under it. GroupList.svelte:8-9 keeps the empty changed group's row with nothing under it.
13. A file's right-click menu: DepositChange.svelte:63-64 adds the group-level Stage All and Take All. Repositories' changed-file menu (change-menu.ts:1-11) holds the row's own items, Open File (HEAD) and Open File (Index) among them, which D4 does not name.
14. The message line: today the deposit draws its own line (Deposits.svelte:387-403) and RepoMessage (DepositRepo.svelte:370) at once. Repositories draws only RepoMessage (Repo.svelte:399). C2 covers this.

## Declined to judge

- Whether Deposits.svelte will pass 520 lines once A, D1, E2 and E3 are built. That is a prediction, not measured.
- Whether `board(mapped)` gives a board item to every deposit row, which decides whether line 2's total can fall below the number of deposits. I did not read `mapPreset` or the board selector.
- The Zenodo section, DepositZenodo.svelte. It is an agreed difference and I did not compare it.
- The diff pane and merge editor parts under `src/lib/views/sources/repositories/diff/` and `merge/`. Part D does not list them and I did not compare them.
- Whether Repositories' Stage All in an unlimited tab has the same race between the confirm and the stage that `stage` with `all: true` has. I did not read the store's `stageAll`.
- The 18 other O-steps' rulings and the earlier O207 brief beyond the lines quoted above.
- The cited head-comment ranges beyond the lines I quoted.

Usage: a8b40bdd1913468bf, claude-opus-5-5, 290223 tokens, 67 tool uses, 617.6 s

## Closed

- The rulings and the brief not at the base: the preparation commit carries `plan.md` with rulings 849 to 856 and the brief; the brief's tree heading says so.
- Names (1): stash-tag.ts, GraphActions.svelte, Graph.svelte, mirror-root.ts, tests/routes/git/deposit.test.ts, diff/subject.ts, FilterBar.svelte, SliceLine.svelte and filter-menu.ts are in "Paths this step writes"; D 1, D 2, D 4, D 6 and A 2 name their change; `deposits.mirror_commit`, `deposits.show_title`, `commit_nothing_staged` and `nothingStaged` are named in A 3, B 5 and "Guarded entries and words".
- Premises (3): CONFIRMED at 115-123, RepoList 7-21 and 46-53, Deposits 40-42, the Stage All call shape, `done('')`, the full guarded tests and `deposits.yml:20` corrected or added under "What is on the tree".
- Cases (4): page-only cases are checked by reading and the look; the fold case and the git route clause are gone; the closed chosen row rule is E 3 (a closed row is not drawn, the first row left is shown); `docs/HELP.md` is no longer written, its false sentences named in the report for Axel; the screen list for parts B to E was approved by Axel (ruling 856) and is in the brief word for word; the saved `closed` key is decision 4; the folder limit is met by new folders, each move named; the worktree, base copy and unused-exports base are named.
- The question (5): cases added for Commit and Push, amend, Push Tags, the Graph head's Push, Changes as GroupList, the menus, Close and Reopen, the message line, Mine's default and line 2's words.
- Implied inputs (6): remote with no upstream (B 4), mirror with no commit (B 3, E 2), detached HEAD (B 4, D 5), Changes not answered (B 1), no mirror made (E 2), closed chosen row and all closed (E 3), Mine default (A 1), line 2 words (A 2), writes of either route (B 7), a later step failing (B 3), Push Tags' writes (D 1), route shapes (decisions 2 and 3), Reveal and Add to .gitignore targets (D 4, decision 5), old hub section ids (D 3). Amend of a pushed commit follows Repositories: its confirm, then git's refusal in plain words.
- Dictated text (8): the rule's heading no longer claims the rulings' words; the agreed differences are reworded without keys or brackets; C 2's wording and A 1's component name are rewritten.
- (a): Publish Branch follows the Repositories rule, the plan's premise corrected; the agreed list adds the header's name, the tab's count, the push writes, Publish's confirm, no key or path in messages, the workbench Deposit tab and Mine unticked, and cites 822 to 830, 841 to 847 and the O213 screen list; Cherry Pick, Take All, Fetch All and Clone, the apps' rows and Group by Owner are covered by ruling 856, items (6), (7) and (9); Set HEAD stands first among the agreed items after the Repositories items.
- (b): D 4 uses the Repositories group words; Add to .gitignore and the commands bar's folder are decisions 5 and 1; Clone, the apps' rows and Group by Owner are agreed difference 14.
- (c) 1 to 14: each is built under E 1, E 2, E 3, D 4, D 5 or C 2.
