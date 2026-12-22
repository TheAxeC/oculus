# O236 report

## 1. What is NOT done

Items 1 to 13 and the five items of round 1 are built; none is handed back. Two things are not done:

- **Check 2 of "Verify before you report" is red at vitest's default limit of 5 seconds a test, by timeouts alone.** The machine's load average was 15 to 24 while it ran (`uptime`), other programs and the other builder's included. In the last run of the brief's list 4 of 547 tests timed out and none failed an assertion; in the run of the guarded files 46 of 1722 failed, every error printed a timeout. The twelve files those lie in, run again alone with `--testTimeout 180000 --hookTimeout 180000`, give `Tests  181 passed (181)`. Section 4 has every run.
- **No look was taken.** I may start no page, so nothing of the Processes view was seen in a browser. What a look has to settle: the opened row across every column widens nothing (`narrow.svelte.ts` measures `[data-fit]`), the ellipsis of the command inside its button, the muted ended row in both forms, and the press by pointer and by keyboard.

## 2. Open items

The "Open items" list of `.scratch/migration/orchestrator-state.md`, verbatim:

> An entry leaves this list for the closed log the moment Axel rules on it. What a review or a look found and no brief covered is not an open item: it is folded into an existing step in `plan.md` (Z468), never booked as a step of its own.

It holds no entry. I raise none.

Facts for the landing, none a question:

- `agents/guarded.md:129` names `src/lib/server/sessions/overrides.ts`, which is now `src/lib/server/sessions/names/overrides.ts`. The ledger is not mine to edit.
- The names already given are copied over in this form, one entry each: `{"title": "N", "replaces": ["K"]}`, with `"replaces": []` when Claude has no given name. The next scan writes the two lines for a session that does not run and ends its wait; a running one takes the name at its next message once the third hook is in `~/.claude/settings.json`.
- The transcript cache is kept only for the code that wrote it (`readerDigest`), so the first scan after the landing folds the transcripts again once.

## 3. The cases' first run, on the unchanged tree

Two case-run programs, quoted in section 11 with their last output. Command for the session names, from the worktree's root, `S=$PWD/.agents/scratch`: `TMPDIR=$S/tmp GIT_CEILING_DIRECTORIES=$S node $S/names-cases.ts`. It printed `55 ok, 82 not`. "tree" is the name on the tree's grouped record, "record" the one in `payload.records`.

| Case | First run on the unchanged tree |
|---|---|
| 01 closed, no given name, renamed to N | file: no line appended; shown: record `Auto title`, tree `N` |
| 02 the same without a final newline | file: no line appended; shown: record `s`, tree `N` |
| 03 running with K, renamed to N | shown first `Auto title`, not `K`; `{"title":"N"}` with no replaced name; hook `200 {"ok":true}` each time |
| 04 a registry name `auto` that changes | shown: record `Auto title`, tree `N`; hook `200 {"ok":true}` |
| 05 renamed to N, then to M in Claude | shown: record `Auto title`, tree `N`, not `M` |
| 06 N taken, M in Claude, N again | shown tree `N`, not `M`; the second rename `200 [] []`, one record in the log, not two |
| 07 N waiting, the session ends with K last | nothing appended |
| 08a cleared, closed | nothing appended; shown `Auto title` |
| 08b cleared, running, Claude's name alone | rename `200 [] []`; hook `200 {"ok":true}`; no record to undo |
| 08c an undo passes the old name on | undone `200 ["title"]`; hook `200 {"ok":true}` |
| 08d an undo of the first rename | the change's `before` is null, not `K`; shown `Auto title`; no line |
| 08e an undo after another name in Claude | undone `200 ["title"]`, not refused as moved |
| 09 quotes, a backslash, an accent, `</script>` | hook `200 {"ok":true}`; no line |
| 10 Claude has K, Oculus none, cleared | shown first `Auto title` twice; renames `200 [] []`; no line |
| 11 renamed to N, a message, renamed to P | hook `200 {"ok":true}`; no replaced name |
| 12 `/rename M`, then a message | hook `200 {"ok":true}` |
| 13 opened on appended lines, name N with `auto` | shown: record `Auto title`, tree `N`; nothing waits |
| 14a no `nameSource` | shown `Auto title` twice, not `K` for the equal one |
| 14b a registry file that does not read in one scan | no replaced name; nothing appended; hook `200 {"ok":true}` |
| 14c a `truncated` record | shown `Auto title`; the old wait `["K"]` kept as any other key; nothing appended |
| 14c2 a `truncated` record, nothing waiting | shown `Auto title`, not `K` |
| 14d a running session whose file ends mid-line | nothing appended, also once ended |
| 14e a session outside the payload | rename `200 ["title"] []`; no line; a path for an id appends nothing |
| 14f a name with the usage prefix | nothing appended; tree shows it, record `Auto title` |
| 14g another writer wrote the lines | nothing appended |
| 15 past the rate limit | `429`; the next message `200 {"ok":true}` |
| 16 a Codex session; a transcript that is gone | `sessions.json` alone changes; Codex record keeps its id, tree `N`; no file made |
| 17 outside the accounts; a link leading out | nothing appended to either |
| 18 the hook of an unknown session, of none, of no JSON | `200 {"ok":true}` three times; **stderr held the prompt** |
| 19 two renames at once | tree shows the last written; nothing waits; no torn line |
| 20 `sessions.json` that does not read | refused, `sessions.json is not JSON`; nothing appended; shown `Auto title`, not `K` |
| 21 `sessions.json` takes no write | left as it is; published |
| 22 branched in Claude | shown `Auto title`, not `K (Branch)` |
| 23 a transcript that takes no write | the name kept; no wait |

Processes, on the unchanged tree:

- **The seven states.** `node $S/first-ps.ts` (section 11): a line with today's columns reads its fields for each of `Ss`, `S+`, `R`, `U`, `Z`, `Z+`, `ZN`, the `Z` ones with the command `<defunct>`; the same line with a `stat` column reads `null`.
- **Every line and the words shown** (shell form; the same with no `< /dev/null`; one holding `&& eval ` and ` && pwd -P >| `; one holding `\012`; the shell form cut off; `/bin/zsh -c source x.sh`; the `sh -c exec 3<&0` form around `git`; `git -C`; `git commit -m use -c x=y now`; `-zsh`; `claude`; `caffeinate`; the `ssh` title; `/bin/sh /a/b.sh`; the JAMF path; `python3`; `/bin/sh` of a bundle; a bundle with a bundle after it; `git -c user.name=A B commit`; the shell form around `git -c a=b status`): answered by a reading. No function shortened a line; `ProcessTable.svelte` drew `{row.command}` whole, so each line was shown as it is.
- **The `Z` row, with its parent and with none**: by reading, `<defunct>`; the row had no field for its parent.

No case showed one of the brief's rules wrong.

## 4. DONE / NOT DONE

Paths are under `src/lib/` unless they start with another top folder. "names" is the last run of `names-cases.ts`, `175 ok, 0 not`; "processes" that of `process-cases.ts`, `66 ok, 0 not`. The items of the round are in section "Round 1".

| Item | State | Where, and what proves it |
|---|---|---|
| 1 What Claude calls a session | DONE | `claudeName` (`server/sessions/names/name-rule.ts:27`), `nameSource` in `server/sessions/registry.ts`, `customTitle` in `fold.ts:230` and `record.ts:71`. names 03, 04, 08a, 13, 14a, 22 |
| 2 A name reaches Claude | DONE | `nameSession` (`names/session-names.ts:186`), `setOverride` with `replaces` (`names/overrides.ts:197`), called by `server/edit/writes.ts` and `writes/undo.ts`. names 01, 03, 06, 08c, 08d, 11 |
| 3 Which name is shown | DONE | `nameInForce` (`name-rule.ts:67`), laid on the record at `stores/transcripts.ts:529`; `waits.settle` in `answered` (`server/root/watch/sessions.ts:311`), ahead of the early return. names 03 to 07, 13, 21 |
| 4 A session that ends while its name waits | DONE | `NameWaits.settle` (`session-names.ts:260`). names 07, 14b, 14d, 14g, 25, 26 |
| 5 A cleared name | DONE | `ownName` (`session-names.ts:159`), `ownTitle` on the record. names 08a, 08b, 10, 23, 24, 24b, 24c |
| 6 The append | DONE | `writeName` (`names/transcript-name.ts:135`). names 01, 02, 14c to 14g, 16, 17, 19, 23 |
| 7 The hook | DONE | `promptAnswer` (`server/root/hooks.ts:167`), `logFirstPayload` (`:122`). names 03, 05, 12, 15, 27, 18 (`stderr holds the prompt: false`, `published: 0`) |
| 8 The hooks block | DONE | `hooksSnippet` (`state/sessions/hooks.ts`), `status.hooks_help` word for word. Command: `curl -s -f -m 1 -X POST <origin>/api/hook -H 'Content-Type: application/json' -d @- 2>/dev/null \|\| true` |
| 9 What says otherwise | DONE | section 8 |
| 10 A process that has ended | DONE | `ps.ts:19`, `entryOf` (`table.ts:98`), `rowOf` in `read.ts`, `commandWords` (`state/system/machine/processes/processes.ts:61`), two lines in `processes.yml`. processes: the seven states, "the rows of an ended process" |
| 11 The command shown | DONE | `shortCommand` (`state/system/machine/processes/command.ts:104`), `programOf` (`data/helpers/run/program.ts:88`). processes: every line |
| 12 One line per process | DONE, not looked at | `ProcessTable.svelte:141`, `:170`, `sorted` (`:115`). By reading, and `npm run check` |
| 13 A press opens the full command | DONE, not looked at | `ProcessTable.svelte:76`, `:140`, `:154`, `:169` and the narrow detail under it. By reading, and `npm run check` |

| Check | State | Output |
|---|---|---|
| 1 `npm run diagrams` | DONE | exit 0 |
| 2 vitest | NOT green at the 5 s limit | see below |
| 3 prettier over the files changed | DONE | `All matched files use Prettier code style!` |
| 4 eslint over the source and test files | DONE | exit 0, no output |
| 5 `npm run check` | DONE | `COMPLETED 4979 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS` |
| 6 the ASCII gate over the files changed | DONE | nothing printed |
| 7 `sh utils/unused-exports.sh \| wc -l` | DONE | `323`, as at the base. The lines of `setHidden` and `OverrideRefusal` name `names/overrides.ts`; no line is added |
| 8 the greps | DONE | section 8 |

The runs of check 2:

1. The brief's list, first time: `Tests  25 failed | 498 passed (523)`. 23 were `Test timed out in 5000ms`. Two were real: `tests/checks/source/comment-width.test.ts` (five comment lines past column 100) and `tests/checks/tree/boundaries.test.ts` (`command.ts` importing `data/helpers/run/program`, which its layer's row did not list). Both are settled in the code, below.
2. The brief's list with `tests/server/core/changes.test.ts` and `changes-long.test.ts`: `Tests  10 failed | 537 passed (547)`, all ten `Test timed out in 5000ms`: `catalog-file-keys`, `comment-width`, `history`, `keys` and `strip-types` of `tests/checks/source`; `boundaries` of `tests/checks/tree`; two of `tests/server/root/watch/deck-folders.test.ts`; `config-save` and `hub-settings` of `tests/routes/edit/undo`.
3. Those nine files alone, one worker: `Tests  6 failed | 59 passed (65)`, all six timeouts. With `--testTimeout=60000`: `Tests  65 passed (65)`.
4. The tests of the other guarded entries whose code the step touches, first the session ones (`tests/routes/sessions tests/routes/edit/write.test.ts tests/state/sessions tests/views/sessions tests/views/shared/sessions tests/server/core/json-checked.test.ts tests/state/client/terminal`): `Tests  12 failed | 399 passed (411)`, all twelve timeouts, in `website.test.ts`, `latex-reads.test.ts` and `latex-approvals.test.ts`; those three files with `--testTimeout=60000`: `Tests  58 passed (58)`.
5. The other 73 files those entries name, with `--testTimeout=60000`: `Test Files  73 passed (73)`, `Tests  988 passed (988)`.
6. After the last edit, a comment of `ProcessTable.svelte`: `tests/checks/source tests/checks/tree` with `--testTimeout=60000`: `Tests  79 passed (79)`; prettier, eslint and `npm run check` again as above.

Those six are the first build's. The runs of round 1, with `nice -n 10` and `--maxWorkers=4`:

7. The brief's list as in run 2: `Tests  11 failed | 536 passed (547)`: ten timeouts and `comment-width.test.ts`, one comment line of `program.ts` past column 100, which is wrapped now.
8. The session tests of run 4 without `write.test.ts`, which is in the brief's list, together with the 90 other test files the entries at `guarded.md:92`, `:95`, `:129`, `:141`, `:266`, `:271`, `:275`, `:349`, `:364`, `:378`, `:509` and `:515` and the lines around them name: `Tests  46 failed | 1667 passed | 9 skipped (1722)`, in eight files, every error printed `Test timed out in 5000ms`. The skipped cases read a real hub and run only where `OCULUS_TEST_HUB` names one. This run was ahead of the wrapped comment, the one edit after it.
9. The brief's list again, after that edit: `Tests  4 failed | 543 passed (547)`, all four timeouts: `catalog-file-keys`, `history`, `boundaries` and `config-save`.
10. The twelve files of runs 8 and 9 that held a failure, alone, with `--testTimeout 180000 --hookTimeout 180000`: `Test Files  12 passed (12)`, `Tests  181 passed (181)`.

`npm run diagrams`, prettier, eslint, the ASCII gate, the unused exports and `npm run check` ran after that edit too; the table has their lines. The brief's list ran as a last round twice in the first build and three times in round 1: ahead of run 7 it gave `Tests  19 failed | 528 passed (547)`, all timeouts, whose eleven files passed alone (`Tests  78 passed (78)`), and `program.ts` changed after it, for a bundle whose name holds two spaces. No test was added; no entry of `guarded.md` was added. No code was broken to see a test fail. `scan-thread.test.ts`, whose 5 s case reads a 257 MB transcript at each scan, is in runs 1, 2, 7 and 9 and passed in each.

## Round 1

The brief is `.scratch/migration/agents/briefs/O236-round1.md`, the review `O236-refuter.md`. All five items are DONE; none is handed back. "Before" is the tree as the round found it, "after" the tree now; every program is quoted in section 11 and ran over fixtures alone.

### 1. Clearing a name where there is none: DONE

`nameSession` (`names/session-names.ts:186`) hands a clear with no name in force to the overrides file alone, ahead of the choice of a running session's own title. There the entry has no title, so nothing changes, and no line and no record is written. `names-cases.ts`:

| Case | Before | After |
|---|---|---|
| 24, running, registry name `derived`, no Oculus name, cleared | `200 ["title"] []`; the entry `{"title":"Auto title","replaces":[]}`, a log record, two lines in the transcript; the hook gave `Auto title`; a later automatic title was not shown | `200 [] []`; no entry, the transcript as it was, no log record; hook `200 {}`; `Newer title` shown |
| 24, the same with `auto` | `200 ["title"] []`; the entry `{"title":"Auto title"}`; a later automatic title was not shown | the same as `derived` |
| 24b, running, its Oculus name still waits, cleared | as item 5 of the brief | the same: the entry `{"title":"Auto title","replaces":["N"]}`, the two lines, the record with `before` `N` |
| 24c, a cleared name that waits, cleared again | `200 ["title"] []`; the entry took `Auto title` as a title | `200 [] []`; the entry stays `{"replaces":["K"]}` |

### 2. What a scan has read is not read again on the server's thread: DONE

A read of a given name is `NameRead {inode, end, name}` (`names/transcript-name.ts`): the name found and the byte, a line's start, the read came to. The scan answers one for each Claude session whose name waits, by the transcript's path, in `names` beside the payload (`ScanBatch`, `sessionBatches`, `ScanAnswer`), so no page receives it. `answered` in `root/watch/sessions.ts` puts them in the server's `ScannedNames` right before `waits.settle`. `readGivenName` and `writeName` search the bytes after `end` in the file as it stands and take `name` when they hold none; a file of another inode, or shorter than `end`, is searched whole. The settle, the write of a title, the hook's answer and an undo's comparison all go through that one function.

`TMPDIR=$S/tmp GIT_CEILING_DIRECTORIES=$S node $S/time-names.ts`: the bytes the server's thread read of the transcript, and the longest time it answered nothing. Each act's answer, equal in both runs, is left out.

```
                                                before                      after
no name line, 278553791 bytes
  a hook ahead of the first scan       278557236 bytes, 128.8 ms   278622772 bytes, 95.9 ms
  20 scans, 4 kB between each two     5571991020 bytes, 154.6 ms           0 bytes,  2.6 ms
  a hook                               278637836 bytes, 106.7 ms           0 bytes,  0.9 ms
  a rename to P                        557275673 bytes, 252.9 ms           1 bytes, 10.5 ms
  an undo of it                          3343800 bytes,  53.0 ms         981 bytes, 23.2 ms
the name line at the start, 278553903 bytes
  a hook ahead of the first scan       278623140 bytes, 100.4 ms   278688676 bytes, 88.3 ms
  20 scans, 4 kB between each two     5573309100 bytes, 127.0 ms           0 bytes,  3.0 ms
  a hook                               278703740 bytes,  89.3 ms           0 bytes,  0.9 ms
  a rename to P                        557407481 bytes, 185.3 ms           1 bytes, 11.8 ms
  an undo of it                          3343800 bytes,  49.8 ms         981 bytes, 15.8 ms
```

A scan reads 0 bytes here since the 4 kB came ahead of it, so the scan's worker had read them. The load average was about 12 in the first run and 8 in the second, so the times compare loosely and the bytes exactly.

The other cases, in `names-cases.ts`: 25, a name given in Claude between the scan and the settle, to an ended and to a running session: each wait ends and `M` is shown; 26, a file cut to a shorter one, and one replaced by another file: each is searched whole and `M` is found; 27, a server just started whose first scan has not answered: the hook gives `N`, and a rename and its undo hold the right names. These three passed before too, which is what they are for: the decision is the same, and the bytes read are fewer.

### 3. The given name of a file still being read: DONE

For a record that stands in for a long file, `take` (`stores/transcripts.ts:513`) searches back from the end to the part already folded and takes that part's name when it finds none. What it found and the byte it came to stay on the file's place in the background pass (`LeftFile.given`), so a later scan searches only what was added. `earlier` and its rule are gone from `Folded` and `take`.

- `names-cases.ts` 14c2, the first answer: `J` first and `K` in the middle gives `[true,"K"]`, where it gave `[true,"J"]`; `K` in the middle alone gives `[true,"K"]`, where it gave `[true,"Auto title"]`. 28: a name line cut in the middle is found once it is whole, at a later scan.
- `tests/server/sessions/scan-thread.test.ts` is unchanged and passes at its own limit of 5 seconds, in each run of the brief's list in section 4.
- `time-scan.ts`, the scan's own reads with the background pass held back:

```
278553903 bytes, the name line at the start
  the first scan                            287013263 bytes, 112.6 ms [[true,"K"]]
  a scan while the file waits                16785276 bytes, 13.9 ms []
  a scan while the file waits                16785276 bytes, 12.1 ms []
  a scan while the file waits                16785276 bytes, 12.6 ms []
  a rename to N, no name waiting so far: 278700767 bytes, 200 ["title"] []
  a scan after it                            16777609 bytes, 12.3 ms [[true,"N"]]
  a scan after a name given in Claude        16789699 bytes, 12.3 ms [[true,"L"]]
```

The first scan searches the file once. The 16.8 MB of each later one are the two pieces of 8 MB every scan folds of a file with no cache entry, for the stand-in; the search adds the 4 kB that were added.

### 4. Where a program's path ends: DONE

`bundled` (`src/lib/data/helpers/run/program.ts`) reads the path folder by folder by the ruled rules, and the comments say what it does. `node $S/process-cases.ts` prints `66 ok, 0 not`, with every case the round names and every case of the brief; none had to be handed back. Judgment call 11 names the two choices in it that are mine.

The whole of `ps -axww -o command=` on this machine, 572 lines, 466 different, saved once and run through `ps-words.ts` before and after. Five lines show other words:

```
/System/Library/CoreServices/Software Update.app/Contents/Resources/suhelperd
    before  suhelperd
    after   the line as it is
/System/Library/CoreServices/Setup Assistant.app/Contents/Resources/mbuseragent
    before  mbuseragent
    after   the line as it is
/System/Library/CoreServices/Software Update.app/Contents/Resources/softwareupdated
    before  softwareupdated
    after   the line as it is
/Applications/Claude.app/Contents/Helpers/chrome-native-host chrome-extension://fcoeoabgfenejglbffodgkkbkcdhcgfn/
    before  chrome-native-host chrome-extension://fcoeoabgfenejglbffodgkkbkcdhcgfn/
    after   the line as it is
/System/Library/Input Methods/PressAndHold.app/Contents/PlugIns/PAH_Extension.appex/Contents/MacOS/PAH_Extension -AppleLanguages ("en-US")
    before  PAH_Extension -AppleLanguages ("en-US")
    after   the line as it is
```

The first three stand in a bundle outside its `Contents/MacOS`, with a space in the bundle's name; the fourth stands in `Contents/Helpers` with a word holding `/` after it; the last has a space in a folder ahead of its first bundle. By the ruled rules none of them reads as a bundle's program, so each goes by the rule for a path outside a bundle, which shows it whole. On these five the words are longer than they were, never wrong; whoever wants them short has to widen the rules.

Two more lines keep their words and change the name a parent would be given, from the last folder's file to the path as it is: `/Library/Application Support/JAMF/Remote Assist/jamfRemoteAssistConnector /console` and `/System/Library/Image Capture/Support/icdd`.

### 5. The report: DONE

Judgment calls 1 and 11, the clear in section 6 and the rows of section 7 the round changes are rewritten, and section 11 quotes every program a claim rests on, `ps-words.ts`, `time-names.ts` and `time-scan.ts` included.

## 5. Files

Line counts before and after, over `diff -rq` against the base copy.

| File | Before | After |
|---|---|---|
| `README.md` | 127 | 127 |
| `config/text/views/system/machine/processes.yml` | 66 | 68 |
| `config/text/views/system/status.yml` | 12 | 12 |
| `src/lib/data/helpers/run/program.ts` | new | 106 |
| `src/lib/data/model/machine/model-machine.ts` | 860 | 864 |
| `src/lib/data/model/model-sessions.ts` | 862 | 869 |
| `src/lib/server/core/files/lines-back.ts` | 69 | 128 |
| `src/lib/server/core/json.ts` | 446 | 446 |
| `src/lib/server/edit/writes.ts` | 826 | 836 |
| `src/lib/server/edit/writes/undo.ts` | 654 | 657 |
| `src/lib/server/git/deposit/deposit-git.ts` | 724 | 725 |
| `src/lib/server/machine/processes/ps.ts` | 159 | 159 |
| `src/lib/server/machine/processes/read.ts` | 134 | 140 |
| `src/lib/server/machine/processes/table.ts` | 119 | 124 |
| `src/lib/server/machine/pty/start/chat.ts` | 175 | 175 |
| `src/lib/server/root/context.ts` | 880 | 875 |
| `src/lib/server/root/hooks.ts` | 234 | 288 |
| `src/lib/server/root/process/context/machine-defaults.ts` | 55 | 55 |
| `src/lib/server/root/watch/sessions.ts` | 439 | 461 |
| `src/lib/server/sessions/fold.ts` | 429 | 436 |
| `src/lib/server/sessions/group.ts` | 439 | 438 |
| `src/lib/server/sessions/index.ts` | 97 | 98 |
| `src/lib/server/sessions/names/name-rule.ts` | new | 74 |
| `src/lib/server/sessions/names/overrides.ts` | 217, as `sessions/overrides.ts` | 259 |
| `src/lib/server/sessions/names/session-names.ts` | new | 298 |
| `src/lib/server/sessions/names/transcript-name.ts` | new | 161 |
| `src/lib/server/sessions/record.ts` | 534 | 544 |
| `src/lib/server/sessions/registry.ts` | 239 | 275 |
| `src/lib/server/sessions/stores/changes.ts` | 248 | 256 |
| `src/lib/server/sessions/stores/codex.ts` | 481 | 482 |
| `src/lib/server/sessions/stores/transcripts.ts` | 729 | 792 |
| `src/lib/server/transcripts/pieces.ts` | 193 | 194 |
| `src/lib/state/sessions/hooks.ts` | 49 | 59 |
| `src/lib/state/system/machine/processes/command.ts` | new | 111 |
| `src/lib/state/system/machine/processes/processes.ts` | 285 | 300 |
| `src/lib/views/sessions/session-list/session-list.ts` | 288 | 289 |
| `src/lib/views/system/machine/processes/ProcessTable.svelte` | 401 | 496 |
| `src/lib/views/system/machine/processes/Processes.svelte` | 273 | 273 |
| `src/routes/api/(sessions)/hook/+server.ts` | 9 | 10 |
| `tests/checks/tree/layer-rows.ts` | 397 | 401 |
| `tests/fixtures/sessions-fixture.ts` | 160 | 161 |
| `tests/server/machine/pty/agent-pane.test.ts` | 665 | 666 |
| `tests/server/machine/terminal-whole.test.ts` | 58 | 58 |
| `tests/server/sessions/overrides.test.ts` | 87 | 87 |

`npm run diagrams` rewrote ten files of `docs/diagrams/` (`layer-server`, `layer-state`, `layer-views`, `layers` and `writes`, each `.dot` and `.svg`). Folders: `data/helpers/run` holds 8 items, `server/sessions` 10, `names` 4, `state/system/machine/processes` 3.

**Paths outside the brief's list, each needed by an item of the step:**

- `src/lib/data/helpers/run/program.ts`: the server names a parent by it (item 10) and the page takes a program's folder off by it (item 11). The state layer may not import the server and the server may not import state, so the one rule lies in the data layer.
- `tests/checks/tree/layer-rows.ts`: the row that lets the state layer import that module, with its reason, as for `run/slurm-time` beside it.
- `src/lib/server/core/files/lines-back.ts`: `linesHolding`, the search for the last `custom-title` line from a file's end down to a byte, and `lineStart`, which gives the byte after the last whole line.
- `src/lib/server/core/json.ts`: a comment that names `overrides.ts`.
- `src/lib/server/transcripts/pieces.ts` (round 1): `foldRange` returns the bytes it consumed, so the stand-in knows where the part it folded ends.
- `src/lib/server/machine/threads/scan-worker.ts` needed no change: it posts what the scanner answers, `names` in it.
- `server-context.ts`, `transcript-routes.ts` and `src/hooks.server.ts` of the brief's list needed no change: the first two read `record.title`, which now holds the name in force, and the third's comment on the hook is true.

**Edits to existing tests and allow lists:**

| Place | Before | After |
|---|---|---|
| `tests/checks/tree/layer-rows.ts`, the state row | no entry | `'data/helpers/run/program',` and its reason above the table |
| `tests/server/machine/terminal-whole.test.ts:23` | `12   1 axel  0.0  1024 Mon ...` | `12   1 axel Ss  0.0  1024 Mon ...` |
| `tests/server/machine/pty/agent-pane.test.ts`, `run()` | no key | `ended: false,` |
| `tests/fixtures/sessions-fixture.ts` | no key | `ownTitle: id,` |
| `tests/server/sessions/overrides.test.ts:10` | `sessions/overrides.ts` | `sessions/names/overrides.ts` |

No assertion changed.

## 6. Judgment calls

Each can be reversed.

Session names:

1. **A file still being read shows the last given name of the whole file from the first answer.** The scan's worker searches back from the file's end to the part already folded, once for a file, and a later scan searches only what was added. What the search found is kept with the file for as long as it waits for the background pass (`LeftFile.given`, `stores/transcripts.ts`), and is gone with the server, so a restart searches a file that still waits once more. The write, the hook, an undo and the end of a wait decide on the file as it stands at that moment, and read only the bytes after the last scan's when the scan carried the session.
2. **A session counts as ended only when nothing says it runs**: no registry entry, no unread registry file of a running process, and the pid it was last seen with is gone. A pid the system gave to another program keeps the wait standing; the name shown stays right, and the next change of that pid settles it.
3. **A cleared name waits too**, as an entry with `replaces` and no `title`, when the transcript did not take the two lines.
4. **Clearing the name of an ended session appends the two empty lines only when the last `custom-title` is not empty already**; a transcript with no such line gets them.
5. **A name with the usage prefix waits and is shown, and is never passed on**, so the entry stays as it is until it is renamed.
6. **`names` is optional on `WriteTarget` and `HookTarget`**: a target built without a server writes `sessions.json` alone, which the tests' own targets do. The watcher's option `names` is optional for the same reason.
7. **The log line drops every field named `prompt`**, of any hook event and at any depth.
8. **A write of area and title together** names its refusals in that order, as today.

Processes:

9. **A git command is a word of lower-case letters and hyphens.** The brief's rule says "letters and hyphens", and its case `git -c user.name=A B commit` stays; `B` is no git command, so capitals are out.
10. **A value of several words whose second word reads as a command or an option leaves the line as it is**, since the first may be the whole value.
11. **The bundle rule knows the folders `.app`, `.framework`, `.xpc`, `.appex`, `.bundle` and `.plugin`**, and reads the path folder by folder as round 1 rules it. Two choices of mine in it. A program inside a bundle but outside its `Contents/MacOS` goes by the rule for a path outside a bundle, as ruled, and a bundle whose own name holds a space counts there as a folder that holds a space, so `/Applications/Visual Studio Code.app/Contents/Resources/app/tool start` is shown as it is, never from `Visual` on. And a path whose end cannot be told is left whole in the name of a parent too: the row of an ended process then says "waiting for /usr/libexec/PlistBuddy build/My.app/Contents/Info.plist (PID ...)" and never "waiting for Info.plist".
12. **A parent's name has no `-` of a login shell and no `:` of a process that wrote its own title**; in a bundle it is the bundle's name when the program is called that, with its spaces.
13. **The whole row of an ended process is muted**, its numbers too, as the fold's row is.
14. **The whole row takes the pointer's press, and the command cell's `RowButton` the keyboard's.** A press that ends a selection of text in the row opens nothing.
15. **The hover text is on the command's words**, as today, and in the narrow form too.
16. **The question of Stop names the head's whole command**, as today: it says what is ended, and the brief changes the rows alone.
17. **A line with a folder that holds a space, outside a bundle, stays whole**, as the brief says. On this machine one such line is `/System/Library/Image Capture/Support/icdd`.

Clearing, round 1:

18. **A name cleared twice is cleared once.** A running session whose cleared name still waits has no name in force, so clearing it again writes nothing and its wait stands (`names-cases.ts`, 24c).

Limits I know of:

- The scan carries what it read for the sessions whose name waits, as ruled. So the first rename of a session with no name waiting, an undo that makes a name wait anew, and a hook or a write ahead of the first scan's answer search the transcript whole on the server's thread: 278,700,767 bytes for the rename in `time-scan.ts`, and 88 to 96 ms without an answer for a hook ahead of the first scan in `time-names.ts`. Each happens once, at the act; the next scan carries the session.
- A bundle's program outside `Contents/MacOS` is shown with its whole path when a space stands in a folder of it or a `/` in the word after it, and so is one under a folder with a space ahead of the bundle. Five lines of this machine show it; section "Round 1", item 4, quotes them.

- A running session takes its Oculus name only through the third hook. Until the user has merged it, the name waits and is given to the transcript once the session ends.
- A shell line Claude started is read only when its fixed text reads to the end, so one of another form is shown as it is, less its program's folder.
- `node $S/live-ps.ts` over this machine's list printed `572 rows read, 569 listed, 3 ended`: every line of `ps` reads with the new column. (The two counts are of two runs of `ps`.)

## 7. Visible changes

| View, and the state to put it in | Before | After |
|---|---|---|
| Sessions list, tab, notifications, Details: a session renamed in Claude | its automatic title | the name given in Claude |
| The same: a session branched in Claude | its automatic title | Claude's name for it, ending "(Branch)" |
| Notifications and a transcript's sender and export name: a session renamed in Oculus | its automatic title | its Oculus name |
| Claude's prompt box and resume list: a session renamed in Oculus | Claude's old name | the Oculus name; a running one from its next message, with the third hook in place |
| Claude's resume list: a closed session renamed in Oculus | its place by its last message | it may move up, since its file is the newest written |
| Sessions, a running session with a name in force, that name cleared | its automatic title; Claude keeps the old name | its automatic title, which Claude takes as its name |
| Sessions, a running or ended session with no name of a person, its name cleared | its automatic title; nothing in History | the same; nothing in History, and a later automatic title of Claude's is shown |
| Sessions, a long transcript named in Claude, right after the server starts | its automatic title | the name given in Claude, from the first list on, wherever in the file its line stands |
| History, Undo of a rename after another name in Claude | undone | refused as moved |
| Status, Claude Code hooks | a block of two hooks; words that say "the file both accounts read" | a block of three hooks; the words of item 8 |
| Processes, an ended process (three here, each under a `claude`) | `<defunct>` | "Ended, waiting for claude (PID 97800) to collect its result", muted; with no such parent "Ended, its result not collected yet"; a parent whose path's end cannot be told is named by its whole path |
| Processes, a command, wide pane | the whole line, cut | the command that runs, cut; the whole line on hover |
| Processes, a program in an application's bundle, in its `Contents/MacOS` | its whole path | the program's name and its arguments: `Google Chrome --type=x` |
| Processes, a program elsewhere in a bundle whose path holds a space, or with a path or address after it | its whole path | its whole path |
| Processes, a command, narrow pane | the whole line over many lines | the command that runs on one line, cut; the whole line on hover |
| Processes, wide pane, a press on a row by pointer, or by Enter or Space on its command | nothing; no keyboard stop | the whole command in a row under it, one step in; a second press closes it |
| Processes, narrow pane, a press on a row | Parent, User, Folder | Command, whole, then Parent, User, Folder |
| Processes, sorted by Command | by the whole line | by the words shown |
| Processes, the pointer on a row, wide pane | nothing | the command in the accent colour and a hand, as in the narrow pane |

The neighbours: the opened row stands one step in as the fold's rows do (`calc(8px + 1.25em)`), a folded row's one step more; the detail "Command" uses the label and value of the other details, its value at the left since it wraps; the narrow row keeps `RowButton`, which Live HPC's job rows use.

## 8. Comments and documents

Rewritten, each false or short of the change:

- `fold.ts` head (eight kinds, now nine) and three shape comments; `record.ts`; `registry.ts` head; `stores/transcripts.ts` head, `Folded`, `standIn`, `scanBatches`, `take`, `fromEntry`; `names/overrides.ts` head; `root/hooks.ts` head, `EVENT_NAMES`, `logFirstPayload`, `handleHookRequest`; `root/watch/sessions.ts` head and `answered`; `edit/writes.ts` head; `undo.ts` `valueNow`; `state/sessions/hooks.ts` head; the hook route's comment; `session-list.ts:140`; `model-sessions.ts` `title`, `PlacedSession`; `lines-back.ts` head; `table.ts` head and `LINE`; `processes/read.ts` head; `processes.ts` head; `ProcessTable.svelte` head and two style comments; `Processes.svelte`, the comment of `.scroll.narrow`; `README.md:99`; `status.hooks_help`.
- In round 1, so that each says what the code does: the head and every comment of `data/helpers/run/program.ts`; the heads of `names/transcript-name.ts`, `names/session-names.ts`, `stores/transcripts.ts`, `stores/changes.ts`, `root/watch/sessions.ts` and `core/files/lines-back.ts`; `Folded`, `standIn`, `scanBatches`, `take`, `fromEntry`, `LeftFile` and `add` in `stores/transcripts.ts`; `sessionBatches`; `foldRange`; `hookTarget` and the `names` of `HookTarget`.
- Paths alone: `core/json.ts`, `git/deposit/deposit-git.ts`.

Read and true as they stand: `src/hooks.server.ts` on the hook's missing headers; `ps.ts` on its arguments; the head of `Processes.svelte`; `narrow.svelte.ts`.

`grep -rn --exclude=local.yml "both accounts\|sessions/overrides\|Eight kinds\|two hook" src config README.md tests` prints two lines, both true: `ui/html/html.ts:199` (its purifier's two hooks) and `root/hooks.ts:49` ("The two hook_event_name values this route records").

`grep -rn --exclude=local.yml "UserPromptSubmit\|custom-title" src config README.md` prints lines of `fold.ts`, `record.ts`, `names/`, `stores/transcripts.ts`, `root/hooks.ts`, `state/sessions/hooks.ts` and the hook route, and no others.

The words that compare with an earlier state, `git diff -U0 -- src tests | grep -E "^\+.*(//|\*)" | grep -nEi "\b(before|used to|no longer|still|previously|as before|anymore)\b"` and the same over the new files. The hits, each judged:

- `transcripts.ts`, "which the cache still remembers": a line of the base, rewrapped; it says what the cache does now.
- `layer-rows.ts`, "refusing a query before it sends it": a line of the base, rewrapped; an order of two acts.
- `session-names.ts`, "a file still being read", twice: the state of the file at that moment.
- `names/overrides.ts`, `before`, five times: the name of a field of a change record, in code.

## 9. Places in `docs/HELP.md` the change makes false

None. I read "Sessions" (`:231` to `:237`), "Status" (`:543`) and "Processes" (`:559` to `:563`). They say nothing of who gives a session its name, of how many hooks the block holds, or of what a process row shows and opens. `docs/data-map.md:218` ("the per-session overrides") and `docs/decks.md` are true too.

## 10. What was wrong in the brief

- **"A value ... no word of letters and hyphens"** against its case `git -c user.name=A B commit` stays: `B` is a word of letters. Built by the case (judgment call 9). `process-cases.ts`, "git value of two words".
- **The path list** misses the files named in section 5. The state layer's row of `layer-rows.ts` is a check the brief's own list runs, and it was red without the entry: `state/system/machine/processes/command.ts imports data/helpers/run/program`.

No premise of the brief was found false.

## 11. The case-run programs

They lived in `.agents/scratch/`, which is removed. Each writes only in a temporary folder of its own under that one, and `World.guard` refuses a path outside it. `node:child_process` starts `/bin/sleep`, which stands for a session's Claude and is ended with its world.

### `world.ts`

```ts
// A world of fixture files for the case runs: one Claude account, one Codex account, the real
// sessions watcher with its worker, the real write route and the real hook endpoint over them.
// Every path written is asserted to be inside this world's own folder.

import { spawn, type ChildProcess } from 'node:child_process';
import {
    appendFileSync,
    existsSync,
    mkdirSync,
    mkdtempSync,
    readFileSync,
    realpathSync,
    rmSync,
    writeFileSync
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve, sep } from 'node:path';
import type { GroupedSession, SessionRecord, SessionsPayload } from '../../src/lib/data/model/index.ts';
import { Hub } from '../../src/lib/server/core/channels.ts';
import { fsWrites } from '../../src/lib/server/core/json.ts';
import { readChanges } from '../../src/lib/server/core/changes.ts';
import { handleWrite, type WriteTarget } from '../../src/lib/server/edit/writes.ts';
import { handleHookRequest, RateLimiter, type HookTarget } from '../../src/lib/server/root/hooks.ts';
import { watchSessions, type SessionsWatcher } from '../../src/lib/server/root/watch/sessions.ts';
import { ScannedNames } from '../../src/lib/server/sessions/names/transcript-name.ts';
import { HookStore, sessionRecord } from '../../src/lib/server/sessions/stores/hooks.ts';

const TOKEN = 'token';
export const OWN = 'Auto title';

export const custom = (name: string, id: string): string =>
    `${JSON.stringify({ type: 'custom-title', customTitle: name, sessionId: id })}\n`;
export const agent = (name: string, id: string): string =>
    `${JSON.stringify({ type: 'agent-name', agentName: name, sessionId: id })}\n`;
export const both = (name: string, id: string): string => custom(name, id) + agent(name, id);

export class World {
    readonly dir: string;
    readonly projects: string;
    readonly registry: string;
    readonly codex: string;
    readonly overrides: string;
    readonly changes: string;
    readonly hub = new Hub();
    readonly store = new HookStore();
    readonly scanned = new ScannedNames();
    readonly published: SessionsPayload[] = [];
    readonly children: ChildProcess[] = [];
    readonly target: WriteTarget;
    readonly hooks: HookTarget;
    watcher: SessionsWatcher | null = null;
    /** What runs once in the next scan, after its answer came and before the waits are settled. */
    between: (() => void) | null = null;

    constructor() {
        const mark = this.store.markTerminals.bind(this.store);
        this.store.markTerminals = (...args: Parameters<typeof mark>): void => {
            const run = this.between;
            this.between = null;
            run?.();
            mark(...args);
        };
        this.dir = realpathSync(mkdtempSync(join(tmpdir(), 'names-')));
        this.projects = join(this.dir, 'claude', 'projects');
        this.registry = join(this.dir, 'claude', 'sessions');
        this.codex = join(this.dir, 'codex', 'sessions');
        this.overrides = join(this.dir, 'state', 'sessions.json');
        this.changes = join(this.dir, 'state', 'changes.jsonl');
        for (const one of [join(this.projects, '-w'), this.registry, this.codex, dirname(this.overrides)]) {
            this.guard(one);
            mkdirSync(one, { recursive: true });
        }
        const names = () => ({
            stores: [this.projects],
            registries: [this.registry],
            overrides: this.overrides,
            scanned: this.scanned,
            record: (id: string) => sessionRecord(this.hub, id)
        });
        this.target = {
            hub: null,
            primary: null,
            config: { text: {} },
            overrides: this.overrides,
            names,
            changes: { file: this.changes, writes: fsWrites() },
            projects: () => []
        } as unknown as WriteTarget;
        this.hooks = {
            store: this.store,
            hub: this.hub,
            limiter: new RateLimiter(1000),
            logged: new Set<string>(),
            names
        } as unknown as HookTarget;
        const publish = this.hub.publish.bind(this.hub);
        this.hub.publish = (channel: string, payload: unknown) => {
            if (channel === 'sessions') this.published.push(payload as SessionsPayload);
            return publish(channel, payload);
        };
    }

    guard(path: string): string {
        if (!resolve(path).startsWith(this.dir + sep)) throw new Error(`outside the world: ${path}`);
        return path;
    }

    path(id: string): string {
        return join(this.projects, '-w', `${id}.jsonl`);
    }

    write(path: string, text: string): void {
        writeFileSync(this.guard(path), text);
    }

    append(path: string, text: string): void {
        appendFileSync(this.guard(path), text);
    }

    /** A transcript of one prompt with an automatic title, and the lines given after it. */
    plant(id: string, after = ''): string {
        const at = new Date().toISOString();
        const head = [
            { type: 'user', timestamp: at, cwd: '/w', sessionId: id, message: { role: 'user', content: `prompt of ${id}` } },
            { type: 'ai-title', aiTitle: OWN, sessionId: id }
        ];
        const text = head.map((one) => `${JSON.stringify(one)}\n`).join('') + after;
        this.write(this.path(id), text);
        return text;
    }

    /** A process standing for the session's Claude. */
    process(): number {
        const child = spawn('/bin/sleep', ['600'], { stdio: 'ignore' });
        this.children.push(child);
        return child.pid as number;
    }

    register(id: string, pid: number, name: string, source?: string): void {
        const entry = { pid, sessionId: id, name, status: 'idle', cwd: '/w', ...(source === undefined ? {} : { nameSource: source }) };
        this.write(join(this.registry, `${pid}.json`), JSON.stringify(entry));
    }

    async end(pid: number): Promise<void> {
        const child = this.children.find((one) => one.pid === pid);
        const gone = new Promise((done) => child?.once('exit', done));
        child?.kill('SIGKILL');
        await gone;
        rmSync(this.guard(join(this.registry, `${pid}.json`)), { force: true });
    }

    start(): void {
        this.watcher = watchSessions(this.hub, {
            stores: [this.projects],
            codexStores: [this.codex],
            registries: [this.registry],
            overrides: this.overrides,
            cache: join(this.dir, 'state', 'cache.json'),
            hooks: this.store,
            names: this.scanned,
            liveness: 0,
            rescanEvery: 0,
            debounce: 60000
        });
    }

    /** One scan, answered and published. */
    async scan(): Promise<void> {
        if (this.watcher === null) this.start();
        await this.watcher?.older({ since: Date.now() - 86400000 });
    }

    payload(): SessionsPayload | undefined {
        return this.hub.latest('sessions')?.payload as SessionsPayload | undefined;
    }

    record(id: string): SessionRecord | null {
        return sessionRecord(this.hub, id);
    }

    /** The name the records and the tree give a session, which must be one. */
    shown(id: string): string {
        const record = this.record(id)?.title ?? '(no record)';
        const tree = (this.payload()?.workspaces ?? [])
            .flatMap((one) => one.areas.flatMap((area) => area.sessions as GroupedSession[]))
            .find((one) => one.id === id)?.title;
        return record === tree ? record : `record:${record} tree:${String(tree)}`;
    }

    async post(body: unknown): Promise<{ status: number; body: Record<string, unknown> }> {
        const request = new Request('http://127.0.0.1:1/api/write', {
            method: 'POST',
            headers: { 'content-type': 'application/json', 'x-oculus-token': TOKEN },
            body: JSON.stringify(body)
        });
        const answer = await handleWrite(request, TOKEN, this.target);
        return { status: answer.status, body: (await answer.json()) as Record<string, unknown> };
    }

    async rename(id: string, title: string): Promise<string> {
        const { status, body } = await this.post({ kind: 'session', id, title });
        return `${status} ${JSON.stringify(body.changed)} ${JSON.stringify(body.refused)}`;
    }

    log(): { before: unknown; after: unknown; field: string; at: string }[] {
        return existsSync(this.changes)
            ? readChanges({ file: this.changes, writes: fsWrites() })
            : [];
    }

    async undo(index = 0): Promise<string> {
        const { status, body } = await this.post({ kind: 'undo', at: this.log()[index].at });
        return `${status} ${JSON.stringify(body.error ?? body.changed)}`;
    }

    async hook(id: string | undefined, over: Record<string, unknown> = {}): Promise<string> {
        const body = { hook_event_name: 'UserPromptSubmit', session_id: id, prompt: 'SECRET words', ...over };
        const answer = await handleHookRequest(
            new Request('http://127.0.0.1:1/api/hook', { method: 'POST', body: JSON.stringify(body) }),
            this.hooks
        );
        return `${answer.status} ${await answer.text()}`;
    }

    held(id: string): Record<string, unknown> | undefined {
        if (!existsSync(this.overrides)) return undefined;
        const file = JSON.parse(readFileSync(this.overrides, 'utf8')) as {
            sessions?: Record<string, Record<string, unknown>>;
        };
        return file.sessions?.[id];
    }

    text(id: string): string {
        return existsSync(this.path(id)) ? readFileSync(this.path(id), 'utf8') : '(no file)';
    }

    close(): void {
        this.watcher?.close();
        for (const child of this.children) child.kill('SIGKILL');
        rmSync(this.dir, { recursive: true, force: true });
    }
}

export const answers = (name: string): string =>
    `200 ${JSON.stringify({ hookSpecificOutput: { hookEventName: 'UserPromptSubmit', sessionTitle: name } })}`;
```

### `names-cases.ts`

The checks of 14c2 on the files `m` and `n`, and the scenes 24 to 28, are not in the first run on the unchanged tree; every other check is. For round 1 the same program ran twice: on the tree as the round found it, where `world.ts` had no `scanned`, and after the round's last change to the session code.

```ts
// Every session-name case of the brief, run over a fixture world through the write route, the
// watcher's worker and the hook endpoint. Prints one line per check.

import { chmodSync, existsSync, mkdirSync, readdirSync, renameSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { RateLimiter } from '../../src/lib/server/root/hooks.ts';
import { createScanner } from '../../src/lib/server/sessions/stores/changes.ts';
import { answers, both, custom, OWN, World } from './world.ts';

const only = process.argv[2];
let good = 0;
let bad = 0;
const said: string[] = [];
const real = console.error;
console.error = (...args: unknown[]) => void said.push(args.join(' '));

const cut = (value: unknown): string => {
    const text = typeof value === 'string' ? value : JSON.stringify(value);
    return text === undefined ? 'undefined' : text.length > 300 ? `${text.slice(0, 300)}...` : text;
};
function check(what: string, actual: unknown, expected: unknown): void {
    const same = JSON.stringify(actual) === JSON.stringify(expected);
    if (same) good += 1;
    else bad += 1;
    console.log(`  ${same ? 'ok' : 'NO'} ${what}: ${cut(actual)}${same ? '' : ` | wanted ${cut(expected)}`}`);
}
const count = (text: string, part: string): number => text.split(part).length - 1;

async function scene(name: string, run: (world: World) => Promise<void>): Promise<void> {
    if (only !== undefined && !name.startsWith(only)) return;
    console.log(name);
    const world = new World();
    try {
        await run(world);
    } catch (error) {
        bad += 1;
        console.log(`  NO threw ${error instanceof Error ? (error.stack ?? '') : String(error)}`);
    } finally {
        world.close();
    }
}

await scene('01 closed, no given name, renamed to N', async (w) => {
    const was = w.plant('s');
    await w.scan();
    check('answer', await w.rename('s', 'N'), '200 ["title"] []');
    check('file', w.text('s'), was + both('N', 's'));
    await w.scan();
    check('shown', w.shown('s'), 'N');
    check('held after the scan', w.held('s'), { title: 'N' });
});

await scene('02 the same without a final newline', async (w) => {
    const was = w.plant('s').slice(0, -1);
    w.write(w.path('s'), was);
    await w.scan();
    await w.rename('s', 'N');
    check('file', w.text('s'), `${was}\n${both('N', 's')}`);
    await w.scan();
    check('shown', w.shown('s'), 'N');
});

await scene('03 running with K, renamed to N', async (w) => {
    w.plant('s', both('K', 's'));
    const pid = w.process();
    w.register('s', pid, 'K', 'user');
    await w.scan();
    check('shown first', w.shown('s'), 'K');
    await w.rename('s', 'N');
    await w.scan();
    check('shown', w.shown('s'), 'N');
    check('held', w.held('s'), { title: 'N', replaces: ['K'] });
    check('hook', await w.hook('s'), answers('N'));
    w.append(w.path('s'), both('K', 's'));
    await w.scan();
    check('shown after K again', w.shown('s'), 'N');
    check('hook again', await w.hook('s'), answers('N'));
    w.register('s', pid, 'N', 'user');
    check('hook once Claude has it', await w.hook('s'), '200 {}');
    await w.scan();
    check('shown last', w.shown('s'), 'N');
    check('held last', w.held('s'), { title: 'N' });
});

await scene('04 running with an auto name that changes', async (w) => {
    w.plant('s');
    const pid = w.process();
    w.register('s', pid, 'auto one', 'auto');
    await w.scan();
    check('shown first', w.shown('s'), OWN);
    await w.rename('s', 'N');
    w.register('s', pid, 'auto two', 'auto');
    await w.scan();
    check('shown', w.shown('s'), 'N');
    check('held', w.held('s'), { title: 'N', replaces: [] });
    check('hook', await w.hook('s'), answers('N'));
});

await scene('05 renamed to N, then to M in Claude before its next message', async (w) => {
    w.plant('s');
    const pid = w.process();
    w.register('s', pid, 'auto one', 'auto');
    await w.scan();
    await w.rename('s', 'N');
    w.register('s', pid, 'M', 'user');
    w.append(w.path('s'), both('M', 's'));
    await w.scan();
    check('shown', w.shown('s'), 'M');
    check('hook', await w.hook('s'), '200 {}');
    check('waits', w.held('s')?.replaces, undefined);
});

await scene('06 N taken, M given in Claude, then N again in Oculus', async (w) => {
    w.plant('s');
    const pid = w.process();
    w.register('s', pid, 'auto one', 'auto');
    await w.scan();
    await w.rename('s', 'N');
    w.register('s', pid, 'N', 'user');
    await w.scan();
    w.register('s', pid, 'M', 'user');
    w.append(w.path('s'), both('M', 's'));
    await w.scan();
    check('shown', w.shown('s'), 'M');
    check('answer', await w.rename('s', 'N'), '200 ["title"] []');
    await w.scan();
    check('shown after', w.shown('s'), 'N');
    check('hook', await w.hook('s'), answers('N'));
    check('recorded', w.log().length, 2);
});

await scene('07 N waiting, the session ends with K written last', async (w) => {
    w.plant('s', both('K', 's'));
    const pid = w.process();
    w.register('s', pid, 'K', 'user');
    await w.scan();
    await w.rename('s', 'N');
    w.append(w.path('s'), both('K', 's'));
    await w.scan();
    const was = w.text('s');
    await w.end(pid);
    for (let at = 0; at < 4; at += 1) await w.scan();
    check('file', w.text('s').slice(was.length), both('N', 's'));
    check('shown', w.shown('s'), 'N');
    check('held', w.held('s'), { title: 'N' });
});

await scene('08a cleared, closed', async (w) => {
    w.plant('s');
    await w.scan();
    await w.rename('s', 'N');
    await w.scan();
    const was = w.text('s');
    check('answer', await w.rename('s', ''), '200 ["title"] []');
    check('file', w.text('s').slice(was.length), both('', 's'));
    await w.scan();
    check('shown', w.shown('s'), OWN);
    check('held', w.held('s'), undefined);
});

await scene('08b cleared, running', async (w) => {
    w.plant('s', both('K', 's'));
    const pid = w.process();
    w.register('s', pid, 'K', 'user');
    await w.scan();
    check('answer', await w.rename('s', ''), '200 ["title"] []');
    await w.scan();
    check('shown', w.shown('s'), OWN);
    check('held', w.held('s'), { title: OWN, replaces: ['K'] });
    check('hook', await w.hook('s'), answers(OWN));
    check('undone', await w.undo(), '200 ["title"]');
    await w.scan();
    check('shown after the undo', w.shown('s'), 'K');
});

await scene('08c an undo passes the old name on', async (w) => {
    w.plant('s');
    const pid = w.process();
    w.register('s', pid, 'auto one', 'auto');
    await w.scan();
    await w.rename('s', 'N');
    w.register('s', pid, 'N', 'user');
    await w.scan();
    await w.rename('s', 'P');
    w.register('s', pid, 'P', 'user');
    await w.scan();
    check('undone', await w.undo(), '200 ["title"]');
    await w.scan();
    check('shown', w.shown('s'), 'N');
    check('hook', await w.hook('s'), answers('N'));
});

await scene('08d an undo of the first rename', async (w) => {
    w.plant('given', both('K', 'given'));
    w.plant('none');
    await w.scan();
    for (const id of ['given', 'none']) {
        await w.rename(id, 'N');
        await w.scan();
        check(`${id} before`, w.log()[0]?.before, id === 'given' ? 'K' : null);
        check(`${id} undone`, await w.undo(), '200 ["title"]');
        await w.scan();
    }
    check('given', w.shown('given'), 'K');
    check('given file', w.text('given').endsWith(both('N', 'given') + both('K', 'given')), true);
    check('none', w.shown('none'), OWN);
    check('none file', w.text('none').endsWith(both('N', 'none') + both('', 'none')), true);
});

await scene('08e an undo after Claude was given another name', async (w) => {
    w.plant('s');
    await w.scan();
    await w.rename('s', 'N');
    await w.scan();
    w.append(w.path('s'), both('M', 's'));
    check('undone', await w.undo(), '409 "moved"');
});

await scene('09 a name of quotes, a backslash, an accent and a closing tag', async (w) => {
    const name = `a "b" 'c' \\ \u00e9 </script>`;
    w.plant('closed');
    w.plant('s');
    const pid = w.process();
    w.register('s', pid, 'auto one', 'auto');
    await w.scan();
    await w.rename('s', name);
    await w.rename('closed', name);
    await w.scan();
    check('hook', await w.hook('s'), answers(name));
    const last = w.text('closed').trimEnd().split('\n').slice(-2).map((one) => JSON.parse(one) as Record<string, string>);
    check('lines', [last[0].customTitle, last[1].agentName], [name, name]);
    check('shown', [w.shown('closed'), w.shown('s')], [name, name]);
});

await scene('10 Claude has K, Oculus none, cleared', async (w) => {
    w.plant('closed', both('K', 'closed'));
    w.plant('s', both('K', 's'));
    w.register('s', w.process(), 'K', 'user');
    await w.scan();
    check('shown first', [w.shown('closed'), w.shown('s')], ['K', 'K']);
    check('answers', [await w.rename('closed', ''), await w.rename('s', '')], ['200 ["title"] []', '200 ["title"] []']);
    await w.scan();
    check('shown', [w.shown('closed'), w.shown('s')], [OWN, OWN]);
    check('closed file', w.text('closed').endsWith(both('', 'closed')), true);
    check('hook', await w.hook('s'), answers(OWN));
});

await scene('11 K, renamed to N, a message sent, renamed to P before the next scan', async (w) => {
    w.plant('s', both('K', 's'));
    const pid = w.process();
    w.register('s', pid, 'K', 'user');
    await w.scan();
    await w.rename('s', 'N');
    check('hook', await w.hook('s'), answers('N'));
    w.register('s', pid, 'N', 'user');
    w.append(w.path('s'), both('N', 's'));
    await w.rename('s', 'P');
    await w.scan();
    check('shown', w.shown('s'), 'P');
    check('held', w.held('s'), { title: 'P', replaces: ['N'] });
    check('hook after', await w.hook('s'), answers('P'));
});

await scene('12 /rename M, then a message before the next scan, N waiting', async (w) => {
    w.plant('s', both('K', 's'));
    const pid = w.process();
    w.register('s', pid, 'K', 'user');
    await w.scan();
    await w.rename('s', 'N');
    w.register('s', pid, 'M', 'user');
    check('hook', await w.hook('s'), '200 {}');
});

await scene('13 opened on appended lines, the registry name N with auto', async (w) => {
    w.plant('s');
    await w.scan();
    await w.rename('s', 'N');
    w.register('s', w.process(), 'N', 'auto');
    await w.scan();
    check('shown', w.shown('s'), 'N');
    check('held', w.held('s'), { title: 'N' });
    check('hook', await w.hook('s'), '200 {}');
});

await scene('14a a registry entry with no nameSource', async (w) => {
    w.plant('equal', both('K', 'equal'));
    w.plant('other');
    w.register('equal', w.process(), 'K');
    w.register('other', w.process(), 'made up');
    await w.scan();
    check('shown', [w.shown('equal'), w.shown('other')], ['K', OWN]);
});

await scene('14b a registry file that does not read in one scan', async (w) => {
    w.plant('s', both('K', 's'));
    const pid = w.process();
    w.register('s', pid, 'K', 'user');
    await w.scan();
    await w.rename('s', 'N');
    const was = w.text('s');
    await w.scan();
    w.write(join(w.registry, `${pid}.json`), '{"pid": ');
    await w.scan();
    check('waits', w.held('s'), { title: 'N', replaces: ['K'] });
    check('shown', w.shown('s'), 'N');
    rmSync(w.guard(join(w.registry, `${pid}.json`)));
    await w.scan();
    check('waits with no file', w.held('s'), { title: 'N', replaces: ['K'] });
    check('nothing appended', w.text('s') === was, true);
    w.register('s', pid, 'K', 'user');
    await w.scan();
    check('waits after', w.held('s'), { title: 'N', replaces: ['K'] });
    check('hook', await w.hook('s'), answers('N'));
});

await scene('14c a truncated record', async (w) => {
    const filler = `${JSON.stringify({ type: 'progress', data: 'x'.repeat(1024 * 1024) })}\n`;
    w.plant('s', both('J', 's') + filler.repeat(9) + both('K', 's') + filler.repeat(9));
    w.write(w.overrides, JSON.stringify({ sessions: { s: { title: 'N', replaces: ['K'] } } }));
    const was = statSync(w.path('s')).size;
    await w.scan();
    check('truncated at first', w.published[0].records[0].truncated, true);
    check('shown while truncated', w.published[0].records[0].title, 'N');
    check('nothing appended, still waits', [statSync(w.path('s')).size, w.held('s')?.replaces], [was, ['K']]);
    check('renamed while truncated', await w.rename('s', 'P'), '200 ["title"] []');
    check('nothing appended by the rename', statSync(w.path('s')).size, was);
    check('waits', w.held('s'), { title: 'P', replaces: ['K', 'N'] });
    for (let at = 0; at < 40 && w.record('s')?.truncated !== false; at += 1) {
        await new Promise((done) => setTimeout(done, 100));
        await w.scan();
    }
    await w.scan();
    await w.scan();
    check('whole', w.record('s')?.truncated, false);
    check('appended once', [count(w.text('s'), custom('P', 's')), w.held('s')], [1, { title: 'P' }]);
    check('shown', w.shown('s'), 'P');
});

await scene('14c2 a truncated record with nothing waiting', async (w) => {
    const filler = `${JSON.stringify({ type: 'progress', data: 'x'.repeat(1024 * 1024) })}\n`;
    w.plant('s', both('J', 's') + filler.repeat(9) + both('K', 's') + filler.repeat(3));
    w.plant('m', both('J', 'm') + filler.repeat(9) + both('K', 'm') + filler.repeat(9));
    w.plant('n', filler.repeat(9) + both('K', 'n') + filler.repeat(9));
    await w.scan();
    const first = (id: string): unknown[] => {
        const found = w.published[0].records.find((one) => one.id === id);
        return [found?.truncated, found?.title];
    };
    check('shown while truncated', first('s'), [true, 'K']);
    check('shown while truncated, the name in the middle, J first', first('m'), [true, 'K']);
    check('shown while truncated, the name in the middle alone', first('n'), [true, 'K']);
    const reading = (): boolean => ['s', 'm', 'n'].some((id) => w.record(id)?.truncated !== false);
    for (let at = 0; at < 80 && reading(); at += 1) {
        await new Promise((done) => setTimeout(done, 100));
        await w.scan();
    }
    check('shown once whole', [reading(), w.shown('s'), w.shown('m'), w.shown('n')], [false, 'K', 'K', 'K']);
});

await scene('14d a running session whose file ends mid-line', async (w) => {
    const was = `${w.plant('s', both('K', 's'))}{"type":"assis`;
    w.write(w.path('s'), was);
    const pid = w.process();
    w.register('s', pid, 'K', 'user');
    await w.scan();
    check('answer', await w.rename('s', 'N'), '200 ["title"] []');
    check('nothing appended', w.text('s'), was);
    await w.scan();
    check('shown', w.shown('s'), 'N');
    await w.end(pid);
    await w.scan();
    await w.scan();
    check('appended once ended', w.text('s'), `${was}\n${both('N', 's')}`);
    check('held', w.held('s'), { title: 'N' });
});

await scene('14e a session outside the payload', async (w) => {
    w.plant('seen');
    await w.scan();
    const was = w.plant('s');
    check('in the payload', w.record('s'), null);
    check('answer', await w.rename('s', 'N'), '200 ["title"] []');
    check('file', w.text('s'), was + both('N', 's'));
    check('a path for an id', await w.rename('../-w/s', 'X'), '200 ["title"] []');
    check('file after', w.text('s'), was + both('N', 's'));
    await w.scan();
    check('shown', [w.shown('s'), w.held('s')], ['N', { title: 'N' }]);
});

await scene('14f a name that starts with the usage prefix', async (w) => {
    const was = w.plant('closed', both('K', 'closed'));
    w.plant('s', both('K', 's'));
    const pid = w.process();
    w.register('s', pid, 'K', 'user');
    await w.scan();
    await w.rename('closed', 'oculus-usage-x');
    await w.rename('s', 'oculus-usage-x');
    await w.scan();
    await w.scan();
    check('file', w.text('closed'), was);
    check('shown', [w.shown('closed'), w.shown('s')], ['oculus-usage-x', 'oculus-usage-x']);
    check('hook', await w.hook('s'), '200 {}');
});

await scene('14g another writer already wrote the lines', async (w) => {
    w.plant('s', both('K', 's'));
    const pid = w.process();
    w.register('s', pid, 'K', 'user');
    await w.scan();
    await w.rename('s', 'N');
    w.append(w.path('s'), both('K', 's'));
    await w.scan();
    w.append(w.path('s'), both('N', 's'));
    const was = w.text('s');
    await w.end(pid);
    await w.scan();
    await w.scan();
    check('nothing appended', w.text('s') === was, true);
    check('held', w.held('s'), { title: 'N' });
});

await scene('15 the hook past the rate limit', async (w) => {
    w.plant('s');
    w.register('s', w.process(), 'auto one', 'auto');
    await w.scan();
    await w.rename('s', 'N');
    (w.hooks as { limiter: RateLimiter }).limiter = new RateLimiter(1);
    const first = await w.hook('s');
    const second = await w.hook('s');
    check('answers', [first, second.slice(0, 3)], [answers('N'), '429']);
    await new Promise((done) => setTimeout(done, 1100));
    check('the next message', await w.hook('s'), answers('N'));
});

await scene('16 a Codex session, and a session whose transcript is gone', async (w) => {
    const id = '0199f000-0000-7000-8000-000000000001';
    const day = join(w.codex, '2026', '12', '22');
    mkdirSync(w.guard(day), { recursive: true });
    const rollout = join(day, `rollout-2026-12-22T10-00-00-${id}.jsonl`);
    const now = new Date().toISOString();
    const text = [
        { timestamp: now, type: 'session_meta', payload: { id, cwd: '/w' } },
        { timestamp: now, type: 'event_msg', payload: { type: 'user_message', message: 'codex prompt' } }
    ].map((one) => `${JSON.stringify(one)}\n`).join('');
    writeFileSync(w.guard(rollout), text);
    w.plant('gone');
    await w.scan();
    check('codex answer', await w.rename(id, 'N'), '200 ["title"] []');
    check('codex held', w.held(id), { title: 'N' });
    rmSync(w.guard(w.path('gone')));
    check('gone answer', await w.rename('gone', 'N'), '200 ["title"] []');
    check('gone file', existsSync(w.path('gone')), false);
    check('gone held', w.held('gone')?.title, 'N');
    await w.scan();
    check('codex shown', w.shown(id), 'N');
    check('codex held after', w.held(id), { title: 'N' });
    check('gone file after', existsSync(w.path('gone')), false);
    check('gone held after', w.held('gone')?.title, 'N');
});

await scene('17 a record outside the accounts, and a link leading out', async (w) => {
    const out = join(w.dir, 'elsewhere');
    mkdirSync(w.guard(out));
    const line = `${JSON.stringify({ type: 'user', timestamp: new Date().toISOString(), cwd: '/w', message: { role: 'user', content: 'p' } })}\n`;
    writeFileSync(w.guard(join(out, 'far.jsonl')), line);
    writeFileSync(w.guard(join(out, 'link.jsonl')), line);
    symlinkSync(join(out, 'link.jsonl'), w.guard(w.path('link')));
    w.plant('s');
    await w.scan();
    const seen = w.record('s');
    const names = (w.target as unknown as { names: () => { record: (id: string) => unknown } }).names;
    (w.target as unknown as { names: unknown }).names = () => ({
        ...names(),
        record: (id: string) => (id === 'far' ? { ...seen, id, path: join(out, 'far.jsonl') } : names().record(id))
    });
    check('answers', [await w.rename('far', 'N'), await w.rename('link', 'N')], ['200 ["title"] []', '200 ["title"] []']);
    await w.scan();
    await w.scan();
    const { readFileSync } = await import('node:fs');
    check('files', ['far', 'link'].map((one) => readFileSync(join(out, `${one}.jsonl`), 'utf8') === line), [true, true]);
    check('link shown', w.shown('link'), 'N');
    mkdirSync(w.guard(join(out, 'folder')));
    writeFileSync(w.guard(join(out, 'folder', 'in.jsonl')), line);
    symlinkSync(join(out, 'folder'), w.guard(join(w.projects, 'linked')));
    await w.rename('in', 'N');
    check('through a linked folder', readFileSync(join(out, 'folder', 'in.jsonl'), 'utf8') === line, true);
});

await scene('18 the hook of an unknown session, of none, of no JSON', async (w) => {
    w.plant('s');
    await w.scan();
    said.length = 0;
    const before = w.published.length;
    check('unknown', await w.hook('nobody'), '200 {}');
    check('no session_id', await w.hook(undefined), '200 {}');
    const { handleHookRequest } = await import('../../src/lib/server/root/hooks.ts');
    const answer = await handleHookRequest(new Request('http://127.0.0.1:1/api/hook', { method: 'POST', body: 'SECRET {' }), w.hooks);
    check('no JSON', `${answer.status} ${await answer.text()}`, '200 {"ok":true}');
    check('stderr holds the prompt', said.some((one) => one.includes('SECRET')), false);
    check('stderr lines', said.length, 1);
    check('published', w.published.length - before, 0);
    check('Stop', await w.hook('s', { hook_event_name: 'Stop', prompt: undefined }), '200 {"ok":true}');
});

await scene('19 two renames at once', async (w) => {
    w.plant('s', both('K', 's'));
    w.register('s', w.process(), 'K', 'user');
    await w.scan();
    await Promise.all([w.rename('s', 'one'), w.rename('s', 'two')]);
    const last = w.log()[0]?.after;
    await w.scan();
    check('shown is the last written', [w.shown('s'), await w.hook('s')], [last, answers(String(last))]);
    check('waits', w.held('s')?.replaces !== undefined, true);
    let torn = 0;
    for (const line of w.text('s').trimEnd().split('\n')) {
        try {
            JSON.parse(line);
        } catch {
            torn += 1;
        }
    }
    check('torn lines', torn, 0);
});

await scene('20 sessions.json that does not read', async (w) => {
    const was = w.plant('s', both('K', 's'));
    w.write(w.overrides, '{"sessions": ');
    await w.scan();
    check('shown', w.shown('s'), 'K');
    check('answer', await w.rename('s', 'N'), `200 [] [{"field":"title","reason":"sessions.json is not JSON: ${w.overrides}"}]`);
    check('file', w.text('s'), was);
    check('recorded', w.log().length, 0);
});

await scene('21 sessions.json that takes no write while a wait ends', async (w) => {
    w.plant('s', both('N', 's'));
    w.write(w.overrides, JSON.stringify({ sessions: { s: { title: 'N', replaces: ['K'] } } }));
    chmodSync(w.guard(w.overrides), 0o444);
    await w.scan();
    check('published', w.shown('s'), 'N');
    check('left as it is', w.held('s'), { title: 'N', replaces: ['K'] });
});

await scene('22 branched in Claude', async (w) => {
    w.plant('s', both('K (Branch)', 's'));
    await w.scan();
    check('shown', w.shown('s'), 'K (Branch)');
});

await scene('23 a transcript that takes no write', async (w) => {
    const was = w.plant('s', both('K', 's'));
    await w.scan();
    chmodSync(w.guard(w.path('s')), 0o444);
    check('answer', await w.rename('s', 'N'), '200 ["title"] []');
    await w.scan();
    check('kept and waiting', [w.shown('s'), w.held('s'), w.text('s') === was], ['N', { title: 'N', replaces: ['K'] }, true]);
    check('cleared', await w.rename('s', ''), '200 ["title"] []');
    await w.scan();
    check('shown cleared', w.shown('s'), OWN);
    chmodSync(w.guard(w.path('s')), 0o644);
    await w.scan();
    await w.scan();
    check('passed on once it can be', [w.text('s').slice(was.length), w.held('s')], [both('', 's'), undefined]);
});

for (const [source, name] of [
    ['derived', 'names2-52'],
    ['auto', OWN]
]) {
    await scene(`24 running, no name on either side, registry name ${source}, cleared`, async (w) => {
        const was = w.plant('s');
        const pid = w.process();
        w.register('s', pid, name, source);
        await w.scan();
        check('answer', await w.rename('s', ''), '200 [] []');
        check('nothing written', [w.held('s'), w.text('s') === was, w.log().length], [undefined, true, 0]);
        check('hook', await w.hook('s'), '200 {}');
        w.append(w.path('s'), `${JSON.stringify({ type: 'ai-title', aiTitle: 'Newer title', sessionId: 's' })}\n`);
        w.register('s', pid, 'Newer title', 'auto');
        await w.scan();
        check('a later automatic title', w.shown('s'), 'Newer title');
    });
}

await scene('24b running, its Oculus name still waits, cleared', async (w) => {
    const was = w.plant('s');
    const pid = w.process();
    w.register('s', pid, 'auto one', 'auto');
    await w.scan();
    await w.rename('s', 'N');
    check('answer', await w.rename('s', ''), '200 ["title"] []');
    check('held', w.held('s'), { title: OWN, replaces: ['N'] });
    check('file', w.text('s'), was + both('N', 's') + both(OWN, 's'));
    check('recorded', w.log()[0]?.before, 'N');
    check('hook', await w.hook('s'), answers(OWN));
});

await scene('24c a cleared name that waits, the session running, cleared again', async (w) => {
    const was = w.plant('s', both('K', 's'));
    w.write(w.overrides, JSON.stringify({ sessions: { s: { replaces: ['K'] } } }));
    w.register('s', w.process(), 'K', 'user');
    await w.scan();
    check('shown', w.shown('s'), OWN);
    check('answer', await w.rename('s', ''), '200 [] []');
    check('nothing written', [w.held('s'), w.text('s') === was, w.log().length], [{ replaces: ['K'] }, true, 0]);
    check('hook', await w.hook('s'), answers(OWN));
});

await scene('25 a name given in Claude between the scan and the settle', async (w) => {
    w.plant('ended', both('K', 'ended'));
    w.plant('running', both('K', 'running'));
    const pid = w.process();
    w.register('running', pid, 'K', 'user');
    chmodSync(w.guard(w.path('ended')), 0o444);
    await w.scan();
    await w.rename('ended', 'N');
    await w.rename('running', 'N');
    await w.scan();
    check('both wait', [w.held('ended'), w.held('running')], [{ title: 'N', replaces: ['K'] }, { title: 'N', replaces: ['K'] }]);
    chmodSync(w.guard(w.path('ended')), 0o644);
    w.between = () => {
        w.append(w.path('ended'), both('M', 'ended'));
        w.append(w.path('running'), both('M', 'running'));
        w.register('running', pid, 'M', 'user');
    };
    await w.scan();
    check('each wait ended', [w.held('ended')?.replaces, w.held('running')?.replaces], [undefined, undefined]);
    check('nothing appended', [w.text('ended').endsWith(both('M', 'ended')), w.text('running').endsWith(both('M', 'running'))], [true, true]);
    await w.scan();
    check('shown', [w.shown('ended'), w.shown('running')], ['M', 'M']);
});

await scene('26 a file replaced by a shorter one between the scan and the settle', async (w) => {
    const long = `${JSON.stringify({ type: 'progress', data: 'x'.repeat(5000) })}\n`;
    for (const id of ['cut', 'other']) {
        w.plant(id, long + both('K', id));
        chmodSync(w.guard(w.path(id)), 0o444);
    }
    await w.scan();
    for (const id of ['cut', 'other']) await w.rename(id, 'N');
    await w.scan();
    const inodes = (): number[] => ['cut', 'other'].map((id) => statSync(w.path(id)).ino);
    const was = inodes();
    w.between = () => {
        chmodSync(w.guard(w.path('cut')), 0o644);
        w.plant('cut', both('M', 'cut'));
        rmSync(w.guard(w.path('other')));
        w.write(join(w.projects, '-w', 'other.new'), w.plant('cut2', both('M', 'other')));
        rmSync(w.guard(w.path('cut2')));
        renameSync(w.guard(join(w.projects, '-w', 'other.new')), w.guard(w.path('other')));
    };
    await w.scan();
    check('the same file cut, and another file', inodes().map((one, at) => one === was[at]), [true, false]);
    check('each wait ended', [w.held('cut')?.replaces, w.held('other')?.replaces], [undefined, undefined]);
    await w.scan();
    check('shown', [w.shown('cut'), w.shown('other')], ['M', 'M']);
});

await scene('27 a server just started, its first scan not answered', async (w) => {
    const was = w.plant('s', both('K', 's'));
    w.register('s', w.process(), 'K', 'user');
    w.write(w.overrides, JSON.stringify({ sessions: { s: { title: 'N', replaces: ['K'] } } }));
    check('no payload', w.payload(), undefined);
    check('hook', await w.hook('s'), answers('N'));
    check('answer', await w.rename('s', 'P'), '200 ["title"] []');
    check('file', w.text('s'), was + both('P', 's'));
    check('held', w.held('s'), { title: 'P', replaces: ['K', 'N'] });
    check('undone', await w.undo(), '200 ["title"]');
    check('held after the undo', w.held('s'), { title: 'N', replaces: ['K', 'P'] });
});

await scene('28 a name line of a file still being read, whole only at a later scan', async (w) => {
    const filler = `${JSON.stringify({ type: 'progress', data: 'x'.repeat(1024 * 1024) })}\n`;
    const line = both('K', 's');
    w.plant('s', both('J', 's') + filler.repeat(20) + line.slice(0, 20));
    const scan = createScanner();
    const ended = new AbortController();
    const ask = {
        stores: [w.projects],
        registries: [w.registry],
        overridesPath: w.overrides,
        cachePath: join(w.dir, 'state', 'other-cache.json'),
        projectFolders: []
    };
    const shown = (): unknown[] => scan(ask, ended.signal).records.map((one) => [one.truncated, one.title]);
    check('first answer', shown(), [[true, 'J']]);
    w.append(w.path('s'), line.slice(20));
    check('the line whole', shown(), [[true, 'K']]);
    w.append(w.path('s'), filler + both('L', 's') + filler);
    check('another after it', shown(), [[true, 'L']]);
    ended.abort();
});

console.log(`${good} ok, ${bad} not`);
if (said.length > 0) console.log(`stderr lines: ${said.map((one) => one.slice(0, 200)).join('\n')}`);
void real;
void readdirSync;
```

Its last output. Each `file` check compares the whole text of a transcript and prints it cut at 300 characters; those lines are given here by their first word alone, and the accented letter by its name.

```
01 closed, no given name, renamed to N
  ok answer: 200 ["title"] []
  ok file
  ok shown: N
  ok held after the scan: {"title":"N"}
02 the same without a final newline
  ok file
  ok shown: N
03 running with K, renamed to N
  ok shown first: K
  ok shown: N
  ok held: {"title":"N","replaces":["K"]}
  ok hook: 200 {"hookSpecificOutput":{"hookEventName":"UserPromptSubmit","sessionTitle":"N"}}
  ok shown after K again: N
  ok hook again: 200 {"hookSpecificOutput":{"hookEventName":"UserPromptSubmit","sessionTitle":"N"}}
  ok hook once Claude has it: 200 {}
  ok shown last: N
  ok held last: {"title":"N"}
04 running with an auto name that changes
  ok shown first: Auto title
  ok shown: N
  ok held: {"title":"N","replaces":[]}
  ok hook: 200 {"hookSpecificOutput":{"hookEventName":"UserPromptSubmit","sessionTitle":"N"}}
05 renamed to N, then to M in Claude before its next message
  ok shown: M
  ok hook: 200 {}
  ok waits: undefined
06 N taken, M given in Claude, then N again in Oculus
  ok shown: M
  ok answer: 200 ["title"] []
  ok shown after: N
  ok hook: 200 {"hookSpecificOutput":{"hookEventName":"UserPromptSubmit","sessionTitle":"N"}}
  ok recorded: 2
07 N waiting, the session ends with K written last
  ok file
  ok shown: N
  ok held: {"title":"N"}
08a cleared, closed
  ok answer: 200 ["title"] []
  ok file
  ok shown: Auto title
  ok held: undefined
08b cleared, running
  ok answer: 200 ["title"] []
  ok shown: Auto title
  ok held: {"title":"Auto title","replaces":["K"]}
  ok hook: 200 {"hookSpecificOutput":{"hookEventName":"UserPromptSubmit","sessionTitle":"Auto title"}}
  ok undone: 200 ["title"]
  ok shown after the undo: K
08c an undo passes the old name on
  ok undone: 200 ["title"]
  ok shown: N
  ok hook: 200 {"hookSpecificOutput":{"hookEventName":"UserPromptSubmit","sessionTitle":"N"}}
08d an undo of the first rename
  ok given before: K
  ok given undone: 200 ["title"]
  ok none before: null
  ok none undone: 200 ["title"]
  ok given: K
  ok given file: true
  ok none: Auto title
  ok none file: true
08e an undo after Claude was given another name
  ok undone: 409 "moved"
09 a name of quotes, a backslash, an accent and a closing tag
  ok hook: 200 {"hookSpecificOutput":{"hookEventName":"UserPromptSubmit","sessionTitle":"a \"b\" 'c' \\ <e with acute> </script>"}}
  ok lines: ["a \"b\" 'c' \\ <e with acute> </script>","a \"b\" 'c' \\ <e with acute> </script>"]
  ok shown: ["a \"b\" 'c' \\ <e with acute> </script>","a \"b\" 'c' \\ <e with acute> </script>"]
10 Claude has K, Oculus none, cleared
  ok shown first: ["K","K"]
  ok answers: ["200 [\"title\"] []","200 [\"title\"] []"]
  ok shown: ["Auto title","Auto title"]
  ok closed file: true
  ok hook: 200 {"hookSpecificOutput":{"hookEventName":"UserPromptSubmit","sessionTitle":"Auto title"}}
11 K, renamed to N, a message sent, renamed to P before the next scan
  ok hook: 200 {"hookSpecificOutput":{"hookEventName":"UserPromptSubmit","sessionTitle":"N"}}
  ok shown: P
  ok held: {"title":"P","replaces":["N"]}
  ok hook after: 200 {"hookSpecificOutput":{"hookEventName":"UserPromptSubmit","sessionTitle":"P"}}
12 /rename M, then a message before the next scan, N waiting
  ok hook: 200 {}
13 opened on appended lines, the registry name N with auto
  ok shown: N
  ok held: {"title":"N"}
  ok hook: 200 {}
14a a registry entry with no nameSource
  ok shown: ["K","Auto title"]
14b a registry file that does not read in one scan
  ok waits: {"title":"N","replaces":["K"]}
  ok shown: N
  ok waits with no file: {"title":"N","replaces":["K"]}
  ok nothing appended: true
  ok waits after: {"title":"N","replaces":["K"]}
  ok hook: 200 {"hookSpecificOutput":{"hookEventName":"UserPromptSubmit","sessionTitle":"N"}}
14c a truncated record
  ok truncated at first: true
  ok shown while truncated: N
  ok nothing appended, still waits: [18875323,["K"]]
  ok renamed while truncated: 200 ["title"] []
  ok nothing appended by the rename: 18875323
  ok waits: {"title":"P","replaces":["K","N"]}
  ok whole: false
  ok appended once: [1,{"title":"P"}]
  ok shown: P
14c2 a truncated record with nothing waiting
  ok shown while truncated: [true,"K"]
  ok shown while truncated, the name in the middle, J first: [true,"K"]
  ok shown while truncated, the name in the middle alone: [true,"K"]
  ok shown once whole: [false,"K","K","K"]
14d a running session whose file ends mid-line
  ok answer: 200 ["title"] []
  ok nothing appended (file)
  ok shown: N
  ok appended once ended (file)
  ok held: {"title":"N"}
14e a session outside the payload
  ok in the payload: null
  ok answer: 200 ["title"] []
  ok file
  ok a path for an id: 200 ["title"] []
  ok file after
  ok shown: ["N",{"title":"N"}]
14f a name that starts with the usage prefix
  ok file
  ok shown: ["oculus-usage-x","oculus-usage-x"]
  ok hook: 200 {}
14g another writer already wrote the lines
  ok nothing appended: true
  ok held: {"title":"N"}
15 the hook past the rate limit
  ok answers: ["200 {\"hookSpecificOutput\":{\"hookEventName\":\"UserPromptSubmit\",\"sessionTitle\":\"N\"}}","429"]
  ok the next message: 200 {"hookSpecificOutput":{"hookEventName":"UserPromptSubmit","sessionTitle":"N"}}
16 a Codex session, and a session whose transcript is gone
  ok codex answer: 200 ["title"] []
  ok codex held: {"title":"N"}
  ok gone answer: 200 ["title"] []
  ok gone file: false
  ok gone held: N
  ok codex shown: N
  ok codex held after: {"title":"N"}
  ok gone file after: false
  ok gone held after: N
17 a record outside the accounts, and a link leading out
  ok answers: ["200 [\"title\"] []","200 [\"title\"] []"]
  ok files: [true,true]
  ok link shown: N
  ok through a linked folder: true
18 the hook of an unknown session, of none, of no JSON
  ok unknown: 200 {}
  ok no session_id: 200 {}
  ok no JSON: 200 {"ok":true}
  ok stderr holds the prompt: false
  ok stderr lines: 1
  ok published: 0
  ok Stop: 200 {"ok":true}
19 two renames at once
  ok shown is the last written: ["two","200 {\"hookSpecificOutput\":{\"hookEventName\":\"UserPromptSubmit\",\"sessionTitle\":\"two\"}}"]
  ok waits: true
  ok torn lines: 0
20 sessions.json that does not read
  ok shown: K
  ok answer: 200 [] [{"field":"title","reason":"sessions.json is not JSON: <the world's folder>/state/sessions.json"}]
  ok file
  ok recorded: 0
21 sessions.json that takes no write while a wait ends
  ok published: N
  ok left as it is: {"title":"N","replaces":["K"]}
22 branched in Claude
  ok shown: K (Branch)
23 a transcript that takes no write
  ok answer: 200 ["title"] []
  ok kept and waiting: ["N",{"title":"N","replaces":["K"]},true]
  ok cleared: 200 ["title"] []
  ok shown cleared: Auto title
  ok passed on once it can be: ["{\"type\":\"custom-title\",\"customTitle\":\"\",\"sessionId\":\"s\"}\n{\"type\":\"agent-name\",\"agentName\":\"\",\"sessionId\":\"s\"}\n",null]
24 running, no name on either side, registry name derived, cleared
  ok answer: 200 [] []
  ok nothing written: [null,true,0]
  ok hook: 200 {}
  ok a later automatic title: Newer title
24 running, no name on either side, registry name auto, cleared
  ok answer: 200 [] []
  ok nothing written: [null,true,0]
  ok hook: 200 {}
  ok a later automatic title: Newer title
24b running, its Oculus name still waits, cleared
  ok answer: 200 ["title"] []
  ok held: {"title":"Auto title","replaces":["N"]}
  ok file
  ok recorded: N
  ok hook: 200 {"hookSpecificOutput":{"hookEventName":"UserPromptSubmit","sessionTitle":"Auto title"}}
24c a cleared name that waits, the session running, cleared again
  ok shown: Auto title
  ok answer: 200 [] []
  ok nothing written: [{"replaces":["K"]},true,0]
  ok hook: 200 {"hookSpecificOutput":{"hookEventName":"UserPromptSubmit","sessionTitle":"Auto title"}}
25 a name given in Claude between the scan and the settle
  ok both wait: [{"title":"N","replaces":["K"]},{"title":"N","replaces":["K"]}]
  ok each wait ended: [null,null]
  ok nothing appended: [true,true]
  ok shown: ["M","M"]
26 a file replaced by a shorter one between the scan and the settle
  ok the same file cut, and another file: [true,false]
  ok each wait ended: [null,null]
  ok shown: ["M","M"]
27 a server just started, its first scan not answered
  ok no payload: undefined
  ok hook: 200 {"hookSpecificOutput":{"hookEventName":"UserPromptSubmit","sessionTitle":"N"}}
  ok answer: 200 ["title"] []
  ok file
  ok held: {"title":"P","replaces":["K","N"]}
  ok undone: 200 ["title"]
  ok held after the undo: {"title":"N","replaces":["K","P"]}
28 a name line of a file still being read, whole only at a later scan
  ok first answer: [[true,"J"]]
  ok the line whole: [[true,"K"]]
  ok another after it: [[true,"L"]]
175 ok, 0 not
stderr lines: hooks: first UserPromptSubmit payload: {"hook_event_name":"UserPromptSubmit","session_id":"nobody"}
hooks: first Stop payload: {"hook_event_name":"Stop","session_id":"s"}
```

After those two, stderr held seven more lines of the first form, each with `"session_id":"s"`, and no other.

### `first-ps.ts`

```ts
import { entryOf } from '../../src/lib/server/machine/processes/table.ts';
import * as ps from '../../src/lib/server/machine/processes/ps.ts';
void ps;
const tail = 'Mon Dec 21 09:00:00 2026';
for (const state of ['Ss', 'S+', 'R', 'U', 'Z', 'Z+', 'ZN']) {
    const command = state.startsWith('Z') ? '<defunct>' : 'claude --resume y';
    console.log(state, JSON.stringify(entryOf(` 12 1 axel 0.0 1024 ${tail} ${command}`)), '| with a stat column:', JSON.stringify(entryOf(` 12 1 axel ${state} 0.0 1024 ${tail} ${command}`)));
}
```

### `process-cases.ts`

```ts
// Every process case of the brief: an input line and the words shown.
import { readFileSync } from 'node:fs';
import { programOf } from '../../src/lib/data/helpers/run/program.ts';
import { entryOf } from '../../src/lib/server/machine/processes/table.ts';
import { readProcesses } from '../../src/lib/server/machine/processes/read.ts';
import { shortCommand } from '../../src/lib/state/system/machine/processes/command.ts';
import { parse } from 'yaml';

// The one rune of the words module holds the glyph mode, which no case reads.
Object.assign(globalThis, { $state: (value: unknown) => value });
const { commandWords, readRows } = await import(
    '../../src/lib/state/system/machine/processes/processes.ts'
);
const { setCatalog } = await import('../../src/lib/state/shared/words/text.ts');
let good = 0;
let bad = 0;
const check = (what: string, found: unknown, wanted: unknown): void => {
    const same = JSON.stringify(found) === JSON.stringify(wanted);
    if (same) good += 1;
    else bad += 1;
    console.log(`${same ? 'ok' : 'NO'} ${what}\n     ${JSON.stringify(found)}`);
    if (!same) console.log(`     wanted ${JSON.stringify(wanted)}`);
};

const FRONT =
    '/bin/zsh -c source /Users/x/.claude/shell-snapshots/snapshot-zsh-1-gq.sh 2>/dev/null || true && setopt NO_EXTENDED_GLOB 2>/dev/null || true && eval ';
const shell = (text: string, input = ' < /dev/null'): string =>
    `${FRONT}'${text}'${input} && pwd -P >| /tmp/claude-1a2b-cwd`;
const Q = `'"'"'`;
const WATCH =
    '/bin/sh -c exec 3<&0; "$@" & watcher=$!; (read -r _ <&3; kill 0) & stopper=$!; wait $watcher; kill $stopper sh ';

const lines: [string, string, string][] = [
    ['shell form', shell(`ssh -o ConnectTimeout=20 utwente ${Q}bash a.sh a${Q}`), "ssh -o ConnectTimeout=20 utwente 'bash a.sh a'"],
    ['shell form, no input', shell(`ssh -o ConnectTimeout=20 utwente ${Q}bash a.sh a${Q}`, ''), "ssh -o ConnectTimeout=20 utwente 'bash a.sh a'"],
    ['shell form holding the wrapping words', shell(`a && eval ${Q}b${Q} && pwd -P >| c`), "a && eval 'b' && pwd -P >| c"],
    ['shell form holding a newline and a tab', shell('cd /a\\012\\011ls'), 'cd /a  ls'],
    ['shell form cut off', `${FRONT}'ssh -o Conn`, `${FRONT}'ssh -o Conn`.replace('/bin/', '')],
    ["a reader's own source", '/bin/zsh -c source x.sh', 'zsh -c source x.sh'],
    [
        'sh form around git',
        `${WATCH}/opt/homebrew/bin/git -c a.b=c -c core.alternateRefsCommand=f() { git --git-dir="$1" for-each-ref --format='%(objectname)'; }; f -c d.e= --literal-pathspecs -c core.askPass= fsmonitor--daemon run`,
        'git fsmonitor--daemon run'
    ],
    ['git -C', 'git -C /a/b status', 'git -C /a/b status'],
    ['git commit -c', '/usr/bin/git commit -m use -c x=y now', 'git commit -m use -c x=y now'],
    ['login shell', '-zsh', '-zsh'],
    ['bare', 'claude', 'claude'],
    ['caffeinate', 'caffeinate -i -t 300', 'caffeinate -i -t 300'],
    ['ssh title', 'ssh: /Users/x/.ssh/cm-host:22 [mux]', 'ssh: /Users/x/.ssh/cm-host:22 [mux]'],
    ['sh script', '/bin/sh /a/b.sh', 'sh /a/b.sh'],
    ['a folder with a space', '/Library/Application Support/JAMF/Remote Assist/x /console', '/Library/Application Support/JAMF/Remote Assist/x /console'],
    ['pyenv', '/Users/x/.pyenv/bin/python3 scripts/a.py', 'python3 scripts/a.py'],
    ['sh of a bundle', '/bin/sh /Applications/X.app/Contents/MacOS/Y', 'sh /Applications/X.app/Contents/MacOS/Y'],
    ['bundle with a bundle after', '/Applications/A.app/Contents/MacOS/A /b/C.app/Contents/MacOS/D', 'A /b/C.app/Contents/MacOS/D'],
    ['git value of two words', 'git -c user.name=A B commit', 'git -c user.name=A B commit'],
    ['shell form around git', shell('/opt/homebrew/bin/git -c a=b status'), '/opt/homebrew/bin/git -c a=b status'],
    ['ssh-agent', '/usr/bin/ssh-agent -l', 'ssh-agent -l'],
    ['Chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome --type=x', 'Google Chrome --type=x'],
    ['node', '/Users/x/.nvm/versions/node/v24.21.0/bin/node cmd2.mjs', 'node cmd2.mjs'],
    ['Jamf', '/Library/Application Support/JAMF/Jamf.app/Contents/MacOS/JamfAgent.app/Contents/MacOS/JamfAgent start', 'JamfAgent start'],
    ['Helper', '/Users/x/Applications/oculus.app/Contents/Frameworks/Oculus Helper.app/Contents/MacOS/Oculus Helper --type=gpu-process', 'Oculus Helper --type=gpu-process'],
    ['git options kept and dropped', '/usr/bin/git --no-pager --git-dir=/q -C /a -c x.y=z --no-optional-locks log -p', 'git --git-dir=/q -C /a log -p'],
    ['git value ahead of another option', 'git -c x.y=z --git-dir=/q --no-pager log', 'git -c x.y=z --git-dir=/q --no-pager log'],
    ['git only set up', 'git -c a.b=c', 'git -c a.b=c'],
    ['git value that cannot be told', 'git -c a.b=c commit -m x -c d.e=f', 'git -c a.b=c commit -m x -c d.e=f'],
    ['git version', 'git -c a.b=c --version', 'git --version'],
    ['a relative path into a bundle', '/usr/libexec/PlistBuddy build/My.app/Contents/Info.plist', '/usr/libexec/PlistBuddy build/My.app/Contents/Info.plist'],
    ['a relative bundle', '/usr/libexec/PlistBuddy My.app/Contents/Info.plist', '/usr/libexec/PlistBuddy My.app/Contents/Info.plist'],
    ['a relative path after an option', '/usr/libexec/PlistBuddy -c Print build/My.app/Contents/Info.plist', 'PlistBuddy -c Print build/My.app/Contents/Info.plist'],
    [
        'a bundle, a relative path into another',
        '/Applications/Visual Studio Code.app/Contents/MacOS/Electron dist/My.app/Contents/Resources/app',
        'Electron dist/My.app/Contents/Resources/app'
    ],
    ['a bundle, a relative bundle without a program', '/Applications/A.app/Contents/MacOS/A C.app/Contents/Info.plist', 'A C.app/Contents/Info.plist'],
    ['a bundle, a setting with a path', '/Applications/A.app/Contents/MacOS/A file=/b/C.app/Contents/x', 'A file=/b/C.app/Contents/x'],
    [
        'JamfDaemon',
        '/Library/Application Support/JAMF/Jamf.app/Contents/MacOS/JamfDaemon.app/Contents/MacOS/JamfDaemon',
        'JamfDaemon'
    ],
    [
        'a helper nested in Chrome',
        '/Applications/Google Chrome.app/Contents/Frameworks/Google Chrome Framework.framework/Versions/143.0.7499.170/Helpers/Google Chrome Helper (Renderer).app/Contents/MacOS/Google Chrome Helper (Renderer) --type=renderer --lang=en-GB',
        'Google Chrome Helper (Renderer) --type=renderer --lang=en-GB'
    ],
    [
        "a program of Chrome's framework",
        '/Applications/Google Chrome.app/Contents/Frameworks/Google Chrome Framework.framework/Versions/143.0.7499.170/Helpers/chrome_crashpad_handler --monitor-self',
        'chrome_crashpad_handler --monitor-self'
    ],
    [
        'a helper nested in Visual Studio Code',
        '/Applications/Visual Studio Code.app/Contents/Frameworks/Code Helper (Plugin).app/Contents/MacOS/Code Helper (Plugin) --type=utility',
        'Code Helper (Plugin) --type=utility'
    ],
    ['a framework', '/System/Library/PrivateFrameworks/SkyLight.framework/Resources/WindowServer -daemon', 'WindowServer -daemon'],
    [
        'a service in a framework',
        '/System/Library/Frameworks/Metal.framework/Versions/A/XPCServices/MTLCompilerService.xpc/Contents/MacOS/MTLCompilerService',
        'MTLCompilerService'
    ],
    [
        'a program outside the MacOS folder of its bundle',
        '/System/Library/CoreServices/Siri.app/Contents/Resources/siriknowledged start',
        'siriknowledged start'
    ],
    [
        'the same in a bundle in a framework',
        '/System/Library/Frameworks/A.framework/Versions/A/Resources/B.app/Contents/Resources/c start',
        'c start'
    ],
    [
        'the same in a bundle whose name holds one space',
        '/System/Library/CoreServices/Software Update.app/Contents/Resources/suhelperd',
        '/System/Library/CoreServices/Software Update.app/Contents/Resources/suhelperd'
    ],
    [
        'the same in one whose name holds two',
        '/Applications/Visual Studio Code.app/Contents/Resources/app/tool start',
        '/Applications/Visual Studio Code.app/Contents/Resources/app/tool start'
    ],
    ['a path outside a bundle and one word ahead of a relative path', '/usr/libexec/tool set build/x', 'tool set build/x']
];
for (const [what, line, wanted] of lines) check(what, shortCommand(line), wanted);

const names: [string, string][] = [
    ['/Users/x/.local/bin/claude --resume y', 'claude'],
    [shell('ls'), 'zsh'],
    [`${WATCH}/usr/bin/git status`, 'sh'],
    ['-zsh', 'zsh'],
    ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome --type=x', 'Google Chrome'],
    ['/sbin/launchd', 'launchd'],
    ['/Library/Application Support/JAMF/Remote Assist/x /console', '/Library/Application Support/JAMF/Remote Assist/x'],
    ['/usr/libexec/PlistBuddy build/My.app/Contents/Info.plist', '/usr/libexec/PlistBuddy build/My.app/Contents/Info.plist'],
    ['/Applications/A.app/Contents/MacOS/A file=/b/C.app/Contents/x', 'A'],
    ['/System/Library/PrivateFrameworks/SkyLight.framework/Resources/WindowServer -daemon', 'WindowServer'],
    ['ssh: /Users/x/.ssh/cm-host:22 [mux]', 'ssh']
];
for (const [line, wanted] of names) check(`name of ${line.slice(0, 40)}`, programOf(line).name, wanted);

const tail = 'Mon Dec 21 09:00:00 2026';
for (const state of ['Ss', 'S+', 'R', 'U', 'Z', 'Z+', 'ZN']) {
    const command = state.startsWith('Z') ? '<defunct>' : 'claude --resume y';
    check(`ps line ${state}`, entryOf(` 12 1 axel ${state} 0.5 1024 ${tail} ${command}`), {
        pid: 12,
        ppid: 1,
        user: 'axel',
        ended: state.startsWith('Z'),
        started: new Date(2026, 11, 21, 9).toISOString(),
        cpu: 0.5,
        memory: 1024 * 1024,
        command
    });
}

const catalog = parse(readFileSync('config/text/views/system/machine/processes.yml', 'utf8')) as {
    text: Record<string, Record<string, string>>;
};
setCatalog(
    Object.fromEntries(
        Object.entries(catalog.text.processes).map(([key, value]) => [`processes.${key}`, value])
    )
);
const table = [
    entryOf(` 97800 1 a S+ 0.0 10 ${tail} /Users/x/.local/bin/claude --resume y`),
    entryOf(` 32079 97800 a Z 0.0 0 ${tail} <defunct>`),
    entryOf(` 32080 555 a Z 0.0 0 ${tail} <defunct>`)
].flatMap((one) => one ?? []);
const read = await readProcesses(
    {
        table: () => Promise.resolve(table),
        panes: () => Promise.resolve([{ pid: 97800, terminal: 't', usage: false }, { pid: 32080, terminal: 't', usage: false }] as never),
        folders: () => Promise.resolve(new Map()),
        projects: () => [],
        shells: () => new Set(['zsh'])
    },
    []
);
check(
    'the rows of an ended process',
    readRows(JSON.parse(JSON.stringify(read.rows))).map((row) => [row.pid, commandWords(row)]),
    [
        [32079, 'Ended, waiting for claude (PID 97800) to collect its result'],
        [32080, 'Ended, its result not collected yet'],
        [97800, 'claude --resume y']
    ]
);
console.log(`${good} ok, ${bad} not`);
```

Its last output, the words found under each case's name:

```
ok shell form
     "ssh -o ConnectTimeout=20 utwente 'bash a.sh a'"
ok shell form, no input
     "ssh -o ConnectTimeout=20 utwente 'bash a.sh a'"
ok shell form holding the wrapping words
     "a && eval 'b' && pwd -P >| c"
ok shell form holding a newline and a tab
     "cd /a  ls"
ok shell form cut off
     "zsh -c source /Users/x/.claude/shell-snapshots/snapshot-zsh-1-gq.sh 2>/dev/null || true && setopt NO_EXTENDED_GLOB 2>/dev/null || true && eval 'ssh -o Conn"
ok a reader's own source
     "zsh -c source x.sh"
ok sh form around git
     "git fsmonitor--daemon run"
ok git -C
     "git -C /a/b status"
ok git commit -c
     "git commit -m use -c x=y now"
ok login shell
     "-zsh"
ok bare
     "claude"
ok caffeinate
     "caffeinate -i -t 300"
ok ssh title
     "ssh: /Users/x/.ssh/cm-host:22 [mux]"
ok sh script
     "sh /a/b.sh"
ok a folder with a space
     "/Library/Application Support/JAMF/Remote Assist/x /console"
ok pyenv
     "python3 scripts/a.py"
ok sh of a bundle
     "sh /Applications/X.app/Contents/MacOS/Y"
ok bundle with a bundle after
     "A /b/C.app/Contents/MacOS/D"
ok git value of two words
     "git -c user.name=A B commit"
ok shell form around git
     "/opt/homebrew/bin/git -c a=b status"
ok ssh-agent
     "ssh-agent -l"
ok Chrome
     "Google Chrome --type=x"
ok node
     "node cmd2.mjs"
ok Jamf
     "JamfAgent start"
ok Helper
     "Oculus Helper --type=gpu-process"
ok git options kept and dropped
     "git --git-dir=/q -C /a log -p"
ok git value ahead of another option
     "git -c x.y=z --git-dir=/q --no-pager log"
ok git only set up
     "git -c a.b=c"
ok git value that cannot be told
     "git -c a.b=c commit -m x -c d.e=f"
ok git version
     "git --version"
ok a relative path into a bundle
     "/usr/libexec/PlistBuddy build/My.app/Contents/Info.plist"
ok a relative bundle
     "/usr/libexec/PlistBuddy My.app/Contents/Info.plist"
ok a relative path after an option
     "PlistBuddy -c Print build/My.app/Contents/Info.plist"
ok a bundle, a relative path into another
     "Electron dist/My.app/Contents/Resources/app"
ok a bundle, a relative bundle without a program
     "A C.app/Contents/Info.plist"
ok a bundle, a setting with a path
     "A file=/b/C.app/Contents/x"
ok JamfDaemon
     "JamfDaemon"
ok a helper nested in Chrome
     "Google Chrome Helper (Renderer) --type=renderer --lang=en-GB"
ok a program of Chrome's framework
     "chrome_crashpad_handler --monitor-self"
ok a helper nested in Visual Studio Code
     "Code Helper (Plugin) --type=utility"
ok a framework
     "WindowServer -daemon"
ok a service in a framework
     "MTLCompilerService"
ok a program outside the MacOS folder of its bundle
     "siriknowledged start"
ok the same in a bundle in a framework
     "c start"
ok the same in a bundle whose name holds one space
     "/System/Library/CoreServices/Software Update.app/Contents/Resources/suhelperd"
ok the same in one whose name holds two
     "/Applications/Visual Studio Code.app/Contents/Resources/app/tool start"
ok a path outside a bundle and one word ahead of a relative path
     "tool set build/x"
ok name of /Users/x/.local/bin/claude --resume y
     "claude"
ok name of /bin/zsh -c source /Users/x/.claude/shel
     "zsh"
ok name of /bin/sh -c exec 3<&0; "$@" & watcher=$!;
     "sh"
ok name of -zsh
     "zsh"
ok name of /Applications/Google Chrome.app/Contents
     "Google Chrome"
ok name of /sbin/launchd
     "launchd"
ok name of /Library/Application Support/JAMF/Remote
     "/Library/Application Support/JAMF/Remote Assist/x"
ok name of /usr/libexec/PlistBuddy build/My.app/Con
     "/usr/libexec/PlistBuddy build/My.app/Contents/Info.plist"
ok name of /Applications/A.app/Contents/MacOS/A fil
     "A"
ok name of /System/Library/PrivateFrameworks/SkyLig
     "WindowServer"
ok name of ssh: /Users/x/.ssh/cm-host:22 [mux]
     "ssh"
ok ps line Ss, S+, R, U
     {"pid":12,"ppid":1,"user":"axel","ended":false,"started":"2026-12-21T08:00:00.000Z","cpu":0.5,"memory":1048576,"command":"claude --resume y"}
ok ps line Z, Z+, ZN
     {"pid":12,"ppid":1,"user":"axel","ended":true,"started":"2026-12-21T08:00:00.000Z","cpu":0.5,"memory":1048576,"command":"<defunct>"}
ok the rows of an ended process
     [[32079,"Ended, waiting for claude (PID 97800) to collect its result"],[32080,"Ended, its result not collected yet"],[97800,"claude --resume y"]]
66 ok, 0 not
```

The seven `ps line` answers are given in two lines here, since four and three of them are equal.

### `live-ps.ts`

Read this machine's process list and wrote nothing; its first line of output is in section 6.

```ts
// This machine's process list, each command beside the words it is drawn with.
import { spawnSync } from 'node:child_process';
import { shortCommand } from '../../src/lib/state/system/machine/processes/command.ts';
import { programOf } from '../../src/lib/data/helpers/run/program.ts';
import { readTable } from '../../src/lib/server/machine/processes/ps.ts';

const table = await readTable();
const total = spawnSync('ps', ['-axww', '-o', 'pid='], { encoding: 'utf8' }).stdout.trim();
console.log(`${table.length} rows read, ${total.split('\n').length} listed, ${table.filter((one) => one.ended).length} ended`);
const seen = new Set<string>();
for (const { command } of table) {
    const shown = shortCommand(command);
    const key = shown.slice(0, 60);
    if (seen.has(key)) continue;
    seen.add(key);
    console.log(`${command.slice(0, 110)}\n    => [${programOf(command).name}] ${shown.slice(0, 110)}`);
}
```

### `ps-words.ts`

Run over one saved list, `ps -axww -o command= > $S/ps.txt`, on the tree as the round found it and after the round's last change; the lines that differ are in section "Round 1", item 4. Its first line of output was `572 lines, 466 different` both times.

```ts
// Every line of a saved process list (`ps -axww -o command= > ps.txt`), each once, with the name of
// its program and the words it is drawn with. Run over one saved list before and after a change.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { shortCommand } from '../../src/lib/state/system/machine/processes/command.ts';
import { programOf } from '../../src/lib/data/helpers/run/program.ts';

const lines = readFileSync(join(import.meta.dirname, 'ps.txt'), 'utf8').split('\n');
const seen = new Set(lines.filter((line) => line !== ''));
console.log(`${lines.length - 1} lines, ${seen.size} different`);
for (const line of seen) {
    console.log(`${line}\n    => [${programOf(line).name}] ${shortCommand(line)}`);
}
```

### `time-names.ts`

What a waiting name costs the server's thread. Its output on the tree as the round found it and on the tree now is in section "Round 1", item 2.

```ts
// What a waiting name costs the server's one thread, through the real watcher and the real hook
// endpoint: the bytes this thread reads of the transcript and the longest time it answers nothing,
// over scans of a file that grows. The bytes are those of `readSync` on this thread; the scan's
// worker is another thread, whose reads are not among them. Argument: the megabytes of a file.
import fs from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';

let read = 0;
const readSync = fs.readSync;
fs.readSync = ((...args: Parameters<typeof readSync>) => {
    const got = readSync(...args);
    read += got;
    return got;
}) as typeof readSync;
syncBuiltinESMExports();
const { both, World } = await import('./world.ts');

console.error = () => undefined;
const size = Number(process.argv[2] ?? '270') * 1e6;
const line = `${JSON.stringify({ type: 'progress', data: 'x'.repeat(4000) })}\n`;
const block = line.repeat(2560);
const scans = 20;

for (const [what, front] of [
    ['no name line', ''],
    ['the name line at the start', both('K', 's')]
]) {
    const w = new World();
    try {
        w.plant('s', front);
        for (let at = 0; at < size; at += block.length) w.append(w.path('s'), block);
        const pid = w.process();
        w.register('s', pid, front === '' ? 'auto one' : 'K', front === '' ? 'auto' : 'user');
        w.write(
            w.overrides,
            JSON.stringify({ sessions: { s: { title: 'N', replaces: front === '' ? [] : ['K'] } } })
        );
        console.log(`${what}, ${fs.statSync(w.path('s')).size} bytes`);

        /** Run `act` and say what this thread read and the longest it stood still. */
        const cost = async (label: string, act: () => Promise<unknown>): Promise<void> => {
            const from = read;
            let last = performance.now();
            let worst = 0;
            const beat = (): void => {
                const now = performance.now();
                worst = Math.max(worst, now - last);
                last = now;
            };
            const clock = setInterval(beat, 1);
            const said = await act();
            beat();
            clearInterval(clock);
            const bytes = String(read - from).padStart(12);
            console.log(`  ${label.padEnd(44)} ${bytes} bytes, ${worst.toFixed(1)} ms ${String(said ?? '')}`);
        };

        await cost('a hook ahead of the first scan', () => w.hook('s'));
        const started = performance.now();
        await w.scan();
        const first = performance.now() - started;
        console.log(`  the first scan answered after ${first.toFixed(0)} ms, truncated ${String(w.record('s')?.truncated)}`);
        for (let at = 0; at < 200 && w.record('s')?.truncated !== false; at += 1) {
            await new Promise((done) => setTimeout(done, 100));
            await w.scan();
        }
        await cost(`${scans} scans, a line of 4 kB between each two`, async () => {
            for (let at = 0; at < scans; at += 1) {
                w.append(w.path('s'), line);
                await w.scan();
            }
        });
        await cost('a hook', () => w.hook('s'));
        await cost('a rename to P', () => w.rename('s', 'P'));
        await w.scan();
        await cost('an undo of it', () => w.undo());
        console.log(`  held ${JSON.stringify(w.held('s'))}, shown ${w.shown('s')}`);
    } finally {
        w.close();
    }
}
```

### `time-scan.ts`

What the search for a given name costs the scan of a file that waits for the background pass. Its output is in section "Round 1", item 3.

```ts
// What the search for a given name costs the scan while a long transcript waits for the background
// pass, and what a rename costs when no name waits. The scanner of the worker is run in this thread
// so its reads are counted; nothing is awaited between its answers, so the pass has not run yet.
import fs from 'node:fs';
import { join } from 'node:path';
import { syncBuiltinESMExports } from 'node:module';

let read = 0;
const readSync = fs.readSync;
fs.readSync = ((...args: Parameters<typeof readSync>) => {
    const got = readSync(...args);
    read += got;
    return got;
}) as typeof readSync;
syncBuiltinESMExports();
const { both, World } = await import('./world.ts');
const { createScanner } = await import('../../src/lib/server/sessions/stores/changes.ts');

console.error = () => undefined;
const line = `${JSON.stringify({ type: 'progress', data: 'x'.repeat(4000) })}\n`;
const block = line.repeat(2560);

function timed(label: string, act: () => unknown): void {
    const from = read;
    const at = performance.now();
    const said = act();
    const ms = (performance.now() - at).toFixed(1);
    console.log(`  ${label.padEnd(40)} ${String(read - from).padStart(10)} bytes, ${ms} ms ${JSON.stringify(said)}`);
}

const w = new World();
try {
    w.plant('s', both('K', 's'));
    for (let at = 0; at < 270e6; at += block.length) w.append(w.path('s'), block);
    console.log(`${fs.statSync(w.path('s')).size} bytes, the name line at the start`);
    const scan = createScanner();
    const ended = new AbortController();
    const ask = {
        stores: [w.projects],
        registries: [w.registry],
        overridesPath: w.overrides,
        cachePath: join(w.dir, 'state', 'cache.json'),
        projectFolders: []
    };
    const answer = (): unknown => scan(ask, ended.signal).records.map((one) => [one.truncated, one.title]);
    timed('the first scan', answer);
    for (let at = 0; at < 3; at += 1) {
        w.append(w.path('s'), line);
        timed('a scan while the file waits', answer);
    }
    const from = read;
    const said = await w.rename('s', 'N');
    console.log(`  a rename to N, no name waiting so far: ${read - from} bytes, ${said}`);
    timed('a scan after it', answer);
    w.append(w.path('s'), both('L', 's') + line);
    timed('a scan after a name given in Claude', answer);
    ended.abort();
} finally {
    w.close();
}
```
