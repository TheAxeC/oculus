# O226, repair round 1

The review is `agents/reviews/O226-refuter.md`. Every rule of the brief and of your launch message still holds. Build each numbered item, run the brief's checks over the files you change once after your last change (with `--testTimeout 300000 --hookTimeout 300000` where the machine's load makes a file time out, both runs quoted), and append a section "Repair round 1" to your report with each item's result, the lines the checks print and every path changed in the round.

1. St3. The first page of the graph is read in three places by the same inline code: `Graph.svelte:266-267`, `reproduced-prompt.ts:63-64` and the new `aheadNow` in `stash-tag.ts:117-129`. Make it one function in `src/lib/state/sources/repositories/` (beside `graphUrl` and `graphPageOf`) that fetches the first page and answers the page or the sentence the read failed with, and have the three callers use it, each keeping its behaviour.
2. B1. After the re-read in `askPush` finds 1 or more commits ahead, the row's Sync control and the graph head still show 0 ahead next to a question naming 1 commit. Have the re-read also ask the repository's state again through the call the Source Control store already uses for a refresh of one root, so the counts drawn agree with the question; add no new route.
3. B2. A deposit's tag in `DepositList.svelte` carries a native `title` inside a row that has its own hover words, so two tips can open at once. Keep one: the tag's whole words reach the reader through the row's own hover words (or the tag's tip alone if the row's tip is not drawn there), never both at once. Say in the report which one and why.
4. B3. `checkOne` (`checks.ts:410-411`) and `markOf` (`:455-456`) each run `remoteUrl` and `readRemote` on the same mirror in one run. Read them once per mirror per run and hand the answer to both.
5. St2. Rewrap the paragraph of `RepoRow.svelte`'s head comment that the step edited, so no line inside a sentence ends short of 100 columns where the next word fits.
6. S2. The report's list of paths outside the brief's write list names `src/lib/ui/tree/item-props.ts` with its reason (the `gives` prop item 5 needs).
7. P1 and P2. Correct the two report lines whose quoted grep output does not reproduce (`export function nameOf`, `giving`), quoting the commands' real output.

Not in this round, decided by the orchestrator: St1 (the 120 s limit on the G156 table, the same as its sibling in that slow-tagged file) stays; S1 (G33's Test line) and the G156 Test line are written at landing; B4 is stated in the report; St5 is booked at landing.
