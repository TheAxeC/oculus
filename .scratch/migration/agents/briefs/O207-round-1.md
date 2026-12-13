# O207, repair round 1

The review is `.scratch/migration/agents/reviews/O207-refuter.md`. Each numbered finding below carries its ruling; fix every one, in the step's worktree, under the brief and the rules file. The path list is widened to every file a ruling names, `docs/templates.md` included.

1. B1. Take All into code folder sends `paths`, the exact list the confirm named, and the server takes those paths alone; `take` no longer accepts `all`. A path the confirm named that the group no longer lists is refused with a catalog sentence, and nothing is taken. A test under G158: a file added to the code folder after the list was read is not moved to the Trash or written by Take All.
2. B2. Merge back on a mirror worktree and Cherry Pick on a mirror commit are not offered in the Deposits view (hidden, or disabled with the reason as their tooltip, the same way for both). The server's refusal stays.
3. B3. `pushTags` joins `MIRROR_REFUSED`, since it sends commits; Push Tags is not offered on a mirror. G30's text already covers it ("every action that makes or sends a commit").
4. B4. Open File is not offered on a D row of the Code folder group.
5. B5. When the commit `reproduced.commit` names is in the mirror but not among the loaded graph rows, the graph's head shows a line naming the commit's short hash as further back, with a control that loads pages until its row shows and the pill is drawn. A mirror that lacks the commit shows nothing new.
6. P1. The G30 route table gets rows for `push`, `publish` and `pushTags`, each run on the unchanged tree first (its failing run quoted, or the reason it cannot fail there). The `revert` row is removed, since the route has no such action.
7. P2. A G30 case where a flagged file is already committed at HEAD and another flagged file is in the index unchanged against HEAD, and a clean file is staged: the commit goes through. A case where the flagged file is staged: refused, naming it. Both read the scan as the index's staged changes alone.
8. T1. The head comments of `views/shared/changes/graph/CommitRow.svelte:21`, `views/shared/changes/refs/Worktrees.svelte:20` and `state/client/writes.svelte.ts:66` name what is there now.
9. T2. `docs/templates.md:360` and `:937` say "Deposits view".

S1 (the Staged group, which the plan line names), S2 (Debug without a chord, the consequence of ruling 823 3(b), reported to Axel), P3, T3 and T4 are closed with no change.

Verify as the brief's "Verify before you report" says over every file the step now changes, and append a section "Repair round 1" to the report with each item's change, the tests' runs (a new test of a changed behaviour with its failing run on the unchanged tree, from the base copy `migration-O207-base`, which you may copy with its `config/options/local.yml`, a tracked shipped file; only `config/local.yml` is the secret), and the checks' output. If the Write tool refuses the report, give the whole section in your final message.
