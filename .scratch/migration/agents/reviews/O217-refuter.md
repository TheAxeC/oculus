# O217 review (refute), worktree /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O217, base 81ca03e7c

No finding blocks landing. There are four low findings: two under Standards, one under Spec and one under Proof. One Behaviour note follows from the brief's own design. Every item of the brief holds and every case is met. All verification lines are green, apart from the history check at the default 5000 ms timeout, which passes at 60000 ms.

## 1. Verification lines, verbatim

Verify 1: `env -u TMPDIR nice -n 10 npx vitest run --maxWorkers=4 --reporter=dot tests/server/sessions tests/state/sessions/transcript-follow.client.test.ts`
```
 Test Files  7 passed (7)
      Tests  91 passed (91)
```

Verify 2. Prettier and eslint were run over the six changed source files. zsh did not split the file list held in a variable, so the first attempt matched no file. The list was passed again with `set --`.
```
Checking formatting...
All matched files use Prettier code style!
```
`nice -n 10 npx eslint <six files>; echo "eslint exit $?"` printed nothing, then `eslint exit 0`.

Verify 3. The ASCII gate's `perl` command over the six files printed nothing, then `ascii exit 0`.

Verify 4: `nice -n 10 npm run check`
```
1797276834832 COMPLETED 4787 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
```

Verify 5, first run at the default timeout: `env -u TMPDIR nice -n 10 npx vitest run --maxWorkers=4 --reporter=dot tests/checks/tree/size.test.ts tests/checks/tree/boundaries.test.ts tests/checks/source/comment-width.test.ts tests/checks/source/history.test.ts`
```
 Test Files  1 failed | 3 passed (4)
      Tests  1 failed | 28 passed (29)
```
The failing test, from a rerun of `history.test.ts` alone:
```
 FAIL  |unit| tests/checks/source/history.test.ts > no history in code > names no package id, date or session in any comment
Error: Test timed out in 5000ms.
```
Verify 5, second run: the same four files with `--testTimeout=60000`.
```
 Test Files  4 passed (4)
      Tests  29 passed (29)
```
The load average was 11.64 / 11.14 / 11.03 (`uptime`).

`sh utils/tree/folder-check.sh` printed `folder-check exit 0`.

Verify 6: `sh utils/unused-exports.sh > .agents/scratch/unused-now.txt`, then `diff` against `.agents/scratch/unused-exports-base.txt`. Both files have 330 lines (`wc -l`), and the output was `diff exit 0`.

Verify 7: the case runs, rebuilt from the report's quoted source (section 3).

Verify 8. The grep printed the same 11 hits as the report:
- `record.ts:389`
- `transcript-routes.ts:37`
- `cache.ts:80`
- `transcripts.ts:12`, `:27`, `:82`, `:84`, `:203`, `:382`, `:445`
- `model-sessions.ts:177`

Each was read. The finding about `transcripts.ts:12` and `:80-83` is under Standards.

Extra checks:
- `npx vitest run --testTimeout=60000 tests/checks/diagrams/diagrams.test.ts`, which runs the diagram staleness check in memory: `Test Files  1 passed (1)`, `Tests  47 passed (47)`.
- `git diff 81ca03e7c --numstat` agrees with the report's file table.
- `wc -l`: transcripts.ts 636, changes.ts 197, root/watch/sessions.ts 355, cache.ts 194, transcript-routes.ts 333, model-sessions.ts 825.
- `ls src/lib/server/sessions/stores | wc -l`: 8.

## 2. Verdicts per item of "What to build"

1. **The scan never reads more than the limit: holds at the production value.**
   - The stand-in reads two pieces with `until` bounds (`foldRange`, transcripts.ts:296-299). C1 printed `scan read 16777216 bytes`.
   - At 256 MiB, 16 MiB is under the limit.
   - Below 16 MiB (only tests and case runs set `maxFirstReadBytes`), the scan reads more than the limit. That comes from the brief's decision 2. The comment finding is under Standards.
   - A file that grows between the listing's stat and `foldFrom`'s read is read to its end at read time. That is the same as at the base.
2. **The stand-in record: holds.**
   - The head is the first piece, or the entry's accumulator when there is one.
   - The tail is folded into a scratch accumulator, and only its `cwd` is taken (`standIn`, transcripts.ts:367-386).
   - Runs: C1, C2, C4, C5, C6, C10.
3. **The background pass: holds.**
   - It runs after the answer: `run` awaits `setImmediate` before any read, and `serve` posts in a microtask.
   - It folds one file at a time (the `waiting` map and the `running` flag), from the entry's offset or zero, with `foldYielding` up to the size when the pass starts.
   - It stops at `ended`, writes one ordinary entry, and merges it into the cache as it then stands.
   - Runs: C2, C3, C10, C12, C13, C14, and probes P1 to P3.
4. **The rescan after the pass: holds.**
   - The answer carries `folding`; the watcher watches the cache file while `folding` is set; and a re-check falls back.
   - C16 reproduced: stand-in at +371 ms, whole record at +1160 ms.
   - Probe P4 runs the fallback (section 4).
5. **After the pass the record equals `readSession`, under the ruling: holds.** C3 field by field; C8 and C12 `every field equal`.
6. **Nothing kept across a restart: holds.** C14 left no entry, and its next scan answered `truncated=true folding=true`.
7. **A usage transcript over the limit is left out: holds.** C7 `records: []`.
8. **A pin moves the stand-in: holds.** C15, before and after the pass. `group.ts` is unchanged, per the ruling.

The rewrites the "Files and their constraints" list asks for hold:
- `maxFirstReadBytes` doc, the old comment at line 325, and the `foldFrom` doc;
- the watcher's head comment;
- `cache.ts:76-79`;
- `transcript-routes.ts:37-38`;
- `model-sessions.ts:173-176`.

## 3. Verdicts per case

Each output was rerun with the rebuilt program (`nice -n 10 node .agents/scratch/o217-cases.ts cases`, then `... watch`, both exit 0). The output matched the report line for line; only the millisecond timings differed.

- **C1: met.** `scan read 16777216 bytes`; `firstCwd="/w/first" cwd="/w/last" truncated=true`; `listedUnder="/w/first" placed in workspace="/w/last"`.
- **C2: met.** The stand-in is `firstCwd=null cwd="/w/last"`, listed under `/w/last`. After the pass it is `firstCwd="/w/middle"`, the same as readSession.
- **C3: met.** Every compared field is equal, and the entry is `{"offset":20984237,"size":20984237}`.
- **C4: met.** `cwd="/w/head"`.
- **C5: met.** No folder.
- **C6: met.** `cwd="/w/codex"`.
- **C7: met.** `records: []`.
- **C8: met.** `scan read 1049471 from 0`; every field equal.
- **C9: met.** `scan read 1610 bytes from 1049328`.
- **C10: met.** The scan reads only `@13644476+8388608`, and the pass's first read is at 1049333.
- **C11: met.** Both reads started at 0.
- **C12: met.** Every field is equal, and the timeline holds the prompts on both sides of the 9 MiB line.
- **C13: met.** The pass read c13b at 0 and 8 MiB; scan 2 was answered; c13b was finished, then c13a was folded.
- **C14: met.** One read before the end, `cache entry: null`, and the next scan answered the stand-in.
- **C15: met.** `/pinned/ws/area` before and after, with or without a folder.
- **C16: met.** request 1, stand-in published, request 2, whole record published, change listener told. The run cannot print a request's kind. With liveness and the clock both 0, only `scans.ask('rescan')` remains, so the kind is fixed by elimination.

## 4. Findings

### Spec

- **S1. An inline `python3` edit without approval.** Evidence: report, "Scripts", first bullet:
  > "One inline `python3` program changed a file: the case-run program `.agents/scratch/o217-cases.ts`."
  - What is wrong: the rules file says any inline `python3` that changes a file "is a script, needs that approval". The brief names no approval and says "No script is written for this step ... other than a script the step builds".
  - Effect: the changed file is a scratch file outside the diff, so nothing in the landed diff depends on it.
  - Failure scenario: none for the product. The rule was broken on a scratch file.
  - Verdict it names: none of items 1 to 8. Low.

### Proof

- **P1. Two DONE rows quote runs taken before the last change.** Evidence: report, "Runs of the last round of checks":
  > "`npm run check` and the sessions tests were not run again after that comment change."
  - What is wrong: the rows for Verify 1 and Verify 4 quote runs from before the last change to `transcripts.ts`. The rules file requires each DONE row to quote the final run, taken after the last change.
  - Status: closed by this review's reruns, `Tests  91 passed (91)` and `0 ERRORS 0 WARNINGS`.
  - Failure scenario: none remains.
  - Verdict it names: Verify 1 and Verify 4 rows. Low.

### Standards

- **ST1. Two comments state a bound the code does not keep below 16 MiB.**
  - Where:
    - `src/lib/server/sessions/stores/transcripts.ts:12`: `// A scan folds at most `maxFirstReadBytes` of the part of a file not yet folded. A file whose part`
    - `transcripts.ts:80-83`: `* The most a scan folds of a file: a file whose part not yet folded is larger is answered by a * stand-in record, marked `truncated`, and handed to `folds`.`
  - What is wrong: the stand-in folds its first and its last piece, 16 MiB in all, whatever the option says.
  - The report defends line 12 ("says 'folds at most', since with a limit below two pieces a stand-in reads more than the limit"). That defence does not hold: `foldRange` folds every byte it reads.
  - Failure scenario: `maxFirstReadBytes: 4 MiB` and a 20 MiB file give 16777216 bytes read and folded (C1). A reader of the doc expects at most 4 MiB.
  - At the production value of 256 MiB, both sentences are true.
  - Fix: say that the stand-in reads one piece at each end whatever the limit.
  - Verdict it names: item 1 (holds at the production value). Low.
- **ST2. `history.test.ts` times out at 5000 ms under load.** It covers every source file, the step's included. It passes at 60000 ms; both runs are quoted above.
  - The rules file treats a timeout under machine load as no finding of the step.
  - It is listed so the landing's `npm run test:quick` is read with it in mind.
  - Verdict it names: Verify 5. Not counted against the step.

### Behaviour

- **B1. Until the pass ends, a stand-in shows the age, model and counts of its first piece.**
  - Evidence: the reviewer's run of a 3-day session over the limit, its stand-in compared field by field with `readSession`:
    ```
    model: stand-in="model-old" readSession="model-new"
    lastActivity: stand-in="2026-12-12T23:04:39.993Z" readSession="2026-12-14T19:37:50.063Z"
    state: stand-in="ended" readSession="working"
    prompts: stand-in=1 readSession=2
    messages: stand-in=1977 readSession=5002
    ```
  - Where this shows:
    - `group.ts:361-378` sorts areas and workspaces by `lastActivity`.
    - `SessionWorkspace.svelte:96` shows `ago(row.lastActivity ?? row.started, ...)`.
  - Failure scenario: a session started days ago and active now (like the Cathedra one) shows "2 days ago" and sorts low in its workspace until the pass ends.
  - Brief item 2 prescribes "the rest the first lines hold", so the code follows the brief. How long this lasts on the real 477 MB file is not measured; it was under a second on the 300 MiB synthetic files.
  - Verdict it names: item 2 (holds as briefed). Low. The orchestrator may want the tail's `lastActivity` taken as well as its `cwd`.

What the brief told me to look hard at:

- **A file that grows, is replaced or is renamed during the pass.** Probe program under `.agents/scratch/`, mode `during`:
  - P1, grows: `entry offset 31457811 size 31457811`, then `next scan reads at [31457811]`, `cwd="/w/grown" truncated=false`, `fields differing from readSession: []`.
  - P2, replaced: the entry carries the old inode, `503458518`, against the new `503458519`. The next scan reads from zero and gives `firstCwd="/w/replaced" ... differing from readSession: []`.
  - P3, renamed: `cache keys after the pass: []`, because `saveCache` drops a path that no longer exists. The new name is answered as `p3moved truncated=true folding=true`.
  - The pass reads one open file handle, so the bytes it reads are never a mix of two files.
- **A pass that is cut off writes nothing.**
  - `foldYielding` answers 0 on abort, and `foldLeft` returns before writing when `ended.aborted`.
  - Every read and write is synchronous between awaits, so an abort cannot fall between the fold and the write. C14 shows this.
- **The cache merge.**
  - Inside the worker, the pass's load and save are synchronous and so is the whole scan. Neither can fall inside the other.
  - `grep saveCache|loadCache src` finds only `transcripts.ts`, and `sessions()` is called only by `createScanner`.
  - No writer in the same process can lose the pass's entry. Writers in other processes are under "Declined to judge".
- **The watcher's cache trigger.**
  - A scan that writes the cache while `folding` brings at most one more rescan. That rescan writes nothing unless a transcript changed, so the chain ends.
  - Probe P5: a 300 MiB file, with another transcript appended every 150 ms for 3 s. Requests 2 to 4 came at about 1 s apart (the `MAX_WAIT` rate), and `requests in the 5 s after the full record: 1`.
  - The pass took about 765 ms, so the time folding and appends overlapped was short. The bound rests on reading `saveCache`'s no-change shortcut (`cache.ts:157-160`).
- **The re-check fallback, which the report says no case runs.** Probe P4 runs it.
  - Setup: the cache folder is absent when the watcher starts, so its watch fails (`sessions watch: cannot watch ... ENOENT`); the folder is then made by `writeAtomic`'s `mkdirSync`. Re-check every 1.5 s, clock off.
  - Output: `+1503 ms to the worker: request 2`, `+1507 ms publish: ... truncated=false`, `change listener told`.
  - With no file event possible, request 2 is the re-check. The fallback works. A missing `~/.oculus` at start is a real case of it.
- **The diagram files outside the write list.**
  - The import count from `server/root` to `server/sessions` rises by one: `root/watch/sessions.ts:62` imports `defaultCachePath`. That gives 11 to 12.
  - The rules file requires `npm run diagrams` before the last checks, and `tests/checks/diagrams/diagrams.test.ts` passes.
  - No finding.
- **The checks not rerun after the last comment change.** All were rerun here and are green apart from ST2 (P1).

## 5. Declined to judge

- **Two oculus processes sharing `~/.oculus/transcript-cache.json`.** With different reader digests, such as the app on 8790 and another build, each process's `saveCache` drops the other's entries.
  - That would hand the oversized file to the pass again after each write by the other process, and refold the whole 477 MB each time.
  - The cache thrash itself is the same at the base; the repeated background refold is new.
  - Whether two such processes run on this machine was not checked: the brief bars touching 8787, 8790 and `~/.oculus`. A `ps` listing of the oculus servers would settle it.
- **Whether the builder ran a whole-suite command.** The report says none ran. It cannot be checked from the diff, and needs the builder's transcript.
- **How long the pass takes on the real 477592741-byte transcript.** It needs `~/.claude`, which is off limits. The look on landing settles it.
- **Inode reuse after a replace on a file system that reuses inode numbers.** APFS gave a new inode in P2. On such a file system the cache could take a replaced file for the old one, but that is a weakness of the cache at the base and outside this step.

My scratch files (`o217-cases.ts`, `o217-probe.ts`, `o217-fields.ts`, `unused-now.txt` and their run folders) are removed. `ls -A .agents/scratch` prints only `unused-exports-base.txt`. `git status --short` is the same as at the start.

Reviewer usage: ac8e30cda17ceda61, claude-opus-5-5, 211105 tokens, 46 tool uses, 12m 7s
