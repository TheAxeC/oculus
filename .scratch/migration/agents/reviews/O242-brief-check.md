# Step O242 brief check (on main at aa518ea9b)

Read-only check. `git status --short` at the end shows the same four lines as at the start: `orchestrator-state.md`, `plan.md` and `queue.md` modified, the brief untracked. Runs marked "scratch" were made with git 2.49.0 in `mktemp -d` folders with `GIT_CONFIG_GLOBAL=/dev/null`.

The findings that matter most:
- **Secrets that still reach the page:** 6.1, 6.2, 6.3, 6.4.
- **The mirrors reader the brief does not know of:** 1.1.
- **Push Tags on a branch with no upstream:** 6.5.
- **Deposits view remote:** 6.6.
- **Held remotes at a root inside a repository:** 6.7.

Findings that would change what the reader sees beyond the step line and the ruling, so for the user: 5.2, 6.4 (its second half) and 6.10.

## 1. Names

`grep -rnw "remotes\|remoteNames\|REFS_FORMAT\|GitBranch\|refKind\|sectionKeyRows\|webAddress\|MIRROR_REFUSED\|CONFIRMED\|ACTIONS\|parseRefs\|SECTIONS" src tests utils docs README.md`, then narrower greps per name. Hits outside the write list:

- `readState` (how it gets the held remotes): `src/lib/server/root/watch/repos/mirrors.ts:22,89`. It is a second production caller. See 1.1.
- `fetchFailures()` ("made where `fetchFailures` is made"): `src/lib/server/root/context.ts:355` is in the list. It is handed on through `startGit`, and mirrors are started by `startMirrors`, in `src/lib/server/root/watch/repos/git-start.ts:161`, which is outside. See 1.1.
- "Graph, Stashes, Tags, Branches and Worktrees": `mirrors.ts:3-4` is outside, and its list becomes incomplete. `docs/HELP.md:156` and `:159` become incomplete; that page is the orchestrator's. Every "five sections" or "five heads" hit (`changes-folds.ts:11,105,320,328`, `ChangesSection.svelte:22,91`, `ChangesRepository.svelte:77`, `RepoSections.svelte:74`) is inside the list.
- `GitState.remotes`: `docs/apps.md:438` is outside. See 1.3.
- `webAddress`: there are two functions of this name. The deposit one is `deposit-git.ts:688`, used by `deposit.ts:305` and `deposit-remote.ts:109,153,173`; its answer is unchanged. The other is `src/lib/data/places/hub-address.ts:48`. See 1.4.
- `syncWords`, `publishWords`, `pickedStashTag`, `pickedRemote`: `src/lib/views/boards/deposits/Deposits.svelte:313-314` calls the last two and is outside. See 1.2.
- `REFS_FORMAT`, `parseRefs`, `GitBranch`, `sectionKeyRows`, `SECTIONS`, `MIRROR_REFUSED`, `CONFIRMED` and `ACTIONS` of the git route, `refKind`, `RepoStatus.remotes`: no hit outside the paths is made false. `compare.ts` has its own `RefKind` type, which is unrelated. `tests/fixtures/sessions-fixture.ts:145` is in the list.

Findings:
- **1.1** `mirrors.ts` is missing from "What is on the tree" and from the paths.
  - The Deposits view's states come from its `readState` call at line 89, not from the git watcher. The premise "It reads each root through `readState`" names only `watch/git.ts`.
  - "Let go when the watcher drops the root" also needs its `forget` (lines 78-81). Without it, the section in the Deposits view has no held remotes, or starts a process on every refresh.
  - `mirrors.ts` and `git-start.ts` belong in the paths. `context.ts` has 875 lines against the limit of 880, and the brief's "Full or nearly full" list omits it.
- **1.2** `Deposits.svelte` and `DepositList.svelte` are missing from the paths. `pickedStashTag` is given no git state today, so Push Tags cannot name an address without a change at line 313. Finding 6.6 needs both files.
- **1.3** `docs/apps.md:438` documents `remotes` among the fields an app receives on the `git` channel. The change from `string[]` to records is a wire format change for apps. The brief does not name it as a decision, and `docs/apps.md` is not in the paths, although `spec.md` ("What every package obeys", last sentence of "After changing a name ...") sends what an app builder meets there.
- **1.4** `hub-address.ts:8` says its `webAddress` "is the one check of an address the page opens": http or https, parses, no user name or password, at most 2048 characters. The brief asks for that check ("Only an `http:` or `https:` address that parses is ever handed to the browser") without naming it. A builder would write a second one, which makes the comment false and duplicates a rule (`spec.md`, principles: "a parser, a fold or a rule exists once and is reused").

## 2. The step line

- (1) section, count, name and address: items 1, 2 and 3.
- (2) Copy URL, Open in Browser only with a web address, Remove: item 3 and visible change 2.
- (3) Add Remote with a name and an address: items 3 and 4.
- (4) "No remotes" with Add Remote: item 3's words, visible change 4, C3.
- (5) the question of Remove: item 4 and the dictated words.
- (6) push, sync and publish questions: item 5.
- (7) Checkout (Detached): items 1 and 6.
- (8) a username or token never shown and never copied: items 1 and 2, only in part. See 6.1 to 6.4.
- (9) another push address: items 1, 3 and 5.
- (10) Session view and Deposits view: item 3.
- Last sentence, read again when the configuration changes: item 1.
- Ruling Q1 (b): item 3. Q2: item 5. Q3: item 4.

Findings: none without a requirement. Part (8) is served only for the list of remotes, not for the other places an address is shown (section 6).

## 3. Premises

Matches:
- `state.ts:282-283` and its comment.
- `refKind` and `refMenu`.
- The readers of `remotes`.
- `autofetch.ts:18`.
- `parse.ts:150`; the uses of `REFS_FORMAT` in `git-write.ts:383`, `git-refs.ts:175` and `git-index.ts:457`.
- `git-write.ts:665-667` and its two callers.
- `paths.ts:27`.
- The `run.ts` head list.
- `ACTIONS`, `CONFIRMED`, `OPERATIONS`, `MIRROR_REFUSED`.
- The three callers of `RepoSections.svelte`.
- `change-tree.ts:398`; `changes-folds.ts:68`; `deposit-acts.ts:105`; `repositories.ts:656-685`; `deposit-git.ts:688`.
- Ten items in each of the seven folders named.
- 876, 862, 842 and 812 lines.
- `sh utils/unused-exports.sh | wc -l` printed 322.
- The glyphs `remote_branch`, `copy`, `launch`, `trash` and `add` exist.
- `git remote -v` (scratch): `insteadOf` applied, one `(push)` line per push address, ` [blob:none]` after `(fetch)`, `none<tab>` for a remote with no address, `team/x` accepted.
- `ls docs/adr`: no such file.

Findings:
- **3.1** "empty for a branch that tracks nothing" is false when a push remote is configured. Scratch, `for-each-ref` with `refname:short|upstream:short|upstream:remotename|push:remotename`:
  - With `remote.pushDefault=fork`: `other|||fork`, and `local|main|.|fork` for a branch that tracks a local branch.
  - With `branch.other.pushRemote=fork`: `other|||fork`.
  - So item 1's "A branch that tracks a local branch has neither" and item 5's "gives no sentence" are wrong there: `git push` goes to fork, and the question must name it.
- **3.2** The git watcher premise is incomplete: `mirrors.ts` (1.1).

## 4. Cases and checks

C1 to C22 were read against `spec.md`. None breaks a rule, and none asks for work on a place the step does not change. C21's line is made by `fetchFailureOf` in `state.ts`, inside the paths.

- Verification: every test folder of command 2 exists, as do `utils/tree/folder-check.sh`, `utils/unused-exports.sh`, the `diagrams` and `check` scripts and node v24.21.0 (tested with `[ -e ]` and by reading `package.json`). `sh utils/tree/folder-check.sh` exits 0 on main.
- G6, G30 and G33 exist in `guarded.md` and cover the tests the brief names.

Findings:
- **4.1** C4 says neither `user` nor `tok` is "anywhere in the state sent to the page", and item 1 says such an address "never leaves" the server. That cannot hold while the places of 6.1, 6.2 and 6.4 stand, and no item tells the builder to change them.

## 5. The question

- C1 to C6, C8, C10 to C12, C14 to C20, C22: could each pass without the goal being reached? No. Each states a result in the state, on the row or in the repository.
- C7: no for the row; see 6.10 for the copied form.
- C9: yes, see 6.1. It asks only about the shown and copied forms, while git's own failure line prints part of the same password.
- C13: yes, see 5.2.
- C21: yes, see 5.1.
- Items 1, 3, 4 and 6: no. Item 2: yes, through 6.3. Item 5: yes, through 6.5 and 6.6.

Findings:
- **5.1** C21 can pass with the token still shown. It names a fetch only, and no item of "What to build" asks for the change it needs (6.1).
- **5.2** C13 can pass while the question contradicts itself.
  - With `pushRemote=fork` the words would read "Push main to origin/main?", "2 commits go to the upstream. Nothing is forced.", "The address of fork is ...". The existing keys are `git.push_confirm` and `git.push_detail` (`config/text/views/sessions/changes.yml:100-103`).
  - Push Tags reads "Push every tag to the upstream's remote?" (`repositories.yml:255`), which is false in the same case and in 6.5.
  - Either the existing sentences name the push remote too, or the contradiction is accepted. This is a visible wording the ruling does not decide, so it goes to the user.

## 6. Implied inputs

A code step. Inputs that are covered: a mirror root, no remote, no address, a detached HEAD, a hand edit, a global `insteadOf`, a linked worktree, slash names, partial clone, two push addresses, refused names, an unconfirmed Remove.

Findings, each missing from "Cases", with its expected result:

- **6.1 A token in git's own error lines, on any write.** Scratch, a remote `http://SECRETTOK@127.0.0.1:18931/o/r.git` answering 401 with `GIT_TERMINAL_PROMPT=0`:
  - `git fetch` and `git push` both print `fatal: could not read Password for 'http://SECRETTOK@127.0.0.1:18931': terminal prompts disabled`.
  - A bare `@` in the password (C9's form) prints `unable to access 'http://SECRET@127.0.0.1:1/x/'`. A bare `/` in it prints `https://user:SEC/RET@...` whole. git hides only the plain `user:password@` form.
  - These lines reach the page through `fetchFailure`, through the answer of push, pull, sync and publish (`git-routes.ts`, `error`), and through a failed mirror fetch of the deposit checks.
  - Expected: no line of fetch, pull, push, sync, publish or push tags, on either route, holds the user part. An item of "What to build" must say so.
- **6.2 An address where git keeps a remote's name.** `branch.<name>.pushRemote` (and `branch.<name>.remote`) may hold an address. Scratch: `%(push:remotename)` printed `https://SECRETTOK@github.com/p/r.git`.
  - Item 1 puts that value on each branch of the state, so the step itself would send a new secret to the page.
  - Expected: a value that is not the name of a listed remote is never sent; the address, if shown, is its shown form.
- **6.3 A token in the query.** For `https://host/o/r.git?private_token=X`, "Shown" drops the query, but "Copied" ("an address without a user part is copied exactly as git gives it") and "Web" (only the user part and `.git` go) keep it. That breaks part (8), "a token held in an address is never shown and never copied".
  - Expected: no copied or web form holds the query.
  - A helper form such as `foo::https://u:tok@host/x` also needs a stated result: the user part out, no web address.
- **6.4 The deposit's own answers.**
  - `deposit.ts:482` sends `remote: await remoteUrl(deposit.at)`, the raw address with its token, to the page in `GET /api/deposit?id=`. My grep found no view that reads it, so the field can be cleaned or dropped. Expected: no user part in that answer. `deposit.ts` is not in the paths.
  - `recordPush` (`deposit-remote.ts:65-83`) writes `webAddress(remote)`, which keeps a user part, into the project's `code_availability.url`. The project card draws that field when there is no `repository.url` (`CardAddresses.svelte:28`). The brief freezes this with "What `webAddress` answers for a deposit stays as it is". It is existing behaviour, but it shows a token in the hub's own file and on a card. Changing it alters what a deposit push writes, so whether it is in this step goes to the user.
- **6.5 Push Tags with no upstream, or on a detached HEAD.** The menu offers it there (`stashTagGroups` has no condition). Scratch: `git push --tags` from a branch with no upstream and from a detached HEAD pushed to `origin`. With one remote not named origin it pushed to that one. With two and no origin it failed with "No configured push destination".
  - Item 5 defines the remote only "for a branch with an upstream" and for a publish, so a question of push would show no address.
  - Expected: the push remote if configured, else `origin`, else the only remote, else no sentence.
- **6.6 A deposit mirror with a second remote.** With remotes `backup` and `origin`, every publish control but the menu picks `remotes[0]`, which is `backup`, while `depositRoute` sends publish as the deposit's push to `origin` (`deposit-git.ts` `push`).
  - The brief gives `deposit.svelte.ts` as the place "where the state of a mirror is made". `depositGit` serves only the pane; the list's rows (`DepositList.svelte:195`) and the `...` menu (`Deposits.svelte:158,313-314`) read `mirrorFor` directly.
  - Expected: from the row, the menu, the Graph head and the commit box alike, a branch with no upstream and Push Tags name `origin`; a branch with an upstream names its push remote.
- **6.7 A root that is a folder inside a repository.** Scratch, from `sub/deep`: `git config --list --show-origin` prints `file:.git/config`, relative to the repository's top and not to the folder git was pointed at. Resolved against the root, that file does not exist, so a changed configuration is never seen.
  - Expected: names are resolved against the top, and an edit is seen at the next read.
  - A submodule and a linked worktree print absolute paths. A worktree with `extensions.worktreeConfig` adds `config.worktree`, which should be among the files watched.
- **6.8 An included file that is not there yet.** Scratch: with `include.path` naming an absent file, `--show-origin` lists the key but not that file as an origin. "Appeared" is promised for the files git took the configuration from.
  - Expected: the absent include is among the files looked at, so its appearance is seen.
- **6.9 The configuration changed, or the root dropped, while a read is in flight.** Expected: the files' marks are taken before `git remote -v` runs, so a change during the read is read again; a read that ends after the watcher dropped the root holds nothing. `spec.md` ("Every id or key a step introduces ...") asks for these states.
- **6.10 ssh remotes with no https side.** `git@nas:/git/x.git`, or an ssh host alias such as `git@github-work:o/r.git`. By the brief, Copy URL gives `https://nas//git/x.git` or `https://github-work/o/r.git`, and Open in Browser opens an address that does not exist, while C8 gives `alex@nas:/git/x` no web address.
  - Decision 3 (an ssh address is copied as https) follows from part (8) read literally, but visible changes 1 to 9 do not say it, and the reader sees it: what is copied is not what git uses. It should be its own before and after line for the user, with the result for these two forms stated.

## 7. ADRs

- No record: `ls docs/adr` answers "No such file or directory".

Findings: none.

## 8. Dictated text

- `Remotes`, `No remotes`, `Add Remote`, `Copy URL`, `Open in Browser`, `Remove Remote`, `Name`, `Address`: hold. ASCII, title case for actions as the neighbours have.
- `Remove the remote {0}?`: holds.
- `Its tracking branches go, and each branch that tracks one of them loses its upstream. Nothing changes at the address.`: holds. It matches what `git remote remove` does and what part (5) asks.
- `The address of {0} is {1}.`: holds for one address. See 8.1.
- `It pulls from {0} at {1} and pushes to {2} at {3}.`: holds for one address each.
- `{0}, pushes to {1}`: holds.

Findings:
- **8.1** With several push addresses ("with several, all of them", C12) the sentence reads "The address of fork is A, B." and no separator is dictated. A plural form and the separator are needed.
- **8.2** Words the reader will see that the brief asks for but does not give: what the Copy URL button says after a copy and on a refused clipboard; the refusals of item 4 (empty name, name with a dash, name git does not take, name already there, name not there, empty address, address with a dash); the mirror's refusal; the message, detail and verb of the Add Remote dialog. `spec.md` makes a visible change outside the brief's lines a finding, so they belong in the word list. No refusal may repeat the address typed.

## Declined to judge

- Every on-screen matter (the cut of a long address, the copied state, focus and tab stops): no page was run; the look at landing settles it.
- The verification suites and `npm run check`, `npm run diagrams`: not run, as the task says.
- Whether 5.2, the second half of 6.4 and 6.10 are changed or left: the user's call.
- Libraries checked: the two verdicts were read, not rerun.

## Closed

- 1.1, 3.2: `mirrors.ts` and `git-start.ts` under "What is on the tree", in item 1 and in the paths; `context.ts`'s 875 lines named.
- 1.2, 6.6: `Deposits.svelte` and `DepositList.svelte` in the paths; item 5's bullet on the Deposits view; C26.
- 1.3: ruling 1013 Q4; `docs/apps.md` in item 1 and the paths.
- 1.4: item 2 names `webAddress` of `hub-address.ts` as the check before an address is opened.
- 3.1: the premise on `push:remotename` corrected; items 1 and 5 follow it; C13.
- 4.1, 5.1, 6.1: item 2's bullet on git's lines; C9 and C21 widened.
- 5.2: ruling 1013 Q1; visible change 6, item 5, C13.
- 6.2: item 1's bullet on a push remote given as an address; C23.
- 6.3: the query and the helper form in item 2; C24.
- 6.4: ruling 1013 Q3; item 2; C30.
- 6.5: item 5's rule for Push Tags; C25.
- 6.7, 6.8, 6.9: item 1's bullets on the files, their marks and a dropped root; C27, C28, C29.
- 6.10: ruling 1013 Q2; visible change 8, item 2; C6, C7, C8.
- 8.1: the plural sentence and its separator in item 5.
- 8.2: the words of the copy, the dialog and the refusals.
- Dictated lines added or rewritten after the check, each read against `agents/spec.md` and holding: `Push main to fork/main?`, `Push every tag to {0}?`, `Nothing is forced.`, `The addresses of {0} are {1}.`, `Copied`, `The clipboard refused the copy.`, `Add a remote to {0}`, and the seven refusals.

Agent usage: a914fdbabce483d92, claude-opus-5-6, 356209 tokens, 55 tool uses, 7.6 minutes.
