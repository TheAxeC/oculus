# Step O209 brief check (on main at 8c0af661f)

The report of the fresh agent of the `spec` skill's "Steps / The brief check", on `agents/briefs/O209.md`. I ran every command from `/Users/axelfaes/workspace/oculus`; the session's `git log -1 --oneline` printed `8c0af661f Book O209's rulings and stop it at /spec for open item 829`. I changed nothing. Where a check below says "outside paths", it means outside the brief's "Paths this step writes". I tested that with a grep filter built from those paths, saved in `/private/tmp/claude-502/s/472495111899/scratchpad/inpaths.txt`.

## 1. Names

The command for each name: `rg -n --glob '!config/local.yml' -w "<name>" src tests config docs README.md utils | grep -v -E -f <the write-list patterns>`.

- `deposit-scan`, `hasDeposit`, `depositRows`, `withCodeFolders`, `chooseDeposit`, `DepositCompare`, `stagedFindings`, `treeFindings`, `forcePushSnapshot`, `sizedOnDisk`, `shown_statuses`: no hit outside paths.
- `codeDir`, `deckDir`: no hit outside paths. The type declarations `src/lib/data/model/index.ts:83,85` are inside paths.
- `DepositFinding`: two hits outside paths, `src/lib/state/shared/stores/shapes.ts:21` (`DepositFinding,`) and `:190` (`findings?: DepositFinding[];`). The change makes both false: item 10 removes the type and the `findings` field of the stage answer, so this file must change, and it is not in the write list.
- `DepositChecks`: hits in `src/lib/server/root/process/context/dependencies.ts:49,98`, `server-context.ts:27,220` and `src/lib/server/root/watch/repos/git-start.ts:25,36,121,143`. These name the server type `DepositChecks` of `compare/checks.ts`, which has the same name as the component item 5 removes. They stay true unless the builder renames the type. Verify 3 greps `DepositChecks`, so all of them show up as hits to judge.
- `projectDocList`: `src/lib/data/sources/config/catalogs.ts:26,415` and `src/lib/data/sources/config/settings/problems.ts:34,72`. These are config-problem readers at hub level, so they stay true.
- `depositsCount`: `src/lib/state/workbench/navigation/registry.ts:49` (`| 'depositsCount'`), a key name. It stays true unless renamed. The same count also feeds the tab count (`Deposits.svelte:15`, `counts.deposits: { tab: true, rail: true }` at `config/defaults/layout.yml:329`), so item 12 changes the tab and catalogue count as well.
- `rowWords`, `findingWords`: the hits outside paths are other functions with the same name (`src/lib/ui/display/ticker/ticker-rows.ts:64`, `src/lib/state/boards/collection/index.ts:442`, `src/lib/views/boards/focus/Focus.svelte:176`, `src/lib/views/sessions/terminal/start/AgentFindings.svelte:14`). They are not affected.
- The secret scan's refusal on a mirror root (`mirrorRefusal`, `onMirror`, `MIRROR_REFUSED` in `mirror-root.ts`, G30):
  - `src/lib/server/git/git-routes.ts:90,91,499,532,565` is outside paths. The strings `server.git.mirror_commit` (`config/text/server.yml:460`: "...in the Deposits view, whose scan reads what a commit holds") and `deposits.mirror_commit` (`deposits.yml:55`) are inside.
  - Item 13 deletes G30 "with its tests". That removes the only test of the refusal, `tests/routes/git/git.test.ts:166-220`, which refuses commit, cherryPick, merge, continueRebase, sync, push, publish and pushTags on a mirror root.
  - The brief does not say whether the refusal stays (then it has no test and its stated reason, the scan, is gone) or goes (then `git-routes.ts` changes, and it is not in paths).
  - Comments outside paths that the outcome makes true or false: `src/lib/server/git/git-write.ts:251,657`, `src/lib/views/shared/changes/refs/Worktrees.svelte:18`, `stash-tag.ts:7`, `src/lib/views/shared/changes/graph/graph-menu.ts:13`.
- The Snapshot (`rg -n -i snapshot docs README.md`): `docs/HELP.md:212` says "Only a deposit's snapshot is force-pushed." The change makes it false, and the brief's docs list (HELP.md:148-156 and :64) does not name it.
- `paths`, `code_dir`, `deck_dir`, `project_docs` (`rg -n "code_dir|deck_dir|project_docs|paths\.cluster|Path overrides" src config docs README.md | grep -v -E -f <write list>`):
  - Code outside paths that item 9 needs changed:
    - `src/lib/server/content/latex/endpoint.ts:67-68` declares `manuscript: (hub: string) => string | null`, and `:231` calls `into.manuscript(hub)`. The LaTeX endpoint resolves the manuscript folder per hub, so `paths.TEX` is never read there without changing this file.
    - `src/lib/data/sources/deck/read.ts:91-94` declares `DeckContext.deck: string`, one value per hub, which `:264` and `:278` use for every project. `decks.ts:92` passes `hub.config.layout.deckDir`, so `paths.deck_dir` needs `read.ts` changed.
  - Comments and strings outside paths that item 9 makes false:
    - `src/lib/views/boards/project/Project.svelte:24-25,31` ("the hub's `project_docs`", "the hub's `code_dir`")
    - `src/lib/data/snapshot/normalise-parts/folder.ts:2`
    - `src/lib/data/sources/deck/read.ts:75,91`
    - `src/lib/data/snapshot/references/build.ts:6`
    - `src/lib/views/academic/present/acts/export.ts:23`
    - `src/lib/views/shared/card/card.ts:170`
    - `src/lib/server/root/watch/portfolio/portfolio.ts:15`
    - `src/lib/state/sessions/terminal/latex-target.ts:2`
    - `src/lib/state/sessions/latex/latex.svelte.ts:7`
    - `src/lib/state/sessions/latex/latex-state.ts:269`
    - `src/lib/server/content/latex.ts:15`
    - `src/lib/server/content/latex/endpoint.ts:67,208,229`
    - `src/lib/views/boards/project/Latex.svelte:10`
    - `config/text/views/academic/latex.yml:140` (`refused_no_manuscript: No row of the hub's project_docs names a .tex file, so a project has no LaTeX folder.`)
  - Docs made incomplete: `docs/data-map.md:74-76` (code_dir, deck_dir and project_docs described as hub values) and `docs/data-map.md:417` (`paths` = "where a document is kept away from its usual place, and `cluster`"). If `deposit.shown_statuses` is read from the primary hub only, `docs/data-map.md:204` ("eighty-four keys from the primary hub's file alone") becomes false too. None of these lines is in the brief's docs list.
- The guarded entries the step makes false that item 13 does not reword:
  - G79 says "the comparisons with `origin/main`". Its tests in the describe 'the comparison with origin/main' test the comparison item 5 removes with "the route fields only they read". Its test 'makes the Zenodo review copy from the code folder of the project folder' becomes false under item 7.
  - G156 says the checks give none for a status without `shipped`, a skip tier and `deposit_freshness: false`. Item 2's "for every made mirror" changes what a run covers.
  - G158 and `server.deposit.take_unlisted` ("...is no longer in Code Folder...") name the group the screen list renames Changes.
  - G141's Code line names `src/lib/server/git/deposit/zenodo-copy.ts`; the file is at `zenodo/zenodo-copy.ts`.

Findings:
1. `src/lib/state/shared/stores/shapes.ts` changes and is not in the write list.
2. The mirror-root refusal and `git-routes.ts` are undecided, and `git-routes.ts` is not in the write list.
3. `src/lib/server/content/latex/endpoint.ts` and `src/lib/data/sources/deck/read.ts` need changing for item 9 and are not in the write list.
4. 14 comment or catalog lines outside paths are made false by item 9 (listed above).
5. `docs/HELP.md:212`, `docs/data-map.md:74-76,417` (and `:204` if the key is primary-only) are missing from the docs list.
6. G79, G156 and G158 are made false and are not in item 13.

## 2. The step line

- (1) "toolbar as in Repositories": no requirement for the Repositories toolbar's View as List / View as Tree button (`Repositories.svelte:324-340`). Item 4 covers only the `...` menu.
- "plus New Deposit...": item 4.
- "Fetch All (... fetches every deposit and refreshes every row's tag)": item 4 runs the route's `check`. That check fetches only covered projects (shipped status, no skip tier, freshness on: `checks.ts:275-296`), not every deposit. The requirement does not serve the part as written.
- "Show (a tick per deposit status: deposited, anon, pending, legacy, no deposit, no status ...)": item 3. Item 3 draws "by its label", and the labels are "legacy (will not be deposited)" and "no deposit (not applicable)" (`config/catalogs/vocab.yml:271-272`), not the ruled words "legacy" and "no deposit".
- (2) Rows, of any tier, matching Show: items 1 and 3.
- Title and one tag in order: item 2.
- "the change count as in Repositories": item 2 gives "the count of the selected deposit's Changes" only. The Repositories list draws a count on every row (`RepoList.svelte:212-239`), so this is a partial match.
- `...` menu with Fetch, Pull, Push: item 6.
- Create Deposit: item 2 draws it, and only the cases say what it does. No item of "What to build" states what Create Deposit makes or clones, and today `adopt` clones `url` before it asks about `repo` (`deposit.ts:419-427`).
- (3) Commit box, Changes with Stage and Take, Graph with the reproduced mark, Stashes, Tags, Branches, Worktrees, Zenodo: item 5.
- (4) Card: item 11.
- Push split: item 6.
- The removed blocks: items 5 and 10.
- "no message shows a config key or a file path": only item 6's "The words name no key and no path" and the Conventions sentence serve it. No item rewrites the existing messages that show keys or paths:
  - `server.zenodo.no_token` names `deposit.zenodo.auth` and `.oculus/local.yml`.
  - `server.zenodo.doi_not_concept`, `term_empty`, `term_in_bytes`, `failed_unread` and `unanswered_unread` name `code_availability.*`.
  - `person_unknown` and `funding_unknown` name `people.yml` and `funding.yml`.
  - `server.deposit.folder_not_mirror` shows a folder path.
  - `server.deposit.manifest_refused` shows a field.
  - `deposits.zenodo_off`, `push_detail`, `zenodo_review_detail` and `empty` name keys.
  - Item 5 also keeps a Stage refusal "with words that name the file".
- "every hub setting that names a place inside a project can be overridden": item 9 covers code_dir, deck_dir and project_docs. `audit.required_files`, `audit.required_sections`, `audit.skip_folders` (`config/defaults/behavior.yml:28`) and `slurm.unsent` also name places inside a project. They are neither covered nor stated as outside the ruling.
- "every reader of each takes the project's value": item 9. It omits the LaTeX endpoint and the deck reader (check 1).
- The look on 8790: the "(look)" cases.
- `deposit.shown_statuses`: item 3.
- Zenodo from the pushed commit, scan removed everywhere: items 7 and 10.
- Publish confirm: item 8.
- Tag order and rail badge: items 2 and 12.
- Guarded entries: item 13.

Findings:
1. "toolbar as in Repositories" has no requirement for View as List/Tree.
2. Fetch All "fetches every deposit" is not served by `check` as it stands.
3. Show's tick words differ from the screen list.
4. "the change count as in Repositories" is served only for the selected row.
5. Create Deposit has no item of its own.
6. "no message shows a config key or a file path" has no item over the existing messages, and item 5's Stage refusal names a file.
7. The other hub settings naming places inside a project are not addressed.

## 3. Premises

- `git diff --stat 8c0af661f HEAD -- src config tests docs` printed nothing. Matches.
- Base copy: `ls .agents/worktrees/migration-O209-base` printed `config src tests unused-exports.txt utils`, and `wc -l` printed 331. `diff -rq` of src and config against the base printed nothing. `unused-exports.txt` sits inside the base copy, where the brief says "beside it". This is a small difference.
- Deposits folder: 10 items. `wc -l` gave 367, 405, 125, 92, 159, 193, 151, 123, 188, 194, and 335 and 108 for the state files; `src/lib/state/system` holds 10 items. Matches.
- `DepositRepo.svelte:348-368`, `deposit-rows.ts:53-58` and `Deposits.svelte:224-262` (the snippet runs 224 to 262, and the menu at `:162-177` holds fetch, pull, push or publish, then `stashTagGroups(false)`): match.
- `deposit-words.ts`: `grep -n "export function\|^}"` gave `depositsCount` at 47-55 (brief 47-56) and `rowWords` at 63-75. Matches within one line.
- `deposit.ts:299-309`, `project-facts.ts:49-53` and `folder-opener.ts:87`: match.
- `deposit-routes.ts`: ACTIONS at 69-83, `RECHECKED` at 89, `CONFIRMED` at 95-103. Match.
- "`check` fetches every mirror with a remote": differs. `checks.ts:275-296` (`covered()`) skips hubs with freshness off, skip tiers, statuses without `shipped` and mirrors that are not made, and the run fetches only covered projects (`checks.ts` run at `:374-382`).
- `push` at `deposit.ts:447-494` and `adopt` at `:407-441`: match. `adopt` clones `url` first, and asks `gh repo view repo` only when `url` is empty.
- `deposit-scan.ts`: 61 lines; `stage.ts:171`, `commit.ts:32`, `deposit.ts:511`, `zenodo-copy.ts:112`, `model-deposits.ts:17`. Match.
- Zenodo: `zenodo-copy.ts` 292 and `zenodo.ts` 426 lines; `stageTree` at `zenodo-copy.ts:107`; `zenodo.ts:98-100` and `:4-13`. Match.
- `checks.ts`: 455 lines; `lastFetch` at 130-137; `model-deposits.ts:133-147` and `:79`. Match.
- `layout.yml:317` comment of `counts`: matches.
- `ProjectCard.svelte:226-234` (474 lines) and `chooseDeposit` at `deposit.svelte.ts:101-105`: match.
- `sources.yml:60-64,67,70` and `hub-rows.ts:198,256,257`: match.
- The reader list: `rg -n "codeDir|deckDir|projectDocList" src` also printed `catalogs.ts:26,415`, `problems.ts:34,72`, `model/index.ts:83,85` and the comment `submit.ts:119`. These are hub-level or type lines, fine. The latex endpoint (`endpoint.ts:231`) and the deck reader (`read.ts:264`) are readers reached indirectly and are not in the list.
- `manifest-schema.yml:106` and `validate.ts:75-97`: match.
- Research hub manuscripts: `ls` shows `thesis.tex` and `bare_jrnl.tex` present and no `main.tex` in either folder. Matches.
- Hub code folders: of 119 `project.yml` files, 34 have `code/`, none has `src/`, `software/`, `scripts/` or `python/` without `code/`, and no `code` is a symlink. Matches. No hub manifest carries `paths:` (`grep -l "^paths:"` printed nothing).
- `behavior.yml:560-562`, `options/behavior.yml:1299-1303` and `hub-keys.ts:40-50`: match. `hub-keys.ts:249` (`OWN_HUB_KEYS`) also holds `deposit.default_ignore`, which the brief does not mention.
- `view-menu.ts`, `repo-menu.ts`: match. `rg -l "remote', 'add'" src` printed `src/lib/server/git/clone/clone.ts`. Matches.
- `HELP.md:148-156`, `:64` and data-map deposit lines: present. The list is incomplete (check 1).

Findings:
1. "`check` fetches every mirror with a remote" is false: it fetches only covered projects' mirrors (`checks.ts:275-296`).
2. The reader list omits `src/lib/server/content/latex/endpoint.ts:67,231` and `src/lib/data/sources/deck/read.ts:91,264`.
3. `OWN_HUB_KEYS` (`hub-keys.ts:249`) is not mentioned for the new key.
4. Off-by-one at `deposit-words.ts:47-56` (actual 47-55), and the base copy's `unused-exports.txt` sits inside the base copy, not beside it.

## 4. Cases and checks

- Cases preamble: "with `TMPDIR` and `GIT_CEILING_DIRECTORIES` set there" applies to every case, the (test) cases too. Rules file, "Where you work", runs vitest with `TMPDIR` unset. Inconsistent. "a hub copy" does not say synthetic; a copy of the real hub breaks "Where you work" (only four things read the real hub).
- (test, G160) Rows, Tag order, Ticks, Publish's line: consistent. The Ticks wording "ticks nothing" can be read as the whole setting ticking nothing, where item 3 says the unknown word is read as no word.
- (test, G161) all three: consistent.
- (test, G141): consistent. "the code folder's untracked part" is vague; the ignored files are meant.
- (test, G159), (test, G79), (test, G157), (test, G155): consistent.
- (test, G6) "`snapshot` is no action (400)": inconsistent with "What every package obeys", which allows a test only for a unit an entry's text names. G6 is about `confirm: true`; an action that no longer exists is no unit of it, and the run case "The route refuses each removed action" already checks it.
- Route refuses removed actions, Create Deposit, New Deposit..., the grep: consistent, as quoted runs.
- (look) cases: consistent. But "The builder's first task ... the first run of every case above on the unchanged tree" includes the (look) cases. Rules file, "A builder runs no page", forbids that. The brief should exclude them.
- Verify 3, `rg -n "deposit-scan|DepositFinding|DepositCompare|DepositChecks|snapshot" src/lib config/text`, prints 860 lines in 222 files today (`| wc -l`, `-l | wc -l`). Nearly all are the portfolio snapshot, in places the step does not change, and the brief asks for "each hit judged in the report".
- Verify 5 says "this brief says which it is" for an audit test, but the brief names none.

Findings:
1. TMPDIR set for vitest cases, against "Where you work".
2. "a hub copy" is not stated as synthetic.
3. (test, G6) `snapshot` is no action guards no unit of G6.
4. The first run of every case includes (look) cases, which the builder may not run.
5. Verify 3 asks the builder to judge about 860 hits in places the step does not change.
6. Verify 5's audit clause is left unanswered by the brief.

## 5. The question

- Rows test (G160): no, it tests `depositRows` directly.
- Tag order test (G160): yes. It tests the tag order over given inputs, while the checks feed tags only to covered projects. A `pending` project, which is ticked by default but not `shipped`, a skip-tier project, or a hub with freshness off gets no check, so its row has no tag even with uncommitted code. The test passes and the view stays silent.
- Ticks test, Publish's line test: no.
- G161 tests: no for Update GitHub Details and Add Remote... For Push, yes: it passes with a pre-set upstream, while Push after Add Remote... is refused by `git-write.ts:401-402` (`push_no_upstream`), since `push` needs an upstream and Add Remote... sets none.
- G141 test: no.
- G159 resolver test: yes. A table test of the resolver passes while the LaTeX endpoint (`manuscript(hub)`) and the deck reader (`DeckContext.deck`) still read the hub's value.
- G79, G157, G155, G6: no.
- Route refuses removed actions, Create Deposit, New Deposit...: no.
- The grep case: yes. It covers only the deposit folders, so `findings?: DepositFinding[]` in `src/lib/state/shared/stores/shapes.ts:190` can remain. Verify 3 catches it only among 860 hits.
- (look) list, Fetch All turning and tags refreshed: yes. The spinner and refresh can pass on shipped rows while legacy, pending and skip-tier mirrors are never fetched, because `check` covers only shipped ones.
- (look) selected deposit, "no key or path in any message": yes. Only messages drawn at rest are seen; `zenodo_off`, `no_token`, `folder_not_mirror` and `manifest_refused` show only in states the look need not set up.
- (look) rail badge: yes, on a hub with freshness on. No case covers "none while `audit.deposit_freshness` is false".
- The step line's check (the look ticked against the screen list): yes for every part that is not drawn: Push to any host, the per-project places, Zenodo from `origin/main`. Those rest on the G159, G160 and G161 tests and verify 4.
- Item 1: no.
- Item 2: yes, as for the tag test. "every made mirror" has no case.
- Item 3: no. Two hubs are undecided (check 6).
- Item 4: yes. Fetch All runs `check`, which leaves uncovered mirrors unfetched.
- Items 5, 7, 8, 10, 11: no.
- Item 6: yes, Push after Add Remote... (above).
- Item 9: yes. Verify 4 (`rg -n "layout\.codeDir|layout\.deckDir|projectDocList\(" src`) passes when a reader calls the resolver with the hub alone, as `endpoint.ts:231` and `decks.ts:92` would.
- Item 12: yes, no case with freshness off.
- Item 13: yes. It can be delivered while G79, G156 and G158 stay false.
- Item 14: yes. Its list omits `HELP.md:212` and `data-map.md:74-76,417`.

Findings:
1. Tags for non-shipped, skip-tier and freshness-off projects.
2. Fetch All not fetching every deposit.
3. Push after Add Remote... refused for lack of an upstream.
4. Readers bypassing per-project values while the resolver test and verify 4 pass.
5. Messages showing keys and paths outside the looked-at states.
6. The rail badge with freshness off.
7. G79, G156 and G158 left false.
8. The docs list incomplete.

## 6. Implied inputs

Each of these is missing from "Cases", with the result I expect:

- A mirror with a remote and no upstream, as right after Add Remote...: Push should push and set the upstream (`git push -u origin <branch>`), not refuse with `push_no_upstream`.
- A mirror just cloned by Create Deposit: `git clone` writes no `.git/FETCH_HEAD` (from git's behaviour, not verified here), so the row reads "never fetched" at once. Decide whether a clone counts as a fetch.
- A `pending` project with a made mirror, a skip-tier project, and a hub with `audit.deposit_freshness: false`: the row's tag should still be known ("every made mirror"), and the badge should be none with freshness off.
- A remote in ssh form `git@github.com:owner/repo.git`: `url` should be written as `https://github.com/owner/repo`, and Update GitHub Details shown, since the host is github.com.
- An Add Remote... address starting with `-`, or empty: refused before git runs. `git remote add` checks almost no address, so "an address git refuses" barely exists.
- Push on a detached HEAD: refused in plain words. Push of a branch other than `main`: decide whether url, date and status are written, since Zenodo and the tag read `origin/main`.
- A remote whose default branch is not `main` (no `origin/main`): the tag "commits not pushed" and the Zenodo refusal in plain words.
- `reproduced.commit` as a short hash, or an ambiguous short hash, in Publish's line: a unique short hash resolves and is named. An ambiguous one should not read "not in the code being published".
- `reproduced.commit` older than `origin/main` with the same tree: item 8 shows the line while the tag reads no reproduction behind. Decide.
- Two hubs: which hub's `deposit.shown_statuses` seeds Show and the badge, and whether the key joins `OWN_HUB_KEYS` (`hub-keys.ts:249`). A non-primary hub's setting is otherwise a finding.
- `deposit.shown_statuses: []`, a repeated word, or a non-list value: an empty list ticks nothing; a non-list is a config finding.
- A manifest whose `paths` is not a mapping: a finding naming `paths`, and the hub's values used.
- `paths.cluster` with item 9's key check: accepted, never a finding.
- A `project_docs` label equal to `cluster`, `code_dir` or `deck_dir`: a key clash (rules file, "Every id or key a step introduces is checked ... colliding"). It should be a config finding.
- `paths.code_dir` with `./src`, `src/`, or a symlink inside the project pointing outside it: normalised, or refused for leaving the project folder.
- A code folder that is a symlink: `isDir` uses `statSync` (`manifests.ts:41-47`), so it counts. Decide whether a deposit follows it.
- A project folder with a code folder but no manifest: no row.
- `paths.CODE` and `paths.code_dir` both set: `paths.CODE` wins (decision 6), with no case.
- The card's Deposit item when a Deposits tab is already open unlimited, or limited to another project: item 11 focuses that tab and limits it, which drops the full list the user had open. This needs a decision and a look case.
- Update GitHub Details and Add Remote...: whether each needs `confirm: true`. Update writes outside this machine, as the `CONFIRMED` comment at `deposit-routes.ts:92-94` says confirmed actions do. Not stated.
- A project with status `legacy` pushed from New Deposit...: Push writes `deposited` over `legacy` ("every push writes status"). This is consistent with the ruling but not shown by a case.

Findings: all of the above are missing. The most costly are Push after Add Remote... (the ruled flow fails as built today), tags for non-shipped projects, the ssh-form `url`, and two hubs.

## 7. ADRs

- `ls docs/adr` printed "No such file or directory". The configuration block (`orchestrator-state.md:11`) names `standards: [.scratch/migration/agents/spec.md]` and no `adr` key. No record.

Findings: none.

## 8. Dictated text

- The labels of the screen list and items: holds (ASCII, plain words). Each with the `grep -n` that finds it in the brief:
  - "New Deposit...": `grep -n "New Deposit\.\.\." O209.md`, lines 37, 50, 81.
  - "Fetch All": lines 37, 50, 83.
  - "Show" and "no status": `grep -n '"no status"'`, lines 49, 132.
  - "Create Deposit": line 38.
  - "Stage", "Take into Code Folder", "Unstage", "Unstage All", "Stage All", "Take All": lines 39, 51.
  - "For review", "Publish": line 39.
  - "Update GitHub Details", "Publish to GitHub", "Add Remote...": lines 41, 52, 59, 71, 72, 85.
- The tags "never fetched", "changes not committed", "commits not pushed", "reproduction behind": `grep -n "never fetched"`, lines 38, 48, 67. Holds.
- Publish's line "the reproduced commit is not in the code being published": `grep -n "not in the code being published"`, line 54. Holds.
- The setting value `[deposited, review-anon, pending]`: line 49. Holds.
- `LC_ALL=C grep -n '[^ -~]' O209.md` printed nothing: the brief is ASCII.
- The screen list (lines 37-43), against "word for word as ruled" (rules file, "A step that changes a view is prepared only after Axel's yes on its screen list ... The brief carries the list word for word"):
  - Item 1 replaces the step line's "the statuses ticked at first are a list of status words in the hub's settings" with "are `deposit.shown_statuses`".
  - Item 2 drops "as in Repositories" after "Fetch, Pull and Push".
  - The tag reorder (ruling 829) and the Push part (ruling O209 push split) follow later rulings and hold.
  - Item 1's Show words "legacy" and "no deposit" do not match what item 3 draws (the labels).

Findings: the screen list is not word for word in item 1 (a config key in place of the ruled words) and item 2 ("as in Repositories" dropped).

## Declined to judge

- Whether the step line's parenthesis "(code_dir as paths.code_dir, deck_dir as paths.deck_dir, each project_docs row by its label ...)" lists every setting meant or gives examples: Axel's call, from his ruling.
- Whether a refusal naming a file inside the code folder counts as "a file path" under screen list item 7: Axel's call.
- Which file holds the config check for item 3's finding (a `src/lib/data/sources/config/...` reader): not located. The write list names no code file for it; not verified.
- That `git clone` writes no `FETCH_HEAD`: from git's documented behaviour. Not run here, since only read-only git commands are allowed.

Agent usage: ac4a6721dfddf68fb, claude-opus-5-5, 239598 tokens, 86 tool uses, 11 min 13 s.


## Closed (the session's change to the brief for every finding above, and each dictated line added after the check, made before the preparation commit)

- 1.1 `shapes.ts`: added to "Paths this step writes" and to item 10.
- 1.2 The mirror-root refusal: it stays with its test (decision 14, item 10, item 13's G30 reworded to that half, a (test, G30) case); `git-routes.ts` and the two comments of `git-write.ts` added to the paths. G30 holds the scan and this refusal; open item 829 (1) (a) named it the secret-scan entry, so only the scan half is deleted; booked under O209's Step 0 and stated to Axel.
- 1.3 `latex/endpoint.ts`, `content/latex.ts` and `deck/read.ts`: added to "What is on the tree", item 9 and the paths, with a quoted-run case and verify 4 naming each reader's line.
- 1.4 The 14 comment and catalog lines: listed under "What is on the tree", in item 14 and in the paths.
- 1.5 `HELP.md:212`, `data-map.md:74-76,204,417`: in "What is on the tree" and item 14.
- 1.6 G79, G156, G158, G141's Code line: reworded in item 13.
- 2.1 View as List / Tree: item 4.
- 2.2 Fetch All over every deposit: item 4 and item 2, decision 8, a (test, G160) case, G156 reworded.
- 2.3 Show's words: decision 7 (the vocabulary's labels), stated to Axel.
- 2.4 The change count on every row: item 2.
- 2.5 Create Deposit: item 2 says what `adopt` does.
- 2.6 Messages with keys or paths: item 10 lists the strings to reword, decision 15, a (look) case.
- 2.7 Other hub settings: "What is on the tree" and decision 16, stated to Axel.
- 3.1 `check`'s coverage: the premise corrected under "What is on the tree".
- 3.2 The readers: as 1.3.
- 3.3 `OWN_HUB_KEYS`: "What is on the tree" and item 3 (the key stays out, decision 13).
- 3.4 `deposit-words.ts:47-55` and the base copy's file: corrected.
- 4.1 and 4.2 TMPDIR and the hub copy: the Cases preamble rewritten (vitest as "Where you work" says; quoted runs on a synthetic hub).
- 4.3 (test, G6) `snapshot`: replaced by the confirm of Publish to GitHub and Update GitHub Details.
- 4.4 The first run excludes the (look) cases.
- 4.5 Verify 3 narrowed to the removed names and the deposit's own folders.
- 4.6 Verify 5: no test of the brief is an audit.
- 5.1 to 5.8: closed by items 2, 4, 6, 9, 10, 12, 13, 14 and the cases added (Push after Add Remote..., tags beyond coverage, the badge with the switch off as a (look) case on a scratch server).
- 6 Implied inputs: cases added for no upstream, ssh forms, coverage, clone, short and ambiguous hashes, same-tree reproduction, two hubs and the setting's values, `paths` not a mapping, `./src/`, a link leaving the project, `paths.cluster`, a label clash, `paths.CODE` with `paths.code_dir`, no manifest, detached HEAD, `legacy` pushed, the card with an open tab, the confirms, the Add Remote... address; the code folder as a link follows `isDir` (item 9).
- 8 The screen list: copied whole from O209's line, with the later rulings named after it.
- Dictated lines added after the check: "not found in the code being published" (item 8), "the Zenodo token in this machine's settings" (item 10, an example): plain words, ASCII, hold.
