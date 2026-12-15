# O221, the orchestrator's ruling on the first run's hand-back

This ruling is read with the brief `agents/briefs/O221.md`. Where it rules, it replaces the brief's text. Go on from the first run as the brief says. The final report carries this ruling under "The cases' first run".

## 1. Case 15: the git watcher leaves object-store writes out of the `files` window (option (a))

The first run shows that a run's own writes into a mirror's object store reach the `files` window. Too many of them give a whole-root message, which reaches every code folder under that root. A root that holds both `~/.oculus` and code folders then makes the checks ask for their next run without end. Options (b) and (c) only work around this inside `checks.ts`, and (b) is the lazy one. The cause is in the window, so the fix goes there.

- In `src/lib/server/root/watch/git.ts`, `heard` adds no folder to the `files` window for an event whose path runs through an object store. Such a path has a segment `.git` followed directly by `objects`, at any depth below the root: `.git/objects/20/ab...` of the root's own repository as well as `.oculus/deposits/dep/.git/objects/pack/...` of a repository below it.
  - Such an event joins no window, and adds no folder that the make marks carry.
  - It still goes through `relevant` for the git re-read and through `touch`, exactly as today.
  - Every other event joins the window as today, an ignored folder included.
- The `heard` doc comment and the head comment's paragraph on the `files` window are rewritten to say this, with the reason in one clause. The object store is git's own storage, which no listing a reader browses shows. A pack or a loose object written there is the second event of a change that git's index, refs or the work tree already announce.
- In the report's before-and-after, name these two visible changes:
  - A folder inside `.git/objects`, opened in the Files view with hidden folders shown, is no longer refreshed by a write.
  - A write of more than 64 object folders (a pull, a fetch, a run of the deposit checks) no longer sends a whole-root message to every follower of the channel.
- Case 15, as ruled: rerun the case-run program of the first run after the change, in the same form, and quote its output. No message in phases A, B and C reaches the code folder, and none names a folder under `.git/objects`. The program is deleted again after the run.
  - No test is kept for this case. The watcher's events come from the file system, so such a test would wait on real time, which `agents/spec.md` forbids for a check that something did not happen.
- Paths this step writes, widened: `src/lib/server/root/watch/git.ts`.
- Verify item 4, widened: `tests/server/git/git-scan-depth.test.ts`, `tests/server/root/workspace-follow.test.ts` and `tests/server/root/served-roots.test.ts`, which start `watchGit`. Each must pass.

## 2. Case 2: the expected result follows item 2's rule

The builder's reading is right: the most wait is counted from the first message of each set, and the set is emptied when the run is asked. Case 2 now reads:

2. Messages for one project every 2000 ms of the fake clock, from 0 to 18000: one run at each most wait while the messages go on (at 10000 and at 20000), and one after the last message's quiet only when that quiet ends before the next most wait; never one per message.

The test row as the builder wrote it (messages 0 to 18000, runs at 10000 and 20000) stands.

## 3. The test file's size: the fake clock moves to the shared doubles

`tests/server/git/deposit/compare/checks.test.ts` must end at or under 880 lines.

- `SteppedClock` and `steppedClock` move into `tests/fixtures/doubles.ts`, beside `manualClock`, with a doc comment that says how the two clocks differ. `manualClock` has no time; `steppedClock` holds a time the test moves forward.
- Where the head comment of `tests/fixtures/doubles.ts` lists the doubles it holds, it names the new one.
- Paths this step writes, widened: `tests/fixtures/doubles.ts`.
