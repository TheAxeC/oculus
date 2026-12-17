# Brief check of O227

## Names

The repository was read on main at 77c6001be, with the uncommitted ledger edits in place (`git status --short`: ` M .scratch/migration/plan.md`, ` M .scratch/migration/orchestrator-state.md`, `?? .scratch/migration/agents/briefs/O227.md`). Each command below was run with `grep -rnw <name> src tests docs README.md .scratch/migration/agents/spec.md`, and over config with `grep -rn --exclude=local.yml <name> config`.

- `sessions.ch_branch`: `ChangesRepo.svelte:109` and `config/text/views/sessions/changes.yml:127`. Both are on the write list.
- `sessions.tl_tools` and `sessions.tl_files`: `TimelineTurns.svelte:100-101` and `timeline.yml:22`, `:9`. Both are on the list, and nothing else reads them.
- `sessions.ch_changed_by`: no hit.
- `ChangesRepo`: `ChangesRepository.svelte:11,29,197`. `ChangesRepository`: `ChangesRepo.svelte:2`, `ChangesSection.svelte:4,37,147`. All on the list.
- `armedResume`: `SessionWorkspace.svelte:50,69,181`, `SessionList.svelte:170,294,295,298,438` and `session-list.ts:102,137`. All on the list. The brief does not name `SessionList.svelte:438`, but the file is on the list. `sessionRowItems` has no reader in tests.
- `EDIT_TOOLS` and `FILE_TOOLS`: only `fold.ts:49,51,387,388`.
- Tests: `grep -rn "ChangesRepo|TimelineTurns|ChangesRepository|SessionList.svelte|RepoBody|RepoTop|Changes.svelte|GroupList|ChangeRow" tests utils` gives two hits.
  - `tests/checks/source/keys.test.ts:431` reads the literal `t(statusWordKey(` in `ChangeRow.svelte`. The tooltip edit must keep that literal.
  - `tests/views/shared/changes/discard-untracked.test.ts:3`, a comment that stays true.
- spec.md: no hit for any of these names (exit 1).

Hits outside "Paths this step writes" that the change makes false or incomplete:

1. Head comments that name the users of the shared pane parts become false once the Session view draws them too:
   - `RepoSections.svelte:2-3` ("shared view part of ... Repo.svelte and ... DepositRepo.svelte").
   - `RepoMessage.svelte:2-3`, the same sentence. The brief's decision 3 draws RepoMessage in the session.
   - `graph/Graph.svelte:2-3`, `refs/Stashes.svelte:2-3`, `refs/Branches.svelte:2-3`, `refs/Tags.svelte:2`, `refs/Worktrees.svelte:2` ("a section drawn by pane/RepoSections.svelte for the Repositories view and the Deposits view").
   - `refs/section.ts:2-3`.
   - `Repo.svelte:14-16` ("the parts of views/shared/changes/pane/ the Deposits view draws too").
   - None of these files is on the write list.
2. `Repo.svelte:176-188`: the Repositories head row (glyph, name, branch through `branchOf`, path as hover words) is markup written inside `Repo.svelte`. Item 3 asks that the session draw "the Repositories view's head row ... not by markup of its own", which takes extracting that row from `Repo.svelte`. `Repo.svelte` is not on the list, and O226 writes it.
3. `views/sources/repositories/repo/repo-asks.ts` holds `createWorktree`, `removeWorktree` and `mergeBack`. These are the "handlers Repo.svelte's caller hands RepoSections" (`Repositories.svelte:401-406`). `tests/checks/tree/boundaries.test.ts:28-36` lets a view import only `views/shared/**` and its own folder. So `views/shared/sessions/...` cannot import `repo-asks.ts`. Item 3's last bullet needs it moved under `views/shared/`, which writes `repo-asks.ts` and `Repositories.svelte`. Neither is on the list. The worktree folder (`held.worktreesDir`) comes from the Repositories view's state, and the brief does not say where the session gets it.
4. `src/lib/state/sources/repositories/change-tree.ts:337-388` `repositoryKeyRows` gives the five sections' heads `parent: null` and decides open/closed by the `collapsed` list. In the session tree they hang under `repository` and start closed. Either this file gets a parent and an open-polarity input, or `changes-folds.ts` copies the section-row logic, which breaks DRY. The file is not on the list, though the brief's Read item 3 names it.
5. `src/lib/views/shared/sessions/sections/session-sections.ts:66-91` `ChangesView` holds `mode`, `picked`, `scope` and `owner`. Nothing keeps the graph's open commit (`commit`/`oncommit` of RepoSections) for the session tab. Adding a key would change the saved layout under `~/.oculus`, a shape the spec says must be surfaced. The file is not on the list, and the brief is silent on this.
6. `config/text/views/sessions/changes.yml:7` `git.branch_new_label` is read only by `ChangesRepo.svelte:115`. `changes.yml:140` `sessions.ch_repo` is read only by `ChangesRepository.svelte:182`, and the new row shows the repository's name instead. Both become orphans, which `tests/checks/source/keys.test.ts` (`orphansOf`, `:691`) refuses. But the brief allows only `ch_changed_by` to be added and `ch_branch` removed in `changes.yml`. `keys.test.ts` is also missing from the verify list; `catalog-file-keys.test.ts` covers `config/catalogs/` only (its head comment, lines 1-6).
7. `RepoBody.svelte`, `Changes.svelte` and `RepoTop.svelte` props: their only callers are `Repo.svelte:189-217`, `DepositRepo.svelte:206-258` and RepoBody itself. Optional additions break none of them.

## The step line

Plan line `plan.md:1930`, mapped to "What to build":

- 915 (a), the agents' changes counted as the session's: items 1 and 2.
- 916 (a), the repository drawn as the Repositories row and body: item 3.
- 917 (a), the Timeline row: item 4.
- 925 (a), Resume in one press: item 5.
- The line still ends "Its screen list is owed before /spec.", although the Rulings line "O227 screen list" (`plan.md:4105`) records the approval. That is ledger text for the orchestrator.

Screen list, Changes section:

- (1) Head: item 3's first sub-bullet and item 2 (the count).
- (2) The row: item 3. The row today carries the count badge (`ChangesRepository.svelte:187-188`). The screen list's row has no badge, and the brief never says the badge goes.
- (3) The body's order and the five sections closed at first: item 3.
- (4) Agents' files and "Changed by": items 1 and 2.
- (5) Hidden line and commit box: the count comes from item 2 and the commit box from item 3's second sub-bullet. No item says where the muted line is drawn. RepoBody's order is groups, then RepoSections, then `tail` (`RepoBody.svelte:146-172`). "Under the groups" needs a new place between Changes and RepoSections, and item 3 names none.
- (6) "Touched, no change now" last: item 2, plus "as now".

Screen list, Timeline:

- (1) Date line: nothing changes.
- (2) and (3): item 4.
- (4) "Before the first prompt": item 4 by implication, and C12.

Screen list, Sessions list:

- (1) and (2): item 5.

A build part with no screen-list part: decision 3 and item 3 draw the write in flight and the last answer through `RepoMessage`. That component is `position: sticky; bottom` over the pane's foot (`RepoMessage.svelte:64-76`), where today two inline rows are drawn (`ChangesRepo.svelte:144-161`). In a Session tab whose Changes section has Timeline and Agents under it, the line would lie over other sections. It is a visible part with a new place and look, and it is not on the approved list. The spec says "a part not on it is a finding".

Ambiguous: item 2 gives every changed row of an agent-edited file the "Changed by" line, while screen-list item (4) places it "under Only this session". The brief does not say whether the line shows under "All changes".

## Premises

Line counts, from `wc -l`: ChangesSection 172, ChangesRepository 239, ChangesRepo 203, Repo 243, RepoBody 175, TimelineTurns 208. All as the brief says.

- `agent-usage.ts`: 232 lines. `settleAgentUsage` is at `:215-232`, not `:215-240`, which runs past the end of the file.
- `fold.ts`: `EDIT_TOOLS` at `:49` and `:386-391` hold (`sed -n 386,391p`).
- `record.ts`: `turnFile` at `:337-340` and `files: [...turn.files]` at `:391` hold. The real-path read is inline in `countFile` (`:421-427`), with nothing exported for it to reuse.
- `model-sessions.ts:31-49` (`SessionAgent`) holds. The file is 861 lines, 19 under the 880 limit.
- `changes-folds.ts:89-122` holds.
- ChangesSection's `more` is the snippet at `:113-129`, passed at `:140`, not `:118-135`.
- ChangesRepository: the switch is the snippet at `:169-178` and the row at `:180-194`, not `:174-202`.
- ChangesRepo `:108-117` and `:118-120` hold.
- `TimelineTurns.svelte`: `figures()` `:95-105` and `tip()` `:120-124`, about the cited lines. The `.fig`/`.tx` CSS holds (`:193-207`).
- `session-list.ts:135-145` (the brief says 134-141), `SessionList.svelte:170, 293-298` and `SessionWorkspace.svelte:50,69,181` hold. The Session view's arming state is `DetailsBody.svelte:83,118-120`, not `DetailsSection.svelte`.
- `grep -rln "armedResume\|resume_confirm" tests src/lib` gives exactly the four files: DetailsSection.svelte, SessionWorkspace.svelte, session-list.ts and SessionList.svelte. Holds.
- The guarded.md grep the brief cites prints nothing (exit 1). The file is `.scratch/migration/agents/guarded.md`; the brief writes `agents/guarded.md`.
- Codex join, false premise. The brief writes "joined where the records are joined" in `index.ts`/`group.ts`. `grep -n "agent\|Agent" src/lib/server/sessions/index.ts src/lib/server/sessions/group.ts` prints nothing. No server code joins a Codex agent to its own record. The only join is client-side, `sessionById(agent.agentId)` in `AgentRows.svelte:112-113`, plus `lookup.recordFor` in `transcript-routes.ts:133`. The brief must name where the join is built.
- "Read on main at 77c6001be": the step line `O227` and the Rulings lines "Step grouping" and "O227 screen list" exist only as uncommitted edits (`git diff .scratch/migration/plan.md`). A worktree made at main's head will not hold them unless the dispatch commit carries them.
- Item 6's grep `grep -rn "New branch\|new-branch\|tl_tools\|Press again" docs` prints nothing (exit 1). `docs/HELP.md:304` stays true.

## Cases and checks

1. Test rule clash. The spec says "A test exists only as the test of one entry of agents/guarded.md ... A step that needs a new entry stops and asks Axel for it". guarded.md:3 adds "Views have no entry". The brief's own premise says no guarded entry names a file the step changes, yet it orders tests for C1-C6, C9, C11 and C13 ("Paths this step writes": tests under `tests/server/sessions/`...). `agent-usage.ts` has no test today (`grep -rn "agent-usage\|settleAgentUsage" tests` is empty). C9, C11 and C13 are view behaviours; C13's "the terminal call runs once" is a press, and the spec sends DOM presses to the look. Before dispatch, either a new entry goes to Axel as an open item, or these cases become case runs with no kept test. As written, a builder following the spec stops at once.
2. C3 is a test of `agent-usage.ts`. It has no entry, as in point 1.
3. C8 asks for "the builder's run of their existing tests". No test draws the Repositories or Deposits pane (no hit for RepoBody, Repo.svelte or DepositRepo in tests). C8 asks the builder to check through tests that do not exist. Only the reading and the look can check it.
4. C7 and C10 send DOM checks to the look and the markup reading. They are consistent with the spec.
5. The verify list lacks `tests/checks/source/keys.test.ts`: orphan text keys, and the `ChangeRow.svelte` literal at `:431`.
6. C14 includes RepoBody's own not-readable rows (`RepoBody.svelte:119-133`). Those carry no "not read yet" or "no workspace" sentence, so the shapes must stay with ChangesRepository, as item 3 allows. Consistent.

## The question

- The step line has no check of its own. The verify list (prettier, eslint, check, unused-exports, scoped vitest) passes without any screen-list part drawn.
- Item 1 can pass with `SessionAgent.files` filled while nothing on the client reads them. Item 2 and C1 cover the client.
- Item 3 can pass "by the Repositories view's parts" only if the head row is extracted from `Repo.svelte`. Under the write list a builder can only copy the markup, so the item "passes" while its goal, one drawing, is missed.
- Item 3's sub-bullet "The Repositories and Deposits panes draw exactly as before", and C8: no test reads those panes, so the check passes whatever happens to them. The reading of the unchanged props and the look are the only proof.
- Item 4 can pass with the figures clipped mid-word ("11 mi") or dropped whole. The brief says "cut first" and does not say which, so a garbled figure meets it.
- Item 5 and C13 words: a unit run of `sessionRowItems` shows the words. The one-press resume shows only at the look.
- Item 6 passes vacuously, because its grep finds nothing. The real false sentences are the head comments listed under Names, point 1, which item 6 does not reach.
- C1-C6 meet the goal only if the union reaches the client filter, which they test. They cannot be kept as tests (see Cases and checks, point 1).
- C9: "Commit 3 files" is `git.commit_listed` (`changes.yml:41-43`, `CommitBox.svelte:166`). It passes only if `listed` and `hidden` reach CommitBox through RepoTop, and RepoTop does not pass them today (`RepoTop.svelte:75`). The check is sound.

## Implied inputs

- An agent that edited files outside the session's repository. This has happened, and it is the main use in this plan.
  - Builders edit `.agents/worktrees/migration-O2xx/...`, which is ignored by main (`.gitignore:12 .agents/*`). The orchestrating session here runs in research-hub while its agents write in `~/workspace/oculus`.
  - `unchangedFiles` keeps a file whose path is outside the repository or holds no change (`changes-folds.ts:118-121`). So every file of every builder lands in "Touched, no change now", and the row grows by hundreds after a plan.
  - Expected result needed. The brief should state the result: for example, only agent files inside the session's repository top are listed, or agent files outside it are left out of "Touched". Today it would fill the row.
- A file an agent edited in a worktree that was later removed. Every landing removes one. `realFolder` falls back to `resolve` (`folders.ts:28-33`), so such rows stay as stale paths. Expected result needed, the same as the previous input.
- The tab's folds for the five sections and the graph's open commit.
  - Fold ids must start with `changes:` so they meet none of the session list's folds (`changes-folds.ts:12-18`). The sections start closed, so open ids are kept, like `changes:unchanged:open`.
  - The open commit needs a home, which falls under Names, point 5.
  - Expected: no collision, and a reload keeps what was opened.
- A hidden Session tab. ChangesRepository lists branches only while shown (`shownGate`, `:77, :99-112`). The Graph's, Branches' and the command row's reads (`RepoBody.svelte:93`) must also wait while hidden. Expected: no reads in a hidden tab, as the branch listing does now.
- A server restart with a warm session cache. The accumulator is cached (`cache.ts:103` `accShape`, `record.ts:162-243`). Agent files must stay on the finished record, as tokens and cost do (`settleAgentUsage` writes the record's agent), never on `acc.agents`. Otherwise the cached shape changes (a saved-record shape) and old entries are met. Expected: files read again from each agent transcript's start after a restart. The brief does not say where the files live.
- Many agents with many files on the sessions channel. `MAX_AGENTS` is 100 and `MAX_FILES` is 200 per session (`record.ts:32,35,457-468`). The brief gives no cap on an agent's files and no cap on the union. Expected: a cap, or a stated payload bound.
- The same file named by two paths: a symlinked folder, or `/tmp` and `/private/tmp`, from the session and an agent. Expected: one row. The union must be keyed by `real` for "Touched" as well as for the repository path. Item 2 says "each path once" without naming the key.
- A turn whose only edits were made by its agents. Expected result needed: does the Timeline tooltip name the agents' files? Item 4 reads `turn.files`, the session's own tool calls only.
- A turn's files and the workspace through a symlink. `turn.files` are raw paths and `record.workspace` may be a real path. Expected: the relative form still applies.
- "All changes" with agent-edited files: whether "Changed by" shows. Not stated (see The step line).
- A detached HEAD on the row. Expected: the words `branchOf` gives, as the Repositories head shows (`Repo.svelte:186`). Not stated as a case; low cost.
- A session with no agents. Expected: the section as now. Not stated; low cost.
- A Codex agent whose own record is not in the payload, for example past the scan cap: "carries none". Covered by item 1's last sentence.
- The Deposits and Repositories panes after the RepoBody change: covered by C8, though its check is weak (see The question).
- The ahead/behind words (`branchState`, `ChangesRepo.svelte:111`) leave the session view with the Branch line. The Repositories head row shows none (`Repo.svelte:17`). This matches the approved screen list; it is stated here only so the look expects it.

## ADRs

`ls docs/adr` prints "ls: docs/adr: No such file or directory". Confirmed.

## Dictated text

The screen list was compared item by item with `plan.md:4106-4108` (the plan's "(n) ..." items set against the brief's lines 28-43). Every item matches the plan's text; only the capital first letter and the closing period differ. `LC_ALL=C grep -n '[^ -~]' .scratch/migration/agents/briefs/O227.md` prints nothing (exit 1). Holds, with this reading against the catalog:

- "12 other changed files not shown" is `sessions.ch_hidden` (`changes.yml:132-134`). Holds.
- "Commit 3 files" is `git.commit_listed` (`:41-43`). Holds.
- "Touched, no change now" is `ch_unchanged` (`:147`). Holds.
- "Resume in a terminal" is `session-detail.yml:35`. Holds.
- "Press again to run the agent again in <folder>" is `resume_confirm` (`session-detail.yml:36`). Holds.
- "Before the first prompt", "11 min", "$1.20" and "Wed 16 Dec" are the `tl_*` keys of `timeline.yml`. Holds.
- Screen list Changes item 1, "the count of files this session changed" (`grep -n "count of files this session" briefs/O227.md`, line 28). Under "All changes" the head counts every change of the repository (`session-changes.svelte.ts:126-128`), so the wording is true only under "Only this session". It breaks no rule; the look should read it that way.
- "as now" in the screen list: the spec's history-word rule covers comments and test titles, not screen lists. Holds.
- `sessions.ch_changed_by: 'Changed by: {0}'` (`grep -n "ch_changed_by" .scratch/migration/agents/briefs/O227.md`, line 50): ASCII, plain, no dash, no construction the spec bans. It joins the `sessions` keys in `changes.yml` beside `ch_*`. Holds.

## O226 and the merge

The brief's instructions do not keep the merge simple.

- O226 part 2 rewrites the region the brief tells O227 to keep: the body's rows derivation and how RepoBody is fed ("the body is drawn from one value that is non-null for as long as the body is mounted"; files RepoBody, DepositRepo, Repo.svelte, deposit-rows.ts).
- O227's in-tree mode must replace `TreeView`, the picks and `keyRows` (`RepoBody.svelte:101-112, 134-175`) with a branch that draws into the caller's tree. Both steps edit the same lines, so the hand merge is of overlapping hunks, not separate parts.
- O227 also needs `Repo.svelte` (the head row; see Names, point 2), which O226 writes.
- `changes.yml` is simple: O226's keys and O227's keys sit in separate hunks. That holds only if O227 keeps to its two keys, which it cannot, because of the two orphans in Names, point 6.
- My judgment is that O227 should be prepared on main after O226 lands, with `Repo.svelte` and `RepoBody.svelte` written freely, rather than run beside it.

## Declined to judge

- Whether RepoTop's `<div>` rows placed in the section's `<ul role="tree">` need `<li role="none">` wrappers, as ChangesRepo's `.lines` do. That is a build detail.
- Whether the Repositories head row's large heading style suits a row inside a section tree. That is for the look.

Usage: agent abcca3b70d94d58f9, claude-opus-5-5, 251626 tokens, 79 tool uses, 492 s.

## Closed

Each finding is closed by a change to `agents/briefs/O227.md`, written again after the wait for O226 was lifted (the merge judged simple: O226's change in `RepoBody.svelte` is its head comment and in `Repo.svelte` a keyed `{#each}` around the body).

- Names 1 (head comments of the shared pane parts): listed under "What is on the tree"; item 3 rewrites them; the files are on the path list.
- Names 2 (the head row inside `Repo.svelte`): item 3 moves it into one shared part both draw; `Repo.svelte` is on the path list, shared with O226.
- Names 3 (`repo-asks.ts` and the worktree folder): item 3 moves `repo-asks.ts` under `views/shared/changes/`; the folder is the git state's `worktreesDir` (`state.ts:287`); `Repositories.svelte` and `repo-asks.ts` on the path list.
- Names 4 (`repositoryKeyRows`): item 3 gives it a parent and a default-open input; `change-tree.ts` on the path list.
- Names 5 (the graph's open commit): item 3 keeps it in `ChangesView` as an optional field; a decision, since it is the tab's own state and no file a reader edits; `session-sections.ts` on the path list.
- Names 6 (orphaned keys): `git.branch_new_label` and `sessions.ch_repo` removed with their readers; `keys.test.ts` added to the verify list.
- Names 7: no change needed.
- The step line, the count badge: item 3 says the session's row has none.
- The step line, the hidden line's place: item 3 gives `RepoBody` a slot between Changes and the sections.
- The step line, `RepoMessage`: the decision is reversed; the write in flight and the last answer stay as the section's two inline rows.
- The step line, "Changed by" under "All changes": item 2 and the decisions say it shows under both modes.
- Premises, line numbers: `settleAgentUsage :215-232`, the `more` snippet `:113-129`, the switch `:169-178` and row `:180-194`, `session-list.ts:135-145`, the button in `DetailsBody.svelte:83, 118-120`, the guarded path written in full.
- Premises, the Codex join: "What is on the tree" states the client join of `AgentRows.svelte:112-113`; item 1 joins there; `index.ts` and `group.ts` left off the path list.
- Premises, the plan lines uncommitted: the preparation commit carries `plan.md`.
- Premises, item 6's grep: item 6 now names the head comments and leaves `docs/HELP.md` to the report, by spec.md's rule on that page.
- Cases and checks 1 and 2 (the test rule): no case is a kept test; each is a quoted run or a reading; the tests line left the path list; the verify list no longer asks for a run of new tests on the unchanged tree.
- Cases and checks 3 (C8): C8 is a reading of the props and slots plus the look.
- Cases and checks 5: `keys.test.ts` added to the verify list.
- The question, the step line's check and items 3 and 6: the head row is shared, not copied; item 6 reaches the head comments; the figures are hidden whole, never clipped (item 4).
- Implied inputs: C15 to C21 added for an agent file in another repository or a removed worktree, two paths of one file, a restart with a warm cache, a turn edited only by agents, a detached HEAD and a session with no agents; item 1 places the files on the finished record with the cache version raised and caps them; item 2 keys the union by real path; item 3 keys the folds `changes:` and reads nothing in a hidden tab; item 4 reads paths real for the relative form.
