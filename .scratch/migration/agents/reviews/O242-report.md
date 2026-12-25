# O242 report: a repository's remotes in the Repositories view

Everything in the brief is done, with the rulings of `briefs/O242-cases.md` carried out. No page was run (a builder runs none), so how the section looks on screen is not verified here: the part "The visible changes" names each view and state for the look on landing.

## The open items of the state file, verbatim

The section "Open items" of `orchestrator-state.md` in this worktree holds no item. Its two lines are:

> ## Open items (only what Axel must rule on; every report tells him these in plain words, decisions first, until he has ruled)
>
> An entry leaves this list for the closed log the moment Axel rules on it. What a review or a look found and no brief covered is not an open item: it is folded into an existing step in `plan.md` (Z468), never booked as a step of its own.

## The cases' first run, the rulings, and the finished tree

How the cases ran: vitest case programs outside the tree, `GIT_CONFIG_GLOBAL` a file of a temporary folder and `GIT_CONFIG_SYSTEM` `/dev/null` (C14 also with the machine's own system file). They print what they find and assert nothing of it. No command line held git's push: the pushes ran through `git-remote.ts` and the deposit's functions, over repositories in that folder. Nothing left 127.0.0.1.

`$D` is `/private/tmp/claude-502/s/471948046643/scratchpad/o242.8VwJgJ`. The first run is `$D/cases/first.test.ts`, `query.test.ts` and `places.test.ts`, with the output `$D/first.txt`, `query.txt` and `places.txt`. The finished tree is `$D/cases/after.test.ts` (`Tests 8 passed (8)`, output `$D/after.txt`) and `$D/ui/ui.test.ts` (`Tests 3 passed (3)`, output `$D/ui.txt`), both run after the last source change. To run them again:

```
export O242_WT=<worktree> O242_CASES=$D/cases O242_UI=$D/ui O242_TMP=$D/tmp TMPDIR=$D/tmp
cd $D/cases && O242_OUT=$D/after.txt node $O242_WT/node_modules/vitest/vitest.mjs run --config $D/cases/vitest.config.ts after
cd $D/ui && O242_OUT=$D/ui.txt node $O242_WT/node_modules/vitest/vitest.mjs run --config $D/ui/vitest.config.ts
```

The first run found three rules that gave a wrong question or let a token through. All three are ruled option (a):

1. **Push Tags with no branch line (C25).** With `remote.pushDefault=fork` on a detached HEAD the tags went to `fork` while the rule named `origin`; the same for a branch with no commit and `branch.main.pushRemote=fork`. Ruled: the configured push remote is read and held with the remotes and carried in the state.
2. **A push to another branch of the same remote (visible change 6).** `main` tracking `origin/dev` with `push.default=current` pushed `origin/main` while the question said `origin/dev`. Ruled: `%(push:short)` is the place, with the sync sentence of two branches and the new case C31.
3. **A token in the query of an address (C24).** git's line held `?private_token=X` and the deposit's `webAddress` kept it. Ruled: the query goes from git's lines and from `webAddress`.

| Case | First run, unchanged tree | Finished tree, as printed |
|---|---|---|
| C1 | `remotes` `[]`, `localCommits` 0, no `rev-list --not` | `origin` listed, `localCommits` 0, `"revlist":0` |
| C2 | `remotes` `[]`, `canPublish` false | `["origin"]`, `"canPublish":false`, menu `["fetch"]`; the status bar has `["repository","branch"]` |
| C3 | `remotes` `[]`, no section | `[]`; the section draws `No remotes` and `Add Remote`, the form's name starts as `origin` |
| C4 | names only; `webAddress` `https://user:tok@github.com/o/r` | `github.com/o/r`, `https://github.com/o/r.git`, `https://github.com/o/r`; deposit `https://github.com/o/r` |
| C5 | `webAddress` `https://tok@github.com/o/r` | the same, copied `https://github.com/o/r` |
| C6 | `webAddress` `https://github.com/o/r` | `github.com/o/r`, copied as written, web `https://github.com/o/r` |
| C7 | `webAddress` `https://git.host.org/me/r` | `git.host.org:2222/me/r`, copied as written, web `https://git.host.org/me/r` |
| C8 | `webAddress` as written, `https://nas//git/x`, `https://github-work/o/r` | web `null` for all five, each copied as written, the ssh ones shown `nas/git/x`, `nas/git/x`, `github-work/o/r`; the deposit's answers unchanged |
| C9 | `webAddress` and git's lines hold the password | each `host/x`, `https://host/x`, and the line `unable to access 'https://host/x/'`; `https://host/@scope/x` whole |
| C10 | `(fetch) [blob:none]` in git's line | address `a/x` |
| C11 | git prints the name alone | `{"name":"bare","address":"","copy":"","web":null,"push":[]}`; its row has only `Remove Remote` |
| C12 | one `(fetch)` and two `(push)` lines | row `a/x, pushes to b/x`; `The address of origin is b/x.`, `The addresses of origin are b/x, c/x.` |
| C13 | `Push main to origin/main?`, refused at 0 ahead, while the push made `main` at `fork` | `Push main to fork/main?`, `Nothing is forced. The address of fork is github.com/me/r.`, at 0 ahead too, for both settings, from the menu, the Graph head, the commit box and the status bar; the push made `main` at `fork` |
| C14 | `git remote` 0 or 10 times over ten reads | 1 `git remote` and 3 `git config`/`git var` over ten reads; after an edit by hand `["hand","origin"]` |
| C15 | no address in the state | `gh/o/r`, then `mirror.example/o/r`, then `other.example/o/r` after a later change |
| C16 | `["origin"]` for a branch with no upstream | `["origin"]` |
| C17 | 400 "The body is not a git action" | 400 with `A remote needs a name`, `The name -x is not a remote name git accepts`, `The name a b is not a remote name git accepts`, `A remote named origin exists already`, `A remote needs an address`, `An address cannot start with a dash; type the repository's address`; configuration unchanged |
| C18 | 400 "The body is not a git action" | unconfirmed 400 `This action needs the page to confirm it` and 0 `git remote` starts; confirmed 200, the remote, its tracking branch and `main`'s upstream gone, `other` kept |
| C19 | 400 "The body is not a git action" | both 400 `The remote of a deposit is set with Add Remote... in the Deposits view`; configuration unchanged |
| C20 | an empty menu | `["Checkout (Detached)"]` while tracked and on a detached HEAD |
| C21 | every line holds `TOK` | six addresses, nine commands each: `{"runs":54,"holding":0}` |
| C22 | Sync only (read) | `["repository","branch","sync"]`, the item as today |
| C23 | `Push main to origin/main?` | `Push main to github.com/p/r?`, `Nothing is forced.`, `"holdsTOK":false` |
| C24 | git's line and `webAddress` hold the token | `host/o/r`, `https://host/o/r.git`, `https://host/o/r`; `repository 'http://127.0.0.1:50044/o/r.git' not found`; the helper form shown `foo::host/x`, web `null` |
| C25 | `Push every tag to the upstream's remote?` | `origin`; the only remote `backup`; today's question with two and no `origin`; `fork` on a detached HEAD with `remote.pushDefault=fork` and on a branch with no commit with `branch.main.pushRemote=fork`, where the tags went to `fork` and not to `origin` |
| C26 | `publish:backup` and `publish:origin` | `publish:origin` alone; Publish and Push Tags name `origin` |
| C27 | `["origin"]` | `["hand","origin"]`, then `["hand","later","origin"]` after the edit |
| C28 | `[]`, then `["late"]` | the same, `["late","own"]` once `config.worktree` is made, and its later change seen; `includeIf` on a branch followed |
| C29 | nothing held | the next read has the remote added during the read; a dropped root holds `null` |
| C30 | `url: https://TOK@github.com/owner/alpha` | `url: https://github.com/owner/alpha`, `Pushed to https://github.com/owner/alpha`, the state answers `github.com/owner/alpha`, `holds TOK: false` |
| C31 | `Push main to origin/dev?`, the push made `origin/main` | `push.default=current`: `Push main to origin/main?` at 0 ahead too, sync `Nothing is forced. It pulls from origin/dev at github.com/o/r and pushes to origin/main at github.com/o/r.`, the push made `main` at `origin`; `upstream` and the usual setting as item 5; `main:review` names `origin/review` |

The addresses `gh/o/r`, `a/x` and the like are the ones the programs configured.

## DONE / NOT DONE

| Part | State | Proof |
|---|---|---|
| 1. The read | DONE | C1, C2, C14 to C16, C27 to C29 |
| 2. The forms of an address | DONE | C4 to C9, C21, C23, C24, C30; `tests/data/places/git-address.test.ts` |
| 3. The section | DONE, its look on landing | C3, C11, C12 and the section's cases of `$D/ui.txt` |
| 4. The writes | DONE | C17 to C19; the G33, G6 and G30 tests |
| 5. The questions | DONE | C12, C13, C22, C23, C25, C26, C31 |
| 6. The Graph's menu | DONE | C20; with the remotes `team` and `team/x`: `{"team/x/main":"remote","team/main":"remote","team/x/local":"branch","other/main":"none"}` |
| Check 1, `npm run diagrams` | DONE | exit 0 |
| Check 2, the test files of the brief | DONE | `Test Files 7 failed \| 271 passed (278)`, `Tests 13 failed \| 3634 passed \| 9 skipped (3656)`. Each of the 13 is `Error: Test timed out in 5000ms.`; the seven files run again alone with `--testTimeout 180000 --hookTimeout 180000`: `Test Files 7 passed (7)`, `Tests 94 passed (94)` |
| Check 3, prettier | DONE | `All matched files use Prettier code style!` |
| Check 4, eslint | DONE | exit 0, no output |
| Check 5, `npm run check` | DONE | `COMPLETED 5031 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS` |
| Check 6, the ASCII gate | DONE | nothing printed |
| Check 7, unused exports | DONE | `322`, the base's count |
| Check 8, the folder check | DONE | exit 0 |

The seven files that ran out of time: `tests/checks/diagrams/diagrams.test.ts`, `palette.test.ts`, `tests/checks/imports/order.test.ts`, `tests/checks/source/catalog-file-keys.test.ts`, `history.test.ts`, `tests/data/hubs/hub-portfolio.test.ts`, `tests/server/git/deposit/deposit-rows.test.ts`. The load average was 13 to 16.

Check 7 against the base, line by line: the differing lines are the moved files under their new paths, and `currentBranch` of `repositories.ts`, which now has an importer. No export of this step is unused.

## The files

Lines on the base, then now. "Outside" marks a path that is not in the brief's list.

| File | Base | Now |
|---|---|---|
| `src/lib/data/model/files/model-git.ts` | new | 373 |
| `src/lib/data/model/index.ts` | 891 | 864 |
| `src/lib/data/model/machine/model-deposits.ts` | 173 | 174 |
| `src/lib/data/model/model-sessions.ts` | 876 | 549 |
| `src/lib/data/places/git-address.ts` | new | 269 |
| `src/lib/server/core/git/parse.ts` | 812 | 833 |
| `src/lib/server/core/git/reads/compare.ts` | moved | 526 |
| `src/lib/server/core/git/reads/reads.ts` | moved | 525 |
| `src/lib/server/core/git/remotes.ts` | new | 271 |
| `src/lib/server/core/git/run.ts` | 338 | 345 |
| `src/lib/server/core/git/state.ts` | 477 | 494 |
| `src/lib/server/git/clone/clone.ts` (outside: a sentence of a clone names the url, now in its copied form) | 158 | 159 |
| `src/lib/server/git/deposit/compare/checks.ts` | 628 | 628 |
| `src/lib/server/git/deposit/deposit-git.ts` | 725 | 733 |
| `src/lib/server/git/deposit/deposit.ts` | 547 | 551 |
| `src/lib/server/git/deposit/mirror-root.ts` | 117 | 123 |
| `src/lib/server/git/git-reads.ts` (outside: import paths of the moved files) | 338 | 338 |
| `src/lib/server/git/git-remote.ts` | 124 | 184 |
| `src/lib/server/git/git-routes.ts` | 644 | 653 |
| `src/lib/server/git/git-write.ts` | 842 | 863 |
| `src/lib/server/root/context.ts` | 875 | 878 |
| `src/lib/server/root/watch/autofetch.ts` | 301 | 301 |
| `src/lib/server/root/watch/git.ts` | 849 | 854 |
| `src/lib/server/root/watch/repos/git-start.ts` | 167 | 173 |
| `src/lib/server/root/watch/repos/mirrors.ts` | 185 | 200 |
| `src/lib/shell/status/entries/repo-entries.svelte.ts` | 282 | 287 |
| `src/lib/state/sources/repositories/change-tree.ts` | 410 | 415 |
| `src/lib/state/sources/repositories/diff/review-comment.ts` | moved | 234 |
| `src/lib/state/sources/repositories/questions.ts` | new | 206 |
| `src/lib/state/sources/repositories/repositories.svelte.ts` | 862 | 872 |
| `src/lib/state/sources/repositories/repositories.ts` | 712 | 681 |
| `src/lib/state/workbench/navigation/status.ts` | 860 | 871 |
| `src/lib/views/boards/deposits/DepositList.svelte` | 254 | 254 |
| `src/lib/views/boards/deposits/DepositRepo.svelte` | 291 | 293 |
| `src/lib/views/boards/deposits/Deposits.svelte` | 515 | 515 |
| `src/lib/views/shared/changes/CommitBox.svelte` | 439 | 455 |
| `src/lib/views/shared/changes/graph/graph-menu.ts` | 296 | 296 |
| `src/lib/views/shared/changes/graph/Graph.svelte` | 517 | 517 |
| `src/lib/views/shared/changes/graph/GraphActions.svelte` | 103 | 106 |
| `src/lib/views/shared/changes/pane/RepoSections.svelte` | 187 | 203 |
| `src/lib/views/shared/changes/refs/Remotes.svelte` | new | 181 |
| `src/lib/views/shared/changes/refs/section.ts` | 33 | 43 |
| `src/lib/views/shared/changes/refs/stash-tag.ts` | 249 | 254 |
| `src/lib/views/shared/changes/row/branch-state.ts` | moved | 21 |
| `src/lib/views/shared/changes/row/repo-shape.ts` | moved | 32 |
| `src/lib/views/shared/changes/row/RepoRow.svelte` | moved | 287 |
| `src/lib/views/shared/changes/row/RunningName.svelte` | moved | 50 |
| `src/lib/views/shared/sessions/sections/changes/changes-folds.ts` | 356 | 356 |
| `src/lib/views/shared/sessions/sections/changes/ChangesRepository.svelte` | 303 | 312 |
| `src/lib/views/shared/sessions/sections/changes/ChangesSection.svelte` | 207 | 207 |
| `src/lib/views/sources/repositories/diff/comment/comment-draft.svelte.ts` | 129 | 129 |
| `src/lib/views/sources/repositories/diff/comment/CommentBox.svelte` | 128 | 128 |
| `src/lib/views/sources/repositories/diff/comment/section-comment.svelte.ts` | 64 | 64 |
| `src/lib/views/sources/repositories/diff/DiffSection.svelte` | 517 | 518 |
| `src/lib/views/sources/repositories/repo/Repo.svelte` | 242 | 247 |
| `src/lib/views/sources/repositories/RepoList.svelte` | 190 | 190 |
| `src/lib/views/sources/repositories/Repositories.svelte` | 442 | 443 |
| `config/text/server.yml` | 715 | 721 |
| `config/text/statusbar.yml` (outside: the hover words of judgment call 1) | 294 | 295 |
| `config/text/views/sessions/changes.yml` | 157 | 162 |
| `config/text/views/sources/repositories.yml` | 380 | 395 |
| `docs/apps.md` | 860 | 860 |
| `docs/diagrams/layer-server`, `layer-state`, `layer-views`, `layers`, each `.dot` and `.svg` (what `npm run diagrams` wrote) | 173/855, 173/855, 184/832, 101/556 | the same |
| `tests/data/places/git-address.test.ts` | new | 193 |
| `tests/fixtures/sessions-fixture.ts` | 162 | 163 |
| `tests/routes/git/git.test.ts` | 256 | 259 |
| `tests/server/git/git-ops.test.ts` | 679 | 742 |
| `tests/state/sources/repositories/diff/comment-draft.client.test.ts` (outside: the import path of a moved file) | 83 | 83 |

## Edits to existing assertions, allow lists and predicates

No allow list and no predicate is changed. `tests/checks/` is untouched.

| File | Before | After |
|---|---|---|
| `git.test.ts`, the table of the asking actions (G6) | ends with `['deleteBranchAnyway', { name: 'old' }]` | one more row, `['removeRemote', { name: 'fork' }]` |
| `git.test.ts`, the table of the mirror's refusals (G30) | ends with `['pushTags', {}]` | two more rows, `['addRemote', { name: 'fork', address: '/tmp/fork.git' }, 'server.git.mirror_remote']` and `['removeRemote', { name: 'origin' }, 'server.git.mirror_remote']` |
| the same test's function | `async (action, fields) =>` | `async (action, fields, key = 'server.git.mirror_commit') =>` |
| the same test's expected refusal | `text['server.git.mirror_commit']` | `text[key]` |
| `sessions-fixture.ts` | no such field | `configuredPush: null` |
| `comment-draft.client.test.ts`, import | `repositories/review-comment.ts` | `repositories/diff/review-comment.ts` |
| `git-ops.test.ts`, import | `fetchAll, publish, pull, pushTags, sync` | the same with `addRemote` and `removeRemote` |

### The new tests, and their failing line on the unchanged tree

- `tests/data/places/git-address.test.ts`, describe `the forms of a remote address the page is given`, one table of 18 rows under the title `$address holds no secret in any form or line`. This is the test of the guarded entry of ruling 1012. Base: `Error: Cannot find module '../../../src/lib/data/places/git-address.ts'`.
- `tests/server/git/git-ops.test.ts`, describe `the remotes of a repository (G33)`:
  - `adds the remote named and changes no other`, and `refuses to add "$name" at "$address" in plain words, and writes nothing` (6 rows). Base: `TypeError: addRemote is not a function`.
  - `removes the remote named, its tracking branches and upstreams, and keeps the other`, and `refuses to remove a remote the repository lacks in plain words`. Base: `TypeError: removeRemote is not a function`.
- `tests/routes/git/git.test.ts`, the row `removeRemote` of the asking actions. Base: `AssertionError: removeRemote: expected 400 to be 200`. The two mirror rows. Base: `AssertionError: /mirrors/alpha-code: expected { Object (error) } to deeply equal { error: undefined }`.

## Judgment calls the brief left open

Each can be reversed. The first five are seen by a reader.

1. **The status bar's hover words.** A push that goes elsewhere is offered at 0 ahead and 0 behind, so the hover words "0 to pull and 0 to push against origin/main. Sync." would be false there. They read `Push main to fork/main.` The key is new, `sync_tip_push_to` in `statusbar.yml`, and the brief does not name it.
2. **A sync that pushes to a configured address** names the address as both name and place: `It pulls from origin at github.com/o/r and pushes to github.com/p/r at github.com/p/r.` The ruled sentence has a name and an address and there is no name.
3. **Add Remote while a write runs** is a muted row that opens nothing, with the running words as its hover words: `TreeItem` has no disabled state. The row is no key row, like the foot row of Branches.
4. **A remote with no address** has no Copy URL either. One with only a push address shows that address alone, without "pushes to".
5. **Commit and Push of a tab limited to a folder** keeps its folder sentence, between `Nothing is forced.` and the address sentence. The count of staged files stays in the question, since it counts files and not commits.
6. Push Tags on a branch that tracks a local branch, with no push remote configured, keeps today's question.
7. The query is taken from every `scheme://` address but `file://` and `ssh://`. A folder whose name holds `?` or `@` stays whole, and the copied form of an ssh address keeps a `?`.
8. In a line of git, a password with a blank in it ends at the last `@`, and a query without quotes ends at a quote or a blank.
9. The scp form with a port in brackets, `git@[host:22]:path`, is read as user, host and port. The deposit's `webAddress` answers its https address.
10. The deposit's `webAddress` also leaves out the password of an ssh address and the secrets of a helper form.
11. Push addresses are compared with the fetch address, and with each other, in their shown form.
12. An address in the place of a push remote is told from a name by a colon or a leading `/`, `.` or `~`.
13. A read of the remotes that fails for a reason other than time answers an empty list, as the other list reads do. A configuration file that is a device, such as `/dev/null`, is marked without its times, which move with every write to it.
14. A taken and a missing remote name are told by git's exit statuses 3 and 2. A name that begins with a dash is refused for removal too.
15. The name and the address typed in the form are trimmed.
16. The sentences of a clone and of a deposit's clone that name a url give its copied form.
17. The shell takes the words of the questions from `status.ts`, and the section takes `webAddress` from `repositories.ts`, since the layer table lets neither import the module that holds them.
18. `docs/apps.md` also gives `configuredPush`, which the ruling on C25 put into the state.

Ids, keys and paths that wait:

- The row id `remote:<name>` and the section id `remotes` meet no other id. git holds no two remotes of one name, and an empty name is refused.
- A read of the remotes in flight while the configuration changes is read again at the next refresh. One that ends after its root was dropped holds nothing (C29).
- The timer of "Copied" is cleared when the section closes, and a second copy restarts it.

The two readings the rulings accepted, for the text of the guarded entry:

- `http://u:12/TOK@<host>/...` is read as git reads it, host `u` and port 12, and stays whole.
- A host in brackets, as in `https://[::1]/@scope/x`, is a host and never a user part.

## The visible changes, for the look on landing

1. **Repositories view, a repository open, its sections.** Before: Branches, then Worktrees. After: `REMOTES` between them, with a count and one row per remote: the cloud glyph, the name, and `github.com/owner/repo` muted.
2. **The same, the pointer on a remote's row.** Before: no row. After: Copy URL, Open in Browser where there is a web address, Remove Remote. After a copy the button says `Copied` for 1.3 seconds. A refused clipboard says `The clipboard refused the copy.` on the message line.
3. **The same, the last row of the section.** Before: none. After: `Add Remote`, a form `Add a remote to <repository>` with Name and Address, both required.
4. **A repository with no remote.** Before: nothing. After: `No remotes` and `Add Remote`, its Name filled with `origin`.
5. **Remove Remote pressed.** After: `Remove the remote fork?` with `Its tracking branches go, and each branch that tracks one of them loses its upstream. Nothing changes at the address.`
6. **The questions of push, sync, publish, Commit and Push and Commit and Sync**, from the `...` menu, the Graph head, the commit box (with and without staged files) and the status bar.
   - A tracked branch 2 ahead. Before: `Push main to origin/main?`, `2 commits go to the upstream. Nothing is forced.` After: the same, then `The address of origin is github.com/owner/repo.`
   - `branch.main.pushRemote` set to `fork`, at 0 ahead too. Before: the same question about `origin/main`. After: `Push main to fork/main?`, `Nothing is forced. The address of fork is github.com/me/repo.` The status bar's hover words are `Push main to fork/main.`
   - `main` tracking `origin/dev` with `push.default` `current`. Before: `Push main to origin/dev?`. After: `Push main to origin/main?`, and a sync says `It pulls from origin/dev at ... and pushes to origin/main at ...`.
   - Push Tags in the `...` menu. Before: `Push every tag to the upstream's remote?`. After: `Push every tag to origin?` with the address sentence.
7. **The Graph, a right-click on `origin/main`** while `main` tracks it, and on a detached HEAD. Before: no menu. After: `Checkout (Detached)`.
8. **A remote at `git@nas:/git/x.git`.** After: `nas/git/x`, Copy URL and no Open in Browser. **A remote with another push address.** After: `github.com/owner/repo, pushes to github.com/me/repo`.
9. **Session view, the Changes section of a repository.** Before: five sections. After: `REMOTES` too, closed at first, with Add Remote and Remove Remote. **Deposits view, a deposit open.** After: `REMOTES` with Copy URL and Open in Browser only; a deposit with no remote says `No remotes`.

What to look at beside Tags and Branches: the row height, the muted detail, a long address cut with its whole text in the hover words, and the buttons' tab stops.

## Documents and comments re-read

| Text | State |
|---|---|
| `docs/apps.md:438`, the `git` channel | rewritten: the fields of a remote, and `configuredPush` |
| `docs/HELP.md:156`, "A chosen row shows its commit box, Changes, Graph, Stashes, Tags, Branches and Worktrees over the mirror" | **false now**: Remotes is missing. Not edited, as the brief says |
| `docs/HELP.md:159`, what acts on the mirror only and what goes through the deposit's route | still true |
| `docs/HELP.md:218` to 240, git's settings and actions | still true |
| `docs/data-map.md` and `docs/decks.md`, every hit of "remote" | still true, none names the section or the channel |
| Head comments of `run.ts` (its list of git's forms), `state.ts`, `parse.ts`, `autofetch.ts`, `git-start.ts`, `mirrors.ts`, `mirror-root.ts`, `git-reads.ts`, `git-remote.ts`, `deposit-git.ts`, `deposit.ts`, `repositories.ts`, `status.ts`, `repo-entries.svelte.ts`, `change-tree.ts`, `changes-folds.ts`, `CommitBox.svelte`, `RepoSections.svelte`, `section.ts`, `stash-tag.ts` | rewritten where the change made a sentence false |

A grep of `src`, `tests`, `docs`, `README.md` and `utils` for the old paths of the moved files finds none. A grep of the added comments and test titles for the banned history words finds only uses about order and state, such as "The marks are taken before git reads the remotes".

## The moved files

Each move keeps a file or a folder within its limit.

| Old | New |
|---|---|
| `src/lib/server/core/git/reads.ts` | `src/lib/server/core/git/reads/reads.ts` |
| `src/lib/server/core/git/compare.ts` | `src/lib/server/core/git/reads/compare.ts` |
| `src/lib/state/sources/repositories/review-comment.ts` | `src/lib/state/sources/repositories/diff/review-comment.ts` |
| `src/lib/views/shared/changes/branch-state.ts` | `src/lib/views/shared/changes/row/branch-state.ts` |
| `src/lib/views/shared/changes/repo-shape.ts` | `src/lib/views/shared/changes/row/repo-shape.ts` |
| `src/lib/views/shared/changes/refs/RepoRow.svelte` | `src/lib/views/shared/changes/row/RepoRow.svelte` |
| `src/lib/views/shared/changes/refs/RunningName.svelte` | `src/lib/views/shared/changes/row/RunningName.svelte` |
| the git types of `src/lib/data/model/model-sessions.ts` | `src/lib/data/model/files/model-git.ts` |
| the question words of `src/lib/state/sources/repositories/repositories.ts` | `src/lib/state/sources/repositories/questions.ts` |

`agents/guarded.md:102` (the Code line of G28) names `src/lib/state/sources/repositories/review-comment.ts` and needs its new path at landing. It is the one path under the three folders of the moves that a check of the whole file finds gone.

## What was wrong in the brief

- Item 5's rule for Push Tags on a detached HEAD and on a branch with no commit, item 5's place of a push that goes to another branch of the same remote, and item 2's rule on the query in git's lines and in `webAddress`. The evidence is the first run above; all three are ruled and built.
- Nothing else in it was found wrong. No library was found that would cover part of this work beyond the two the brief names.
