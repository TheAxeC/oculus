# O242 report: handed back after the cases' first run

## NOT done

Items 1 to 6 are not built and none of the eight checks has run. No file under `src/`, `tests/`, `config/` or `docs/` is changed: `diff -rq` of the four folders against `.agents/worktrees/O242-base` prints nothing. The first run of the cases shows two rules of the brief that give a false question, and a third that lets a token through, so the build waits for a ruling on each, as the brief asks.

## The cases that need a ruling

### 1. C25: Push Tags on a detached HEAD, or on a branch with no commit, names the wrong remote

The rule (item 5): the remote is "for Push Tags the branch's push remote, else `origin`, else the only remote". C25 says the same for a detached HEAD.

The run: a repository with the remotes `origin` and `fork`, the tag `v1`, `remote.pushDefault` set to `fork`, a detached HEAD, then `pushTags` of `git-remote.ts`.

```
Push Tags: {"ok":true,"output":"","error":""}
git tag at origin: (nothing)
git tag at fork: v1
```

The rule gives `Push every tag to origin?` with the address of `origin`, and the tags go to `fork`. No branch is checked out, so `for-each-ref` marks no line with `HEAD` and no push remote is known.

The same holds for a branch with no commit, which `for-each-ref` does not list: with `branch.main.pushRemote` set to `fork`, `pushTags` sent `v1` to `fork` and nothing to `origin`.

- (a) Recommended. The read that fills the held remotes also reads the push remote git is configured with for what is checked out: `remote.pushDefault`, and for a branch with no commit `branch.<name>.pushRemote` first and `branch.<name>.remote` last. The state carries it, shown and marked as an address when it is one. The rule becomes: the branch's push remote, else the configured one, else `origin`, else the only remote. For: the question is true wherever git sends the tags. Against: one more `git config` where the remotes are read, none on a refresh with nothing changed.
- (b) Push Tags sends the remote the question names, `git push --tags origin`. For: the question is true. Against: it overrides what the reader configured git to do.
- (c) The rule as written. The lazy option: the question names a remote the tags do not go to.

### 2. Visible change 6: a push that goes to another branch of the same remote

Visible change 6 says: "When git pushes the branch to another place than its upstream, the question names that place". Item 5 carries that out only for another remote.

The run: `main` tracks `origin/dev`, `push.default` is `current`.

```
for-each-ref [%(upstream:short)] [%(push:short)] [%(push:remotename)]: [origin/dev] [origin/main] [origin]
the question today: Push main to origin/dev?
push: {"ok":true,"output":"","error":""}
git branch at origin: * main
```

The rule of item 5 keeps `Push main to origin/dev?`, and the push made `origin/main`. `push.default=matching` and a `remote.origin.push` of `main:review` do the same: `%(push:short)` answers `origin/main` and `origin/review` there. It answers the upstream itself in the usual setting, and nothing where git would refuse the push (`main` tracks `origin/dev` with `push.default` unset: "The upstream branch of your current branch does not match"), where it goes to another remote, and with `push.default=nothing`.

- (a) Recommended. `REFS_FORMAT` also asks `%(push:short)`, from the `for-each-ref` that runs already. When it is not empty and is not the upstream, it is the place in the question, and the question has the form of a push that goes elsewhere: `Push main to origin/main?`, `Nothing is forced. The address of origin is ...`, asked at 0 commits ahead too. The sync question keeps the upstream, as decision 3 says. For: the question names where the push goes, and no process is added. Against: one more field on a branch.
- (b) Item 5 as written, another remote only. The lazy option: the question names a branch the push does not reach.

### 3. C24: a token in the query of an address is in git's failure lines

The rule (item 2): what is taken out of git's lines is the user part of an http address and the password of an ssh one, and "the rest of the line stays as git wrote it". Item 1 says a token never leaves the server.

The run: `origin` at `http://127.0.0.1:<port>/o/r.git?private_token=X`, a server that answers 404, then `fetchAll` and `pushTags`.

```
fetch: repository 'http://127.0.0.1:64336/o/r.git?private_token=X/' not found
Push Tags: repository 'http://127.0.0.1:64336/o/r.git?private_token=X/' not found
```

The deposit's `webAddress` answers `https://host/o/r.git?private_token=X` with the query whole, so a deposit's push writes it into `code_availability.url`; the brief says that answer changes only in its user part.

- (a) Recommended. The query of an http address is taken out of git's lines as its user part is, and out of the deposit's `webAddress`, so out of `code_availability.url`. For: no form of a token leaves the server or is written into a manifest. Against: `webAddress` changes in one more respect than ruling 1013 Q3 names.
- (b) Out of git's lines only. For: ruling 1013 Q3 stays word for word. Against: the manifest gets the token.
- (c) As written. The lazy option: the token reaches the page and the manifest.

### Two inputs where the rule on the user part is read narrowly, no ruling needed unless it is to differ

- `http://u:12/TOK@127.0.0.1:<port>/o/r.git`: the text after the colon reads as a port, so the rule leaves the address whole and `TOK` is shown. git reads it so too: `unable to access 'http://u:12/TOK@127.0.0.1:<port>/o/r.git/': Could not resolve host: u`. The address works for no git command, and cutting it would damage `https://host:8080/@scope/x`. I build the rule as written.
- `https://[::1]/@scope/x`: the text before the first `/` reads `<name>:<text that is not a port>`, so the rule taken literally cuts the path. I read a host in brackets as a host, never as a user part.

## The open items of the state file, verbatim

The section "Open items" of `orchestrator-state.md` in this worktree holds no item.

## The cases' first run

Run on the unchanged tree with vitest from a temporary folder outside it, with `GIT_CONFIG_GLOBAL` a file of that folder and `GIT_CONFIG_SYSTEM` `/dev/null`. No command line held git's push, and nothing left 127.0.0.1. The case files and their whole output are in `/private/tmp/claude-502/s/471948046643/scratchpad/o242.8VwJgJ/cases/` (`first.test.ts`, `query.test.ts`, `places.test.ts`; `first.txt`, `query.txt`, `places.txt`). `first.test.ts`: 11 passed; the other two: 1 passed each. The cases print what they find and assert nothing of it.

| Case | How | Result on the unchanged tree |
|---|---|---|
| C1 | `readState`, git's starts traced | `remotes` `[]`, `localCommits` 0, no `rev-list --not`, no `git remote`. The list is missing |
| C2 | `readState`, `canPublish` | `remotes` `[]`, `canPublish` false. The status bar offers Publish only where `!detached` (`repo-entries.svelte.ts:242`, read) |
| C3 | `readState` | `remotes` `[]`; there is no section |
| C4 | `readState`, `webAddress` of the deposit | names only in the state; `webAddress` answers `https://user:tok@github.com/o/r` |
| C5 | the same | `webAddress` answers `https://tok@github.com/o/r` |
| C6 | the same | `https://github.com/o/r` |
| C7 | the same | `https://git.host.org/me/r` |
| C8 | the same | `/tmp/some/where`, `file:///tmp/x` and `alex@nas:/git/x` as written; `https://nas//git/x`; `https://github-work/o/r` |
| C9 | the same, and a fetch | `webAddress` answers each address with its password whole; for `u:T/OK` git's line is `unable to access 'http://u:T/OK@127.0.0.1:<port>/o/r.git/'`, for `u:T@OK` it is `'http://OK@127.0.0.1:<port>/o/r.git/'`; `https://host/@scope/x` whole |
| C10 | `git remote -v` | `origin<tab><address> (fetch) [blob:none]` |
| C11 | `git remote -v` | `bare<tab>` alone. A remote with only a push address prints `only<tab>`, then `only<tab>/tmp/p (push)` |
| C12 | `git remote -v` | one `(fetch)` line, two `(push)` lines |
| C13 | `askPush`, `pushWords`, `syncWords`, then `push` | `Push main to origin/main?`, and at 0 ahead "origin/main already holds every commit of main, so there is nothing to push."; `push` made `main` at `fork`. The same words for `remote.pushDefault` |
| C14 | ten `readState`, traced | `git remote` 0 times for a tracked branch, 10 times for one with no upstream |
| C15 | `git remote -v` under a global `insteadOf` | git gives `https://mirror.example/o/r`; no address is in the state |
| C16 | `readState` of a linked worktree | `["origin"]` for its branch with no upstream |
| C17 | `handleGit`, each of the six bodies | 400 "The body is not a git action"; `.git/config` unchanged |
| C18 | `handleGit` | 400 "The body is not a git action", confirmed or not |
| C19 | `handleGit` on a mirror | 400 "The body is not a git action" |
| C20 | `refKind`, `refMenu` | `none` and an empty menu, with `main` tracking `origin/main` and on a detached HEAD |
| C21 | `TOK@` at a server answering 401 | fetch, pull, push, sync, publish, Push Tags, and the deposit's fetch, push and tag push each say `could not read Password for 'http://TOK@127.0.0.1:<port>': terminal prompts disabled` |
| C22 | `repo-entries.svelte.ts:216` and 242, read | a tracked branch draws Sync, and Publish Branch is the `else`, so it is not drawn whatever the list holds |
| C23 | `readState`, `pushWords` | `TOK` is not in the state; the question is `Push main to origin/main?` |
| C24 | `readState`, `webAddress`, a fetch answering 404 | names only in the state; ruling 3 above |
| C25 | `pickedStashTag`, then `pushTags` | the question is `Push every tag to the upstream's remote?`; with the only remote `backup` the tags go there; with two and no `origin`, "No configured push destination."; ruling 1 above |
| C26 | `repoMenuGroups` | `publish:backup` and `publish:origin` are both offered |
| C27 | `readState` of an inner folder | `["origin"]`; git names the file `.git/config`, relative to the repository's top |
| C28 | `readState` | `[]`, then `["late"]` once the included file is made; `["late","own"]` with a `config.worktree` |
| C29 | read | nothing of the remotes is held, so there is no race |
| C30 | the deposit's `push` and `state` | the manifest gets `url: https://TOK@github.com/owner/alpha`, the answer says `Pushed to https://TOK@github.com/owner/alpha`, and the state answers `https://TOK@github.com/owner/alpha.git` |

Facts of the brief that the run confirms: `%(upstream:remotename)` and `%(push:remotename)`, the push remote given as an address, and git's own answers for a taken name (`error: remote origin already exists.`), an invalid one (`'a b' is not a valid remote name`) and a missing one (`No such remote: 'nope'`). `git remote add -- -x x` succeeds, so the refusal of a name that begins with a dash has to come from the route, as the brief has it.

## DONE / NOT DONE

| Part | State |
|---|---|
| The first run of C1 to C30 | DONE, the table above |
| Items 1 to 6 | NOT DONE, they wait for the rulings |
| Checks 1 to 8 | NOT DONE, nothing is built |
