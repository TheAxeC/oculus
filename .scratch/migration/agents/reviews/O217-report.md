# O217 report: a session whose transcript is over the first-read limit is listed where it sits

Everything in the brief is done.

One check needs the orchestrator's attention. `tests/checks/source/history.test.ts` timed out at vitest's default 5000 ms in both full rounds of the last checks, with a load average of 13.30 (`uptime`). The same four tree-check files run with `--testTimeout=60000` pass, 29 of 29. No assertion and no file of the check was changed. The landing's `npm run test:quick` runs it at its own timeout.

## Open items of the state file, verbatim

From `.scratch/migration/orchestrator-state.md:192-196`:

```
## Open items (only what Axel must rule on; every report tells him these in plain words, decisions first, until he has ruled)

None.
```

## The ruling carried from round 0

The first run found one rule the brief gets wrong. Item 5 and cases 3, 8 and 12 ask that the scan's record equal `readSession`'s, `state` included. `scan` passes every record through `mergeLive` (`transcripts.ts`, the `take` closure). With no live registry entry, `mergeLive` sets `state` to `ended` (`src/lib/server/sessions/registry.ts:211-218`). `readSession` keeps the transcript's own state guess. The first run showed this already for case 8, a file under the limit, as `state: DIFFERS scan="ended" readSession="working"`.

The orchestrator's ruling (a), in `.scratch/migration/agents/briefs/O217-cases.md`: "equals `readSession`" compares every field except the ones `mergeLive` sets (`state`, `live`, `liveStatus`, `pid`, `registryName`, `hidden`). Item 8: `group.ts` stays unchanged, since the first run shows the pin moving a stand-in. Case 15 is run again before and after the pass.

## The cases' first run (unchanged tree, base 81ca03e7c)

The command was `nice -n 10 node .agents/scratch/o217-cases.ts cases`, then `... watch`. The program is the one quoted under "Case-run program" below, with two differences at the first run:

- Its comparison marked no field as "not compared".
- Case 13 printed its reads unlabelled, without the scan and pass labels.

The output as printed:

```
reader digest 080605def683c082; limit 4.00MiB

C1 Claude file over the limit, larger than two pieces, no cache, /w/first at the head, /w/last at the tail
  file 20.01MiB; scan read 0 bytes (0.00MiB), two pieces are 16.00MiB
  record: firstCwd=null cwd=null truncated=true title="c1" prompts=0 messages=0
  group: listedUnder="" placed in workspace="" area="(general)"

C2 the same file, its first piece naming no folder (first folder /w/middle at 12 MiB)
  stand-in: firstCwd=null cwd=null truncated=true title="c2" prompts=0 messages=0
  group: listedUnder="" placed in workspace="" area="(general)"
  scanner answer folding=undefined
  pass: no entry at the file's end after 8000 ms (entry: null)
  after the pass: firstCwd=null cwd=null truncated=true title="c2" prompts=0 messages=0
  readSession: firstCwd="/w/middle" cwd="/w/last" truncated=false title="first prompt" prompts=3 messages=91
  group after: listedUnder="" placed in workspace="" area="(general)"

C3 the same file as C1, the pass run and awaited, then a scan
  first answer: firstCwd=null cwd=null truncated=true title="c3" prompts=0 messages=0 folding=undefined
  pass: no entry at the file's end after 8000 ms (entry: null)
  scan after the pass against readSession, field by field:
    id: equal scan="c3" readSession="c3"
    path: equal scan=<116 chars> readSession=<116 chars>
    slug: equal scan="proj" readSession="proj"
    tool: equal scan="claude" readSession="claude"
    cwd: DIFFERS scan=null readSession="/w/last"
    firstCwd: DIFFERS scan=null readSession="/w/first"
    branch: equal scan=null readSession=null
    title: DIFFERS scan="c3" readSession="first prompt"
    lastPrompt: equal scan="" readSession=""
    model: DIFFERS scan=null readSession="claude-case"
    effort: equal scan=null readSession=null
    permissionMode: equal scan=null readSession=null
    version: equal scan=null readSession=null
    entrypoint: equal scan=null readSession=null
    started: DIFFERS scan=null readSession="2026-12-14T18:11:19.302Z"
    lastActivity: DIFFERS scan=null readSession="2026-12-14T18:11:19.332Z"
    state: DIFFERS scan="ended" readSession="idle"
    live: equal scan=false readSession=false
    liveStatus: equal scan=null readSession=null
    pid: equal scan=null readSession=null
    registryName: equal scan=null readSession=null
    hidden: equal scan=false readSession=false
    prompts: DIFFERS scan=0 readSession=2
    messages: DIFFERS scan=0 readSession=84
    tokens: equal scan=<67 chars> readSession=<67 chars>
    contextTokens: equal scan=0 readSession=0
    lastCacheRead: equal scan=0 readSession=0
    contextWindow: equal scan=null readSession=null
    cache: equal scan={"ttl":null,"lastCreation":null,"lastRead":null,"busts":0} readSession={"ttl":null,"lastCreation":null,"lastRead":null,"busts":0}
    tools: equal scan={} readSession={}
    files: equal scan=[] readSession=[]
    agents: equal scan=[] readSession=[]
    timeline: DIFFERS scan=[] readSession=<144 chars>
    truncated: DIFFERS scan=true readSession=false
    hook: equal scan=null readSession=null
  cache entry: null, file size 20984237

C4 a file whose last piece holds no folder but whose first lines do
  stand-in: firstCwd=null cwd=null truncated=true title="c4" prompts=0 messages=0
  group: listedUnder="" placed in workspace="" area="(general)"

C5 a file with no folder anywhere
  stand-in: firstCwd=null cwd=null truncated=true title="c5" prompts=0 messages=0
  group: listedUnder="" placed in workspace="" area="(general)"

C6 a Codex rollout over the limit whose last turn_context names /w/codex
  stand-in: firstCwd=null cwd=null truncated=true title="0b2e6c1e-6f0e-4f5a-9d55-3a1f1d2c0c11" prompts=0 messages=0

C7 a usage-refresher transcript over the limit
  records: ["c7"]

C8 a file under the limit
  file 1049471 bytes; scan read 1049471 from 0
  record against readSession:     state: DIFFERS scan="ended" readSession="working"
  firstCwd="/w/small" cwd="/w/small2" truncated=false title="first prompt" prompts=2 messages=6

C9 a whole cache entry and 10 lines appended
  entry offset 1049328; appended 1610 bytes; scan read 1610 bytes from 1049328
  firstCwd="/w/nine" cwd="/w/nine" truncated=false title="first prompt" prompts=1 messages=15

C10 a whole cache entry and more than the limit appended
  entry offset 1049333; file 22033084
  scan reads: @1049333+8388608 @9437941+8388608 @17826549+4206535
  stand-in: firstCwd="/w/ten-first" cwd="/w/ten-last" truncated=false title="first prompt" prompts=2 messages=86 folding=undefined
  pass: entry at the file's end (offset 22033084 = size 22033084) after 0 ms
  the pass's first read at none (entry offset 1049333), 0 reads
  after: firstCwd="/w/ten-first" cwd="/w/ten-last" truncated=false title="first prompt" prompts=2 messages=86

C11 a file that shrank, and a file replaced, after its entry was written
  shrank: entry offset was 144; read started at 0
  replaced: entry offset was 1049330; read started at 0

C12 an oversized file holding a line longer than one piece (9 MiB)
  pass: no entry at the file's end after 8000 ms (entry: null)
  record against readSession: 
    cwd: DIFFERS scan=null readSession="/w/twelve-after"
    firstCwd: DIFFERS scan=null readSession="/w/twelve"
    title: DIFFERS scan="c12" readSession="before the long line"
    model: DIFFERS scan=null readSession="claude-case"
    started: DIFFERS scan=null readSession="2026-12-14T18:11:33.190Z"
    lastActivity: DIFFERS scan=null readSession="2026-12-14T18:11:33.715Z"
    state: DIFFERS scan="ended" readSession="working"
    prompts: DIFFERS scan=0 readSession=3
    messages: DIFFERS scan=0 readSession=52
    timeline: DIFFERS scan=[] readSession=<224 chars>
    truncated: DIFFERS scan=true readSession=false
  prompts on the timeline: []; firstCwd=null cwd=null truncated=true title="c12" prompts=0 messages=0

C13 two oversized files, one scan, the pass, and a scan asked while it runs
  scan 1 asked
  scan 1 answered: c13b truncated=true, c13a truncated=true folding=undefined
  scan 2 asked
  scan 2 answered: folding=undefined
  a: no entry at the file's end after 8000 ms (entry: null)
  b: no entry at the file's end after 8000 ms (entry: null)

C14 the pass cut off by the worker's end
  pass reads before the end: 0; cache entry: null
  next scan: firstCwd=null cwd=null truncated=true title="c14" prompts=0 messages=0 folding=undefined

C15 a stand-in record with an area pin to another workspace
  before the pass: firstCwd=null cwd=null truncated=true title="c15" prompts=0 messages=0
  group before: listedUnder="/pinned/ws/area" placed in workspace="/pinned/ws/area" area="/pinned/ws/area"
  a stand-in with no folder at all, pinned: listedUnder="/pinned/ws/area" placed in workspace="/pinned/ws/area" area="/pinned/ws/area"
  pass: no entry at the file's end after 8000 ms (entry: null)
  after the pass: firstCwd=null cwd=null truncated=true title="c15" prompts=0 messages=0
  group after: listedUnder="/pinned/ws/area" placed in workspace="/pinned/ws/area" area="/pinned/ws/area"
```

```
C16 the watcher after the pass ends (real scan worker, default limit, liveness and clock off)
  file 300.04MiB
  +7 ms to the worker: request 1
  +941 ms publish sessions: firstCwd=null cwd=null truncated=true title="c16" prompts=0 messages=0
  +941 ms change listener told
  +26584 ms cache entry: null, file size 314618396
  +26587 ms to the worker: end
```

What the first run shows, case by case:

- **Rule the brief gets wrong:** cases 3, 8 and 12 (see "The ruling carried from round 0").
- **Item 8:** case 15 shows `group` moving a pinned stand-in on the unchanged tree. So the fault behind open item 862 is not in `group.ts`.
- **Cases matching the brief already:** cases 9 and 11.
- **Cases showing the defect the step fixes:**
  - Cases 1, 2, 4, 5, 6 and 12 give an empty stand-in with no folder.
  - Case 7 lists a usage transcript.
  - Case 10 folds a 21 MiB append inside the scan.
  - Cases 2, 3, 12, 13 and 14 have no pass.
  - Case 16 publishes the stand-in once and never again in 26 s.

## The cases' final run (after the last change)

The command was `nice -n 10 node .agents/scratch/o217-cases.ts cases` (exit 0), then `nice -n 10 node .agents/scratch/o217-cases.ts watch` (exit 0). The output as printed:

```
reader digest 9689e9ff83ab8edd; limit 4.00MiB

C1 Claude file over the limit, larger than two pieces, no cache, /w/first at the head, /w/last at the tail
  file 20.01MiB; scan read 16777216 bytes (16.00MiB), two pieces are 16.00MiB
  record: firstCwd="/w/first" cwd="/w/last" truncated=true title="first prompt" prompts=1 messages=33
  group: listedUnder="/w/first" placed in workspace="/w/last" area="/w/last"

C2 the same file, its first piece naming no folder (first folder /w/middle at 12 MiB)
  stand-in: firstCwd=null cwd="/w/last" truncated=true title="first prompt" prompts=1 messages=32
  group: listedUnder="/w/last" placed in workspace="/w/last" area="/w/last"
  scanner answer folding=true
  pass: entry at the file's end (offset 23082383 = size 23082383) after 26 ms
  after the pass: firstCwd="/w/middle" cwd="/w/last" truncated=false title="first prompt" prompts=3 messages=91
  readSession: firstCwd="/w/middle" cwd="/w/last" truncated=false title="first prompt" prompts=3 messages=91
  group after: listedUnder="/w/middle" placed in workspace="/w/last" area="/w/last"

C3 the same file as C1, the pass run and awaited, then a scan
  first answer: firstCwd="/w/first" cwd="/w/last" truncated=true title="first prompt" prompts=1 messages=33 folding=true
  pass: entry at the file's end (offset 20984237 = size 20984237) after 20 ms
  scan after the pass against readSession, field by field:
    id: equal scan="c3" readSession="c3"
    path: equal scan=<116 chars> readSession=<116 chars>
    slug: equal scan="proj" readSession="proj"
    tool: equal scan="claude" readSession="claude"
    cwd: equal scan="/w/last" readSession="/w/last"
    firstCwd: equal scan="/w/first" readSession="/w/first"
    branch: equal scan=null readSession=null
    title: equal scan="first prompt" readSession="first prompt"
    lastPrompt: equal scan="" readSession=""
    model: equal scan="claude-case" readSession="claude-case"
    effort: equal scan=null readSession=null
    permissionMode: equal scan=null readSession=null
    version: equal scan=null readSession=null
    entrypoint: equal scan=null readSession=null
    started: equal scan="2026-12-14T18:23:52.257Z" readSession="2026-12-14T18:23:52.257Z"
    lastActivity: equal scan="2026-12-14T18:23:52.287Z" readSession="2026-12-14T18:23:52.287Z"
    state: not compared (mergeLive) scan="ended" readSession="idle"
    live: not compared (mergeLive) scan=false readSession=false
    liveStatus: not compared (mergeLive) scan=null readSession=null
    pid: not compared (mergeLive) scan=null readSession=null
    registryName: not compared (mergeLive) scan=null readSession=null
    hidden: not compared (mergeLive) scan=false readSession=false
    prompts: equal scan=2 readSession=2
    messages: equal scan=84 readSession=84
    tokens: equal scan=<67 chars> readSession=<67 chars>
    contextTokens: equal scan=0 readSession=0
    lastCacheRead: equal scan=0 readSession=0
    contextWindow: equal scan=null readSession=null
    cache: equal scan={"ttl":null,"lastCreation":null,"lastRead":null,"busts":0} readSession={"ttl":null,"lastCreation":null,"lastRead":null,"busts":0}
    tools: equal scan={} readSession={}
    files: equal scan=[] readSession=[]
    agents: equal scan=[] readSession=[]
    timeline: equal scan=<144 chars> readSession=<144 chars>
    truncated: equal scan=false readSession=false
    hook: equal scan=null readSession=null
  cache entry: {"offset":20984237,"size":20984237}, file size 20984237

C4 a file whose last piece holds no folder but whose first lines do
  stand-in: firstCwd="/w/head" cwd="/w/head" truncated=true title="first prompt" prompts=1 messages=33
  group: listedUnder="/w/head" placed in workspace="/w/head" area="/w/head"

C5 a file with no folder anywhere
  stand-in: firstCwd=null cwd=null truncated=true title="first prompt" prompts=1 messages=32
  group: listedUnder="" placed in workspace="" area="(general)"

C6 a Codex rollout over the limit whose last turn_context names /w/codex
  stand-in: firstCwd="/w/codex-start" cwd="/w/codex" truncated=true title="0b2e6c1e-6f0e-4f5a-9d55-3a1f1d2c0c11" prompts=0 messages=0

C7 a usage-refresher transcript over the limit
  records: []

C8 a file under the limit
  file 1049471 bytes; scan read 1049471 from 0
  record against readSession: every field equal
  firstCwd="/w/small" cwd="/w/small2" truncated=false title="first prompt" prompts=2 messages=6

C9 a whole cache entry and 10 lines appended
  entry offset 1049328; appended 1610 bytes; scan read 1610 bytes from 1049328
  firstCwd="/w/nine" cwd="/w/nine" truncated=false title="first prompt" prompts=1 messages=15

C10 a whole cache entry and more than the limit appended
  entry offset 1049333; file 22033084
  scan reads: @13644476+8388608
  stand-in: firstCwd="/w/ten-first" cwd="/w/ten-last" truncated=true title="first prompt" prompts=1 messages=5 folding=true
  pass: entry at the file's end (offset 22033084 = size 22033084) after 22 ms
  the pass's first read at 1049333 (entry offset 1049333), 3 reads
  after: firstCwd="/w/ten-first" cwd="/w/ten-last" truncated=false title="first prompt" prompts=2 messages=86

C11 a file that shrank, and a file replaced, after its entry was written
  shrank: entry offset was 144; read started at 0
  replaced: entry offset was 1049330; read started at 0

C12 an oversized file holding a line longer than one piece (9 MiB)
  pass: entry at the file's end (offset 22027964 = size 22027964) after 20 ms
  record against readSession: every field equal
  prompts on the timeline: ["before the long line","after the long line","last"]; firstCwd="/w/twelve" cwd="/w/twelve-after" truncated=false title="before the long line" prompts=3 messages=52

C13 two oversized files, one scan, the pass, and a scan asked while it runs
  scan 1 asked
  scan reads c13b.jsonl at 0.00MiB 22.02MiB
  scan reads c13a.jsonl at 0.00MiB 22.02MiB
  scan 1 answered: c13b truncated=true, c13a truncated=true folding=true
  pass reads c13b.jsonl at 0.00MiB 8.00MiB
  scan 2 asked
  scan reads c13b.jsonl at 0.00MiB 22.02MiB
  scan reads c13a.jsonl at 0.00MiB 22.02MiB
  scan 2 answered: folding=true
  pass reads c13b.jsonl at 16.00MiB 24.00MiB
  pass reads c13a.jsonl at 0.00MiB 8.00MiB 16.00MiB 24.00MiB
  a: entry at the file's end (offset 31475679 = size 31475679) after 49 ms
  b: entry at the file's end (offset 31475679 = size 31475679) after 1 ms

C14 the pass cut off by the worker's end
  pass reads before the end: 1; cache entry: null
  next scan: firstCwd="/w/first" cwd="/w/last" truncated=true title="first" prompts=1 messages=32 folding=true

C15 a stand-in record with an area pin to another workspace
  before the pass: firstCwd="/w/first" cwd="/w/last" truncated=true title="first" prompts=1 messages=32
  group before: listedUnder="/pinned/ws/area" placed in workspace="/pinned/ws/area" area="/pinned/ws/area"
  a stand-in with no folder at all, pinned: listedUnder="/pinned/ws/area" placed in workspace="/pinned/ws/area" area="/pinned/ws/area"
  pass: entry at the file's end (offset 20983882 = size 20983882) after 26 ms
  after the pass: firstCwd="/w/first" cwd="/w/last" truncated=false title="first" prompts=2 messages=82
  group after: listedUnder="/pinned/ws/area" placed in workspace="/pinned/ws/area" area="/pinned/ws/area"
```

```
C16 the watcher after the pass ends (real scan worker, default limit, liveness and clock off)
  file 300.04MiB
  +2 ms to the worker: request 1
  +380 ms publish sessions: firstCwd="/w/first" cwd="/w/last" truncated=true title="first prompt" prompts=1 messages=8
  +380 ms change listener told
  +1177 ms to the worker: request 2
  +1180 ms publish sessions: firstCwd="/w/first" cwd="/w/last" truncated=false title="first prompt" prompts=2 messages=302
  +1180 ms change listener told
  +2716 ms cache entry: {"offset":314618396,"size":314618396}, file size 314618396
  +2719 ms to the worker: end
```

How to read the less obvious lines:

- **Case 13, pass order:** after scan 1, the pass read c13b at 0 and 8 MiB. Scan 2 was then asked and answered with `folding=true`. The pass then read c13b at 16 and 24 MiB, and c13a only after that. So the two files are folded one after the other, and a scan asked while the pass runs is answered before it ends.
- **Case 13, scan reads:** each scan read only the first piece (at 0) and the last piece (at 22.02 MiB) of each file.
- **Case 16, the second request:** liveness and the clock are off (`liveness: 0`, `rescanEvery: 0`), and the store was left untouched for 2 s before the watcher started. So request 2 is the `rescan` the cache file's write asked for. The `change listener told` line is told only for a `rescan` or `clock` answer (`answered`, `root/watch/sessions.ts`). The run cannot print the kind of a request, because the message to the worker carries no kind.

## DONE / NOT DONE

| Item | State | Proof (command, last line of its final run) |
| --- | --- | --- |
| 1. The scan folds no more than the limit of the part not yet folded; a larger part gets a stand-in and is handed to the pass | DONE | Case run: C1 `scan read 16777216 bytes`; C10 `scan reads: @13644476+8388608`; C9 and C11 unchanged |
| 2. Stand-in from the head (or the entry's accumulator) and the tail; tail folder sets `cwd` only; `truncated: true` | DONE | Case run: C1, C2, C4, C5, C6, C10 lines above |
| 3. Background pass in the worker, after the answer, in yielding pieces, one file at a time, stops at the worker's end, writes an ordinary entry merged into the cache as it stands | DONE | Case run: C2, C3, C10 (`the pass's first read at 1049333`), C12, C13, C14 |
| 4. The watcher rescans after the pass and publishes the whole record | DONE | Case run: C16 `+1180 ms publish sessions: ... truncated=false` |
| 5. After the pass the record equals `readSession` (ruled comparison) | DONE | Case run: C3 field by field; C8 and C12 `every field equal` |
| 6. Nothing kept across a restart beyond the cache; a cut-off pass leaves no entry | DONE | Case run: C14 `cache entry: null`, next scan `truncated=true folding=true` |
| 7. A usage-refresher transcript over the limit is left out from the first scan | DONE | Case run: C7 `records: []` |
| 8. An area pin moves the stand-in, before and after the pass | DONE, `group.ts` unchanged per the ruling | Case run: C15 `group before` and `group after` both `/pinned/ws/area` |
| Verify 1: `env -u TMPDIR nice -n 10 npx vitest run --maxWorkers=4 --reporter=dot tests/server/sessions tests/state/sessions/transcript-follow.client.test.ts` | DONE | `Tests  91 passed (91)` |
| Verify 2: `npx prettier --check` and `npx eslint` over the six changed source files | DONE | `All matched files use Prettier code style!`; eslint printed nothing, `eslint exit 0` |
| Verify 3: the ASCII gate's `perl` command over the six changed source files | DONE | printed nothing, `ascii exit 0` |
| Verify 4: `nice -n 10 npm run check` | DONE | `COMPLETED 4787 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS` |
| Verify 5: the four tree-check test files and `sh utils/tree/folder-check.sh` | DONE with a timeout finding | See the note under this table |
| Verify 6: `sh utils/unused-exports.sh` compared with `.agents/scratch/unused-exports-base.txt` | DONE | `diff exit 0` (330 lines, identical to the base) |
| Verify 7: case runs | DONE | quoted above |
| Verify 8: `grep -rn "MAX_FIRST_READ_BYTES\|maxFirstReadBytes\|truncated" src/lib/server/sessions src/lib/server/root/watch src/lib/data/model/model-sessions.ts` | DONE | every hit read; see below |
| Verify 9: sentences of new and changed comments against the rules file's prose rules | DONE | see "Comments and documents" |

Verify 5 in detail:

- With the default timeout: `Test Files  3 failed | 1 passed (4)`. The lines read in the run's verbose output: `<multiplication sign> names no package id, date or session in any comment 7537ms` and `Error: Test timed out in 5000ms.` (the load average at that moment was 13.30).
- `env -u TMPDIR nice -n 10 npx vitest run --maxWorkers=4 --testTimeout=60000 <the four files>`: `Test Files  4 passed (4)` and `Tests  29 passed (29)`.
- `sh utils/tree/folder-check.sh`: `folder-check exit 0`.

Runs of the last round of checks:

- The full last round ran twice. The first full round found two comment lines past column 100 (`src/lib/server/sessions/cache.ts:77` and `src/lib/server/sessions/stores/transcripts.ts:390`), both in files the step changes. After they were rewrapped, the full round ran a second time.
- After that, one sentence of the head comment of `transcripts.ts` was reworded. Only that file was checked again: prettier (`All matched files use Prettier code style!`), eslint (`eslint exit 0`), the ASCII gate (`ascii exit 0`), and `comment-width.test.ts`, `history.test.ts` and `size.test.ts` at `--testTimeout=60000` (`Tests  18 passed (18)`). `npm run diagrams` ran again too.
- `npm run check` and the sessions tests were not run again after that comment change.
- No whole-suite command was run (`npm run test:quick`, `npm test`, `npm run test:checks`, `npm run test:landing`, or `npx vitest run` with no file named).

Tests: this step adds and changes no test.

Edits to existing assertions, allow lists or predicates: none (`git diff --stat` lists no file under `tests/`).

## Files changed (`git diff --numstat`, `wc -l` after)

| File | + / - | Lines after | In the write list |
| --- | --- | --- | --- |
| `src/lib/server/sessions/stores/transcripts.ts` | 210 / 29 | 636 | yes |
| `src/lib/server/sessions/stores/changes.ts` | 19 / 11 | 197 | yes |
| `src/lib/server/root/watch/sessions.ts` | 42 / 20 | 355 | yes |
| `src/lib/server/sessions/cache.ts` | 5 / 1 | 194 | yes |
| `src/lib/server/sessions/transcript-routes.ts` | 1 / 1 | 333 | yes, lines 37-38 only |
| `src/lib/data/model/model-sessions.ts` | 4 / 1 | 825 | yes, the `truncated` doc only (one line became four) |
| `docs/diagrams/layer-server.dot` | 1 / 1 | 165 | no |
| `docs/diagrams/layer-server.svg` | 1 / 1 | 815 | no |
| `.scratch/migration/agents/reviews/O217-report.md` | new | | yes |

- **The two diagram files:** written by `npm run diagrams`, which the rules file has run before the last checks. The edge count from `server/root` to `server/sessions` went from 11 to 12, because `root/watch/sessions.ts` now imports `defaultCachePath` from `sessions/stores/transcripts.ts`.
- **What the step adds:** no new file under `src`. `transcripts.ts` stays under 880 lines, and `src/lib/server/sessions/stores/` still holds 8 items.
- **`group.ts`:** unchanged, per the ruling.
- **`.scratch/migration/agents/briefs/O217-cases.md`:** shows as untracked in the worktree. It is the orchestrator's ruling file, not this step's.

## How it is built

The stand-in record, in `transcripts.ts`:

```ts
const resume = resumed(found, store, cached);
if (found.size - resume.offset > limit) return standIn(found, store, resume, now, stamps);
```

```ts
if (!cached) foldRange(head, found.path, 0, PIECE_BYTES, false);
const tail = accFor(found.path, store, head.tool);
const start = Math.max(offset, found.size - PIECE_BYTES);
foldRange(tail, found.path, start, found.size, start > offset);
if (tail.cwd !== null) head.cwd = tail.cwd;
```

The scan hands each stand-in's file to `options.folds`.

The background pass, in `transcripts.ts`:

- `createFolds()` returns `add`, `start(ended)` and `busy()`.
- It keeps a map of the files waiting, keyed by path. A path already waiting, or being folded, is not added again.
- `start` runs one loop at a time. The loop awaits a macrotask first, so the scan's answer is posted before any read. It then folds each waiting file with `foldLeft` and deletes the file from the map once folded. It clears the map when `ended` is aborted.
- `foldLeft` stats the file and loads the file's cache entry as the cache then stands. It resumes from that entry when `usable`, or from zero. It folds with `foldYielding(..., { until: size, signal: ended })`. It returns without a write if `ended` is aborted, and otherwise writes one ordinary `CacheEntry` with `saveCache(cachePath, version, loadCache(cachePath, version), { [path]: entry })`.

The scanner, in `changes.ts`: `createScanner()` returns `(ask, ended) => ScanAnswer`. It creates one `createFolds()` per thread, passes it to `sessions({ ...ask, stamps, version, folds })`, and calls `folds.start(ended)`. The answer carries `folding: folds.busy()`. `serve` (`serve.ts:20`) already hands `ending.signal` to the work, so the worker's end stops the pass.

The watcher, in `root/watch/sessions.ts` (item 4's mechanism):

- `answered` keeps `folding` from the last answer.
- `openFiles` now takes pairs of a file and what its change does. The overrides file queues a rescan as it did. The cache file queues a rescan only while `folding` is true.
- A `recheck` answer that is the first to show `folding` gone from true to false publishes as a rescan does. This covers a cache write that no file event announced.

## Judgment calls the brief left open (each reversible)

1. **Item 4's mechanism:** the answer's `folding` flag, a watch on the cache file's name acted on only while the last answer said `folding`, and the re-check fallback described above. The worker cannot post a message of its own through `serve`/`HeldWorker` (`held.ts:108` drops a message whose id is not the running request's), and neither file is in the write list. That is why the end of the pass reaches the watcher through the file it writes.
2. **Usage transcripts go to the pass too.** A usage-refresher transcript over the limit is handed to the pass although it is left out of the records. Its cache entry then spares the following scans the two piece reads, as the scan's entry does for a usage file today.
3. **The stand-in is settled like a full record.** It is pruned and finished from the head accumulator (state from the head and the file's mtime, then `mergeLive`), and `settleBackground` and `settleAgentFiles` run on it as on a full record.
4. **The tail's first line is dropped only when the tail starts past the fold's start.** When the last piece starts exactly at the entry's offset, that offset is a line start and nothing is dropped.
5. **The pass re-reads the cache entry when it starts** a file, rather than using the copy the scan loaded, so an entry written in between is the one resumed from.
6. **The pass folds up to the file's size when it starts.** Bytes appended during the pass are read by the next scan from the entry's offset.
7. **A cut-off pass lets the waiting files go,** so nothing waits for a pass that will not run. The next thread's first scan hands them over again (C14).
8. **New internal helpers:** `drain`, `foldOf`, `foldRange`, `resumed`, `standIn`, `foldLeft`, and the types `Resumed`, `LeftFile` and `BackgroundFolds`, all local to `transcripts.ts`. `createFolds` is exported for `changes.ts`. The grep `grep -rlw <name> src tests` found no existing helper of these names doing the same work. The `drain` hits in `core/channels.ts` and `state/sources/search/file-match.ts` are unrelated, and so are the `foldOf` hits in `PageArea.svelte`/`PageLeaf.svelte` and the `standIn` hits in `words/text.ts` and others.
9. **Ids and keys introduced:**
   - `ScanAnswer.folding`: on the worker-to-server wire only, never stored.
   - `ScanOptions.folds`: an in-memory object, never stored.
   - `Folded.left`: local.
   - The pass's map keys are file paths. A duplicate path is refused by `add`, and an empty path cannot reach it, since every path comes from a listed file.
   - No new key in any file under `~/.oculus`: the cache entry has the same shape as the scan's.

## Asynchronous paths

- **In flight:** a scan asked while the pass runs is answered between pieces (C13).
- **After close:**
  - The worker's end aborts `ended`. The pass returns at its next piece and writes nothing (C14).
  - `HeldWorker.close` tells nothing after it.
  - The watcher's `close` closes the cache-file watch with every other handle, and `queue` returns once `closed` is set.
- **Superseded:** a file handed again while it waits or is folded is not added twice. A file that grows past the limit again after its entry is written gets a new stand-in and a new pass from the new entry's offset (the C10 path).

## Comments and documents

Each comment and document I touched or checked, read against the change:

- `transcripts.ts`:
  - Head comment: rewritten (new paragraph).
  - `ScanOptions.maxFirstReadBytes` doc: rewritten.
  - `ScanOptions.folds` doc: new.
  - `foldFrom` doc: rewritten.
  - `foldPieces` doc: still true.
  - `foldYielding` doc: still true.
  - `readSession` doc: still true.
  - `Folded` doc: rewritten.
  - `session` doc: rewritten.
  - `scan` doc: rewritten.
  - The comment at the old line 325: removed with the branch it described.
- `cache.ts`:
  - Head comment: still true.
  - `MAX_FIRST_READ_BYTES` doc: rewritten.
  - `saveCache` and `usable` docs: still true.
- `changes.ts`: head comment and `createScanner` doc rewritten; `ScanAnswer.folding` doc new.
- `root/watch/sessions.ts`: head comment (old lines 21-23) rewritten; `answered` and `openFiles` docs rewritten; the comment above the `openFiles` call rewritten.
- `transcript-routes.ts:37-38`: rewritten.
- `model-sessions.ts`, the `truncated` doc: rewritten to "True while the record stands in for a file still being folded ...".
- `held.ts`, `serve.ts` and `scan-worker.ts` head comments: still true.
- `docs/` and `README.md`: `grep -rn "truncated\|MAX_FIRST_READ\|first-read limit\|256 MiB" docs README.md` (diagram files left out) printed nothing.
- `docs/HELP.md`, `docs/data-map.md` and `docs/decks.md`: not touched.

The Verify 8 grep, every hit read:

```
src/lib/server/sessions/record.ts:389:        truncated: false,
src/lib/server/sessions/transcript-routes.ts:37: * file with no turn at all is read to its head. `MAX_FIRST_READ_BYTES` of cache.ts is a separate
src/lib/server/sessions/cache.ts:80:export const MAX_FIRST_READ_BYTES = 256 * 1024 * 1024;
src/lib/server/sessions/stores/transcripts.ts:12:// A scan folds at most `maxFirstReadBytes` of the part of a file not yet folded. A file whose part
src/lib/server/sessions/stores/transcripts.ts:27:    MAX_FIRST_READ_BYTES,
src/lib/server/sessions/stores/transcripts.ts:82:     * stand-in record, marked `truncated`, and handed to `folds`.
src/lib/server/sessions/stores/transcripts.ts:84:    maxFirstReadBytes?: number;
src/lib/server/sessions/stores/transcripts.ts:203: * file than `maxFirstReadBytes` and leaves a larger part to the background pass.
src/lib/server/sessions/stores/transcripts.ts:382:    record.truncated = true;
src/lib/server/sessions/stores/transcripts.ts:445:    const limit = options.maxFirstReadBytes ?? MAX_FIRST_READ_BYTES;
src/lib/data/model/model-sessions.ts:177:    truncated: boolean;
```

Every hit holds after the change. `transcripts.ts:12` says "folds at most", since with a limit below two pieces a stand-in reads more than the limit. `record.ts:389` is `finish`'s default, which a full record keeps.

History-word grep over the added lines, `git diff -U0 src | grep '^+' | grep -v '^+++' | grep -nE "before|used to|no longer|still|always|as before|previously|the step adds|after this package|O[0-9]+|20[0-9]{2}-"`, after the last rewording:

- "a file still being folded" (the `truncated` doc, the brief's own wording), "has a file still to fold" (three places) and "the entry still describes the file" (the phrase `session`'s doc already used) are each a present-tense fact, with no comparison to an earlier state.
- "a pass `ended` before the fold is done" is an order within one run.
- None names a package, a date or an earlier form of the code.

Prose: every new and changed comment is one paragraph per comment block, rewrapped at 100 columns (`comment-width.test.ts` passes). I found no sentence over the rules file's limits that needs its form.

## Case-run program

This was a temporary program in the worktree's `.agents/scratch/`. Its source as at the final run follows. Run it from the worktree's root with `node .agents/scratch/o217-cases.ts cases` and `node .agents/scratch/o217-cases.ts watch`. It writes only under `.agents/scratch/o217-run`, which it removes at its end.

The final run's output shows two scheduling facts:

- **The pass is folding when scan 2 runs:** at C13's two `await sleep(0)`, the pass had read two pieces of c13b before scan 2 was asked.
- **C14's run is cut mid-file:** it aborts after the pass's first read.

```ts
// Case-run program of step O217: prints the result of each case of the brief for its input. Every
// fixture lives under .agents/scratch/o217-run of the worktree. Run from the worktree's root:
//   node .agents/scratch/o217-cases.ts cases
//   node .agents/scratch/o217-cases.ts watch
import { createRequire, syncBuiltinESMExports } from 'node:module';
import { appendFileSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { Worker } from 'node:worker_threads';

const require = createRequire(import.meta.url);
const fs = require('node:fs');
const ROOT = resolve(import.meta.dirname, '..', '..');
const RUN = join(ROOT, '.agents', 'scratch', 'o217-run');

// ---------------------------------------------------------------- the byte counter

const fdPath = new Map<number, string>();
type Read = { path: string; at: number; got: number };
let reads: Read[] = [];
const events: string[] = [];
const openSync0 = fs.openSync;
const readSync0 = fs.readSync;
fs.openSync = function (path: unknown, ...rest: unknown[]) {
    const fd = openSync0.call(fs, path, ...rest);
    if (typeof path === 'string') fdPath.set(fd, path);
    return fd;
};
fs.readSync = function (fd: number, ...rest: unknown[]) {
    const got = readSync0.call(fs, fd, ...rest);
    const path = fdPath.get(fd);
    if (path !== undefined && path.endsWith('.jsonl')) {
        const at = typeof rest[3] === 'number' ? (rest[3] as number) : -1;
        reads.push({ path, at, got });
        const name = path.split('/').pop();
        events.push(`read ${name} @${mib(at)}`);
    }
    return got;
};
syncBuiltinESMExports();

const { sessions } = await import(join(ROOT, 'src/lib/server/sessions/index.ts'));
const { readSession, scan } = await import(join(ROOT, 'src/lib/server/sessions/stores/transcripts.ts'));
const { createScanner } = await import(join(ROOT, 'src/lib/server/sessions/stores/changes.ts'));
const { readerDigest } = await import(join(ROOT, 'src/lib/server/sessions/cache.ts'));

const MiB = 1024 * 1024;
const LIMIT = 4 * MiB;
function mib(bytes: number): string {
    return `${(bytes / MiB).toFixed(2)}MiB`;
}

// ---------------------------------------------------------------- fixtures

let tick = 0;
function stamp(): string {
    return new Date(Date.now() - 3600_000 + tick++ * 10).toISOString();
}
function user(text: string, cwd?: string): string {
    const record: Record<string, unknown> = {
        type: 'user',
        timestamp: stamp(),
        origin: { kind: 'human' },
        message: { role: 'user', content: text }
    };
    if (cwd !== undefined) record.cwd = cwd;
    return JSON.stringify(record) + '\n';
}
function assistant(text: string, cwd?: string): string {
    const record: Record<string, unknown> = {
        type: 'assistant',
        timestamp: stamp(),
        message: { role: 'assistant', model: 'claude-case', content: [{ type: 'text', text }] }
    };
    if (cwd !== undefined) record.cwd = cwd;
    return JSON.stringify(record) + '\n';
}
/** Assistant lines with no folder, about `bytes` in all. */
function filler(bytes: number): string {
    const parts: string[] = [];
    let total = 0;
    while (total < bytes) {
        const line = assistant('x'.repeat(256 * 1024));
        parts.push(line);
        total += line.length;
    }
    return parts.join('');
}
function codexLine(type: string, payload: Record<string, unknown>): string {
    return JSON.stringify({ timestamp: stamp(), type, payload }) + '\n';
}

type Place = { dir: string; claude: string; codex: string; ask: Record<string, unknown> };
function place(name: string): Place {
    const dir = join(RUN, name);
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(join(dir, 'claude', 'proj'), { recursive: true });
    mkdirSync(join(dir, 'codex', '2026', '12', '14'), { recursive: true });
    const ask = {
        stores: [join(dir, 'claude')],
        codexStores: [join(dir, 'codex')],
        registries: [],
        cachePath: join(dir, 'cache.json'),
        overridesPath: join(dir, 'overrides.json'),
        probe: { running: () => false, starts: () => new Map() },
        codexProbe: { commands: () => [] },
        windowDays: 0,
        maxSessions: 40,
        roots: [],
        projectFolders: [],
        maxFirstReadBytes: LIMIT
    };
    return { dir, claude: join(dir, 'claude', 'proj'), codex: join(dir, 'codex', '2026', '12', '14'), ask };
}

function bytesRead(path: string): { bytes: number; first: number | null } {
    const mine = reads.filter((one) => one.path === path);
    return { bytes: mine.reduce((sum, one) => sum + one.got, 0), first: mine.length ? mine[0].at : null };
}

function listed(payload: { workspaces: unknown[] }, id: string): string {
    for (const workspace of payload.workspaces as { key: string; areas: { key: string; sessions: { id: string; listedUnder: string; workspace: string }[] }[] }[]) {
        for (const area of workspace.areas) {
            for (const session of area.sessions) {
                if (session.id === id) {
                    return `listedUnder=${JSON.stringify(session.listedUnder)} placed in workspace=${JSON.stringify(workspace.key)} area=${JSON.stringify(area.key)}`;
                }
            }
        }
    }
    return 'not grouped';
}

function brief(record: Record<string, unknown> | undefined): string {
    if (record === undefined) return 'no record';
    return `firstCwd=${JSON.stringify(record.firstCwd)} cwd=${JSON.stringify(record.cwd)} truncated=${record.truncated} title=${JSON.stringify(record.title)} prompts=${record.prompts} messages=${record.messages}`;
}

/** The fields mergeLive sets, which the ruling leaves out of the comparison. */
const SKIP = new Set(['state', 'live', 'liveStatus', 'pid', 'registryName', 'hidden']);
function fieldByField(scanned: Record<string, unknown>, read: Record<string, unknown>): string[] {
    const lines: string[] = [];
    const keys = [...new Set([...Object.keys(scanned), ...Object.keys(read)])];
    for (const key of keys) {
        const one = JSON.stringify(scanned[key]);
        const other = JSON.stringify(read[key]);
        const shown = (text: string | undefined) => (text !== undefined && text.length > 60 ? `<${text.length} chars>` : text);
        const verdict = SKIP.has(key) ? 'not compared (mergeLive)' : one === other ? 'equal' : 'DIFFERS';
        lines.push(`    ${key}: ${verdict} scan=${shown(one)} readSession=${shown(other)}`);
    }
    return lines;
}

function entryOf(p: Place, path: string): { offset: number; size: number } | null {
    try {
        const held = JSON.parse(readFileSync(p.ask.cachePath as string, 'utf8'));
        const entry = held.entries[path];
        return entry === undefined ? null : { offset: entry.offset, size: entry.size };
    } catch {
        return null;
    }
}

/** Wait for the cache to hold an entry at the file's end, up to `ms`. */
async function passEnd(p: Place, path: string, ms = 8000): Promise<string> {
    const size = statSync(path).size;
    const start = Date.now();
    while (Date.now() - start < ms) {
        const entry = entryOf(p, path);
        if (entry !== null && entry.offset === size) return `entry at the file's end (offset ${entry.offset} = size ${size}) after ${Date.now() - start} ms`;
        await sleep(20);
    }
    const entry = entryOf(p, path);
    return `no entry at the file's end after ${ms} ms (entry: ${JSON.stringify(entry)})`;
}

function scanOnce(p: Place): { records: Record<string, unknown>[]; workspaces: unknown[] } {
    return sessions(p.ask);
}

/** The record `scan` answers for `path`, which is what `readSession` is compared with. */
function scanned(p: Place, path: string): Record<string, unknown> {
    return (scan(p.ask) as Record<string, unknown>[]).find((one) => one.path === path) ?? {};
}

function find(payload: { records: Record<string, unknown>[] }, path: string): Record<string, unknown> | undefined {
    return payload.records.find((one) => one.path === path);
}

// ---------------------------------------------------------------- the cases

function bigClaude(path: string, head: string, tail: string, size = 20 * MiB): void {
    writeFileSync(path, head + filler(size) + tail);
}

async function cases(): Promise<void> {
    console.log(`reader digest ${readerDigest()}; limit ${mib(LIMIT)}`);

    {
        console.log('\nC1 Claude file over the limit, larger than two pieces, no cache, /w/first at the head, /w/last at the tail');
        const p = place('c1');
        const path = join(p.claude, 'c1.jsonl');
        bigClaude(path, user('first prompt', '/w/first') + assistant('ok', '/w/first'), user('last prompt', '/w/last') + assistant('done', '/w/last'));
        reads = [];
        const payload = scanOnce(p);
        const read = bytesRead(path);
        console.log(`  file ${mib(statSync(path).size)}; scan read ${read.bytes} bytes (${mib(read.bytes)}), two pieces are ${mib(16 * MiB)}`);
        console.log(`  record: ${brief(find(payload, path))}`);
        console.log(`  group: ${listed(payload, 'c1')}`);
    }

    {
        console.log('\nC2 the same file, its first piece naming no folder (first folder /w/middle at 12 MiB)');
        const p = place('c2');
        const path = join(p.claude, 'c2.jsonl');
        writeFileSync(path, user('first prompt') + filler(12 * MiB) + user('middle', '/w/middle') + filler(10 * MiB) + user('last prompt', '/w/last'));
        const payload = scanOnce(p);
        console.log(`  stand-in: ${brief(find(payload, path))}`);
        console.log(`  group: ${listed(payload, 'c2')}`);
        const ended = new AbortController();
        const scanner = createScanner();
        const answer = scanner(p.ask, ended.signal);
        console.log(`  scanner answer folding=${JSON.stringify(answer.folding)}`);
        console.log(`  pass: ${await passEnd(p, path)}`);
        const after = scanOnce(p);
        console.log(`  after the pass: ${brief(find(after, path))}`);
        console.log(`  readSession: ${brief(readSession(path))}`);
        console.log(`  group after: ${listed(after, 'c2')}`);
        ended.abort();
    }

    {
        console.log('\nC3 the same file as C1, the pass run and awaited, then a scan');
        const p = place('c3');
        const path = join(p.claude, 'c3.jsonl');
        bigClaude(path, user('first prompt', '/w/first') + assistant('ok', '/w/first'), user('last prompt', '/w/last') + assistant('done', '/w/last'));
        const ended = new AbortController();
        const scanner = createScanner();
        const answer = scanner(p.ask, ended.signal);
        const first = (answer.records as Record<string, unknown>[]).find((one) => one.path === path);
        console.log(`  first answer: ${brief(first)} folding=${JSON.stringify(answer.folding)}`);
        console.log(`  pass: ${await passEnd(p, path)}`);
        const after = scanned(p, path);
        console.log('  scan after the pass against readSession, field by field:');
        for (const line of fieldByField(after, readSession(path))) console.log(line);
        console.log(`  cache entry: ${JSON.stringify(entryOf(p, path))}, file size ${statSync(path).size}`);
        ended.abort();
    }

    {
        console.log('\nC4 a file whose last piece holds no folder but whose first lines do');
        const p = place('c4');
        const path = join(p.claude, 'c4.jsonl');
        bigClaude(path, user('first prompt', '/w/head') + assistant('ok', '/w/head'), user('last prompt') + assistant('done'));
        const payload = scanOnce(p);
        console.log(`  stand-in: ${brief(find(payload, path))}`);
        console.log(`  group: ${listed(payload, 'c4')}`);
    }

    {
        console.log('\nC5 a file with no folder anywhere');
        const p = place('c5');
        const path = join(p.claude, 'c5.jsonl');
        bigClaude(path, user('first prompt'), user('last prompt'));
        const payload = scanOnce(p);
        console.log(`  stand-in: ${brief(find(payload, path))}`);
        console.log(`  group: ${listed(payload, 'c5')}`);
    }

    {
        console.log('\nC6 a Codex rollout over the limit whose last turn_context names /w/codex');
        const p = place('c6');
        const path = join(p.codex, 'rollout-2026-12-14T10-00-00-0b2e6c1e-6f0e-4f5a-9d55-3a1f1d2c0c11.jsonl');
        const head = codexLine('session_meta', { id: '0b2e6c1e-6f0e-4f5a-9d55-3a1f1d2c0c11', cwd: '/w/codex-start', cli_version: '1.0' }) + codexLine('turn_context', { cwd: '/w/codex-start', model: 'gpt-case' });
        const parts: string[] = [];
        let total = 0;
        while (total < 20 * MiB) {
            const line = codexLine('event_msg', { type: 'agent_message', message: 'y'.repeat(256 * 1024) });
            parts.push(line);
            total += line.length;
        }
        writeFileSync(path, head + parts.join('') + codexLine('turn_context', { cwd: '/w/codex', model: 'gpt-case' }));
        const payload = scanOnce(p);
        console.log(`  stand-in: ${brief(find(payload, path))}`);
    }

    {
        console.log('\nC7 a usage-refresher transcript over the limit');
        const p = place('c7');
        const path = join(p.claude, 'c7.jsonl');
        bigClaude(path, JSON.stringify({ type: 'agent-name', agentName: 'oculus-usage-gmail', sessionId: 'x' }) + '\n' + user('usage prompt', '/w/usage'), user('last', '/w/usage'));
        const payload = scanOnce(p);
        console.log(`  records: ${JSON.stringify(payload.records.map((one: Record<string, unknown>) => one.id))}`);
    }

    {
        console.log('\nC8 a file under the limit');
        const p = place('c8');
        const path = join(p.claude, 'c8.jsonl');
        writeFileSync(path, user('first prompt', '/w/small') + filler(1 * MiB) + user('last', '/w/small2'));
        reads = [];
        const payload = scanOnce(p);
        const read = bytesRead(path);
        console.log(`  file ${statSync(path).size} bytes; scan read ${read.bytes} from ${read.first}`);
        const record = scanned(p, path);
        void payload;
        const diffs = fieldByField(record, readSession(path)).filter((line) => line.includes('DIFFERS'));
        console.log(`  record against readSession: ${diffs.length === 0 ? 'every field equal' : diffs.join('\n')}`);
        console.log(`  ${brief(record)}`);
    }

    {
        console.log('\nC9 a whole cache entry and 10 lines appended');
        const p = place('c9');
        const path = join(p.claude, 'c9.jsonl');
        writeFileSync(path, user('first prompt', '/w/nine') + filler(1 * MiB));
        scanOnce(p);
        const before = entryOf(p, path);
        let lines = '';
        for (let i = 0; i < 10; i++) lines += assistant(`appended ${i}`);
        appendFileSync(path, lines);
        reads = [];
        const payload = scanOnce(p);
        const read = bytesRead(path);
        console.log(`  entry offset ${before?.offset}; appended ${Buffer.byteLength(lines)} bytes; scan read ${read.bytes} bytes from ${read.first}`);
        console.log(`  ${brief(find(payload, path))}`);
    }

    {
        console.log('\nC10 a whole cache entry and more than the limit appended');
        const p = place('c10');
        const path = join(p.claude, 'c10.jsonl');
        writeFileSync(path, user('first prompt', '/w/ten-first') + filler(1 * MiB));
        scanOnce(p);
        const before = entryOf(p, path);
        appendFileSync(path, filler(20 * MiB) + user('last prompt', '/w/ten-last'));
        reads = [];
        const ended = new AbortController();
        const scanner = createScanner();
        const answer = scanner(p.ask, ended.signal);
        const scanReads = reads.filter((one) => one.path === path).map((one) => `@${one.at}+${one.got}`);
        const first = (answer.records as Record<string, unknown>[]).find((one) => one.path === path);
        console.log(`  entry offset ${before?.offset}; file ${statSync(path).size}`);
        console.log(`  scan reads: ${scanReads.join(' ')}`);
        console.log(`  stand-in: ${brief(first)} folding=${JSON.stringify(answer.folding)}`);
        reads = [];
        console.log(`  pass: ${await passEnd(p, path)}`);
        const passReads = reads.filter((one) => one.path === path);
        console.log(`  the pass's first read at ${passReads.length ? passReads[0].at : 'none'} (entry offset ${before?.offset}), ${passReads.length} reads`);
        console.log(`  after: ${brief(find(scanOnce(p), path))}`);
        ended.abort();
    }

    {
        console.log('\nC11 a file that shrank, and a file replaced, after its entry was written');
        const p = place('c11');
        const path = join(p.claude, 'c11.jsonl');
        writeFileSync(path, user('first prompt', '/w/eleven') + filler(1 * MiB));
        scanOnce(p);
        writeFileSync(path, user('shrunk', '/w/eleven'));
        reads = [];
        scanOnce(p);
        console.log(`  shrank: entry offset was ${entryOf(p, path)?.offset ?? 'n/a'}; read started at ${bytesRead(path).first}`);
        const other = join(p.claude, 'c11b.jsonl');
        writeFileSync(other, user('first prompt', '/w/eleven') + filler(1 * MiB));
        scanOnce(p);
        const held = entryOf(p, other);
        rmSync(other);
        writeFileSync(other, user('replaced', '/w/eleven') + filler(2 * MiB));
        reads = [];
        scanOnce(p);
        console.log(`  replaced: entry offset was ${held?.offset}; read started at ${bytesRead(other).first}`);
    }

    {
        console.log('\nC12 an oversized file holding a line longer than one piece (9 MiB)');
        const p = place('c12');
        const path = join(p.claude, 'c12.jsonl');
        writeFileSync(path, user('before the long line', '/w/twelve') + filler(6 * MiB) + assistant('z'.repeat(9 * MiB)) + user('after the long line', '/w/twelve-after') + filler(6 * MiB) + user('last', '/w/twelve-after'));
        const ended = new AbortController();
        const scanner = createScanner();
        scanner(p.ask, ended.signal);
        console.log(`  pass: ${await passEnd(p, path)}`);
        const after = scanned(p, path);
        const diffs = fieldByField(after, readSession(path)).filter((line) => line.includes('DIFFERS'));
        console.log(`  record against readSession: ${diffs.length === 0 ? 'every field equal' : '\n' + diffs.join('\n')}`);
        const prompts = ((after.timeline ?? []) as { kind: string; text: string }[]).filter((one) => one.kind === 'prompt').map((one) => one.text);
        console.log(`  prompts on the timeline: ${JSON.stringify(prompts)}; ${brief(after)}`);
        ended.abort();
    }

    {
        console.log('\nC13 two oversized files, one scan, the pass, and a scan asked while it runs');
        const p = place('c13');
        const a = join(p.claude, 'c13a.jsonl');
        const b = join(p.claude, 'c13b.jsonl');
        bigClaude(a, user('a first', '/w/a'), user('a last', '/w/a'), 30 * MiB);
        bigClaude(b, user('b first', '/w/b'), user('b last', '/w/b'), 30 * MiB);
        const ended = new AbortController();
        const scanner = createScanner();
        events.length = 0;
        events.push('scan 1 asked');
        const answer = scanner(p.ask, ended.signal);
        events.push(`scan 1 answered: ${(answer.records as Record<string, unknown>[]).map((one) => `${String(one.id)} truncated=${one.truncated}`).join(', ')} folding=${JSON.stringify(answer.folding)}`);
        await sleep(0);
        await sleep(0);
        events.push('scan 2 asked');
        const second = scanner(p.ask, ended.signal);
        events.push(`scan 2 answered: folding=${JSON.stringify(second.folding)}`);
        const ra = await passEnd(p, a);
        const rb = await passEnd(p, b);
        events.push(`a: ${ra}`);
        events.push(`b: ${rb}`);
        // Collapse runs of reads of one file.
        // Runs of reads of one file on one line, each read by its start; a read between a scan's
        // ask and its answer is the scan's, any other the pass's.
        const shown: string[] = [];
        let inScan = false;
        for (const line of events) {
            if (line.endsWith(' asked')) inScan = true;
            if (line.includes(' answered')) inScan = false;
            if (!line.startsWith('read ')) {
                shown.push(line);
                continue;
            }
            const [name, at] = line.slice(5).split(' @');
            const head = `${inScan ? 'scan' : 'pass'} reads ${name} at`;
            const last = shown[shown.length - 1];
            if (last !== undefined && last.startsWith(head)) shown[shown.length - 1] = `${last} ${at}`;
            else shown.push(`${head} ${at}`);
        }
        for (const line of shown) console.log(`  ${line}`);
        ended.abort();
    }

    {
        console.log('\nC14 the pass cut off by the worker\'s end');
        const p = place('c14');
        const path = join(p.claude, 'c14.jsonl');
        bigClaude(path, user('first', '/w/first'), user('last', '/w/last'), 30 * MiB);
        const ended = new AbortController();
        const scanner = createScanner();
        scanner(p.ask, ended.signal);
        reads = [];
        const waited = Date.now();
        while (reads.filter((one) => one.path === path).length === 0 && Date.now() - waited < 3000) await sleep(0);
        ended.abort();
        await sleep(500);
        console.log(`  pass reads before the end: ${reads.filter((one) => one.path === path).length}; cache entry: ${JSON.stringify(entryOf(p, path))}`);
        const next = createScanner();
        const ended2 = new AbortController();
        const answer = next(p.ask, ended2.signal);
        const record = (answer.records as Record<string, unknown>[]).find((one) => one.path === path);
        console.log(`  next scan: ${brief(record)} folding=${JSON.stringify(answer.folding)}`);
        ended2.abort();
    }

    {
        console.log('\nC15 a stand-in record with an area pin to another workspace');
        const p = place('c15');
        const path = join(p.claude, 'c15.jsonl');
        bigClaude(path, user('first', '/w/first'), user('last', '/w/last'));
        writeFileSync(p.ask.overridesPath as string, JSON.stringify({ sessions: { c15: { area: '/pinned/ws/area' } } }));
        const before = scanOnce(p);
        console.log(`  before the pass: ${brief(find(before, path))}`);
        console.log(`  group before: ${listed(before, 'c15')}`);
        const p2 = place('c15b');
        const path2 = join(p2.claude, 'c15b.jsonl');
        bigClaude(path2, user('first'), user('last'));
        writeFileSync(p2.ask.overridesPath as string, JSON.stringify({ sessions: { c15b: { area: '/pinned/ws/area' } } }));
        const none = scanOnce(p2);
        console.log(`  a stand-in with no folder at all, pinned: ${listed(none, 'c15b')}`);
        const ended = new AbortController();
        const scanner = createScanner();
        scanner(p.ask, ended.signal);
        console.log(`  pass: ${await passEnd(p, path)}`);
        const after = scanOnce(p);
        console.log(`  after the pass: ${brief(find(after, path))}`);
        console.log(`  group after: ${listed(after, 'c15')}`);
        ended.abort();
    }
}

// ---------------------------------------------------------------- the watcher

async function watchCase(): Promise<void> {
    console.log('C16 the watcher after the pass ends (real scan worker, default limit, liveness and clock off)');
    const { watchSessions } = await import(join(ROOT, 'src/lib/server/root/watch/sessions.ts'));
    const { Hub } = await import(join(ROOT, 'src/lib/server/core/channels.ts'));
    const p = place('c16');
    const path = join(p.claude, 'c16.jsonl');
    const parts: string[] = [user('first prompt', '/w/first')];
    for (let i = 0; i < 300; i++) parts.push(assistant('w'.repeat(1024 * 1024)));
    parts.push(user('last prompt', '/w/last'));
    writeFileSync(path, parts.join(''));
    console.log(`  file ${mib(statSync(path).size)}`);
    await sleep(2000);
    const start = Date.now();
    const at = () => `+${Date.now() - start} ms`;
    const post = Worker.prototype.postMessage;
    Worker.prototype.postMessage = function (message: unknown, ...rest: unknown[]) {
        const shown = (message as { id?: number; end?: boolean }).end === true ? 'end' : `request ${(message as { id: number }).id}`;
        console.log(`  ${at()} to the worker: ${shown}`);
        return post.call(this, message, ...(rest as []));
    };
    const hub = new Hub();
    const publish = hub.publish.bind(hub);
    let published = 0;
    hub.publish = (channel: string, payload: { records: Record<string, unknown>[] }) => {
        published += 1;
        const record = payload.records.find((one) => one.path === path);
        console.log(`  ${at()} publish ${channel}: ${brief(record)}`);
        return publish(channel, payload);
    };
    const watcher = watchSessions(hub, {
        stores: [join(p.dir, 'claude')],
        codexStores: [],
        registries: [],
        cache: p.ask.cachePath,
        overrides: p.ask.overridesPath,
        roots: [],
        windowDays: 0,
        liveness: 0,
        rescanEvery: 0
    });
    watcher.onChange(() => console.log(`  ${at()} change listener told`));
    const wait = Date.now();
    while (Date.now() - wait < 25000 && published < 2) await sleep(100);
    await sleep(1500);
    console.log(`  ${at()} cache entry: ${JSON.stringify(entryOf(p, path))}, file size ${statSync(path).size}`);
    watcher.close();
    await sleep(200);
}

process.env.TMPDIR = join(ROOT, '.agents', 'scratch');
process.env.GIT_CEILING_DIRECTORIES = join(ROOT, '.agents', 'scratch');
mkdirSync(RUN, { recursive: true });
if (process.argv[2] === 'watch') await watchCase();
else await cases();
rmSync(RUN, { recursive: true, force: true });
void existsSync;
process.exit(0);
```

Scripts:

- One inline `python3` program changed a file: the case-run program `.agents/scratch/o217-cases.ts`. It replaced the set of fields left out of the comparison with the ruled one (`state`, `live`, `liveStatus`, `pid`, `registryName`, `hidden`) and changed the verdict line to match. No other file was changed by a script.
- Every edit to a file in the diff was made with the Edit and Write tools, apart from `npx prettier --write` over the six source files and `npm run diagrams`.
- The case-run files are removed. `ls -A .agents/scratch` prints only `unused-exports-base.txt`.

## Host- and user-visible changes, before and after

The orchestrator can check each of these at the look on landing, on 8790, in the Sessions view.

**After a new build:**
- The reader's digest changes, so the transcript cache starts empty (`loadCache` answers `{}` for another version).
- Every transcript is folded again from zero on the first scan, as with any new build of the reader.
- A transcript under 256 MiB is listed as before.
- A transcript over 256 MiB is first shown by its stand-in, then by its whole record once the pass has folded it.

**A session whose transcript is over 256 MiB**, such as the Cathedra session on your machine:

| | Before | After |
| --- | --- | --- |
| Stand-in record | `firstCwd` and `cwd` null, title the session id, `truncated: true`; listed alone under "(unknown)" | first folder and title from its first piece; last folder from its last piece |
| List and tree, before the pass | (as above) | listed under the workspace of its first folder; placed in the tree under its last folder |
| After the pass | (stand-in for good) | the whole record (prompts, timeline, tokens, `truncated: false`) replaces the stand-in, its group by its first folder unchanged |

- For the Cathedra session, whose last `"cwd"` is `/Users/axelfaes/workspace/cathedra` per the brief, the list group should read "cathedra", by its first folder. Its first folder was not read: the builder does not read `~/.claude`.
- **How long until the whole record:** in C16 (300 MiB, the real scan worker, default limit), the stand-in was published at +380 ms and the whole record at +1180 ms, 800 ms later, of which 500 ms is the watcher's debounce. The time for the 477592741-byte Cathedra transcript was not measured.

**Visible to nothing:** `truncated` is read by no view (`grep -rn truncated src/lib/state src/lib/views` was the brief's premise and is unchanged by the step).

**Item 8:** the pin moves the stand-in on the server (C15). Whether the page offers the folder change for such a session is the client's part, which the ruling leaves to the look on landing.

## What in the brief turned out wrong

- Item 5 and cases 3, 8 and 12 asked for `state` equality, which the scan can never give with the cases' probe. This is ruled (a) above.
- Item 8's premise is not reproduced in `group.ts`. The fault reported in open item 862 is not in the server's grouping, which the ruling records.
- Item 1 says "A scan never reads more of a file than the first-read limit allows". With the real limit of 256 MiB this holds: a stand-in reads two pieces, 16 MiB. With a limit below 16 MiB, a stand-in reads more than the limit (C1 reads 16777216 bytes at a 4 MiB limit). This follows from decision 2 of the brief, which sets the two reads at `PIECE_BYTES` each.

## Limitations and sharp edges

- **Repeated piece reads while a pass is under way.** Every scan run before the pass writes an oversized file's entry reads that file's first and last pieces again: 16 MiB per file per scan, including the 15 s re-check. On a 300 MiB file this lasted about 800 ms in C16.
- **Extra rescans while folding.** While an answer says `folding`, a scan that writes the cache file (because another file changed) also brings one more rescan through the cache-file watch. This lasts only as long as the pass, and the debounce merges such rescans with any store events.
- **The re-check fallback was not run.** The fallback in `answered` (a re-check that first sees the pass ended publishes as a rescan) was not exercised by a run: C16 had the re-check off, and the cache-file watch carried the change. It is checked by reading only.
- **The 200-entry cache cap could drop an entry.** `saveCache` keeps the newest 200 entries by mtime. An oversized file older than 200 newer transcripts would lose its entry at the next write, and would then get a stand-in and a pass again. With a two-day window and 40 sessions this is not reached (judgment, not measured).
- **A cut-off pass costs a full read again.** A pass cut off by a restart or a new build starts again from the entry's offset, or zero, at the next scan. For a 477 MB file that is a full read on every restart until one pass finishes (decision 1 of the brief).
- **The stand-in's state comes from the head.** It is worked out from the first piece and the file's mtime, then replaced by `mergeLive` as for every record. A live session shows its registry state, and a dead one shows "ended".
- **The history check times out under load.** `tests/checks/source/history.test.ts` times out at the default 5000 ms on this machine under load (see the first line of this report).
