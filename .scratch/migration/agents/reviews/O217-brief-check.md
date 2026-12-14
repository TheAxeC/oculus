# Brief check of O217 (brief `.scratch/migration/agents/briefs/O217.md`, main at 98fbe0ca77016a9d37c03db95447a3b5d0613e79)

The brief has eleven findings to close before dispatch. Four of them matter most:
- The case "a line longer than Node's string limit" cannot hold under the brief's own rule of one piece per scan, and such a line would leave the fold stuck.
- Two comments that the change makes false are outside the write list.
- The Sessions list is grouped by `firstCwd`/`listedUnder`, which the brief never names.
- The case command as specified reads `~/.oculus/sessions.json`.

## Names

Commands:
- `grep -rn "MAX_FIRST_READ_BYTES\|maxFirstReadBytes\|first.read\|first read\|firstRead" src tests config docs README.md --exclude=local.yml`
- `grep -rn "truncated" src tests config docs README.md --exclude=local.yml`
- `grep -rn "PIECE_BYTES\|foldFrom\|foldYielding\|foldPieces" src tests`
- `grep -rn "byte-offset" ...`

Hits outside "Paths this step writes":

1. `src/lib/data/model/model-sessions.ts:173`: `/** True when the file was too large for a first read and nothing was folded. */` (the doc of `SessionRecord.truncated`). **Made false** by item 4, because `truncated: true` will mean the fold is partial and something was folded. This file is not in the write list. Finding: add it to the write list.
2. `src/lib/server/sessions/transcript-routes.ts:37-38`: "`MAX_FIRST_READ_BYTES` of cache.ts is a separate limit, the size above which the scan does not fold a file at all." **Made false** by item 1. Not in the write list. Finding: add it.
3. `src/lib/server/root/watch/sessions.ts:21-23`: "The byte-offset cache in sessions/cache.ts is what makes the rescan cost the appended bytes rather than the whole store". It becomes incomplete, since a rescan will also read up to one piece of each partly folded file. Not in the write list. This is a judgment call whether it is "false"; I recommend adding it.
4. `src/lib/server/sessions/record.ts:389`: `truncated: false,` (the default in `finish`). Stays true.
5. `tests/fixtures/sessions-fixture.ts:68`: `truncated: false,`. Unaffected.
6. `src/lib/server/sessions/stores/turns.ts:6` and `src/lib/server/machine/usage/transcripts.ts:17,146` use `foldYielding`; `tests/server/sessions/transcripts.test.ts:21,75-125` uses `foldFrom`.
   - If the builder changes the signature of `foldPieces` or `foldFrom` (for example to pass `until` to the scan's read), these callers and the head comment of `turns.ts` must be re-read.
   - None of them is made false by the step as written.
7. Every other `truncated` hit (`src/lib/state/sessions/source/*`, `src/lib/state/sources/*`, `src/lib/server/files/search/search.ts`, `project-files.ts`, the views) belongs to the file-read drafts and search answers. These are a different name and are unaffected.
8. `docs/data-map.md:221` and `docs/templates.md:960` ("the session layer's byte-offset cache", `sessions_cache`) stay true.

Inside the write list, these must be rewritten or re-read:
- `cache.ts:75` and `transcripts.ts:74` (the `maxFirstReadBytes` doc, "A first read above this is not folded and the record says so"): both made false.
- `transcripts.ts:325`: made false.
- `transcripts.ts:179-182` (`foldFrom`: "whose files the cache and `maxFirstReadBytes` keep small"): re-read.
- The head comment at `cache.ts:3-8`: still true, but it says nothing of a partial entry.

The cache entry key: no name is given. Under spec.md ("a key in a saved record under `~/.oculus` ... the brief does not name is reported as a decision"), the brief should either name the key or state that the builder reports it.

## The step line

`grep -n "^- O217" plan.md` gives line 1884:

"O217 oversized transcripts: a transcript over the first-read limit is folded in pieces in the background after the scan, so its session gets its folder, title and the rest and is grouped where it sits; until that pass ends its folder is read from its last lines (ruling 862)"

How each part maps:
- "folded in pieces": item 1.
- "in the background after the scan": no requirement serves it.
  - Decision 1 puts the pieces *inside* each scan, one per scan.
  - The scan's answer for every session therefore waits for that piece. That includes the first publish after each new build (`void scans.ask('rescan')`, `root/watch/sessions.ts`).
  - Decision 1 is named as reversible. But it departs from the step line and from the wording of option (a) in open item 862 (`git show 98fbe0ca7 -- .scratch/migration/orchestrator-state.md`: "folded in pieces in the background after the scan, as a growing transcript is").
  - spec.md lists "a departure from a ruling" as a decision to report. Since the brief takes it, it should be raised or put to Axel, not left to the builder.
- "so its session gets its folder, title and the rest": item 1 ("After enough scans ... the record a full read gives").
- "is grouped where it sits": items 1 and 2. Item 2 names only `cwd`, though the list groups by `listedUnder`, found from `firstCwd` (see Implied inputs).
- "until that pass ends its folder is read from its last lines": item 2.
- Items 3, 4 and 5 serve no part of the line directly. Item 3 is the bound behind "in the background"; item 4 is the "until that pass ends" signal; item 5 is the regression guard.

`plan.md` has no Goal section: `grep -n "^## " plan.md` gives 5 Steps, 1870, 1888 Rulings, 3986, 5120. Ruling 862 is quoted correctly (`plan.md:3982`).

## Premises

| Brief claim | Rechecked | Holds? |
|---|---|---|
| `scan` at `transcripts.ts:366` | `cat -n` | yes |
| `changes.ts:4` and `:54`, `scan-worker.ts:10` | `sed`/`cat -n`: line 4 "The scan runs in a worker thread", line 54 `export function createScanner()`, line 10 `serve(createScanner());` | yes |
| `loadCache` `cache.ts:112`, `saveCache` `:139`, `readerDigest` `:48`, `112-115` answers `{}`, `MAX_FIRST_READ_BYTES` `:76` with doc `:75` | `cat -n cache.ts` | yes |
| `transcripts.ts:324-328` answers `finish(empty, ...)` with `record.truncated = true`, no entry | `cat -n` | yes |
| `group.ts:35`, `:176`, `:211` | `sed`: `UNKNOWN_NAME = '(unknown)'`, `if (!cwd) return '';`, `if (!workspace) return UNKNOWN_NAME;` | yes |
| "`record.truncated` is set nowhere else and read nowhere in `src`" | `grep -rn truncated src/lib/server/sessions src/lib/state src/lib/views`: only `record.ts:389 truncated: false` (the default) and `transcripts.ts:327`; no session-record read | yes, read as "set true nowhere else". The type doc `model-sessions.ts:173` is missed (Names 1) |
| `foldFrom` at `transcripts.ts:184` | `cat -n` | yes |
| `foldYielding`/`foldPieces` at `transcripts.ts:206-233` | `cat -n` | partly. `foldPieces` is at `:93-177`; 206-233 holds only `foldYielding`. Wrong citation |
| Sizes 455 / 190 / 442 | `wc -l` | yes |
| guarded.md grep | `grep -n "first read\|maxFirstReadBytes\|truncated" agents/guarded.md`: lines 119 (G40), 284 (an unrelated client test title), 457 (G148) | see below |
| No ADR folder | `ls docs/adr`: "No such file or directory" | yes |
| Standards list names only spec.md | `orchestrator-state.md:11`: `standards: [.scratch/migration/agents/spec.md]` | yes |
| Folder count | `ls src/lib/server/sessions/stores \| wc -l`: 8; `sh utils/tree/folder-check.sh`: exit 0, no output | yes; a new file makes 9 |

The guarded.md claim needs correcting:
- "G40 and G148 are the transcript route's reads, not the scan" is incomplete.
- G40's Code line names `src/lib/server/sessions/stores/transcripts.ts`. Its Test names `tests/server/sessions/transcripts.test.ts` 'foldFrom', which is the scan's reader, including a slow sparse-file test. It also names `tests/state/sessions/transcript-follow.client.test.ts`.
- `grep -n "stores/transcripts.ts" agents/guarded.md` gives lines 120 (G40), 307 (G78), 321 (G87) and 458 (G148).
- spec.md says "A step whose change touches an entry's code runs that entry's test". `npx vitest run tests/server/sessions` covers G78, G87, G148 and G40's transcripts and route files. It does not cover `tests/state/sessions/transcript-follow.client.test.ts` (G40), which the brief should add.

Verify-list premises:
- spec.md names `npm run check`; the brief uses `npx svelte-check --threshold error`. `package.json:13` shows `"check": "svelte-kit sync && svelte-check --tsconfig ./tsconfig.json"`.
- The brief asks for `npx vitest run tests/checks`. That is the whole `test:checks` suite (`package.json`: `"test:checks": "vitest run tests/checks ..."`), which spec.md's token discipline counts as a review finding. The brief should name the check files (size, layer, ASCII, comment).
- spec.md says the builder compares `sh utils/unused-exports.sh` "with the base's, which the brief names". The brief does not name them: `grep -n unused O217.md` finds nothing. On main, `sh utils/unused-exports.sh` prints 330 lines; the sessions lines include `src/lib/server/sessions/cache.ts: MAX_CACHE_ENTRIES`.
- The ASCII gate (spec.md's perl command) is not in the brief's list.

Facts about Axel's machine (`~/.claude/...` file of 477592741 bytes, its last `cwd`, the view on 8790): skipped as instructed, evidence only.

## Cases and checks

The cases are consistent with the test rule: no new test, each case run on the command line, which spec.md's case-run rule permits. Inconsistencies:

1. **The case command reads `~/.oculus`.**
   - "calls `scan` with `stores`, `cachePath` and `maxFirstReadBytes`" leaves out `overridesPath`. `scan` then reads `defaultOverridesPath()`, which is `join(homedir(), '.oculus', 'sessions.json')` (`overrides.ts:33-35`). The brief says the builder never reads `~/.oculus`.
   - It also leaves `probe` at `systemProbe` (runs `ps`).
   - `tests/server/sessions/transcripts.test.ts:219-228` passes `overridesPath`, `probe: { running: () => false, starts: () => new Map() }`, `registries: []` and `codexStores: []`. The case command should do the same.
2. **"A line longer than Node's string limit inside such a file: skipped as foldPieces skips it today"** contradicts items 1 and 3 together with "A piece boundary inside a line: the line is folded once, by the piece that ends after it".
   - `foldPieces` leaves out a line that crosses `until` (`transcripts.ts:94-96`, `:124`). A line longer than one piece is therefore never inside any piece.
   - Node's limit is larger than the piece. `node -e` prints `v24.21.0 536870888 268435456` (MAX_STRING_LENGTH, then 256 MiB). So any line over Node's limit, and any line between 256 MiB and that limit, makes the piece consume 0 bytes. The offset never moves, and every scan re-reads the same piece.
   - With a test-sized `maxFirstReadBytes`, the case also cannot reach Node's limit unless the builder writes a sparse file over 536870888 bytes.
   - The brief needs a stated expected result for "a line longer than one piece", for example: skipped, its bytes counted as consumed, and the next scan goes on after it (this needs an inside-a-line state across scans). The case should be run with a line longer than the test-sized piece.
3. **"the cache holds an entry at an offset of one piece; the second scan's entry is at two pieces; the third scan's record equals readSession"** conflicts with item 1's own rule.
   - A piece ends at the last line feed before `until`, so offsets fall at or short of k pieces.
   - A file of exactly 3 pieces whose lines cross the boundaries needs a fourth scan.
   - The case should state the file size (for example, under 3 pieces minus one line) and the offset as "the end of the last whole line within one piece".
4. "A file under the limit ... (G78's tests pass)": G78's tests are about usage-refresh sessions and the cap. They do not show a whole fold on the first scan, so the run must show that itself.
5. "Two scans while a third is not needed": unclear wording. It should read something like "a file of two pieces' worth: two scans, each reading at most one piece".

Cases that ask the builder to check a place the step does not change:
- "A line longer than Node's string limit" (the skip logic of `foldPieces`, unchanged unless the builder fixes point 2).
- "A file under the limit ... (G78's tests pass)" (`usage-sessions.test.ts`, behaviour unchanged).

Both reach code the step changes (`session` in `transcripts.ts`), so they are regression checks.

## The question

Could each pass without the goal being reached? The goal: a session over the first-read limit is grouped under its real folder, and in time gets its full record.

Cases:
- **3 pieces:** yes, two ways.
  - The fixture is not required to have a last `cwd` that differs from the first piece's, so `cwd` equal to the last `cwd` passes with no tail read at all.
  - The tail read takes the last `PIECE_BYTES` (8 MiB, decision 3), which is not scaled to the test-sized limit. A test file under 8 MiB has its tail equal to the whole file, so the dropped first line and the real tail are never exercised.
  - It checks only `scan`'s record. A `group(...)` over it, printing `listedUnder` and the workspace name, would check the grouping itself.
- **Last lines hold no cwd:** yes. The partial fold alone gives the first lines' `cwd`, and with a small file the tail read covers the whole file anyway. It checks the fallback only.
- **No cwd anywhere:** passes today. It is a regression check only.
- **Under the limit:** yes, if only "G78's tests pass" is quoted (see Cases point 4).
- **Whole entry plus 10 lines:** yes. The record is identical whether it was read from the offset or from zero; the run must print the bytes read or the entry offsets.
- **Shrank or replaced:** same as the previous case. The record does not show where the read started; the run must print the entry offset after the scan.
- **Piece boundary inside a line:** it can pass only if the run counts the line's effect (prompts or messages equal to `readSession`).
- **Line longer than Node's limit:** under the brief's rules it cannot pass without the fold sticking (Cases point 2).
- **Two scans, bytes per scan:** no; it checks the bound directly.

Step line check ("gets its folder, title and the rest and is grouped where it sits"):
- It could pass on the tree's grouping (workspace from `cwd`) while the Sessions list, which groups by `listedUnder` from `firstCwd` (`state/sessions/folds.ts:236`, `group.ts:111-112`), shows something else.
- In practice the first piece supplies `firstCwd`, so the risk is the one under Implied inputs 1.

Items:
1. Yes. It can pass on a test fixture while the real fold never finishes, in any of these situations:
   - The partial entry is evicted by `MAX_CACHE_ENTRIES` or overwritten by another build's process (Implied inputs 4 and 5).
   - A line is longer than a piece (Cases point 2).
   - The whole record is reached during a liveness re-check, which does not publish unless live state changed (`root/watch/sessions.ts`: `if (kind === 'recheck') { if (live === signature) return; ...`). The page then gets it at the next rescan: a file event, or the 5-minute clock (`RESCAN = 300000`).
2. Yes, if the tail `cwd` is set through `workIn` on the cached accumulator. `workIn` sets `acc.firstCwd ??= cwd` (`record.ts:242-244`), so a file whose first piece names no folder gets the tail's folder as `firstCwd` for good. The list then groups it there even after the full fold, unlike `readSession`. Item 2 should say the tail folder goes on the record's `cwd` only, never into the accumulator or `firstCwd`.
3. No for one file. For several oversized files, the scan's time grows with their number (Implied inputs 3).
4. Yes; it has no bearing on the goal. It is a signal only.
5. Yes; it is a regression item.

## Implied inputs

1. **`firstCwd` and `listedUnder`.**
   - The Sessions list groups by `listedUnder`, which comes from `firstCwd` (`group.ts:106-112`; `state/sessions/folds.ts:221-236`). The tree groups by `cwd`.
   - Expected: the partial record's `firstCwd` is the first piece's first `cwd` (null if none). The tail folder sets `cwd` only. A first piece with no `cwd` then gives `listedUnder` from the tail `cwd` until the full fold.
   - This should be stated in item 2, with a case: a file whose first piece holds no `cwd`; the final record equals `readSession`, `firstCwd` included.
2. **Whole entry with an append over the limit.**
   - This happens when oculus was off while a session wrote more than 256 MiB under the same build. Item 5 reads it "from its offset" without a bound; item 3 bounds "such a file".
   - Expected: bounded to one piece per scan, the same mechanism as a partial entry.
   - Cost if not bounded: one unbounded scan.
3. **Several oversized files in one scan.**
   - Each scan reads one piece of each (item 3 is per file).
   - Expected: stated as N pieces, or a cap of one piece per scan in total.
   - Not verified how many such files exist on Axel's machine (`~/.claude` not read).
4. **`MAX_CACHE_ENTRIES` (200, `cache.ts:74`).**
   - `saveCache` keeps the newest 200 by mtime (`cache.ts:146-149`).
   - A partial entry of a file older than 200 newer cached files (usage-refresh transcripts are cached too, `transcripts.ts:401`) is dropped. Its fold then restarts from zero every scan and never completes.
   - Expected: a partial entry is kept, or the limit's effect is stated. Not verified whether this has happened.
5. **Two oculus processes of different builds sharing `~/.oculus/transcript-cache.json`.**
   - `loadCache` answers `{}` for another digest (`cache.ts:112-115`), and each process writes its own version. So each finds no partial entry, and the fold never passes piece 1.
   - Expected: stated. Not verified whether two builds run against one home on this machine. Recent landings ran scratch servers with a scratch HOME.
6. **Codex rollouts.**
   - `session` serves both stores, and Codex keeps `cwd` in `payload.cwd` of `session_meta`/`turn_context` (`stores/codex.ts:224`, `:233`). Item 2 does not say how the tail read finds a Codex `cwd`.
   - Expected: a rollout over the limit gets its last `turn_context` folder.
   - It needs a case.
7. **Usage-refresh transcripts.**
   - `startedByUsage` is evaluated on a partial accumulator. The agent-name record sits at the head, so the first piece holds it.
   - Expected: a usage transcript over the limit is still left out (G78) from the first scan.
   - Low risk; worth one line in the brief.
8. **The scan's window and cap** (`windowDays` 2, `maxSessions` 40, `root/watch/sessions.ts`).
   - A file is folded only while it is listed, so the fold advances only for sessions shown. That is correct.
   - A partial record counts towards the cap. Expected: as today.
9. **The worker's timing.**
   - `held.ts` has no timeout (`grep -n "timeout" src/lib/server/machine/threads/*.ts`: none).
   - Scans run on file events (`DEBOUNCE` 500 ms, `MAX_WAIT` 1000 ms), on the 15 s liveness re-check, and on the 5-minute clock. So a 477 MB file needs two scans, at most about 15 s apart.
   - Measured on synthetic records: `foldFrom` with `foldClaude` over 64 MiB took 164 ms (`node --experimental-strip-types` over a generated file in the session scratchpad, printing `bytes 67111309 ms 164 lines 30195`), which is about 0.7 s per 256 MiB piece. Real records were not measured.
   - A re-check that completes the fold does not publish it (The question, item 1).
10. **The reader digest.** `cache.ts` and `transcripts.ts` are in `READER_FILES` (`cache.ts:31-36`), so the step's own landing empties every cache entry once. Expected: the first scan after landing folds the window from zero plus one piece. This is item 1's case.

## ADRs

None. `ls docs/adr` gives "No such file or directory". `find . -path ./node_modules -prune -o -name "[0-9][0-9][0-9][0-9]-*.md" -print` gives no output. `ls docs` gives apps.md, data-map.md, decks.md, diagrams, HELP.md, images, licenses, palette.md, templates.md, third-party.md.

## Dictated text

`grep -n '"' agents/briefs/O217.md` finds one string the brief dictates word for word: line 117, the report's first line "Everything in the brief is done". It holds, being spec.md's own wording.

The quoted ruling at line 11 is a quotation of `plan.md:3982`, not dictated text, and it matches. No product text, comment or catalog line is dictated. `LC_ALL=C grep -n '[^ -~]' agents/briefs/O217.md` prints nothing, so the brief is ASCII.

## Declined to judge

- The facts about `~/.claude/projects/-Users-axelfaes-workspace-cathedra/` and the Sessions view on 8790: not rechecked, as instructed.
- Whether open item 862's other symptom, "its folder cannot be changed" (`git show 98fbe0ca7 -- .scratch/migration/orchestrator-state.md`), is covered. The step line does not name it, and I did not trace why a pin fails for an empty record.
- Whether evictions by `MAX_CACHE_ENTRIES` or two builds sharing `~/.oculus` occur on this machine: needs a read of `~/.oculus`, which I was told not to read.
- How long a 256 MiB piece of real records takes: only synthetic records were measured.

Usage: a1f9c76e9a4dca4a8, claude-opus-5-5, 184716 tokens, 47 tool uses, 7m 2s.

## Closed

- The step line, "in the background after the scan" served by no requirement (Decision 1 put the pieces inside each scan): the brief now follows the ruling. Item 1 keeps the scan from reading past the limit, item 3 folds the file in a background pass in the worker after the scan's answer with `foldYielding`, and the old Decision 1 is removed.
- Names 1 to 3, comments outside the write list made false or incomplete: `model-sessions.ts` line 173, `transcript-routes.ts` lines 37-38 and `root/watch/sessions.ts` (head comment lines 21-23) are in the paths, each named under "Files and their constraints".
- Names, comments inside the write list (`cache.ts:75`, `transcripts.ts:74`, `:325`, `:179-182`): named under "Files and their constraints".
- Names, the cache entry key: Decision 1 now says the pass writes an ordinary whole entry, so the cache file gains no key.
- Premises, the `foldPieces` citation: corrected to `transcripts.ts:93-177`.
- Premises, the guarded.md claim: rewritten to name G40, G78, G87 and G148 by line, and check 1 now runs `tests/server/sessions` and `tests/state/sessions/transcript-follow.client.test.ts`.
- Premises, the verify list: checks 2 to 6 now name prettier, eslint, the ASCII gate by its perl form over the changed files, `npm run check`, the tree-check files by name with `folder-check.sh`, and `sh utils/unused-exports.sh` against a base list the orchestrator writes into the worktree; the whole `tests/checks` run is removed.
- Cases and checks 1, the case command reading `~/.oculus`: the cases' preamble names `overridesPath`, `registries: []`, `codexStores` and a stub `probe`, all into `.agents/scratch/`.
- Cases and checks 2, a line longer than a piece leaving the fold stuck: the pass folds to the file's end with `foldYielding`, which drops such a line and goes on; the case is a line longer than one piece, its record equal to `readSession`.
- Cases and checks 3, the offsets of a three-piece file: no partial offsets remain; the cases check the stand-in, then the record after the pass and an entry at the file's end.
- Cases and checks 4, "G78's tests pass" as a case: the case now prints the first scan's record against `readSession`; G78's tests run under check 1.
- Cases and checks 5, unclear wording: replaced by the case of two oversized files and the order of a scan and the pass.
- The question, the 3-piece case passing with no tail read: the case's first and last folders differ, and a test-sized piece makes the tail smaller than the file; the run prints `group(...)`'s listed and placed workspace.
- The question, the re-check not publishing: item 4 has the watcher run a `rescan` once the pass ends, with a case.
- The question, item 2 and `firstCwd`: item 2 puts the tail's folder on the record's `cwd` only, never into the accumulator's `firstCwd`, with a case.
- Implied input 1, `firstCwd` and `listedUnder`: item 2 and "What is on the tree" name both, with a case.
- Implied input 2, a whole entry with an append over the limit: item 1 bounds it the same way, with a case.
- Implied input 3, several oversized files: item 3 folds them one after another, with a case.
- Implied input 4, `MAX_CACHE_ENTRIES`: the pass writes an ordinary entry of a file in the scan's window, which is among the newest; no partial entry exists to be evicted.
- Implied input 5, two builds sharing the cache: each process's pass folds for its own digest; item 6 says a pass cut off restarts at the next scan.
- Implied input 6, Codex rollouts: item 2 reads the tail with the store's own fold, with a Codex case.
- Implied input 7, usage-refresh transcripts: item 7, with a case.
- Implied input 8, the window and cap: unchanged; a stand-in counts towards the cap as any record.
- Implied input 9, the worker's timing: item 3 yields between pieces so scans are answered meanwhile, with a case printing the order.
- Implied input 10, the reader digest: the first case is the scan after a new build, with no cache.
- Declined, open item 862's "its folder cannot be changed": item 8 and a case require the area pin to move the stand-in, and the fix if it does not.
