# O217 report, repair round 1: a session whose transcript is over the first-read limit is listed where it sits

Everything in the brief and in this round is done. I ran every check of the brief's "Verify before you report" after my last edit, in the brief's order. One check timed out:

- `tests/checks/source/history.test.ts` timed out at vitest's default 5000 ms (load average 6.44, `uptime`).
- The same file passes with `--testTimeout=60000`: `Tests  6 passed (6)`.
- Both runs are quoted under "DONE / NOT DONE", as the round's brief asks for ST2.

## Open items of the state file, verbatim

From `.scratch/migration/orchestrator-state.md:192-196`:

```
## Open items (only what Axel must rule on; every report tells him these in plain words, decisions first, until he has ruled)

None.
```

The round's brief says Spec S1 (the inline `python3` that changed the case-run program in round 0) is raised to Axel as an open item by the orchestrator. It is not this step's to close. This round ran no script, and every file was changed with the Edit and Write tools.

## The rulings this step runs under

- **Round 0, cases ruling (a)** (`.scratch/migration/agents/briefs/O217-cases.md`): "equals `readSession`" in item 5 and cases 3, 8 and 12 compares every field except the ones `mergeLive` sets (`state`, `live`, `liveStatus`, `pid`, `registryName`, `hidden`). Item 8: `group.ts` stays unchanged, because the first run shows the pin moving a stand-in. Case 15 is run before and after the pass.
- **Round 1, B1:** the stand-in takes from the last piece every field that says where the session stands now, before the state is judged.
- **Round 1, ST1:** the comment at `transcripts.ts:12` and the doc of `maxFirstReadBytes` say what the code does at any limit.
- **Round 1, P1:** every check runs after the last edit.

## What this round changed

All changes are in `src/lib/server/sessions/stores/transcripts.ts`.

**B1.** A new function `takeNow(head, tail)`, called in `standIn` before `prune`, `finish` and `stateOf`:

```ts
function takeNow(head: Acc, tail: Acc): void {
    head.cwd = tail.cwd ?? head.cwd;
    head.lastActivity = tail.lastActivity ?? head.lastActivity;
    head.model = tail.model ?? head.model;
    head.effort = tail.effort ?? head.effort;
    head.branch = tail.branch ?? head.branch;
    head.permissionMode = tail.permissionMode ?? head.permissionMode;
    if (tail.lastPrompt !== '') head.lastPrompt = tail.lastPrompt;
    if (tail.seen === 0) return;
    head.pending = tail.pending;
    head.lastKind = tail.lastKind;
    head.lastToolIds = tail.lastToolIds;
    head.turnOpen = tail.turnOpen;
}
```

- **Fields from the tail:** the fields the round names, plus `cwd`, which was taken from the tail already. Each is taken when the tail holds it.
- **Fields from the head:** the counts over the file (`prompts`, `messages`, `tokens`, `cache`, `tools`, `files`, `agents`, `timeline`) and the head's own fields (`firstCwd`, `started`, `firstPrompt`, `aiTitle`, `agentName`).
- **The doc comment of `standIn`** now says which fields come from which piece.

**ST1.** The head comment at `transcripts.ts:12` now reads:

> A scan folds at most `maxFirstReadBytes` of a file it answers whole: that much of the part the cache has not folded yet. A file whose part not yet folded is over that limit is answered by a stand-in record, which reads one piece at each end of that part whatever the limit, ...

The doc of `maxFirstReadBytes` (`transcripts.ts:82-86`) now reads:

> The most a scan folds of a file it answers whole, counted over the part not yet folded. A file whose part not yet folded is larger is answered by a stand-in record, marked `truncated`, which reads one piece at each end of that part whatever this limit, and is handed to `folds`.

The `foldFrom` doc stated the same bound ("the scan, which folds no more of a file than `maxFirstReadBytes`"). It is rewritten to "the scan, which folds a file whole only when its part not yet folded is within `maxFirstReadBytes` and leaves a larger part to the background pass". It is in the round's one source file, and the sentence was false below 16 MiB for the same reason as the two ST1 places.

## Case B1, first run on the round's starting tree

The command was `nice -n 10 node .agents/scratch/o217-cases.ts b1`. The output as printed:

```
reader digest 9689e9ff83ab8edd; limit 4.00MiB

B1 a transcript over the limit: first piece days old, model-old, a finished turn; last piece minutes old, model-new, a tool call open
  stand-in truncated=true live=true (registry status empty)
  lastActivity: stand-in="2026-12-11T20:04:19.566Z" readSession="2026-12-14T19:59:19.274Z" DIFFERS
  model: stand-in="model-old" readSession="model-new" DIFFERS
  state: stand-in="idle" readSession="working" DIFFERS
  lastPrompt: stand-in="" readSession="" equal
  cwd: stand-in="/w/b1" readSession="/w/b1" equal
  firstCwd: stand-in="/w/b1" readSession="/w/b1" equal
  started: stand-in="2026-12-11T20:04:19.246Z" readSession="2026-12-11T20:04:19.246Z" equal
  title: stand-in="old prompt" readSession="old prompt" equal
  prompts: stand-in=1 first piece=1 readSession=2
  messages: stand-in=33 first piece=33 readSession=84
```

How B1 makes the stand-in's own state visible:

- The scan merges liveness after the fold. With no live registry entry, `mergeLive` sets every state to `ended` (`registry.ts:211-218`).
- So B1 gives the session a registry file with an empty `status` and a probe that reports the pid as running. `mergeLive` then keeps the state the record's own fold judged, since `REGISTRY_STATES['']` is undefined and `''` is falsy (`registry.ts:227-228`).
- "first piece" is `readSession` of a copy of the file's first 8 MiB, cut at the last line feed.

## The final runs (after the last edit)

### Case B1

The command was `nice -n 10 node .agents/scratch/o217-cases.ts b1` (`b1 exit 0`). The output as printed:

```
reader digest c1471bf628704e23; limit 4.00MiB

B1 a transcript over the limit: first piece days old, model-old, a finished turn; last piece minutes old, model-new, a tool call open
  stand-in truncated=true live=true (registry status empty)
  lastActivity: stand-in="2026-12-14T20:03:53.390Z" readSession="2026-12-14T20:03:53.390Z" equal
  model: stand-in="model-new" readSession="model-new" equal
  state: stand-in="working" readSession="working" equal
  lastPrompt: stand-in="" readSession="" equal
  cwd: stand-in="/w/b1" readSession="/w/b1" equal
  firstCwd: stand-in="/w/b1" readSession="/w/b1" equal
  started: stand-in="2026-12-11T20:08:53.362Z" readSession="2026-12-11T20:08:53.362Z" equal
  title: stand-in="old prompt" readSession="old prompt" equal
  prompts: stand-in=1 first piece=1 readSession=2
  messages: stand-in=33 first piece=33 readSession=84
```

The stand-in's `lastActivity`, `model` and `state` equal `readSession`'s. Its `prompts` and `messages` are the first piece's.

### Cases C1 to C16

The commands were `nice -n 10 node .agents/scratch/o217-cases.ts cases` (`cases exit 0`) and `nice -n 10 node .agents/scratch/o217-cases.ts watch` (`watch exit 0`). The output as printed:

```
reader digest c1471bf628704e23; limit 4.00MiB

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
  pass: entry at the file's end (offset 20984237 = size 20984237) after 21 ms
  scan after the pass against readSession, field by field:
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
  pass: entry at the file's end (offset 22033084 = size 22033084) after 24 ms
  the pass's first read at 1049333 (entry offset 1049333), 3 reads
  after: firstCwd="/w/ten-first" cwd="/w/ten-last" truncated=false title="first prompt" prompts=2 messages=86

C11 a file that shrank, and a file replaced, after its entry was written
  shrank: entry offset was 144; read started at 0
  replaced: entry offset was 1049330; read started at 0

C12 an oversized file holding a line longer than one piece (9 MiB)
  pass: entry at the file's end (offset 22027964 = size 22027964) after 21 ms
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
  a: entry at the file's end (offset 31475679 = size 31475679) after 47 ms
  b: entry at the file's end (offset 31475679 = size 31475679) after 0 ms

C14 the pass cut off by the worker's end
  pass reads before the end: 1; cache entry: null
  next scan: firstCwd="/w/first" cwd="/w/last" truncated=true title="first" prompts=1 messages=32 folding=true

C15 a stand-in record with an area pin to another workspace
  before the pass: firstCwd="/w/first" cwd="/w/last" truncated=true title="first" prompts=1 messages=32
  group before: listedUnder="/pinned/ws/area" placed in workspace="/pinned/ws/area" area="/pinned/ws/area"
  a stand-in with no folder at all, pinned: listedUnder="/pinned/ws/area" placed in workspace="/pinned/ws/area" area="/pinned/ws/area"
  pass: entry at the file's end (offset 20983882 = size 20983882) after 24 ms
  after the pass: firstCwd="/w/first" cwd="/w/last" truncated=false title="first" prompts=2 messages=82
  group after: listedUnder="/pinned/ws/area" placed in workspace="/pinned/ws/area" area="/pinned/ws/area"
C16 the watcher after the pass ends (real scan worker, default limit, liveness and clock off)
  file 300.04MiB
  +4 ms to the worker: request 1
  +360 ms publish sessions: firstCwd="/w/first" cwd="/w/last" truncated=true title="first prompt" prompts=1 messages=8
  +360 ms change listener told
  +1163 ms to the worker: request 2
  +1177 ms publish sessions: firstCwd="/w/first" cwd="/w/last" truncated=false title="first prompt" prompts=2 messages=302
  +1178 ms change listener told
  +2720 ms cache entry: {"offset":314618396,"size":314618396}, file size 314618396
  +2724 ms to the worker: end
```

The C3 field-by-field lines are left out of the quote above, which was printed through `grep -v "    [a-zA-Z]*: equal\|not compared"`. Two commands over the same output file check them:

- `grep -c "DIFFERS"` over the whole case output printed `0`.
- `sed -n '/^C3/,/cache entry/p' ... | grep -c ": equal"` printed `29`, every field outside the six `mergeLive` fields.

The field set and its listing are the same as in round 0's final run.

## The cases' first run (round 0, unchanged tree at base 81ca03e7c)

The command was `nice -n 10 node .agents/scratch/o217-cases.ts cases`, then `... watch`. At that run the program marked no field as "not compared", and C13 printed its reads unlabelled.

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
```

The case the brief's rules got wrong in that run: cases 3, 8 and 12 asked for `state` equality, which the scan cannot give under the cases' probe. It was ruled (a), as above.

## DONE / NOT DONE

Every row below is a run taken after the last edit of this round, the `foldFrom` doc. The checks ran in the brief's order, after `npm run diagrams` (`diagrams exit 0`).

| Item | State | Proof (command, last line of its run) |
| --- | --- | --- |
| Brief 1. The scan folds at most the limit of a file it answers whole; a larger unfolded part gets a stand-in and goes to the pass | DONE | Case run: C1 `scan read 16777216 bytes`; C10 `scan reads: @13644476+8388608` |
| Brief 2. Stand-in from the head (or the entry's accumulator) and the tail | DONE | Case run: C1, C2, C4, C5, C6, C10 |
| Brief 3. Background pass after the answer, yielding pieces, one file at a time, stops at the worker's end, writes an ordinary entry | DONE | Case run: C2, C3, C10, C12, C13, C14 |
| Brief 4. The watcher rescans after the pass | DONE | Case run: C16 `+1177 ms publish sessions: ... truncated=false` |
| Brief 5. After the pass the record equals `readSession` (ruled comparison) | DONE | Case run: C3 `grep -c "DIFFERS"` printed `0`; C8 and C12 `every field equal` |
| Brief 6. A cut-off pass leaves no entry | DONE | Case run: C14 `cache entry: null` |
| Brief 7. Usage transcript over the limit left out | DONE | Case run: C7 `records: []` |
| Brief 8. Area pin moves the stand-in before and after the pass | DONE, `group.ts` unchanged | Case run: C15 |
| Round B1. The stand-in takes where the session stands now from the tail | DONE | Case run: B1 `lastActivity ... equal`, `model ... equal`, `state: stand-in="working" readSession="working" equal`, `prompts: stand-in=1 first piece=1` |
| Round ST1. `transcripts.ts:12` and the `maxFirstReadBytes` doc made true | DONE | Verify 8 grep below, lines 12 and 84 |
| Round P1. Every check runs after the last edit | DONE | the rows below |
| Verify 1: `env -u TMPDIR nice -n 10 npx vitest run --maxWorkers=4 --reporter=dot tests/server/sessions tests/state/sessions/transcript-follow.client.test.ts` | DONE | `Tests  91 passed (91)` |
| Verify 2: `npx prettier --check` and `npx eslint` over the six changed source files | DONE | `All matched files use Prettier code style!`; `eslint exit 0` with nothing printed |
| Verify 3: the ASCII gate's `perl` command over the six changed source files | DONE | nothing printed, `ascii exit 0` |
| Verify 4: `nice -n 10 npm run check` | DONE | `COMPLETED 4787 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS` |
| Verify 5: the four tree-check files, then `history.test.ts` again at `--testTimeout=60000`, and `sh utils/tree/folder-check.sh` | DONE | see the run below this table |
| Verify 6: `sh utils/unused-exports.sh` against `.agents/scratch/unused-exports-base.txt` | DONE | `unused exit 0`, `diff exit 0`, 330 lines |
| Verify 7: the case runs | DONE | quoted above, `b1 exit 0`, `cases exit 0`, `watch exit 0` |
| Verify 8: `grep -rn "MAX_FIRST_READ_BYTES\|maxFirstReadBytes\|truncated" src/lib/server/sessions src/lib/server/root/watch src/lib/data/model/model-sessions.ts` | DONE | quoted below, every hit read |
| Verify 9: each new or changed sentence read against the rules file's prose rules | DONE | see "Comments and documents" |

The Verify 5 run, as printed:

```
 FAIL  |unit| tests/checks/source/history.test.ts > no history in code > names no package id, date or session in any comment
Error: Test timed out in 5000ms.
 Test Files  1 failed | 3 passed (4)
      Tests  1 failed | 28 passed (29)
21:08  up 9 days,  9:47, 1 user, load averages: 6.44 6.59 6.71
 Test Files  1 passed (1)
      Tests  6 passed (6)
folder-check exit 0
```

The first four lines are the four files at the default timeout. The two lines after `uptime` are `history.test.ts` alone at `--testTimeout=60000`.

Runs of the last round of checks, all within this round:

- One full run after the B1 and ST1 edits.
- The `foldFrom` doc was then rewritten, so the whole last round ran a second time, in order, after that edit. The rows above are that second run.
- No whole-suite command was run (`npm run test:quick`, `npm test`, `npm run test:checks`, `npm run test:landing`, or `npx vitest run` with no file named).

Tests: this step adds and changes no test. Edits to existing assertions, allow lists or predicates: none.

## Files changed (`git diff --numstat` against the base)

| File | + / - | Lines after | In the write list |
| --- | --- | --- | --- |
| `src/lib/server/sessions/stores/transcripts.ts` | 241 / 29 | 667 | yes (the step and this round) |
| `src/lib/server/sessions/stores/changes.ts` | 19 / 11 | 197 | yes (the step) |
| `src/lib/server/root/watch/sessions.ts` | 42 / 20 | 355 | yes (the step) |
| `src/lib/server/sessions/cache.ts` | 5 / 1 | 194 | yes (the step) |
| `src/lib/server/sessions/transcript-routes.ts` | 1 / 1 | 333 | yes, lines 37-38 |
| `src/lib/data/model/model-sessions.ts` | 4 / 1 | 825 | yes, the `truncated` doc |
| `docs/diagrams/layer-server.dot` | 1 / 1 | 165 | no |
| `docs/diagrams/layer-server.svg` | 1 / 1 | 815 | no |
| `.scratch/migration/agents/reviews/O217-report.md` | rewritten | | yes |

- **What this round changed:** only `transcripts.ts`, among source files. The other five source files are as they were at the end of round 0.
- **The two diagram files:** written by `npm run diagrams`, which the rules file has run before the last checks. The edge count from `server/root` to `server/sessions` went from 11 to 12, because the watcher imports `defaultCachePath` from `sessions/stores/transcripts.ts`.

## Judgment calls the brief and the round left open (each reversible)

1. **Item 4's mechanism:**
   - The answer carries `folding`.
   - A write of the cache file queues a rescan while the last answer said `folding`.
   - A re-check that is the first answer to see `folding` gone publishes as a rescan does.
   - The worker cannot post a message of its own through `serve`/`HeldWorker`, since `held.ts:108` drops a message whose id is not the running request's. That is why the end of the pass reaches the watcher through the cache file it writes.
2. **B1, what "when the tail holds it" means:**
   - For the nullable fields (`cwd`, `lastActivity`, `model`, `effort`, `branch`, `permissionMode`): the tail's value when it is not null.
   - For `lastPrompt`: the tail's value when it is not empty.
   - For the four fields of the turn's state (`pending`, `lastKind`, `lastToolIds`, `turnOpen`): all four together whenever the tail understood any record (`tail.seen > 0`). They describe one turn, so mixing the head's and the tail's would judge a state neither piece holds.
3. **Usage transcripts go to the pass too.** A usage transcript over the limit is folded by the pass although it is left out of the records, so its entry spares later scans the two piece reads.
4. **The stand-in is settled like a full record.** `settleBackground` and `settleAgentFiles` run on it as on a full record.
5. **The tail's first line is dropped only when the tail starts past the fold's start.**
6. **The pass re-reads the cache entry when it starts a file,** and folds up to the file's size at that moment.
7. **A cut-off pass lets its waiting files go;** the next thread's first scan hands them over again (C14).
8. **New internal helpers, all local to `transcripts.ts`:**
   - Functions: `takeNow`, `drain`, `foldOf`, `foldRange`, `resumed`, `standIn`, `foldLeft`.
   - Types: `Resumed`, `LeftFile`, `BackgroundFolds`.
   - `createFolds` is exported for `changes.ts`.
   - `grep -rlw takeNow src tests` finds only `transcripts.ts`.

## Ids, keys and asynchronous paths

- **No new key in any stored file.** `ScanAnswer.folding` is on the worker-to-server wire only. `ScanOptions.folds` and `Folded.left` are in memory.
- **The pass's keys are file paths** from the listing. A path already waiting or being folded is not added twice.
- **In flight:** a scan asked while the pass runs is answered between pieces (C13).
- **After close:** the worker's end aborts the pass at its next piece, and no entry is written (C14). The watcher's `close` closes the cache watch with the other handles.
- **Superseded:** a file that grows past the limit again after its entry is written gets a new stand-in and a new pass from that entry (the C10 path).
- **B1 adds no async path.** `takeNow` is synchronous inside `standIn`.

## Comments and documents

Each comment and document I touched or checked, read against the change:

- **`transcripts.ts`:**
  - Head comment at line 12: rewritten (ST1).
  - `maxFirstReadBytes` doc: rewritten (ST1).
  - `foldFrom` doc: rewritten (the same bound).
  - `takeNow` doc: new.
  - `standIn` doc: rewritten (B1, which fields come from which piece).
  - Docs of `ScanOptions.folds`, `resumed`, `session`, `scan`, `createFolds` and `foldLeft`: still true.
  - Docs of `foldPieces`, `foldYielding` and `readSession`: still true.
- **`cache.ts`:**
  - Head comment: still true.
  - Doc of `MAX_FIRST_READ_BYTES`: "The most a scan folds of one file. A file whose part not yet folded is larger is answered by a stand-in record ...". It is true of the constant's value, 256 MiB, which is above the 16 MiB of a stand-in's two pieces. The two ST1 places describe the option, whose value a caller sets.
- **`changes.ts`, `root/watch/sessions.ts`, `transcript-routes.ts:37-38` and the `truncated` doc of `model-sessions.ts`:** as in round 0, still true. This round changes none of what they describe.
- **`docs/` and `README.md`:** hold no sentence about the limit or `truncated` (round 0's grep). This round changes no behaviour they describe.

The Verify 8 grep, as printed, every hit read:

```
src/lib/server/sessions/record.ts:389:        truncated: false,
src/lib/server/sessions/transcript-routes.ts:37: * file with no turn at all is read to its head. `MAX_FIRST_READ_BYTES` of cache.ts is a separate
src/lib/server/sessions/cache.ts:80:export const MAX_FIRST_READ_BYTES = 256 * 1024 * 1024;
src/lib/server/sessions/stores/transcripts.ts:12:// A scan folds at most `maxFirstReadBytes` of a file it answers whole: that much of the part the
src/lib/server/sessions/stores/transcripts.ts:28:    MAX_FIRST_READ_BYTES,
src/lib/server/sessions/stores/transcripts.ts:84:     * `truncated`, which reads one piece at each end of that part whatever this limit, and is
src/lib/server/sessions/stores/transcripts.ts:87:    maxFirstReadBytes?: number;
src/lib/server/sessions/stores/transcripts.ts:206: * only when its part not yet folded is within `maxFirstReadBytes` and leaves a larger part to the
src/lib/server/sessions/stores/transcripts.ts:413:    record.truncated = true;
src/lib/server/sessions/stores/transcripts.ts:476:    const limit = options.maxFirstReadBytes ?? MAX_FIRST_READ_BYTES;
src/lib/data/model/model-sessions.ts:177:    truncated: boolean;
```

History-word grep over this file's added lines, `git diff -U0 src/lib/server/sessions/stores/transcripts.ts | grep '^+' | grep -nE "before|used to|no longer|still|always|as before|previously|O[0-9]+|20[0-9]{2}-"`:

```
56:+ * The accumulator a fold of `found` resumes and its offset: the cache entry's when the entry still
125:+ * Fold one file, reusing the cache entry when it still describes the same file. A file whose part
210:+ * read, or a pass `ended` before the fold is done, writes nothing.
```

Each is a present-tense fact or an order within one run. None compares with an earlier form of the code. The comment-width and history checks pass on these lines (Verify 5).

## Case-run program

This was a temporary program in the worktree's `.agents/scratch/`. Its source as at the final run follows. Run it from the worktree's root with `node .agents/scratch/o217-cases.ts b1`, `... cases` and `... watch`. It writes only under `.agents/scratch/o217-run`, which it removes at its end. It was recreated this round with the Write tool and has been removed again: `ls -A .agents/scratch` prints only `unused-exports-base.txt`.

```ts
// Case-run program of step O217: prints the result of each case of the brief for its input. Every
// fixture lives under .agents/scratch/o217-run of the worktree. Run from the worktree's root:
//   node .agents/scratch/o217-cases.ts b1
//   node .agents/scratch/o217-cases.ts cases
//   node .agents/scratch/o217-cases.ts watch
import { createRequire, syncBuiltinESMExports } from 'node:module';
import { appendFileSync, existsSync, mkdirSync, openSync as openPlain, readFileSync, readSync as readPlain, rmSync, statSync, writeFileSync } from 'node:fs';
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
void openPlain;
void readPlain;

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

/** The moment the next record is stamped at; each record is 10 ms after the one before. */
let base = Date.now() - 3600_000;
let tick = 0;
function stamp(): string {
    return new Date(base + tick++ * 10).toISOString();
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
function assistant(text: string, cwd?: string, model = 'claude-case'): string {
    const record: Record<string, unknown> = {
        type: 'assistant',
        timestamp: stamp(),
        message: { role: 'assistant', model, content: [{ type: 'text', text }] }
    };
    if (cwd !== undefined) record.cwd = cwd;
    return JSON.stringify(record) + '\n';
}
/** An assistant record that opens a tool call and no record answers it. */
function toolCall(id: string, model: string): string {
    return (
        JSON.stringify({
            type: 'assistant',
            timestamp: stamp(),
            message: { role: 'assistant', model, content: [{ type: 'tool_use', id, name: 'Bash', input: { command: 'sleep 60' } }] }
        }) + '\n'
    );
}
/** Assistant lines with no folder, about `bytes` in all. */
function filler(bytes: number, model = 'claude-case'): string {
    const parts: string[] = [];
    let total = 0;
    while (total < bytes) {
        const line = assistant('x'.repeat(256 * 1024), undefined, model);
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

// ---------------------------------------------------------------- case B1

async function caseB1(): Promise<void> {
    console.log(`reader digest ${readerDigest()}; limit ${mib(LIMIT)}`);
    console.log('\nB1 a transcript over the limit: first piece days old, model-old, a finished turn; last piece minutes old, model-new, a tool call open');
    const p = place('b1');
    const path = join(p.claude, 'b1.jsonl');
    base = Date.now() - 3 * 86400_000;
    tick = 0;
    const head = user('old prompt', '/w/b1') + assistant('old answer', '/w/b1', 'model-old');
    const middle = filler(20 * MiB, 'model-old');
    base = Date.now() - 5 * 60_000;
    tick = 0;
    const tail = user('new prompt', '/w/b1') + toolCall('toolu_b1', 'model-new');
    writeFileSync(path, head + middle + tail);
    // A registry entry with an empty status, so mergeLive keeps the state the record's own fold
    // judged; with no entry it would set every state to `ended`.
    const registry = join(p.dir, 'registry');
    mkdirSync(registry, { recursive: true });
    writeFileSync(join(registry, '4242.json'), JSON.stringify({ sessionId: 'b1', pid: 4242, status: '' }));
    const ask = { ...p.ask, registries: [registry], probe: { running: () => true, starts: () => new Map() } };
    const record = (scan(ask) as Record<string, unknown>[]).find((one) => one.path === path) ?? {};
    const read = readSession(path) as Record<string, unknown>;
    // The first piece alone: its complete lines, folded by readSession from a copy.
    const bytes = readFileSync(path).subarray(0, 8 * MiB);
    const firstPiece = join(p.dir, 'first-piece.jsonl');
    writeFileSync(firstPiece, bytes.subarray(0, bytes.lastIndexOf(0x0a) + 1));
    const first = readSession(firstPiece) as Record<string, unknown>;
    console.log(`  stand-in truncated=${record.truncated} live=${record.live} (registry status empty)`);
    for (const key of ['lastActivity', 'model', 'state', 'lastPrompt', 'cwd', 'firstCwd', 'started', 'title']) {
        console.log(`  ${key}: stand-in=${JSON.stringify(record[key])} readSession=${JSON.stringify(read[key])} ${JSON.stringify(record[key]) === JSON.stringify(read[key]) ? 'equal' : 'DIFFERS'}`);
    }
    for (const key of ['prompts', 'messages']) {
        console.log(`  ${key}: stand-in=${JSON.stringify(record[key])} first piece=${JSON.stringify(first[key])} readSession=${JSON.stringify(read[key])}`);
    }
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
else if (process.argv[2] === 'b1') await caseB1();
else await cases();
rmSync(RUN, { recursive: true, force: true });
void existsSync;
process.exit(0);
```

## Host- and user-visible changes, before and after

The orchestrator can check each of these at the look on landing, on 8790, in the Sessions view.

**After a new build:**
- The reader's digest changes, so the transcript cache starts empty.
- Every transcript is folded again on the first scan.
- A transcript under 256 MiB is listed as before.
- A transcript over 256 MiB is first shown by its stand-in, then by its whole record once the pass has folded it.

**A session whose transcript is over 256 MiB**, such as the Cathedra session on your machine:

| | Before the step | After the step, while the pass runs | After the pass |
| --- | --- | --- | --- |
| Where it is listed | alone under "(unknown)" | under the workspace of its first folder (Cathedra, by the brief's evidence) | unchanged |
| Where the tree places it | nowhere | by its last folder | unchanged |
| Title | the session id | from its first prompt | from its first prompt |
| Age, model, state | none | from its last piece (B1): "minutes ago", the current model, working or idle as the last turn says | from the whole fold |
| Counts (prompts, messages, tokens, timeline) | none | the first piece's | the whole file's |
| `truncated` | true | true | false |

- **How long until the whole record:** in C16 (300 MiB, the real scan worker, default limit), the stand-in was published at +360 ms and the whole record at +1177 ms. Of the 817 ms between them, 500 ms is the watcher's debounce.
- **Not measured:** the time for the 477592741-byte Cathedra transcript.

**Visible to nothing:** no view reads `truncated` (the brief's premise).

**Item 8:** the pin moves the stand-in on the server (C15). The page's offer of the folder change is the client's part, which the cases ruling leaves to the look on landing.

## What in the brief turned out wrong

- Item 5 and cases 3, 8 and 12 asked for `state` equality, which the scan cannot give under the cases' probe. This is ruled (a) in round 0.
- Item 8's premise is not reproduced in `group.ts`. That is in the cases ruling.
- Item 1's sentence, "A scan never reads more of a file than the first-read limit allows", holds only for a limit of 16 MiB or more, because a stand-in reads one 8 MiB piece at each end (decision 2 of the brief). At the real limit of 256 MiB it holds. The comments now say this (ST1).

## Limitations and sharp edges

- **Repeated piece reads while a pass is under way.** Every scan run before the pass writes an oversized file's entry reads that file's first and last pieces again: 16 MiB per file per scan, including the 15 s re-check.
- **Extra rescans while folding.** While an answer says `folding`, a scan that writes the cache file because another file changed also brings one more rescan through the cache-file watch.
- **The re-check fallback was not run.** The fallback in `answered` is checked by reading only. C16 had the re-check off, and the cache-file watch carried the change.
- **The 200-entry cache cap could drop an entry.** `saveCache` keeps the newest 200 entries by mtime. An oversized file older than 200 newer transcripts would lose its entry and be folded again (judgment, not measured).
- **A cut-off pass costs a full read again.** A pass cut off by a restart or a new build starts again at the next scan, from the entry's offset or zero.
- **The stand-in's counts are the first piece's** (by the round's ruling) until the pass ends. So the prompt and message counts and the timeline of a long session read low for that time.
- **Live state from the registry still overrides the stand-in's state.** The state B1 judges from the tail is the record's own guess. As for every record, `mergeLive` replaces it with the registry's state for a live session, and with `ended` for one with no live entry.
- **The history check times out under load.** `tests/checks/source/history.test.ts` times out at the default 5000 ms on this machine under load, and passes at `--testTimeout=60000` (Verify 5).
