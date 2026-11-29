# O198 landing

Position: the migration plan, step O198, the Claude usage bars are rebuilt without holding the server's thread, landed (500 of the plan's 545 step lines ticked). Next: O199, a view's header holds icon actions only, landing.

## Open items

None.

## Agents stopped

The builder a28f57bcbc04af5de and the reviewer a191e63f2d17e8716 had ended before the landing; the runner's agent listing (ListAgents) showed no subagent of this session.

## NOT DONE

- The editor's own load and highlighting time, which Axel's question also named, is measured after O199 lands; O198 covers the server-thread stalls only.

## What landed

O198 from base 9da7bce2d, the whole step (wip commit 7a670c254) with one fix at landing, 5 paths, 154 insertions and 75 deletions:

- `src/lib/server/machine/usage/accounts.ts`: `statusFiles` keeps only the status files of the last 10080 minutes (`LONGEST_WINDOW_MINUTES`) by their time, before any parse; each kept file is parsed once. `readUsageAccounts` does every read of the accounts, and `joinUsageAccounts` joins the rows with the tiers and the refresher states and reads no file.
- `src/lib/server/machine/usage/fold-worker.ts`: the usage thread reads the accounts after the fold, in the same request, and answers no account rows once the watcher has closed (the fix at landing, from the review's Behaviour point).
- `src/lib/server/machine/usage/transcripts.ts`: `FoldAsk` carries `usageRoot`, `FoldAnswer` the account rows.
- `src/lib/server/machine/usage/watch.ts`: keeps what each rebuild asked and joins its answer on the server's thread.
- `src/lib/server/machine/threads/held.ts`: head comment only.

## Checks

- Gate: `npm run diagrams && npm run docs:palette && npm run test:quick` in `.agents/worktrees/gate` at f7e6bebb0 with the range and the fix: prettier, ASCII gate, svelte-kit sync, eslint, vitest, vitest slow, svelte-check (`0 ERRORS 0 WARNINGS`) and vitest checks passed, `test:quick: 71.6 s; every command passed`.
- Main's staged diff equals the gate's: `git diff --cached` on main piped to `diff` against the gate's, which printed nothing.
- land.sh ran the verify list on main's checkout before the gate run, which Z492 does not allow; it failed only on Finder's `src/.DS_Store`, `tests/.DS_Store` and `config/.DS_Store` (ignored by `.gitignore`, untracked), and every other check passed there.
- Item 5, on a scratch server on 8797 built from the gate with `npm run build`, a scratch HOME holding a copy of `~/.oculus/usage/claude` (6345 status files for `.claude`), and an inspector on 9239. Rebuilds were forced by status files written into the watched `.claude` folder at 5, 20, 40, 60 and 80 s.
  - CPU profile over the first 30 s: 30280 ms sampled, 29731 ms idle, program and GC; 1.25 ms under `#heard` (`held.ts:106`), all of it in `payload` (`changes.ts:129`); no sample in an account read. Before the step: 7530 ms of 30299 ms under that chain.
  - `/api/health` every 100 ms for 90 s: 875 answers, max 128.0 ms, p99 12.2 ms, none over 150 ms.

## The look

The Usage view on the scratch server draws the `.claude` account's 5 hour meter empty with "no window open" and the 7 day meter at "87% | resets in 2d 5h". Before the step, a status file older than its window could still give a 5 hour window whose reset had passed, drawn as "6% | resets in 0m"; the change keeps only files inside the window.

## Found

- The review (`agents/reviews/O198-refuter.md`) found one Proof point (the zero-window drawing, carried here and looked at), one Standards point (an inline python3 edit of a scratch case program, closed with no change) and one Behaviour point (account reads after `close`, fixed at landing).
- `.agents/plan.yaml`'s paths are now written relative to `.agents/` (commit f7e6bebb0), since Ordo reads each path from the file's own folder and land.sh refused the old paths with exit 64.

## Usage

- Builder a28f57bcbc04af5de (claude-opus-5-5): first run 155206 tokens, 27 tool uses, 8m 40s; after the round-0 ruling 243957 tokens, 61 tool uses, 14m 3s.
- Brief check a9102dd4a2d36e242 (claude-opus-5-5): 155047 tokens, 34 tool uses, 6m 22s.
- Reviewer a191e63f2d17e8716 (claude-opus-5-5): 178733 tokens, 39 tool uses, 11m 22s.
- The builder's first run stopped on case 18 and raised case 12 and the one parse per status file, ruled at round 0 (`agents/briefs/O198-cases.md`). Its report passed its bar, with no repair round; one fix at landing.
