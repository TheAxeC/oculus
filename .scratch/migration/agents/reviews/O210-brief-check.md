# Brief check of O210 (`.scratch/migration/agents/briefs/O210.md`), read on main at 2fcdaaaec

I changed nothing. Every command below ran read-only from `/Users/axelfaes/workspace/oculus`.

## Names

Command: `git grep -n 'untracked_changes\|untrackedChanges' -- . ':!config/local.yml'`

- The only hits are under `.scratch/` (the logs `agents/reviews/D31-report.md:128`, `D31-refuter.md:218,220`, `Q88c-brief-check.md:119`, `Z74-inventory.md:1102`, `orchestrator-history.md:746`, and `plan.md:1838,3918,3919`). These are log records. The change makes none of them false in a way that needs an edit. Nothing in `src`, `config` or `docs` uses the key today.

Command: `git grep -n -i 'untracked' -- docs README.md ':!docs/diagrams'`

- `docs/HELP.md:220`: "sorts Staged, Changes and Untracked". This becomes false under `mixed` and `hidden`. It is in the write list, but see Cases and checks, item 2.
- `docs/apps.md:438` lists the `git` payload fields `untracked`, `held` and so on. It stays true, because the server payload is unchanged.

Command: `git grep -n -i 'untracked' -- src/lib config ...`, filtered to hits outside the write list. The hits the change makes false, or the code that has to change, outside "Paths this step writes":

- `src/lib/views/shared/sessions/sections/changes/ChangesSection.svelte:15` (head comment: "on an untracked row its file beside the pane") and `:84` (`if (group === 'untracked') repositories.openChangeBeside(...)`). Cmd+Enter on a U row of Changes under `mixed` goes to `openChange(workspace, 'changed', ...)`, which opens a diff of a file that has none.
- `src/lib/views/sources/repositories/repo/Repo.svelte:189` (`openSide`, the same routing by group) and `:166` (`repositoryKeyRows`, the keyboard rows, which must match the drawn rows).
- `src/lib/views/sources/repositories/Repositories.svelte:243-244,260` (`ownerFoldIds` and `prunedCollapsed` callers) and `:423` (`git={held}`). B requires the folds to be read against the shown state. These callers are where that happens.
- `src/lib/views/sources/repositories/RepoList.svelte:217` (`listedCount(git, folderOf(root))`, the count on each repository's row). Under `hidden` it keeps counting new files unless it reads the shown state. That breaks screen list item 6 ("uncounted").
- `src/lib/views/shared/sessions/sections/changes/ChangesRepository.svelte:62` (`changeCount(readable)`, the session section's badge).
- `src/lib/views/shared/sessions/sections/changes/changes-folds.ts:98` (`changeGroupRows(git, ...)`, the session section's keyboard rows).
- `src/lib/views/boards/deposits/deposit-rows.ts:90` (`repositoryKeyRows(git, ...)`). This must stay on the raw state. If the shown-state function were applied inside `changeGroups`, `changeGroupRows` or `repositoryKeyRows`, it would change the Deposits view, which the ruling forbids.
- `src/lib/views/sources/repositories/diff/diff-read.ts:170` and `groupPaths` (`repositories.ts:134`). These decide what Open Changes on the Changes head shows under `mixed`. See Implied inputs.

Catalog words, command `grep -rn -i 'untracked' config/text`:

- `config/text/views/sessions/changes.yml:82`, `git.discard_all_detail`: "Untracked files are kept." This becomes false for a Discard All under `mixed` that also trashes new files. It is inside `config/text/`, but the brief does not name it.
- `:130` `ch_untracked: Untracked` and `:81`/`:96` `discard_all_untracked`/`stage_all_untracked` stay, since they are used under `separate`.

Guarded entries, command `grep -n ... .scratch/migration/agents/guarded.md`:

- G104 (`guarded.md:363`): "A Staged or Changes row's menu offers Open File (HEAD) and Open File (Index)". Its test is `tests/views/sources/repositories/open-version.test.ts`, row `'an Untracked row offers neither'` at `:33`.
- C requires a U row in Changes to hold the Untracked menu. That makes G104's sentence false for that row. Rewording an entry is Axel's call, and the brief does not raise it.

Steps in flight that write the same paths. The brief claims O209's worktree "changes no other file this step writes". That claim is false. Command: `git -C .agents/worktrees/migration-O209 status --short`. Overlapping paths:

- `src/lib/data/sources/config/settings/files.ts`, `reader.ts`, `problems.ts`, `hub-rows.ts`
- `src/lib/state/workbench/rail-badges/rail-badges.svelte.ts`
- `docs/templates.md`, `docs/diagrams/*`
- `config/text/findings.yml`, `config/text/server.yml`
- `src/lib/views/shared/sessions/sections/changes/ChangesSection.svelte`, `src/lib/views/sources/repositories/Repositories.svelte`, `diff-read.ts`
- two new files, `src/lib/views/shared/changes/groups/GroupFolder.svelte` and `ListTreeToggle.svelte`

O211's brief (`.scratch/migration/agents/briefs/O211.md`, in the working tree; plan line: "may run beside it") also writes:

- `config/defaults/behavior.yml`, `config/options/behavior.yml`
- `src/lib/data/sources/config/settings/files.ts`, `problems.ts`, `src/lib/data/sources/config.ts`
- `config/text/`, `docs/HELP.md`, `docs/templates.md`, `docs/diagrams/`, `docs/palette.md`

The O210 brief does not mention O211.

## The step line

Command: `grep -n '^- O210 ' .scratch/migration/plan.md` gives line 1838. Each part of the line, mapped to "What to build":

- A setting for how the Repositories view and each view that draws its change groups lists untracked files: A, B and F (the session section).
- Three values, `mixed` the default, with U rows and one Stage over a folder or project row: A, B, C.
- `separate` is today's group and `hidden` lists nothing: B and F.
- Every reader follows the setting: B.
  - The counts: B. Stage All: D. Discard: C and D. The commit box's nothing-staged rule: E. A limited tab: B and D.
  - "The stashes" is answered by the corrected premise and decision 4. That matches the plan's Step 0 sub-bullet (`git diff .scratch/migration/plan.md`, the line added under O210).
- The key's name and place, under Git in the Settings view: A.
- Screen list items:
  - (1) Staged as today: no explicit requirement. B leaves `staged` untouched, so it is implied.
  - (2): B (`mixed`) and C (the letter U).
  - (3): B.
  - (4): C and D.
  - (5): C and D.
  - (6): B and F.
  - (7): A.
- The Deposits view unchanged: B's exception and decision 2.

Every part has a requirement. Item (1) is carried only by what B leaves unchanged.

## Premises

- **behavior.yml block.** `sed -n 540,560p config/defaults/behavior.yml` plus `grep -n` of the three keys:
  - The block is at `:553-556`, as stated.
  - The comment is three lines, `:550-552`, one per key. The brief says "the comment above it (`:552`)". The write range `:552-556` leaves out `:550-551`. This is minor.
- **options.yml rows.** `config/options/behavior.yml:1278,1285,1293`, section Git: holds. A help text for each value inside one `help:` string has a precedent (`editor.autosave`, `editor.word_wrap`).
- **parse.ts and ChangeRow.**
  - `statusCollector` is at `parse.ts:311-352` and `UNTRACKED = '?'` is at `:267`: holds.
  - The cap of 200 is `MAX_ENTRIES` at `src/lib/server/core/git/state.ts:59`.
  - `{entry.status}` is at `ChangeRow.svelte:258`: holds.
- **Reader grep.** The grep reproduces exactly the list the brief gives, and every line reference holds within one or two lines.
  - The grep by construction misses readers that reach the lists through a function or a group id. These are listed under Names: `RepoList.svelte:217`, `ChangesRepository.svelte:62`, `changes-folds.ts:98`, `Repo.svelte:166,189`, `Repositories.svelte:243-260`, `ChangesSection.svelte:84`, `repositories.svelte.ts:459,649`, `diff-read.ts:170`.
  - So "the readers of the untracked list" is incomplete.
- **`grep -rln GroupList src/lib`.** Besides the three Changes views, it also hits `deck.ts`, `arrange.ts` and `arrange.svelte.ts`, which use an unrelated `GroupList`. The brief's claim about the views that draw the change groups holds.
- **Server writes.**
  - `stageAll` is at `git-index.ts:118-165` and `trashUntracked` at `:500-560`, which refuses a path git does not list as untracked: holds.
  - `stageAll(..., 'untracked')` answers `server.git.nothing_untracked` as a failure when no untracked path exists (`:155-157`).
  - Client writes are refused while the root is busy (`repositories.svelte.ts:352`).
- **Stash menu.** `stash-tag.ts:22-33` holds: three fixed items, no state read.
- **Setting reader.**
  - `fileIconAtArrow` is at `files.ts:147-157` and `settingReader` at `reader.ts:206`: holds.
  - `Tree.svelte:128` reads the reader through the re-export at `tree-rows.ts:14`.
  - A wrong choice produces the finding text "one of {0}" (`config/text/findings.yml:327`).
- **HELP.md.** `:220` holds. HELP.md has no Git section: `grep -n '^##' docs/HELP.md` gives "### Repositories" at `:207` and "### Sessions" at `:222`, and `:205` is a Files bullet.
- **templates.md.** The premise behind G is false. `grep -n "worktrees_dir" docs/templates.md` prints nothing, and `grep -n 'git' docs/templates.md` shows no `git.*` key anywhere. So "shows the new key where it shows the other `git.*` keys" names a place that does not exist.
- **O209 overlap.** False, as listed under Names. O209's diff touches 11 of the files in O210's write list or the files O210 needs (`git diff --stat` in the O209 worktree): files.ts +63, rail-badges +13/-? hunks at `:28-31` and `:90-96`, ChangesSection, Repositories.svelte and others.
- **Folder limits.** The brief does not mention these, but they bind its placement. `ls src/lib/state/sources/repositories/ | wc -l` gives 10, and `ls src/lib/data/sources/config/settings | wc -l` gives 10. spec.md:49 allows at most ten items, so a new file in either folder breaks it. B's "a pure function in `src/lib/state/sources/repositories/`" and A's "a reader ... in `src/lib/data/sources/config/settings/`" must go into an existing file or a subfolder. The brief does not say so.
- **Base copy.** The brief names none, and no unused-exports baseline. spec.md:33 ("The brief names a base copy") and spec.md:91 ("compare its lines with the base's, which the brief names") both require one. O209's brief has it at line 12.

## Cases and checks

1. **H contradicts spec.md:60.** spec.md:60 says: "A test exists only as the test of one entry of `agents/guarded.md` ... A builder writes no other test. A step that needs a new entry stops and asks Axel for it, and writes no test until he has ruled."
   - H justifies its tests with "The rules file's test rule calls for a test of behaviour whose failure costs something". spec.md does not say that.
   - Entries that cover parts of H: G13 (`guarded.md:258-260`, "one case per setting reader" in `settings.test.ts`) covers A's reader test. G33 (`:89-91`) covers `limited.ts`'s paths.
   - No entry covers B's function, C and D's routing, or the commit box's plan under `hidden`. `grep -n 'change-tree\|owner-rows\|change-menu\|GroupList\|commitStage' guarded.md` gives only G104 for `changeMenu`.
   - The existing tests in `tests/state/sources/repositories/changes/` are named in no entry (`grep -c` of their describe titles in guarded.md gives 0).
2. **G contradicts spec.md:74.** spec.md:74 says: "No step adds to or rewrites `docs/HELP.md` ... except the step whose brief is to write them and a line Axel ruled into a step's brief."
   - The screen list and ruling 832 contain no HELP line.
   - G also requires the templates.md line whose place does not exist (Premises).
3. **ASCII gate.** Verify 1's gate `grep -nP '[^\x00-\x7F]'` contradicts spec.md:105, which says the perl form "replaces the `grep '[^ -~]'` form wherever a brief or a check names it". The perl form allows accented names under `config/`.
4. **Committing.** Verify 2 says "their output is committed in the tree". A builder never commits (spec.md:33).
5. **Names a filter and rules that do not exist.**
   - "each output piped through the filter the rules file names": spec.md names no filter (`grep -n -i filter spec.md` prints nothing).
   - Verify 5's "the standards pages' rules on list items and sentence length": spec.md, the one standards page (`orchestrator-state.md:11`), has no such rules.
6. **Page-only cases.** The cases that only a page shows are not marked as checked at the look:
   - `separate` exactly as today
   - the session's Changes section
   - the Files view's colours
   - the Settings row
   - the Deposits view unchanged
   - the U letter and its hover words

   spec.md:67 and :69 say a builder runs no page and that such a row names the look as its proof. The brief's "Every other case ... is checked by a run the report quotes" asks for runs that cannot be made.
7. **Case "hidden, a repository with only new files: no change group row ... the commit box draws no Commit" is wrong against the tree.**
   - `changeGroups` always draws Changes ("Only Changes is drawn while it holds no entry", `change-tree.ts:216-229`).
   - `actionButton` gives `'none'`, which is "Commit, disabled", or Sync or Publish (`repositories.ts:651-664`).
   - Expected under the tree's rules: the Changes head with count 0 and no rows, and a disabled Commit (or Sync or Publish).
8. **VS Code parity list missing.** spec.md:93 says a brief bringing a view to VS Code's "lists each such thing [oculus does that VS Code does not] before the build". The brief lists none of these under `mixed`: Group by Owner, the limited tab, the cut notice, or the Trash question's folder counts.
9. **Cases that check places the step does not change.** The Deposits case and the Files-view case ask the builder to check places the step leaves alone. Both are justified as regressions of the ruling ("The Deposits view is unchanged"), so they hold.

## The question

The goal is the approved screen list.

- **Step line check** (the look on 8790, spec.md:63). Yes, it could pass without the goal. The brief's verify list is unit tests, grep, prettier, eslint and `npm run check`. All of these pass with GroupList fed the raw state (an Untracked group still drawn), since the unit suite renders no DOM. Only the look ticks items 1 to 7. The brief marks no case as a look case, and has no case for `RepoList`'s count or the session badge under `hidden`.
- **A.** Yes. A reader test passes while no reader is wired to the views. `sh utils/unused-exports.sh` would catch an unused export, but the brief gives no baseline. The Settings row (item 7) is seen only at the look.
- **B.**
  - Yes. A table test of the pure function passes while the readers left off the brief's list keep the raw state: `RepoList.svelte:217`, `ChangesRepository.svelte:62`, `changes-folds.ts:98`, `Repo.svelte:166`, `Repositories.svelte:243-260`. Under `hidden` new files would still be counted, which breaks item 6.
  - B does not say to apply the function after `limitedGit`. In a limited tab whose list was cut, the uncut read (`limited.ts:57-81`, server-shaped lists) would bring the Untracked group back under `mixed`.
- **C.** Yes.
  - A routing test by row passes while a multi-selection (`acted`, `ChangeRow.svelte:99`) spanning a changed and a new file sends every path to one write. `askTrash` would refuse the changed path (`server.git.not_untracked`), or `askDiscardPaths` would run a revert over the new path.
  - The U letter, the opening of the file and the Cmd+Enter routing (`ChangesSection.svelte:84`, `Repo.svelte:189`, outside the write list) are not reached by any test.
- **D.** Yes.
  - A test of which writes the head makes passes while the two `stageAll` calls are made without waiting. The second is then refused while the root is busy (`repositories.svelte.ts:352`), and only one kind is staged.
  - It also passes while `stageAll('untracked')` is called with no new file, which answers `nothing_untracked` as a failure.
  - The 253-file case as a quoted run can drive only the server, not the head's sequence.
  - "Discard All ... trashes every new one": today's untracked discard trashes only the listed 200 or fewer (`GroupList.svelte:210-218`, `entryPaths(git.untracked)`). No case covers more than 200 new files on Discard All.
- **E.** Yes, and this costs something.
  - Under `mixed`, B's shown state sets `held.untracked` to 0 and `held.changes` to the sum. If the commit box reads it, as B says every listed reader does (`CommitBox.svelte:133`, `:180` `commitStage`, `:236`), then `commitStage` gives `changed` as the sum and `untracked` as 0.
  - `stageAndCommit` then runs only `stageAll('changed')`, which is `git add -u -- .` (`git-index.ts:150`). The question would say "Stage all N changes" while the new files are left out of the commit.
  - The only kept test is "the commit box's plan under `hidden`", which does not exercise `mixed`. B and E contradict each other unless the commit box's plan reads the split from the server state. The brief does not say which.
- **F.** Yes, for the same reason as B. RepoList's count and the session badge are unlisted readers.
- **G.**
  - Yes. Verify 3's `grep -rn "git.untracked_changes"` passes as soon as the string appears once in each file, whatever the sentence says.
  - For `docs/templates.md` the place it names does not exist.
  - G is also banned by spec.md:74.
- **H.** A function table test and a routing test can pass while the wiring (B) and the sequencing (D) are wrong, as above.

## Implied inputs

- **Nested repository listed as `dir/` under `mixed`.** Untracked lists use `--untracked-files=all` (`state.ts:298`), so a nested repository shows as one `dir/` entry.
  - Expected: one U row, counted as one new file in a folder row's "both counts" question.
  - Discard trashes the whole folder behind the Trash question, which `trashUntracked` allows ("A collapsed untracked folder (`dir/`) is one item", `git-index.ts:510`). Stage adds it as git does today.
  - Missing from the cases.
- **Multi-selection in Changes under `mixed` holding a changed and a new file.**
  - Expected: Stage stages both. Discard asks one question naming both counts, reverts the changed file and trashes the new one.
  - Missing. A wrong answer reverts or trashes the wrong file.
- **Conflicted file under `mixed`.**
  - Expected: it stays in Merge Changes, and the commit box keeps refusing with `git.commit_unmerged`.
  - Missing. Low cost, but the "Staged as today" check does not reach it.
- **Rename or copy in `unstaged`** (an intent-to-add rename, or `from` set).
  - Expected: sorted by `path`, Discard reverts, and `entryPaths` sends both sides.
  - Missing. Low.
- **Limited tab whose channel list was cut.**
  - Expected under `mixed`: after the uncut read lands, still one Changes list holding both kinds, with no Untracked group.
  - Missing (see B).
- **Session's Changes section.**
  - Expected: the badge count (`ChangesRepository.svelte:62`), the keyboard rows (`changes-folds.ts:98`) and Cmd+Enter on a U row (opens the file beside, `ChangesSection.svelte:84`) all follow the setting.
  - Covered only by one case, "the same groups as the Repositories view". The files are outside the write list.
  - The session's "files it touched" group (`ChangesTouched.svelte`) under `hidden` is not addressed. Whether a new file the session wrote stays listed there is a visible detail nobody has ruled on.
- **Repository row count in the Repositories list** (`RepoList.svelte:217`).
  - Expected under `hidden`: new files uncounted.
  - Missing, and outside the write list.
- **Deposits view keyboard rows** (`deposit-rows.ts:90`).
  - Expected: unchanged, which constrains where the function is applied.
  - Missing as a constraint.
- **Open Changes on the Changes head under `mixed`** (`openGroup('changed')`, `groupPaths` over `unstaged`).
  - Whether new files appear in the diff pane is a visible part the screen list does not name.
  - By spec.md:61 it is a question for Axel, or it must be stated as unchanged.
  - Missing.
- **Stage All in the Changes head under `mixed` with only changed files, or only new files.**
  - Expected: one stage, no `nothing_untracked` failure.
  - Missing.
- **Discard All under `mixed` with more than 200 new files.**
  - Expected: the question's count, and whether all of them or only the listed ones are trashed, both stated.
  - Missing.
- **The setting changed while the view is open.**
  - Expected: rows move between groups at once, with no reload. Folds closed under `untracked:` ids are pruned. Selected `change:untracked:<path>` ids are dropped. Changing back to `separate` loses those folds.
  - Missing. The brief says only "read again ... with no reload".
- **`hidden` with nothing staged and only new files: Suggest.**
  - The server's suggestion reads untracked files (`server.git.nothing_changed`: "Nothing is staged, changed or untracked"). It would describe files the commit will not take.
  - Missing. Low.
- **HELP.md:219** ("with nothing staged there it first stages the folder's changed and new files") becomes false under `hidden`. G does not name it.

## ADRs

None. `ls docs/adr` prints "ls: docs/adr: No such file or directory".

## Dictated text

Brief ASCII: `LC_ALL=C grep -n '[^ -~]' .scratch/migration/agents/briefs/O210.md` prints nothing.

- **Screen list items 1 to 7** (`grep -n '^[1-7]\. ' .scratch/migration/agents/briefs/O210.md`, lines 35-41). These are Axel's ruled words. Compared against `plan.md:1838`, they match word for word except the capitals that open items 3, 6 and 7 ("No", "Under", "The" for "no", "under", "the"). Holds.
- **"The Deposits view is unchanged by it."** (`grep -n 'The Deposits view is unchanged' ...O210.md`, line 43). Plan's words. Holds.
- **Values `mixed`, `separate`, `hidden` and the key `git.untracked_changes`** (`grep -n 'mixed., .separate., .hidden' ...O210.md`, line 47). Ruled. Holds.
- **The letter U** (`grep -n 'letter U' ...O210.md`, lines 36, 56, 152). Ruled.
  - The colour line 152 dictates (`STATUS_TONES['?']`, slate) is a visible part nobody has ruled on.
  - The Files view draws untracked files in the added hue (`decorations.ts:43`), so the two would differ.
  - spec.md:61 says each visible part Axel has not ruled on is its own question. This breaks it unless "as today" counts as the ruling.
- **"Stage All Untracked and Discard All Untracked Changes are not offered"** (`grep -n 'are not offered' ...O210.md`, line 65). These are existing catalog words. Holds.
- **Report first line "Everything in the brief is done"** (`grep -n 'Everything in the brief is done' ...O210.md`, line 176). Holds (spec.md:86).
- **"All matched files use Prettier code style!"** (`grep -n 'All matched files' ...O210.md`, line 158). This is tool output. Holds.
- **"prints one hit in each file"** (`grep -n 'one hit in each file' ...O210.md`, line 162).
  - Holds as wording.
  - It requires the dotted key to appear in the behavior.yml comment, where the other keys are written undotted.
  - It cannot be met in `docs/templates.md` in a place matching G (Premises).
- **The ASCII gate command** (`grep -n "grep -nP" ...O210.md`, line 158). Breaks spec.md:105 ("The ASCII gate").
- **"the filter the rules file names"** (`grep -n 'filter the rules file' ...O210.md`, line 156) and **"the standards pages' rules on list items and sentence length"** (`grep -n 'list items and sentence length' ...O210.md`, line 170). Both name rules that do not exist in the one standards page, spec.md.
- **"their output is committed in the tree"** (`grep -n 'committed in the tree' ...O210.md`, line 161). Breaks spec.md:33 ("Where you work": the builder runs no state-changing git command).
- **Decision 1, "..., rather than a check of the setting in each reader"** (`grep -n 'rather than a check' ...O210.md`, line 127). This is a decision line for the orchestrator, not text the builder writes. Read against spec.md:21 (no 'not X but Y'), it is a contrast construction. A borderline break of spec.md:21 ("Prose").

## Declined to judge

- What VS Code draws under `hidden` and `mixed`: whether the empty Changes group shows, whether Commit is disabled, whether Open Changes includes untracked files, and the colour of the U letter. I read no VS Code source in this run. The VS Code source (`extensions/git`) would settle it.
- Whether the merges with O209 and O211 at landing are simple. That is the orchestrator's judgment by spec.md:101. I listed only the overlapping paths.
- Whether `askTrash` honours `files.confirm_delete`. I did not read `change-menu.ts:184-215`, and no case rests on it.
- The exact line counts after the change against spec.md:48. Today `Repositories.svelte` is 492 lines, close to the 520 limit for a component (`wc -l`). The final count depends on the build.

Usage: a086f987af90e3c99, claude-opus-5-5, 234120 tokens, 68 tool uses, 7m 57s

## Closed

The brief was rewritten after the check, under open item 834's rulings (all five (a)); each finding is closed by the change named.

- Names, the missed readers (`RepoList.svelte:217`, `ChangesRepository.svelte:62`, `changes-folds.ts:98`, `Repo.svelte:166,189`, `Repositories.svelte:243-260,423`, `ChangesSection.svelte:84`, `diff-read.ts:170`, `groupPaths`): listed under "What is on the tree", added to "Paths this step writes", and B says every listed reader reads the shown state.
- Names, the Deposits view's keyboard rows (`deposit-rows.ts:90`): B says the function is never applied inside `changeGroups`, `changeGroupRows` or `repositoryKeyRows`; a Deposits case checks the keyboard rows unchanged.
- Names, `changes.yml:82` (`git.discard_all_detail`): D rewords it by value; `config/text/` is on the path list.
- Names, G104: part I rewords G104 in the words open item 834 (1)(a) rules, and its test gains the row of a new file's row in Changes.
- Premises, HELP.md has no Git section and `:219` becomes false: part H carries the three lines open item 834 (5)(a) rules, word for word, at `:218-220`.
- Premises, `docs/templates.md` shows no `git.*` key: the brief no longer names it.
- Premises, the O209 overlap: corrected, the overlapping files named, and O211's added.
- Premises, the folder limits: B's function goes in `changes/` (3 items) and A's reader in `files.ts`; the size and folder rules are stated under the path list.
- Premises, the base copy: named at the top, with its `unused-exports.txt`; Verify 7 compares with it.
- Cases 1, tests against spec.md:60: part I keeps only the tests of G162 (new, ruled 834 (1)(a)), G104 (reworded, ruled) and G13; every other part is checked by reading and at the look.
- Cases 2, HELP.md against spec.md:74: the lines are now ruled (834 (5)(a)).
- Cases 3, the ASCII gate: Verify 4 is the perl form of spec.md.
- Cases 4, "committed in the tree": Verify 6 says the regenerated files stay in the worktree.
- Cases 5, the filter and the list-item rules: removed.
- Cases 6, the page-only cases: each is marked "look", and the Cases section says how a look case is reported.
- Cases 7, "hidden, only new files": rewritten to the Changes head with count 0 and a disabled Commit, or Sync or Publish.
- Cases 8, the VS Code parity list: the section "Things oculus does beyond VS Code, kept under every value".
- The question, B: the readers listed; B applies the function after `limitedGit`.
- The question, C: a multi-selection case and C's routing of a selection holding both kinds, each kind by its own write.
- The question, D: Stage All sends the two `stageAll` one after the other, each only when the server's split holds that kind; Discard All reads the uncut lists first, so it trashes every new file the question counted, under `separate` too (decision 5).
- The question, E: the commit box's plan and the head's writes read the server's split (decision 3), so `mixed` stages new files.
- Implied inputs: cases added for a nested repository `dir/`, a multi-selection, a conflicted file, a rename, a limited tab whose list was cut, the session's badge and Cmd+Enter, the repository row's count, Stage All with one kind, Discard All above 200, the setting changed while open, and Suggest under `hidden`.
- Implied inputs, Open Changes on the Changes head: ruled 834 (3)(a); D says new files show as whole files added, through `fileDiff` answering an untracked path.
- Implied inputs, Suggest under `hidden`: ruled 834 (4)(a); E says the request carries it and `commitDiff` reads no untracked path.
- Implied inputs, the session's "files it touched" group under `hidden`: decision 6, unchanged, since it lists what the session wrote and no change group.
- Dictated text, the U colour (`STATUS_TONES['?']`): ruled 834 (2)(a); C says the added hue, `scm-added`.
- Dictated text, Decision 1's contrast construction: reworded.
- Dictated text added after the check, held line by line: the G162 sentence and the G104 sentence of part I are open item 834 (1)(a)'s words (`grep -n 'G162, new\|G104, reworded' .scratch/migration/agents/briefs/O210.md`); the three HELP.md lines of part H are open item 834 (5)(a)'s words (`grep -n 'untracked_changes. lists new files\|unless .git.untracked_changes. is hidden\|sorts the change groups' .scratch/migration/agents/briefs/O210.md`); each is a ruled wording, ASCII, one line, and holds against spec.md's prose rules.
