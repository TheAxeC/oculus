# O217, the cases ruled at round 0

The first run of the cases found one rule the brief gets wrong: item 5 and cases 3, 8 and 12 ask that the scan's record equal `readSession`'s, `state` included. `scan` passes every record through `mergeLive` (`transcripts.ts:410`), which sets `state` to `ended` for a record with no live registry entry (`src/lib/server/sessions/registry.ts:211-218`), and the cases' stub probe gives no record a live entry, while `readSession` keeps the transcript's own state guess. A file under the limit, whose reading the step does not change, already differs in `state` alone.

Ruling: "equals `readSession`" in item 5 and in cases 3, 8 and 12 compares every field except the ones `mergeLive` sets (`state`, `live`, `liveStatus`, `pid`, `registryName`, `hidden`). The step does not change liveness. Comparing against `readSession`'s record after `mergeLive(record, undefined, new Set())` checked the same folded fields and was the other option; neither was the lazy one.

Item 8: the first run shows `group` moving a pinned stand-in to the pinned workspace on the unchanged tree (case 15), with or without a folder, so item 8 needs no change in `group.ts`, and `group.ts` stays unchanged. Case 15 stays a case, run before and after the pass. The client's pin is looked at by the orchestrator at landing on the running app.

Everything else in the brief is unchanged. The final report carries this ruling.
