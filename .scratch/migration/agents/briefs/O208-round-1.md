# O208, repair round 1

The review is `.scratch/migration/agents/reviews/O208-refuter.md`. Each numbered finding below carries its ruling; fix every one, in the step's worktree, under the brief and the rules file. The path list of the brief is widened to every file a ruling names, `src/lib/views/sources/repositories/repo/repo-asks.ts` and `src/lib/data/helpers/files/paths.ts` included.

1. B1. A session's Changes section is unchanged (items 0 and 5): Open Changes on a group in a session opens the paths the session lists, as on the base. The uncut read serves the Repositories view's own Changes and the diff pane opened from it only. A test shows a session's group open hands only the listed paths.
2. B2. The limited Commit with nothing staged takes the folder's changed and untracked paths both, from the uncut lists, before its first write, and stages and commits exactly those. The confirm counts the same list. A test or a quoted run with more than 200 untracked paths under the folder shows every one committed.
3. B3. The status reads of the limited commit pass `--renames` (or the equivalent `-c status.renames=true`), so a staged rename is one record whatever the user's `status.renames` and `diff.renames`. A test sets `status.renames=false` and `diff.renames=false` in the synthetic repository and shows a rename from inside the folder to outside committed whole.
4. B5. While the uncut read of a repository is pending, the tab keeps the last uncut lists it read for that repository and folder (it does not fall back to the cut lists on each channel push); before the first uncut read lands, and after a read fails with no earlier lists, a limited group shows no count and RepoList shows no count for that repository, never the whole repository's count, and the failure row stays. The group heads and the commit box stay enabled on the last lists. A test of the pure part (the lists a tab shows given a pending, a landed and a failed read) shows each.
5. B6. The kind and record row ids carry the repository root: `owner:<root>:<group>:<kind>[:<record>]`, and `prunedCollapsed` prunes them as it prunes `dir:` ids (an id whose root, kind or record no longer shows is dropped). Decision 3's prefix `owner:` stays. A test shows the prune.
6. S5. A project record's title and order are the label its card shows (`shortOf`, `short` when set, else `title`), through the same function the cards use, not a copy.
7. T6. A collection kind's id cannot equal the Projects kind's: collection kinds are keyed `collection:<key>` (or the Projects kind keyed so that no collection key can equal it), so a hub collection keyed `projects` is its own kind. A test with such a collection shows two kinds.
8. T5. `deepestTop` is replaced by `deepestHolding` of `src/lib/data/helpers/files/paths.ts`, or that function is generalised to serve both, never a second copy.
9. P2. A test of the client side of Discard All Untracked in a limited tab: the paths handed to the Trash are the folder's untracked paths only (the pure function GroupList takes them from).
10. P3. The hook test proves the hook ran: the post-commit hook writes a marker file (or the test counts the reflog's amend), and the test asserts it. The report states what the hook tests (`$AMENDED`), as the hook reads.
11. P4. A test of a single-row Stage and of a single-row Discard on a path named with `[` beside a file its glob would match (`x[1].txt` and `x1.txt`): only the named path changes. Its first run on the unchanged tree is quoted (it fails there).
12. T1. `src/lib/data/helpers/worktrees.ts:4` and `:51-52` name `git-refs.ts` for the worktree write and `worktreeRefusal`.
13. T2. `src/lib/server/core/git/parse.ts`'s head comment names every status reader, the two under `commit/` among them, and every user of `statusCollector`.
14. T3. The edited paragraph at `diff-read.ts:6` is rewrapped as a whole.
15. T4. `GroupRow`, `GroupLayout`, `OwnedKind`, `UncutWant`, `UncutDeps` and `OwnerSources` are made local, or removed, as the rules file says of an export with no importer.
16. S4. The `folder` key of the diff pane's saved state is named in the report's host- and user-visible changes, with what a saved pane without it does.
17. B4. The report's "Before and after" states the literal-path change for every caller: before, a row's Stage, Unstage or Discard of `x[1].txt` also acted on `x1.txt`; after, on that path alone.

S1, S2 and S3 are closed with no change: "Position Leads" is item 8's rule, and `repo-asks.ts` is the split the brief asks for.

Verify as the brief's "Verify before you report" says, over every file the step now changes, and append a section "Repair round 1" to the report with each item's change, the tests' runs (a new test of a changed behaviour with its failing run on the unchanged tree, from the base copy `migration-O208-base`), and the checks' output.
