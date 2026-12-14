# O217 landing

Migration plan, step O217: a transcript over the first-read limit is folded in pieces in the background after the scan. Next: O219's review over its repair round 1, then its landing; O216 when its builder reports.

## Open items

None.

## Check of Steps 1

`ListAgents` listed no agent of O217 running: its builder (ad5ec374208b43263) no longer listed, its two reviewers (ac8e30cda17ceda61, a48c142333e9780e2) completed.

## Not done

Nothing of the step.

## What landed

O217 is on main from base 81ca03e7c in the landing commit, 12 paths, 12 files changed, 328 insertions, 69 deletions (`git diff --cached --shortstat`). A transcript whose part not yet folded is over `maxFirstReadBytes` is answered at once by a stand-in record, read from its last piece and, without a usable cache entry, its first piece. It is folded in pieces in the background after the scan, which writes the cache entry, and the next scan answers the whole record. The stand-in takes from the tail the folder, the last activity, the model, the effort, the branch, the permission mode, the last prompt, the context use and window and the state of the turn.

## Fixes at landing, four

1. BH-A of the review over round 1: a stand-in whose first piece holds no whole line was called `unknown`. `takeNow` now gives such a head the tail's count of records understood.
2. BH-B: the context use, the cache read it was measured against and the context window now come from the tail.
3. ST-A: the head comment, the `maxFirstReadBytes` doc and the `standIn` doc now say the first piece is read only without a usable cache entry.
4. A red line on main: `tests/checks/diagrams/diagrams.test.ts` found `docs/diagrams/layers.*` and `layer-views.*` stale. The cause is one more import from `views/shared` to `state` (583 to 584) from O218's landed change, which `test:quick` did not select at O218's landing. `npm run diagrams` regenerated them.

P-A was closed by a probe at landing: a 9 MiB first line, 10 MiB of filler and a tail with every moved field. Compared with `readSession`, it printed `equal` for state, cwd, model, effort, branch, permissionMode, lastPrompt, contextTokens, lastCacheRead and contextWindow, with state `working` on both. The output is quoted under Closed in `agents/reviews/O217-refuter.md`.

## Verification on main

- `sh ~/.claude/skills/land/templates/land.sh .scratch/migration/orchestrator-state.md migration-O217 81ca03e7c .agents/plan.yaml` exited 1 on the diagrams test: `checks: 1 of 1 commands failed`.
- After the fixes, `sh ~/.claude/skills/land/templates/checks.sh .scratch/migration/orchestrator-state.md`: `test:quick: 224.9 s; every command passed`, `checks: 1 commands passed`.
- The sessions tests after the fixes: `Tests  91 passed (91)`. Prettier and eslint over `transcripts.ts` clean, the file ASCII, no line over 100.

## The look

On 8790 after the app swap (`codesign --verify --deep --strict` passed): the Sessions view lists the Cathedra session, whose transcript is 482213752 bytes, under cathedra, no longer under `(unknown)`. Its age reads `22m ago`, which matches its last assistant record at 20:11:47Z. A/B: none, the configuration names no bench.

## Agents

The builder's first report did not pass its bar: two findings (B1, ST1) went to repair round 1.

- Builder ad5ec374208b43263 (claude-opus-5-5): round 0 first run of the cases 179438 tokens, 38 tool uses, 644.7 s; resumed with the cases ruling 305745 tokens, 130 tool uses, 1560.6 s; round 1 140777 tokens, 156 tool uses, 606.4 s.
- Brief check a1f9c76e9a4dca4a8 (claude-opus-5-5): 184716 tokens, 47 tool uses, 421.6 s.
- Reviewer ac8e30cda17ceda61 (claude-opus-5-5): 211105 tokens, 46 tool uses, 12m 7s.
- Reviewer over round 1 a48c142333e9780e2 (claude-opus-5-5): 183517 tokens, 42 tool uses, 6m 9s.

## Next

O219's review over its repair round 1, then its landing with a look. O216's review when its builder reports.
