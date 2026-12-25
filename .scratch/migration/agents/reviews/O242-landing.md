# O242 landing

Roadmap entry O (the cockpit-to-oculus migration). Plan step O242, a repository's remotes. Next: no step is queued.

## Open items

None.

## The check of Steps 1

The runner lists no running agent of O242: the builder, the brief check and the two reviewers are finished.

## Not done

- `~/Applications/oculus.app` is not updated; it waits for Axel's word.

## What landed

O242 from base 5fed788fd with the fixes at landing, 86 paths. Built: a section Remotes after Branches in the Repositories view and in the Changes section of the Session view, one row per remote with its address, Copy URL, Open in Browser and Remove Remote, and Add Remote as its last row; the same section in Deposits with Copy URL and Open in Browser alone; the questions of push, sync, publish and Push Tags name the place git sends to and its address, and say when the configuration forces the push; `origin/main` in the Graph has its menu whichever branch is checked out; a username, a password or a token in an address stays on the server.

## Fixes at landing

1. Publish Branch says that the configuration forces it also where a `^` refspec does not switch the forcing refspec off (`leftOut` in `src/lib/server/core/git/remotes/pushes.ts`; review of round 1, finding 1), with a test, `tests/server/git/refs/publish-forced.test.ts`.
2. Push Tags goes to the one named remote where git finds no destination, the case the question already names (`pushTags` in `src/lib/server/git/git-remote.ts`; finding 2).
3. With `push.default` `matching`, the question of a push names the remote alone, since several branches may go (`branchOf` in `pushes.ts`; finding 3, under ruling 1013 Q1).
4. A line of git that holds an ssh address and a later `@` stays whole (`src/lib/data/places/git-address.ts`; finding 4).
5. The comments on push of `src/lib/server/git/deposit/deposit-git.ts` say that what the configuration forces is git's to apply (finding 5).
6. Remove Remote refuses a remote that only an included file holds before git changes anything (`removeRemote` in `git-remote.ts`; finding 6), with a test in `tests/server/git/git-ops.test.ts`.
7. Push Tags to a mirror sends the tags alone, unforced, in the Repositories and the Deposits view (`noMirrors` in `pushes.ts`; open item 1019), with a test in the same file.
8. `docs/HELP.md` names Remotes among the sections of a chosen deposit (open item 1011).

## Before and after

- Repositories, a repository chosen: before, Branches and then Worktrees; after, Remotes between them, with a count and a row per remote (`origin  github.com/owner/repo`), and Copy URL, Open in Browser and Remove Remote on the row.
- A repository with no remote: before, nothing; after, `No remotes` and `Add Remote`, its Name filled with `origin`.
- Remove Remote: `Remove the remote fork?`, `Its tracking branches go, and each branch that tracks one of them loses its upstream. Nothing changes at the address.`
- Push: before, `2 commits go to the upstream. Nothing is forced.`; after, the same with `The address of origin is github.com/owner/repo.`
- Push where git sends to a fork: before, `Push main to origin/main?`; after, `Push main to fork/main?` with the fork's address.
- Push Tags: before, `Push every tag to the upstream's remote?`; after, `Push every tag to origin?` with its address.
- Publish Branch where the configuration forces it: before, `Nothing is forced.`; after, `The configuration of origin forces this push.`
- Graph, a right-click on `origin/main` while `main` is checked out: before, no menu; after, `Checkout (Detached)`.
- Deposits, a deposit chosen: after, Remotes with Copy URL and Open in Browser alone. The Session view's Changes section has Remotes too, closed at first.

## What was found

Nothing outside the step.

## Verification

The gate `npm run diagrams && npm run docs:palette && npm run test:quick` in the gate worktree: the unit tests, the slow tests, prettier, eslint and the ASCII gate passed; svelte-check named one wrong type in `deposit-git.ts` and the tree check a folder over ten items (the new test file). Both were corrected, and then svelte-check gave 0 errors and 0 warnings, and the tree, source and import checks with the tests of refs and of the deposit's commit and remote passed (18 files, 158 tests). `npm run build` exit 0. Main's staged tree equals the gate's, both `git write-tree` b45fc617d.

## The look

The build run from the gate worktree over the real hub (dark theme), its page state apart from Axel's, and over seven scratch repositories on a copy of the demo hub (light theme); his app was not touched, and no push was confirmed. Real hub: the section in Repositories (ordo), its row with the three buttons and the whole address in the hover words; in Deposits the row with two buttons and no Add Remote; in the Session view, closed and then opened. Scratch repositories: the section with three remotes, one of them `nas/git/x, pushes to git.example.invalid/me/x` without Open in Browser; `No remotes`; the Add Remote form, and a remote added with it; Remove Remote asked and done; its refusal for a remote of an included file; the questions of a push to the upstream, to a fork and to `refs/for/main`, of Push Tags, of a forced Publish Branch and of a sync that pushes to an address; the Graph's menu. A token in the address of a scratch remote was nowhere in the page. Nothing was wrong in them.

## Agents

Builder add5330210fac3b8f (claude-opus-5-6): 761529 tokens, 741 tool uses, 6686 s, of which round 1 313138 tokens, 162 tool uses, 1732 s. Brief check a914fdbabce483d92 (claude-opus-5-6): 356209 tokens, 55 tool uses, 457 s. Reviewer a41025c73afda59e1 (claude-opus-5-6): 163796 tokens, 64 tool uses, 977 s. Reviewer over round 1 a5fc821b23f08287f (claude-opus-5-6): 308104 tokens, 35 tool uses, 670 s. The builder's first report did not pass its bar; one repair round; 8 fixes at landing.

## Next

No step is queued.
