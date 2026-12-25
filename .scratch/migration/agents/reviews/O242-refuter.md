# Step O242 refuter report (on /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O242, base 5fed788fd)

## Verification (rerun by the reviewer)

```
npx vitest run --maxWorkers=4 --reporter=dot <the folders of the brief's check 2>
  Test Files  12 failed | 266 passed (278)
       Tests  37 failed | 3610 passed | 9 skipped (3656)
  (load average 16 to 20; 34 "Error: Test timed out in 5000ms." and one AssertionError in tests/routes/git/credentials.test.ts)
the 12 failed files again, with --testTimeout 180000 --hookTimeout 180000
  Test Files  12 passed (12)
       Tests  190 passed (190)
npx prettier --check --ignore-unknown <the 75 changed files>
  All matched files use Prettier code style!
npx eslint --no-error-on-unmatched-pattern <the changed files of src and tests>
  exit 0, no output
npm run check
  COMPLETED 5031 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
the ASCII gate over the changed files, docs/diagrams left out
  nothing printed
sh utils/unused-exports.sh | wc -l
  322
sh utils/tree/folder-check.sh
  exit 0
the builder's case programs, run from a copy in my scratch folder
  after:  Test Files  1 passed (1)   Tests  8 passed (8)
  ui:     Test Files  1 passed (1)   Tests  3 passed (3)
  after: the printed results equal the builder's once ports and temporary paths are normalised, but for one commit hash; ui: equal to the builder's
my own programs, over scratch repositories with folder addresses, pushes through the product's functions
  matrix (29 configurations, the question beside the ref the push made):  Tests  1 passed (1)
  secret (address forms, the state, the two actions, the held read):      Tests  3 passed (3)
```

- `npm run diagrams` was not run, since it writes into the worktree. `tests/checks/diagrams` ran in check 2: its files ran out of time there and passed in the second run.
- The one AssertionError: the `adopt` and `fetch` case of `credentials.test.ts` was handed a `push` that this case does not start. By reading, it belongs to the case before it, which had run out of time and was still running. The file passes in the second run, and the step does not change it.

## Verdicts

Items of the brief's "What to build", in its numbering:

- 1: violated, Behaviour 1 and Behaviour 2.
- 2: holds. The 18 rows of `git-address.test.ts` and 21 further forms of mine follow the item's rules as written. Behaviour 2 and Behaviour 5 are forms those rules do not reach.
- 3: holds. `Remotes.svelte` read whole beside `Tags.svelte`, `Branches` and `Stashes`; the `ui` program rerun.
- 4: violated, Spec 1.
- 5: violated, Spec 2, Spec 3 and Behaviour 3.
- 6: holds. C20 rerun; the local branch is looked up first.

Cases of the brief's "Cases", each from the rerun of the builder's programs unless said otherwise:

- C1: met, `remotes` holds `origin`, `localCommits` 0, no `rev-list --not --remotes`.
- C2: met, `remotes` filled on a detached HEAD, no Publish Branch.
- C3: met, an empty list, "No remotes" and Add Remote.
- C4: met, the three forms as written, neither `user` nor `tok` in the state.
- C5: met, copied without `.git`.
- C6: met, copied as written.
- C7: met, the port shown, the web address without it.
- C8: met, no Open in Browser for the five.
- C9: met for the addresses it lists.
- C10: met, the address without ` [blob:none]`.
- C11: met, the name alone with Remove only.
- C12: met, the row and the question give the push addresses. My `pushurl` and `pushInsteadOf` runs name the address the push reached.
- C13: met, for `pushRemote` and `pushDefault`, at 0 ahead too.
- C14: met, 1 `git remote` over ten reads with nothing changed.
- C15: met. The held read also follows `includeIf`, `hasconfig` and a root that is a symbolic link with 0 starts on an unchanged refresh (my run).
- C16: met.
- C17: met for its six inputs, the configuration unchanged. Spec 1 is an input it does not list.
- C18: met, refused without `confirm: true`; with it the other remote's branches kept.
- C19: met, both refused on a mirror.
- C20: met, Checkout (Detached) in both states.
- C21: met, 54 runs, 0 holding `TOK`.
- C22: met.
- C23: met, `Push main to github.com/p/r?` with no address sentence.
- C24: met.
- C25: met, the two added rows among them. My runs with `pushDefault` and with `branch.main.remote` alone name the remote the tags reached.
- C26: met, every one names `origin`.
- C27: met.
- C28: met.
- C29: met.
- C30: met, no `TOK` in the manifest or in the route's answer.
- C31: met, `origin/main`, and `origin/review` for the refspec.

## 1. Spec

1. src/lib/server/git/git-remote.ts:125: "return judged.ok ? '' : words(text, 'server.git.not_remote_name', name);"
   - What is wrong: the refusal repeats what was typed as the name, whatever it is. The brief says "No refusal repeats an address", and ruling 1012 names a refusal among the places a token never reaches.
   - Failure scenario: a reader pastes `https://u:TOK@h/x` into the field Name of Add Remote. My run of the route answered `400 {"error":"The name https://u:TOK@h/x is not a remote name git accepts"}`. The pane's message line then shows the token. `removeRemote` (line 162) uses the same sentence.
   - Verdict: item 4 violated.
2. src/lib/state/sources/repositories/questions.ts:106: "if (to === null || held === undefined || held.address === '') return addressSentence(to);"
   - What is wrong: `pushSentence` leaves the sentence out for a push remote that is an address, and `syncSentence` does not. Item 5 says such a place "then has no address sentence".
   - Failure scenario: `main` tracks the local branch `base`, and `branch.main.pushRemote` is an address. In my run the sync detail was `Nothing is forced. The address of <F> is <F>.`, with `<F>` the same folder twice. By reading, the same comes out where the upstream's remote has no address or is not listed. A test on `branch.pushRemote?.address` before this return ends it.
   - Verdict: item 5 violated.
3. src/lib/state/sources/repositories/questions.ts:75 and config/text/statusbar.yml:66: "return t('git.push_address_sync', from.name, from.address, to.name, at);" and "sync_tip_push_to: Push {0} to {1}."
   - What is wrong: two texts a reader sees are not in the brief's words or its rulings. They are the report's judgment calls 1 and 2.
     - A sync to a configured address reads `It pulls from origin at github.com/o/r and pushes to github.com/p/r at github.com/p/r.`, which gives one address as both name and place.
     - The status bar has new hover words, `Push main to fork/main.`
   - The report discloses both as judgment calls. Neither is an open item for the user, which a visible text nothing names calls for.
   - Failure scenario: `branch.main.pushRemote` set to `https://github.com/p/r.git` on a branch that tracks `origin/main`; Sync asks with the doubled address. The user first sees both texts after landing.
   - Verdict: item 5 violated for the first text; the second is outside the items and goes to the user with it.

## 2. Proof

- none. By reading, each new test and each changed assertion fails when its behaviour is absent, and each is under G6, G30, G33 or the entry of ruling 1012. No quoted result of the report failed to reproduce.

## 3. Standards

1. src/lib/data/places/hub-address.ts:8 and :45 (unchanged by the step): "`webAddress` is the one check of an address the page opens: an app's `open` (state/system/apps/frame/methods.ts), and a linter's documentation link" and "An app's `open` and a linter's documentation link are opened only when it answers one."
   - What is wrong: the step adds a third caller, a remote's web address (`git-address.ts:16`, and `Remotes.svelte` through `repositories.ts:43`). Both comments list the callers, so both are now incomplete. The report's table of comments re-read does not name the file.
   - Failure scenario: someone who changes the check, for example its 2048 characters or its refusal of a user name, reads that two callers depend on it and misses Open in Browser of a remote.
   - Verdict: no item; a comment the step made false.

## 4. Behaviour

1. src/lib/server/core/git/remotes.ts:263: "name,"
   - What is wrong: `parseRemotes` cleans the address and passes the name as git gives it. A remote's name can itself be an address with a token, since git writes such a section when it fetches with a filter from an address.
   - Failure scenario:
     - `git fetch --filter=blob:none <address>` in a scratch repository left `remote.<address>.promisor true` in the configuration. `git remote -v` then lists the address as a remote's name.
     - With the section `remote.https://TOK@h/y`, the state read `{"name":"https://TOK@h/y","address":"","copy":"","web":null,"push":[]}`.
     - So the token is on the `git` channel, which apps receive, and by reading in the row, its hover words, `data-remote` and the question of Remove Remote. Publish Branch offers the same name.
     - The same raw text comes through `upstreamRemote` (`src/lib/server/core/git/parse.ts:229`) when `branch.main.remote` is an address with such a section and a fetch refspec: `"upstreamRemote":"https://TOK@h/y"` in my run.
   - A fix keeps the raw name on the server, since `removeRemote` needs it. A name cleaned for the page alone would leave Remove without its target.
   - Verdict: item 1 violated ("a username, a password or a token never leaves it"), and ruling 1012.
2. src/lib/data/places/git-address.ts:45: "const SCHEME = /^[A-Za-z][\w+.-]*:\/\//;"
   - What is wrong: the scheme is looked for only at the start of the text after `<helper>::`. git's own `ext::` helper takes a command there, so an address inside the command is not found. `withoutSecrets` does find it in a line of git, so the two disagree about one text.
   - Failure scenario: a remote `ext::curl https://u:TOK@h.org/x` gives shown `ext::curl https/u:TOK@h.org/x` and copied `ext::curl https://u:TOK@h.org/x`, and the deposit's `webAddress` answers it whole. The row, Copy URL, the questions and `code_availability.url` then hold the token.
   - Verdict: item 1 violated. Rare in use.
3. src/lib/state/sources/repositories/questions.ts:84: "return branch.pushRemote.address || branch.pushRemote.name !== branch.upstreamRemote;"
   - What is wrong: where `%(push:short)` is empty, the code takes the push to go to the upstream, or to `<remote>/<branch>` on another remote. git also gives an empty text when a push refspec names a ref that no fetch refspec covers. Ruling 2 of the cases gives a rule for the empty text only when the remotes differ, and its rule names a wrong branch there too. Ruling 1013 Q1 asks for the place git pushes to.
   - Failure scenario, three runs:
     - `remote.origin.push = HEAD:refs/for/main`, the Gerrit setting, on a branch that tracks `origin/main`. The question was `Push main to origin/main?`, `1 commit goes to the upstream. Nothing is forced.` The product's push made `refs/for/main` and left `origin/main` where it was.
     - `refs/heads/*:refs/for/*` gave the same.
     - `branch.main.pushRemote = fork`, `remote.fork.push = refs/heads/main:refs/heads/review`, with no fetch refspec for `fork`. The question was `Push main to fork/main?` and the push made `review`.
   - The base has the first two defects as well, so they are not new. The empty text for a push refspec needs a ruling: read the refspec, or say the remote without a branch and without the count.
   - Verdict: item 5 violated as ruling 1013 Q1 states it; its ruling on the empty text is followed to the letter.
4. src/lib/server/core/git/parse.ts:254: "return { name: address ? shown(configured) : configured, address };"
   - What is wrong: a push remote given as an address is shown as written in the configuration, without `url.<base>.insteadOf` or `pushInsteadOf`. A named remote is shown with them. So a short form is shown as though it were a host.
   - Failure scenario: `branch.main.pushRemote = gh:fork` with `url.<folder of fork>.insteadOf gh:fork`. The question was `Push main to gh/fork?` with no address sentence, and the push went to the folder. With the common short form for GitHub it reads `Push main to gh/o/r?`, and the address git pushes to is nowhere in the question.
   - Verdict: none of the items. Item 1 asks for "its shown form", which this is; it falls short of ruling 1013 Q1's place git pushes to.
5. src/lib/data/places/git-address.ts, the user part of an http address (doc comment at line 64, "its text before the first `/` has no `@` and reads `<name>:<not a port>`").
   - What is wrong: a user name that is an e-mail address puts an `@` before the first `/`, so the rule for a password with a bare `/` does not apply and only the start of the name is taken out.
   - Failure scenario: `https://me@corp.com:T/OK@h.org/x` gives shown `corp.com:T/OK@h.org/x` and copied `https://corp.com:T/OK@h.org/x`, and a line of git keeps `T/OK` as well. The same password with the user name `u` is taken out (C9). The text after `corp.com:` is no port, so the case can be told apart.
   - Verdict: none of the items. Item 2's rule is followed as written; ruling 1012's sentence is not met. For the orchestrator.
6. src/lib/server/git/git-remote.ts:162: "const wrong = await wrongName(at, name, text);"
   - What is wrong: the row of every listed remote offers Remove Remote, and the route refuses some of them with words that are false for the reader.
   - Failure scenario, two runs:
     - A remote `a b` written into `.git/config` by hand is listed. Remove answers `The name a b is not a remote name git accepts`. `git remote remove 'a b'` in a scratch repository ended with 0, so git takes the name and the check is what stops it.
     - A remote from the reader's global configuration is listed. Remove asks its question and then answers `The name glob is not a remote of this repository`, above the row that shows it. git refuses this one itself, with `No such remote: 'glob'`, so the words are what is wrong here.
   - For a removal, only the test for a leading dash and an empty name is needed; git's own status 2 covers the rest.
   - Verdict: none of the items; no case names either input. Low.

## Declined to judge

- The look of the section, a long address cut in a narrow pane, the focus after a removal and the clipboard in a real browser: no app was started. By reading, the focus after a removal goes the way it does in Tags, through the same dialog.
- Whether real servers (GitHub, GitLab, Gerrit) print an address in a form `withoutSecrets` misses: nothing left this machine. Only 401 answers on 127.0.0.1 and folder remotes were run.
- `https://TO/K@h.org/x`, a token with a bare `/` and no colon, stays whole in every form. It has the same shape as `https://host/@scope/x`, which the brief says stays whole, so no rule tells them apart.
- A push remote that is a folder written without a leading `./`: judgment call 12 discloses that it is taken for a name. Not run.
- A query token inside a merge message that git wrote for a pull by address: not run.
- `push.default` `nothing` and `matching` to a remote with no such branch: the push is offered and git refuses it. The brief and the rulings say nothing of either.
- `docs/HELP.md:156` (ruling 1011) and the moved path in `agents/guarded.md:102`: the orchestrator's at landing, and the report names both.

My scratch folder is removed and no process of mine is left; the builder's folder is as it was.

Reviewer usage: a41025c73afda59e1, claude-opus-5-6, 163796 tokens, 64 tool uses, 977 s
