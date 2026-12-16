# Step O226 brief check (on main at d9200c006)

This check covers the brief as it now stands: 145 lines (`wc -l .scratch/migration/agents/briefs/O226.md`), six parts in "What to build", Cases C1 to C12, and the deletion of `owner-records.test.ts`. The plan has no "## Goal" section. `grep -n '^## ' plan.md` prints only `## Steps, in execution order`, `## Could run in parallel`, `## Rulings`, `## Agents` and `## Blocked, and by what`. So in section 2, the O226 step line and the ruling "Look flaws" (`plan.md:3847`) stand in for the goal.

## 1. Names

Command: `git grep -n "<name>" -- src tests config docs README.md ':!config/local.yml'`, once for each name. These are the hits outside "Paths this step writes":

- `recordPush`: only `deposit-remote.ts:59, 94, 140`, all in the write list. No hit outside it.
- `nameOf` (deposit.ts): the function is private and called only at `deposit.ts:323`. More than 40 other functions named `nameOf` exist in other modules, and none of them changes. One is already exported: `src/lib/data/helpers/files/paths.ts:37 export function nameOf(path)` (a basename). If the step exports deposit.ts's `nameOf`, two exported functions share that name with different meanings. That is a naming hazard, not a false statement.
- `RepoBody`'s `rows` prop: `DepositRepo.svelte:211` and `Repo.svelte:158, 194` (the `keyRows` function), both in the list. The head comment `RepoBody.svelte:15` ("the rows the caller lists (`rows`, handed the rows the graph draws)") becomes false. That file is in the list.
- `canPublish`: outside the list, `src/lib/views/shared/changes/refs/RepoRow.svelte:46, 193`. This is the Publish Branch button on a repository row, in both the Repositories list and the Deposits list. Its behaviour follows the change. Its comment `RepoRow.svelte:11` ("for a branch with no upstream that can be published") stays true. The brief, item 3 and C5 do not name this place. Inside the list, `repositories.ts:662` (`actionButton`) stays true: its comment at :651-656 says "Publish Branch where the branch can be published".
- `pushWords`: `GraphActions.svelte:15, 86` and `stash-tag.ts:22, 95`, both in the list. `RepoItems.svelte:166-167` builds the same question itself from `git.push_confirm` and `git.push_detail`.
- `feedFiles`, `OwnerSources`: only in `owner-input.ts`. `ownerInput` is imported by `owner-index.svelte.ts:18` and by `tests/views/sources/repositories/owner-records.test.ts:19`, both in the list (the second is deleted).
- `depositKeyRows`: `DepositRepo.svelte:57, 211` and `deposit-rows.ts:26`, both in the list.
- `server.git.publish_no_commit`, `server.deposit.push_no_commit`, `git.push_nothing`: no hit anywhere, so there is no collision. `git.push_none` already exists ("This branch has no upstream, so there is nowhere to push it.", `changes.yml:107`), and the two key names are close.
- `readRemote`, `lastFetch` (part 6): only `checks.ts:194, 206, 207, 404, 445`, in the list.
- `never_fetched`: `model-deposits.ts:64, 90` and `deposit-words.ts:129` stay true. `deposit-rows.test.ts:259` (`hub:never`, a mirror made by `git init` plus `remote add`) stays true. **`tests/server/git/deposit/compare/checks.test.ts:296-316` becomes false.** Those are G156's rows 'never-fetched' and 'never-fetched-empty', whose fixture at `:421-422` reads "A mirror cloned and never fetched" (`git clone`). A clone leaves `refs/remotes/origin/main` and no `FETCH_HEAD`. On a scratch repository, `git clone -q r.git c; ls c/.git/FETCH_HEAD; grep origin c/.git/packed-refs` printed "No such file or directory" and "... refs/remotes/origin/main". Under item 6 that mirror is compared and is no longer `never_fetched`. Line `:512` (`fetched: ... row.repo !== 'unfetched'`) rests on the same fixture.
- `git-remote.ts` `publish`: the brief says no guarded entry names it, which is false. `guarded.md:90`, G33's Code line, names `git-remote.ts`, and its test has a publish row, `tests/server/git/git-ops.test.ts:197` 'publishes a branch to a remote of its own, and refuses one that has an upstream'.
- Docs: `git grep -n -i 'FETCH_HEAD\|never fetched\|Publish Branch\|Group by Owner' -- docs README.md` hits `docs/HELP.md:153` (still true) and `docs/HELP.md:223` (a feed's file under its collection's group). The step makes :223 true.

Findings:
- The `never_fetched` rows of G156 (`checks.test.ts:296-316`, fixture `:421-422`) become false under item 6, and the brief does not name them.
- G33 covers `git-remote.ts`. The brief says no entry does.
- `RepoRow.svelte:193` is a fourth place that offers Publish Branch, and the brief does not name it.
- `RepoBody.svelte:15` must be rewritten.
- Exporting `nameOf` from deposit.ts would make a second exported `nameOf`.

## 2. The step line

The step line is `plan.md:1929`. Each part maps to an item of "What to build":

- (1) "stays the same deposit after its first push: Push writes the repository's name ..., or depositOf keeps the mirror": item 1. Decision 1 picks the first way.
- (2) "never fails the Explorer page when a deposit's state is read again ... rows is not iterable": item 2.
- (3) "Publish Branch on a deposit whose branch has no commit is not offered or answers in a sentence, never git's error": item 3, first and second bullets. "Push with 0 commits says that nothing was sent rather than Done.": item 3, third bullet.
- (4) "feedFiles reads the feeds the hub's list names ... hubs.lists[hub].list.value": item 4. `owner-index.svelte.ts:40` passes `config()?.hubs` as `vocabs`, so `vocabs.lists[hub].list.value` is the same object.
- (5) "keeps enough of its name to be read beside its tag": item 5.
- (6) "the deposit check and the reproduction check read a mirror that a push with -u made ... as fetched ... so such a deposit is compared and its audit finding raised": item 6, C11 and C12.

Every part of the step line maps to an item.

Findings:
- The plan has no "## Goal" section to map against.
- The step line's places are older than the tree: `deposit.ts:318-322` is now 317-323, and `DepositRepo.svelte:201, :207` is now 201, 205, 211. The brief cites the current lines.

## 3. Premises

These were rerun on main at d9200c006.

**Hold:**
- `DepositRepo.svelte` is 283 lines and `RepoBody.svelte` 175 (`wc -l`).
- DepositRepo has `{:else if git === null || shownGit === null}` at :201, `{@const shown = shownGit}` at :205, and `rows=` at :211. RepoBody has `const keyRows = $derived(rows(graphRows))` at :102. `Repo.svelte:194` has `rows={keyRows}`.
- `deposit-rows.ts:26`.
- `deposit.ts:323` (repo), `:520` (`nameOf`), and `:236` (`repo` in `codeFieldsShape`).
- `repositories.ts:592-600` (`canPublish`) and `:685-690` (`pushWords`).
- `GraphActions.svelte:86` and `:88-101`.
- `CommitBox.svelte:273-275` and `:333-337`.
- `deposit.svelte.ts:411` (`OWN_WORDS`, without `push`) and `:480-481`.
- `repositories.svelte.ts:543` (`t('git.done')`).
- `changes.yml:104-106`.
- `owner-input.ts:45-53` and `index.ts:753`.
- `DepositList.svelte:194-229` and `:238-242`.
- `owed-looks.md` lines 661 and 663.
- `guarded.md` G160 at :496-498 and G161 at :500-502.
- `grep -c owner-records.test.ts agents/guarded.md` prints 0.
- `ls docs/adr` prints "No such file or directory".
- Part 6: `checks.ts:402-428`, `:194-200`, `:206-210`, and the quote at `:14-16`.
- The mirror facts: `ls ~/.oculus/deposits/rank-linfoot-estimator/.git/FETCH_HEAD` prints "No such file or directory", and `.git/refs/remotes/origin/main` starts with `8bc05b0`.
- `~/.oculus/deposit-checks.json`, read with python: `research-hub:linfoot-estimator unchecked never_fetched` and `research-hub:bttd-source-eeg behind`, 63 paths, fetched `2026-12-15T13:54:23.969Z`.

**Line ranges a little off:**
- `recordPush` is at 59-72, with its doc comment at 55-58 (brief: 58-72).
- Deposit `push` is at 78-95 (brief: 78-97).
- `depositOf` is at 307-352 (brief: 307-335).
- Git-route `publish` is at 76-105, and 107-119 is `pushTags` (brief: 76-119).
- `hubVocabOf` is at 743-757 (brief: 744-756).
- The feed filter is the `collections` const at `index.ts:193-196`, with the filter on :194 (brief: 192-194).

**Wrong:**
- **"The git route's `publish` ... pushes a branch with no commit the same way."** It does not push. On a scratch repository with no commit, `git rev-parse --abbrev-ref HEAD` printed "fatal: ambiguous argument 'HEAD': unknown revision or path not in the working tree." with exit=128. `git-remote.ts:90-91` (`if (!head.ok) return head;`) returns that git line before the push. The answer is still raw git text, so the fix is still needed, but C6's "git's push is not run" already holds on the unchanged tree. The deposit's `push` does reach the push: `deposit.ts:498-505` `currentBranch` falls back to `symbolic-ref`, which printed `main` on the same repository.
- **"offered in the remote menu of `stash-tag.ts:96-98`."** The offer is at `stash-tag.ts:61-69` (`if (canPublish(held))`). Lines 96-99 handle the press.
- **"Push is asked from ... the status bar (`RepoItems.svelte:165-169`)."** This holds only when the branch is ahead and not behind: `RepoItems.svelte:124` reads `const pushes = $derived(repo.ahead > 0 && repo.behind === 0)`. At 0 ahead the status bar asks Sync (`:171-175`), never Push.
- **The status bar has its own Publish Branch** (`RepoItems.svelte:249-279`, conditions `sync && !detached && repo.remotes.length ...`), which does not go through `canPublish`. Item 3's "canPublish is false for it, so ... offer no Publish Branch" therefore does not reach it.
- **"No guarded entry names ... `git-remote.ts` `publish`."** `grep -n 'git-remote' agents/guarded.md` prints line 90 (G33).
- **`GitState` field (item 3, first bullet).** The brief leaves the builder to find the field. A rule already exists: `noCommitYet` (`repositories.ts:471-478`, used at `GraphActions.svelte:12, 51`, `Graph.svelte:85`, `Branches.svelte:25`) reads `error === null && branch !== '' && !detached && log.length === 0 && branches.length === 0`. That rule says "the repository has no commit", not "the checked-out branch has no commit". The two differ on an orphan branch.
- **Decision 4: "eight characters is the least that names a project by its short name in the hub."** In the hub, short names run to 24 characters. Four 8-character prefixes are shared by more than one short name: `grep -h '^short:' projects/*/*/project.yml side-projects/*/*/project.yml | ... | cut -c1-8 | sort | uniq -d` printed `Block-te`, `Cirrhosi`, `Fed ECG `, `Linfoot`. The row's label is `labelOf(row) || row.id` (`deposit-names.ts:13`).

Findings:
- Five premises are wrong (the git route's publish, the stash-tag lines, the status bar's Push, the status bar's own Publish, the G33 entry). The decision to reuse `noCommitYet` or write another rule is not named.
- Decision 4's rationale does not hold for the hub.
- Five line ranges are a little off.

## 4. Cases and checks

Read against `spec.md`, "What every package obeys", the test rule.

- **C1 to C3 as tests.** The G161 fixture always writes `repo: ${name}` (`deposit-remote.test.ts:86`), so C1 and C2 need a fixture without `repo`, and the brief does not say so. The G160 fixture always writes `repo: ${spec.repo ?? name}` (`deposit-rows.test.ts:87`), and `depositOf` already reads `repo` first (`deposit.ts:323`). So the requested G160 row, and C3, pass on the unchanged tree. That contradicts Verify item 2 ("it fails there, and the report quotes the failure").
- **Test rule: new refusals need rows.** The step adds a new outcome to two guarded units, and the rule asks for "one row per input that gives a different outcome", run under the entry's test:
  - deposit `push` refused on a branch with no commit (G161, `push`);
  - git-route `publish` refused on a branch with no commit (G33, `git-remote.ts`).
  The brief sends C6 to a quoted run, "and no test is kept for it". It does not put `tests/server/git/git-ops.test.ts` in the write list or the verify list.
- **Item 6 and the existing G156 rows.** `checks.test.ts:296-316` (fixture `:421-422`) assert that a cloned mirror is `never_fetched`, which is the defect item 6 fixes. The rule "A test never asserts a known defect" makes changing that fixture part of the step, and the brief does not name it.
- **`checks.test.ts` size.** The file is 870 lines (`wc -l`), and the size check covers `tests` (`tests/checks/tree/size.test.ts:57`, roots `['src', 'tests', 'utils']`). Two G156 rows built on git fixtures will very likely pass the rules file's 880. The rules file then requires a split by concern, which puts a new test file outside the write list.
- **C7's status-bar part is wrong.** At 0 ahead the status bar asks Sync (`RepoItems.svelte:124`). The answer line of `StatusGit` (`status.ts:109-116`) has no `say`, so a sentence from the status bar needs `status.ts` and the page that builds `StatusGit`, both outside the list.
- **C11 checks a place the step does not change.** "the audit's deposit finding is raised" reads the audit module, which is unchanged. It is a consequence, not a change of the step.
- **C10 checks a place the step may not change** (the Repositories view's rows). It is a guard, so it is acceptable.
- **Screen list.** The step changes what views draw: the deposit row's name and tag, Publish Branch hidden in four places, the commit box's button on a no-commit branch, and the 0-ahead answer. The brief carries no screen list, and the Rulings hold no "O226 screen list" (`awk 'NR>=1931' plan.md | grep -n O226` prints nothing). The rules file says "A step that changes a view is prepared only after Axel's yes on its screen list".
- **No breakage testing is asked for.** Verify item 2, a first run of a new test on the unchanged tree, is allowed.

Findings:
- C1 and C2 need a fixture change that the brief does not name.
- The G160 row and C3 pass on the unchanged tree, against Verify item 2.
- G161 and G33 rows for the two no-commit refusals are missing, and `git-ops.test.ts` is absent from the paths and the verify list.
- The G156 clone-fixture rows must change, and the brief does not name them.
- `checks.test.ts` will pass 880 lines, and a split would write outside the list.
- C7's RepoItems part is mis-specified.
- No screen list is carried.

## 5. The question

Could each pass without the goal being reached?

- **C1: no**, provided the G161 row also reads `depositRows` after the push. The G160 row alone: **yes**, it passes on the unchanged tree.
- **C2: no.**
- **C3: yes.** It passes on the unchanged tree because `recordPush` never touches `repo`.
- **C4: yes.** The prescribed fix calls `rows` with RepoBody's own `shown` prop. DepositRepo passes that prop as `{shown}` (`DepositRepo.svelte:209`), which is the same `{@const shown = shownGit}` (`:205`). That value goes null in the same frame, so the closure can still be called with null. The proof named is "reading the code path and the look", and neither reproduces a one-frame null on demand.
- **C5: yes**, for the status bar (`RepoItems.svelte:249-279`, not through `canPublish`) and an orphan branch (`noCommitYet` is false once `branches` is non-empty). Otherwise no.
- **C6: no** for the sentence. Its "git's push is not run" already holds for the git route on the unchanged tree.
- **C7: yes** for the RepoItems part, which can never ask Push at 0 ahead. No for GraphActions and the remote menu.
- **C8: no.**
- **C9: no**, if the look is taken at about 300 px.
- **C10: no.**
- **C11: no.**
- **C12: yes**, by design: it is the boundary "as now".
- **Step line:** it names no check of its own. Its proof is the look at landing.
- **Item 1: no**, with C1 as a round trip.
- **Item 2: yes**, for the reason given at C4. The brief also forbids a null guard, so the only fix allowed may not remove the fault.
- **Item 3:**
  - First bullet: yes for the status bar and orphan branches.
  - Second bullet: no.
  - Third bullet: yes for RepoItems.
- **Item 4: no.**
- **Item 5: no.** But the tail sits in `TreeActions` with `kept` (`src/lib/ui/tree/TreeItem.svelte:270`), whose style is `.actions.kept { flex: none }` (`src/lib/ui/tree/row/TreeActions.svelte:115-117`). The name's least width, 4ch, is set in `TreeItem.svelte:292-296`. A tag inside a `flex: none` box cannot shrink, and the name's minimum lives in `ui/`. So the change likely needs `TreeItem.svelte` or `TreeActions.svelte`, which are outside the write list. Their comments would become false: `TreeActions.svelte:25-27` ("`kept` keeps the controls' room whatever the row's width") and `RepoRow.svelte:15-18` ("the caller's part and the `...` keep their room").
- **Item 6: no**, with C11.

Findings:
- Item 2 and C4 can pass without the fix working.
- C3 and the G160 row prove nothing new.
- Item 3 leaves the status bar's Publish Branch and orphan branches out. C7's status-bar part is vacuous.
- Item 5 likely needs `ui/tree` files that are not in the write list.

## 6. Implied inputs

None of these is in "Cases". Each has the result expected:

1. **SSH remote** `git@github.com:u/other.git`: the url is written as `https://github.com/u/other` and `repo: ex` is written. With `git@github.com:u/ex.git`, no `repo` is written.
2. **Remote with a trailing slash** `https://github.com/u/ex/`: `nameOf` strips it (`slugOf`, `deposit-git.ts:720`), so no `repo` is written.
3. **Local-path remote** `/srv/git/other.git`, as in the look of 2026-12-16 and in the tests' `bare()`: the url keeps `.git`, `nameOf` gives `other`, and `repo` is written.
4. **Remote changed after a url was recorded, `repo` unset**: `deposit.repo` is the old url's segment, and the push writes `repo` as that old segment, so the mirror is kept.
5. **Publish to GitHub** (`createGithub`) creates `deposit.repo` (`deposit-remote.ts:130`): no `repo` is written. **Publish to GitHub on a mirror with no commit**: `gh repo create --push` fails with git's own text. The step line asks for plain words, but item 3 covers only Push and the git route's publish. Expected: refused with a sentence before `gh` runs.
6. **Orphan branch with no commit in a repository that has commits**: `noCommitYet` is false, so Publish Branch is still offered. The server refuses with the new sentence.
7. **The status bar's Publish Branch on a branch with no commit**: offered today (`RepoItems.svelte:249`). Expected: not offered, as in the other places, or else the server's sentence.
8. **The status bar's press at 0 ahead and 0 behind**: a Sync (pull, then push) with the Sync question. Expected: as now, or ruled.
9. **Sync Changes and Commit and Sync on a deposit at 0 ahead**: a pull, then the deposit's `push`, which answers "Done." Expected: not in the step line, so needs a ruling or as now.
10. **The view's ahead count is stale** (a commit made outside oculus since the last read): with Decision 3, Push says "nothing to push" while a commit is unpushed. Expected: the state is read again before the count is trusted. Not verified.
11. **Hub whose `feed_registries` is empty** (the engine default, `config/defaults/sources.yml:51`): `leads` is a collection the snapshot holds, so `files` holds none. `leads.yml` stands under the Leads collection's kind. Item 4 says "a feed word (leads, radar)" without naming where the feed words are read from (`feedRegistries`, `hub-rows.ts:97`).
12. **Hub with no `collections:` of its own**: the merged list (engine defaults) holds leads and radar, and those feeds are found. The merged config carrying the engine list is not verified.
13. **An entry of `list.value` that does not read** (no file, a registry named twice): it is left out as `collectionFiles` (`hub-names.ts:474`) leaves it. Item 4 does not say to read `list.value` through `collectionFiles`, and `list.value` is typed `unknown` (`model-collections.ts:350`).
14. **Two hubs that each have leads**: two files, each with its own hub.
15. **Part 6: a mirror whose remote-tracking ref is stale** (pushed long ago, the remote moved on): compared against the stale `origin/main`, with no `fetched` time. Expected: the verdict holds against the commit the mirror holds. Whether the row should say the comparison is stale needs a ruling.
16. **Part 5: an unmade deposit row whose tail is Create Deposit at 300 px**: the name should keep the same least width. Not stated.

Findings: inputs 1 to 16 are missing from "Cases". Inputs 5, 6, 7, 11 and 13 cost the most.

## 7. ADRs

`ls docs/adr` prints "ls: docs/adr: No such file or directory". No `adr` key in the configuration block: `sed -n 1,30p .scratch/migration/orchestrator-state.md | grep -n -i adr` printed nothing. `grep -n -i adr .agents/plan.yaml` printed nothing. `docs/plan.yaml` does not exist.

Findings: none.

## 8. Dictated text

`grep -n 'This branch has no commit yet\|The deposit.s branch has no commit yet\|Nothing to push: {0}' .scratch/migration/agents/briefs/O226.md` finds all three on line 98 (Decisions, 2). `LC_ALL=C grep -n '[^ -~]'` over the brief printed nothing.

- `server.git.publish_no_commit`: "This branch has no commit yet, so there is nothing to publish; commit first". **Holds.** It is in the voice of `server.git.publish_no_branch` (`server.yml:523`, "This repository has no branch checked out, so there is nothing to publish") and of `push_detached` (`:306`, "...; switch to a branch first"). It is ASCII and has no quip.
- `server.deposit.push_no_commit`: "The deposit's branch has no commit yet, so there is nothing to push; commit first". **Holds.** The apostrophe is ASCII and reads in a plain YAML scalar.
- `git.push_nothing`: "Nothing to push: {0} is level with {1}". **Breaks two rules:**
  - The catalog's voice. The sentences of the `git` group in `changes.yml` end with a full stop and take the form "..., so there is nothing to ...", as in `git.commit_none` "Nothing is changed, so there is nothing to commit." and `git.push_none` "This branch has no upstream, so there is nowhere to push it." This one has no full stop and opens with a fragment.
  - The plain-prose rule (`spec.md`, "The working rules that bind every package": name the actual thing). "is level with" is a figure of speech for "holds the same commits as". The plain form would be "{1} already holds every commit of {0}, so there is nothing to push."

Findings: `git.push_nothing` breaks the catalog's voice and the plain-prose rule. The other two sentences hold.

## Declined to judge

- Whether the Svelte runtime (5.57.1, from `node_modules/svelte/package.json`) re-runs a child's derived with a torn-down `{@const}` value. I did not render the page, so whether item 2's prescribed shape removes the fault is a reading of `DepositRepo.svelte:205-211`, not a run.
- Whether the merged config of a hub without its own `collections:` carries the engine's list (implied input 12). Not run.
- Whether the Deposits view's mirror `GitState` fills `log` and `branches` (`depositGit`, `deposit.svelte.ts:377`), which `noCommitYet` reads. Not run.
- Whether "a wrong owner group loses no work", the reason given for deleting `owner-records.test.ts`. That is the orchestrator's judgment. I verified only that no guarded entry names the file.

Agent usage: a39b2e12b0a9c16b2, claude-opus-5-5, 250177 tokens, 92 tool uses, 10 min.

## Closed

Each finding is closed by a change to the brief `agents/briefs/O226.md`, before the preparation commit.

- 1. `never_fetched` rows of G156 become false: item 6 moves 'never-fetched' and 'never-fetched-empty' to a mirror made by `git init` and `git remote add`, gives the cloned mirror rows of its own, and names the reader at `:512`; C12 says the rows move.
- 1. G33 covers `git-remote.ts`: "What is on the tree" names G33 and its publish row; item 3 adds a G33 publish row; `tests/server/git/git-ops.test.ts` is in the paths and the verify command.
- 1. `RepoRow.svelte:193` offers Publish Branch: named in "What is on the tree", in item 3 and C5, and in the paths.
- 1. `RepoBody.svelte:15` becomes false: item 2 says it is rewritten.
- 1. A second exported `nameOf`: item 1 forbids it and asks for the url reader moved or renamed.
- 2. No "## Goal": the step line and the ruling "Look flaws" stand in, as the check did; no change.
- 2. Step line places older than the tree: the brief cites the current lines; no change.
- 3. The git route's publish does not push: "What is on the tree" now says `rev-parse` fails first and its line is returned; C6 asks for the sentence in place of that line.
- 3. Stash-tag lines: the offer is cited at `:61-69`, the press at `:96-99`.
- 3. The status bar's Push: "What is on the tree" says it asks Push only when ahead; item 3 and C7 leave it out of the 0-ahead rule.
- 3. The status bar's own Publish Branch: item 3 and C5 cover it.
- 3. `noCommitYet` and orphan branches: item 3 states the rule as "the checked-out branch has no commit", orphan branches included, and C5 adds the orphan case.
- 3. Decision 4's 8 characters: dropped; the tag gives way before the name is cut at all.
- 3. Line ranges: corrected in "What is on the tree" and "Read".
- 4. C1 and C2 fixture: item 1 asks for a fixture option that writes no `repo`.
- 4. The G160 row and C3 passed on the unchanged tree: the G160 row is dropped; C1's G161 row reads the rows after the push; C3 is now the SSH remote, which writes `repo`.
- 4. Rows for the two no-commit refusals: G33 and G161 rows in item 3 and C6.
- 4. G156 clone-fixture rows: item 6.
- 4. `checks.test.ts` past 880 lines: item 6 allows a split into a second file beside it, in the paths, the orchestrator updating G156's Test line at landing.
- 4. C7's status-bar part: removed.
- 4. C11 checked the unchanged audit: C11 now checks the deposit check alone.
- 4. No screen list: the step fixes defects in delivered views against screens already approved and adds no part; "What is on the tree" says so.
- 5. Item 2 and C4 could pass without the fix: item 2 now asks for the cause in the runtime, cited with file:line, ended where it starts, the value the body draws from non-null while it is mounted, with a try/catch and an empty-rows check named as not the fix; C4 is a run plus the look.
- 5. C3 and the G160 row proved nothing: see 4.
- 5. Status bar and orphan branches in item 3: see 3.
- 5. Item 5 needs `ui/tree`: item 5 adds a shrinkable part of a kept tail to `TreeActions`/`TreeItem`, both in the paths, every other tree row drawn as now, and the two comments rewritten; C10 covers another tree.
- 6. Implied inputs: 1 (SSH) is C3; 2 (trailing slash) is in C2; 3 (local path) follows item 1's rule; 4 (remote changed) keeps the mirror by item 1's rule; 5 (Publish to GitHub with no commit) is in item 3 and C6; 6 and 7 are in C5; 8 and 9 are Decision 5 (as now); 10 (stale count) is item 3's read again and C7; 11 to 14 are in item 4 and C8; 15 (stale remote-tracking ref): the verdict holds against the commit the mirror holds, the row's tag already says how old the last fetch is, no change; 16 is in item 5 and C9.
- 7. none.
- 8. `git.push_nothing` broke the catalog's voice and the plain-prose rule: Decision 2 now dictates "{1} already holds every commit of {0}, so there is nothing to push.", held line by line: it ends with a full stop, takes the "..., so there is nothing to ..." form of `git.commit_none`, and names the fact plainly; ASCII.
