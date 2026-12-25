# O242, repair round 1

You work in the worktree `.agents/worktrees/migration-O242`, under the rules file, the brief `O242.md` and the rulings of `O242-cases.md`, which stand except where a ruling below changes them. The review is `.scratch/migration/agents/reviews/O242-refuter.md`; read it whole. Before any change, run each case C32 to C40 on the tree as it stands and note the result.

git's push is never run in a shell command, a scratch repository included; a push runs only through the product's own functions, to folder or 127.0.0.1 addresses.

## The rulings

1. **Spec 1, a refusal that repeats a typed address (item 4).** The refusals of `addRemote` and `removeRemote` give the name in its copied form (`copied` of `data/places/git-address.ts`), so a name that is an address stands in the sentence without its user part and query. The sentences stay as they are.
2. **Spec 2 and 3, a sync that pushes to an address (item 5).** The address is said once.
   - Where the upstream's remote has an address: `It pulls from {0} at {1} and pushes to {2}.`, a new key beside `git.push_address_sync`, with the shown address as `{2}`.
   - Where it has none, or the list lacks it: `It pushes to {0}.`, a new key too, since the sync question itself names only the upstream.
   - The status bar's hover words `Push {0} to {1}.` stay as you built them.
3. **Behaviour 3, the place of a push under a push refspec (item 5; replaces ruling 2 of `O242-cases.md` where the push remote has push refspecs or is a mirror).** git pushes what `remote.<name>.push` says there, whatever the branch tracks.
   - The held read of the remotes also reads each remote's `push` refspecs and its `mirror` setting. They are held, and read again, with the remotes; a refresh with nothing changed starts no process.
   - The server works out the place, and the branch's `push` carries it:
     - one refspec without a `*`, whose source is the branch (its short or its full name) or, for the checked-out branch, `HEAD` or `@`: the destination, or the source branch where the refspec has no `:`. A destination under `refs/heads/`, or one that does not begin with `refs/`, is written `<remote>/<branch>`; any other ref is `<remote>/<ref>` whole, as in `origin/refs/for/main`;
     - any other set of push refspecs (several, a `*`, another source, `:` alone), and a mirror: the remote's name alone, since more than this branch may go or none of it.
   - A place that is the upstream is asked as today, counts included. Any other is asked as a push that goes elsewhere, at 0 commits ahead too.
   - A push that the configuration forces (a refspec with `+` that the push uses, or a mirror) never says `Nothing is forced.`, the sentences of the counts among them. Its detail begins with `The configuration of {0} forces this push.`, `{0}` the remote's name, and gives no counts. The branch carries whether its push is forced as `pushForced`.
   - A push remote that is an address has no refspecs. Push Tags does not use the refspecs, so its question stays.
   - `docs/apps.md` gives the fields of a branch as they then are.
4. **Behaviour 4, an address in place of a push remote, under a rewriting rule (item 5).** The shown address is the one git pushes to: the longest matching `url.<base>.pushInsteadOf`, else the longest matching `url.<base>.insteadOf`, else the address as written. `git remote -v` does this for a named remote already. The rules are read and held with the remotes, and only where the configuration's listing has such a key. The same holds for `configuredPush`.
5. **Behaviour 1, a remote whose name is an address (item 1).** git writes a section `remote.<address>.*` for itself when it fetches from an address with a filter. The state's list leaves out a remote whose name is an address (`isAddress`): it is no remote the reader added, and no tracking branch could be named under it. `upstreamRemote` carries an address in its shown form, as a push remote is. The comment of `GitState.remotes` and `docs/apps.md` say what is left out.
6. **Behaviour 2, an address inside other text (item 2).** Where the text after a helper, or a whole address, does not begin with a scheme and holds `://`, every form is `withoutSecrets` of it, and it has no web address. The deposit's `webAddress` answers the same.
7. **Behaviour 5, a user name that is an e-mail address (item 2).** Whether a password holds a bare `/` is judged on what follows the last `@` before the first `/`: when that reads `<name>:<text that is not a port>`, the user part ends at the last `@` of the address. `https://me@corp.com:T/OK@h.org/x` is `h.org/x`. A bracketed host is a host there too, and `https://u:p@q@host:8080/a@b/x` keeps its path. A line of git is read by the same rule.
8. **Behaviour 6, a removal git would do (item 4).** `removeRemote` refuses only an empty name and one that begins with a dash before git runs; git's own answer covers the rest. Where git answers that there is no such remote, the words are `The remote {0} is not in this repository's own configuration, so it cannot be removed here`, a new key of `config/text/server.yml`: they hold for a remote the repository lacks and for one of the reader's global configuration. `publish` keeps `not_a_remote`.
9. **Standards 1.** Both comments of `src/lib/data/places/hub-address.ts` name the web address of a remote among what the check is for.

## Cases

The rules file's test rule decides which of them is a test; the rows of ruling 6 and 7 join the table of `tests/data/places/git-address.test.ts`, whose entry is ruling 1012.

- C32. Add Remote with the name `https://u:TOK@h/x`: refused, and no answer holds `TOK`; the same for `removeRemote`.
- C33. `main` tracks `origin/main` and `branch.main.pushRemote` is `https://github.com/p/r.git`: the sync detail says `It pulls from origin at <address> and pushes to github.com/p/r.`; where `main` tracks a local branch, `It pushes to github.com/p/r.`
- C34. `remote.origin.push` as each of `HEAD:refs/for/main`, `HEAD`, `refs/heads/main:refs/heads/review`, `main:review`, `refs/heads/*:refs/for/*`, `other:other`, two refspecs, `:`, `+HEAD:refs/heads/main`, and `remote.origin.mirror` true: the question of push, of sync and of Commit and Push, beside the refs the product's push then made on a folder remote. No question names a ref the push left where it was, and none of the forced ones says that nothing is forced.
- C35. `branch.main.pushRemote` is `fork`, whose only refspec is `refs/heads/main:refs/heads/review`, with no fetch refspec: `Push main to fork/review?`.
- C36. `branch.main.pushRemote` is `gh:fork` with `url.<folder>.insteadOf` `gh:`, then with a `pushInsteadOf` beside it: the place is the folder the push reaches.
- C37. A repository after `git fetch --filter=blob:none <address with a user part>`: no `TOK` in the state, no row for the section, and Publish Branch does not offer it.
- C38. `ext::curl https://u:TOK@h.org/x`: neither `u` nor `TOK` shown, copied, in the deposit's `webAddress` or opened.
- C39. `https://me@corp.com:T/OK@h.org/x`: no part of the user name or the password shown, copied, opened or in a line of git; `https://host/@scope/x` stays whole.
- C40. A remote named `a b` written into `.git/config` by hand is removed. One that only the global configuration holds is refused with the words of ruling 8.

## Verify and report

- Rerun every case of the brief a ruling touches (C4 to C9, C12 to C15, C17, C18, C21, C23 to C25, C30, C31) and every check of "Verify before you report" once after the last change. In check 2 the files that only run out of time are run again alone, as the brief says.
- The paths are the brief's, with `src/lib/data/places/hub-address.ts` added. A file that would pass a limit is split by what its parts are about.
- Add a section "Repair round 1" to `.scratch/migration/agents/reviews/O242-report.md`: anything not done first, then one row per ruling and case with its run before and after, the edited assertions with before and after, the lines the checks print, the files changed, and the texts for `agents/guarded.md` where one changed. Correct each earlier sentence of the report the round makes false.
