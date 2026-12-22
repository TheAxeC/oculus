# Step O236, refuted

Four findings, each run on fixtures:
- Clearing the name field of a running session that has no name fixes its automatic title as a given name (Spec 1).
- The name of a `truncated` record is not found when it lies outside the two pieces read (Spec 2).
- A path argument into a bundle replaces the program that runs (Spec 3).
- While a name waits, each scan searches the transcript on the server's one thread (Behaviour 1).

There is also one gap in the report's quoted evidence (Proof 1).

## Verification

All from the worktree's root. `git status --short | wc -l` printed 51 both before and after my runs.

1. `npm run diagrams`: not run, it writes into the worktree. The ten changed files in `docs/diagrams/` match the ones the report names (`diff -rq` against the base copy). Their content was not regenerated.
2. vitest over the brief's list, plus `changes.test.ts` and `changes-long.test.ts`, `--maxWorkers=4`:
   - ` Test Files  2 failed | 45 passed (47)`
   - `      Tests  2 failed | 545 passed (547)`
   - Both failures are `Error: Test timed out in 5000ms.`, in `tests/checks/source/catalog-file-keys.test.ts` and `tests/checks/source/history.test.ts`.
   - Those two alone with `--testTimeout 180000 --hookTimeout 180000`: ` Test Files  2 passed (2)`, `      Tests  7 passed (7)`.
3. prettier over the changed files: `All matched files use Prettier code style!`
4. eslint: no output, exit 0.
5. Type check: I ran `svelte-check --tsconfig ./tsconfig.json` without the `svelte-kit sync` in front of it, since sync writes. `COMPLETED 4979 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`
6. ASCII gate over the changed files: nothing printed.
7. `sh utils/unused-exports.sh | wc -l`: `323`.
8. `grep -rn --exclude=local.yml "UserPromptSubmit\|custom-title" src config README.md`: hits only in `names/`, `fold.ts`, `record.ts`, `stores/transcripts.ts`, `root/hooks.ts`, `state/sessions/hooks.ts` and the hook route, as the report says.

The report's programs, rebuilt from its section 11 in my scratch folder with HOME and TMPDIR there:
- `names-cases.ts`: `140 ok, 0 not`
- `process-cases.ts`: `46 ok, 0 not`
- `live-ps.ts`: `544 rows read, 544 listed, 3 ended`. I read the first 400 lines of its output and found no wrong line. The findings below come from lines of my own.

My own programs are `mine.ts`, `mine2.ts` and `mine3.ts` in `/private/tmp/claude-502/s/403018600655/scratchpad/O236-review/`. They use the report's `world.ts`.

## Verdicts, items

| Item | Verdict |
|---|---|
| 1 What Claude calls a session | holds |
| 2 A name reaches Claude | holds |
| 3 Which name is shown | holds; its cost is Behaviour 1 |
| 4 A session that ends while its name waits | holds |
| 5 A cleared name | violated: Spec 1 |
| 6 The append | violated in its `truncated` sentence: Spec 2. The rest holds: no create or truncate flag, one write, real path inside a store, no link, mid-line running file left alone |
| 7 The hook | holds |
| 8 The hooks block | holds; the help words equal the brief's |
| 9 What says otherwise | holds for the places the item names; one new head comment is false, Standards 1 |
| 10 A process that has ended | holds; the parent's name comes from the function of Spec 3 |
| 11 The command shown | violated: Spec 3 |
| 12 One line per process | holds by reading; the look settles it |
| 13 A press opens the full command | holds by reading; the look settles it. Enter and Space reach the button, and the row's own handler ignores presses that come from it |

## Verdicts, cases

Session names:

| Case | Verdict |
|---|---|
| Closed, no given name, renamed | met |
| Without a final newline | met |
| Running with `K`, renamed to `N` | met |
| `auto` name that changes | met |
| `N`, then `M` in Claude before the next message | met |
| `N` taken, `M` in Claude, `N` again | met |
| Ends with `K` written last | met |
| Cleared closed and running; the undos | met as listed; the clear with no name to clear is Spec 1 |
| Quotes, backslash, accent, `</script>` | met |
| Claude has `K`, Oculus none, cleared | met |
| Renamed to `P` before the next scan | met |
| `/rename M`, then a message | met |
| Opened on appended lines, `auto` | met |
| The group from no `nameSource` to another writer | partial: the `truncated` record, Spec 2; the others met |
| Hook past the rate limit | met: 429 by run; that `curl -f` then prints nothing is by reading |
| Codex; transcript gone | met |
| Outside the accounts; a link leading out | met |
| Unknown session, no `session_id`, no JSON | met |
| Two renames at once | met |
| `sessions.json` that does not read | met |

Processes:

| Case | Verdict |
|---|---|
| Shell form, its variants, cut off, a reader's own `source` | met |
| `sh -c exec 3<&0` around `git` | met |
| `git -C`; `git commit -m use -c x=y now` | met |
| `-zsh`, `claude`, `caffeinate`, the `ssh:` title, `/bin/sh /a/b.sh` | met |
| JAMF path, `python3`, the bundle lines, `git -c user.name=A B commit`, shell form around `git` | met |
| `Z` row with and without its parent | met |
| `ps` line in each of the seven states | met |

## Spec

1. **Clearing the name field of a running session that has no name fixes its automatic title as a given name.** `src/lib/server/sessions/names/session-names.ts:178`
   ```ts
   const wanted = asked === '' && session.running ? ownName(session) : asked;
   ```
   - What is wrong: item 5 passes the record's own title on in place of a name that is cleared, and "this holds too when only Claude had a name". When neither side has a name there is nothing to clear. The code does not check for that.
   - Scenario: a running session shows its automatic title. The reader opens Rename, empties the field and presses Enter. `titleToWrite` (`title-field.ts:45`) sends `''`.
   - Result (`mine.ts` A), registry name `names2-52`, source `derived`:
     - The answer is `200 ["title"]`.
     - `sessions.json` holds `{"title":"Auto title","replaces":[]}`.
     - Both lines with `Auto title` are appended to the user's transcript.
     - History gets a record with `before: null`, `after: "Auto title"`.
     - The hook then renames the session.
   - Later effect (A2): when Claude gives the session a newer automatic title, the old one stays shown.
   - Compare: the same act on a closed session changes nothing (A3: `200 [] []`). At the base, `setOverride` skipped an empty title when none was held.

2. **A `truncated` record's given name is not read from the file's end when it lies further back than the last piece.** `src/lib/server/sessions/stores/transcripts.ts:344-345`, `:514`, `:626-629`
   ```ts
   given: tail.customTitle,
   earlier: head.customTitle,
   ...
   const given = folded.given ?? (name.replaces === null ? folded.earlier : null);
   ```
   - What is wrong: item 6 says "its given name is read from the file's end". The code reads the last 8 MB (`PIECE_BYTES`) and then falls back to the name at the file's start, which may be an older one.
   - Scenario: a transcript with `J` in its first piece, `K` in the middle and more than 8 MB after it. It is shown as `J`. One with `K` in the middle alone is shown under its automatic title. `mine.ts` F prints `[ [ 'n', true, 'Auto title' ], [ 'm', true, 'J' ] ]`.
   - The name flips to `K` at the scan after the background pass has folded the file. The landing discards the transcript cache (the report's section 2), so every long transcript with such a name can go through this once.
   - The report discloses this as judgment call 1. It is still a narrower mechanism than the item names. Its own case 14c2 takes the wrong name `J` as the wanted result.

3. **A path argument into a bundle replaces the program.** `src/lib/data/helpers/run/program.ts:19-26`, `:51`
   ```ts
   const BUNDLE = /^\/(?:.*\/)?([^/]+)\.(?:app|framework|xpc|appex|bundle|plugin)\/(?:[^ ]*\/)?(?=[^ /])/;
   const at = line.search(/ [/-]/);
   ```
   - What is wrong: the path is cut only at the first argument starting with `-` or `/`. A relative argument, or `key=/path`, stays part of "the program's path", and the last bundle in it wins.
   - Results (`mine.ts`, `mine2.ts`):
     - `/usr/libexec/PlistBuddy build/My.app/Contents/Info.plist` is shown as `Info.plist`.
     - `/Applications/Visual Studio Code.app/Contents/MacOS/Electron dist/My.app/Contents/Resources/app` is shown as `app`.
     - `/Applications/A.app/Contents/MacOS/A file=/b/C.app/Contents/x` is shown as `x`.
   - The brief's rules give the first line as it is (its next word holds a `/`), and cut the second at the last folder "before the program's name", which gives `Electron dist/...`.
   - `programOf` also names the parent of an ended process, so such a parent would read "waiting for Info.plist (PID ...)".
   - Judgment call 11 says "An argument that is a path into a second bundle is left alone." That is true only for an absolute path standing alone.

## Proof

1. **Judgment call 1 rests on two programs the report does not quote.** Section 11 ends: "Two more programs in the same folder, `time-back.ts` and `time-huge.ts`, only timed the search of judgment call 1".
   - `spec.md` asks for the source and output of a case-run program in the report.
   - The narrower reading in Spec 2 is justified by their "114 to 120 ms" and by a timeout of `scan-thread.test.ts` that no quoted run shows.
   - My own timing is of the same order: 86 to 98 ms for 278,553,928 bytes. The timeout is not reproducible from the report.

## Standards

1. **A head comment the code makes false.** `src/lib/data/helpers/run/program.ts:3-6`: "a path with a space in it ends where the line itself can tell ... A path whose end cannot be told is left whole." For the lines of Spec 3 the end cannot be told, and the path is cut inside an argument.

## Behaviour

1. **While a name waits, every scan searches the transcript on the server's one thread, for as long as the wait lasts.** `src/lib/server/sessions/names/session-names.ts:122` and `:247-263`, called from `src/lib/server/root/watch/sessions.ts:302`
   ```ts
   claude: claudeName(live, path === null ? null : lastGivenName(path))
   ```
   - What is wrong: `settle` runs in `answered`, on the main thread, after each scan. For each waiting name it searches back from the file's end to the last `custom-title` line. In a running session with no given name in Claude, that line is the one Oculus appended at the rename, and it moves further from the end with everything the session writes. If nothing was appended because the file ended mid-line, and it holds no such line, the whole file is searched each time.
   - Measured with `NameWaits.settle` on one waiting name (`mine.ts` B):

     | Transcript | Each scan | Each hook request |
     |---|---|---|
     | 103 MB | 31 to 37 ms | 31 ms |
     | 279 MB | 86 to 98 ms | 91 ms |
     | 805 MB | 244 to 444 ms | 244 ms |

   - Through the real watcher at 270 MB (`mine2.ts`): the longest main-thread gap is 87 ms with a name waiting and 6 ms with none.
   - Scenario: the third hook is not in the settings file, or the reader sends no message. A session renamed in Oculus works on for days. A working session causes about one scan a second (`MAX_WAIT`), so the server stops for that time each second, once per waiting name. Requests, terminals and pages wait. The landing's copy writes the existing names as waiting, four of them of running sessions by the brief.
   - A name with the usage prefix waits without end by design (judgment call 5), so its search never stops.
   - The report found this same search too slow for the scan's worker thread (judgment call 1). It says that "the end of a wait" searches the whole file. It does not say that this happens at every scan, or on the main thread, and it is missing from "Limits I know of".

2. **The visible change of Spec 1 is not stated.** Section 7 has a row for "a running session whose name is cleared". It has none for one with no name, where the automatic title becomes fixed, a History record appears and the transcript gets two lines.

## Declined to judge

- Whether the diagrams match the source: regenerating them writes into the worktree.
- The look of the Processes rows: the ellipsis inside the button, the opened row's width, the muted row, focus and pointer. By reading I found no defect. No page was started.
- What Claude Code itself does with the lines, the hook's answer or `/clear`. On a fixture where one process moves on to another session (`mine3.ts` I), the session it left keeps its wait, with `K` last in its file, until that process exits. That follows the brief's own definition of "ended". Whether `/clear` causes it is not verified.
- The copy of the names already given, and the third hook in `~/.claude/settings.json`: both are the orchestrator's at landing.
- `agents/guarded.md:129` still names `src/lib/server/sessions/overrides.ts`. The ledger is the orchestrator's, and the report says so.

Reviewer usage: a344762e0c4cf892f, claude-opus-5-6, 286827 tokens, 37 tool uses, 8.9 minutes.

## Repair round 1, refuted

Every case the round names passes. The five rulings are built as written. Eight findings follow, none of them a failed case. Two matter most:
- Spec 1: the new path rule cuts `/Applications/Adobe Creative Cloud/...` in the middle of a folder. The tree before the round showed those lines right.
- Spec 2: the parent of an ended process can now be named by its folder and arguments.

### Verification

Run from the worktree root. `git status --short | wc -l` printed 54 in every count I took, the last one after all my runs.

1. `npm run diagrams`: not run, it writes into the worktree. By reading: `diff -rq` against the base copy gives the ten files the report names, and `writes.dot` holds `names/session-names.ts` and `names/overrides.ts`.
2. vitest, the brief's list plus `changes.test.ts` and `changes-long.test.ts`, `--maxWorkers=4`:
   - ` Test Files  6 failed | 41 passed (47)`
   - `      Tests  9 failed | 538 passed (547)`
   - All nine errors are `Error: Test timed out in 5000ms.`, in `catalog-file-keys`, `history`, `boundaries`, `config-save`, `deck-folders` and `website-watch`.
   - Those six files alone with `--testTimeout 180000 --hookTimeout 180000`: ` Test Files  6 passed (6)`, `      Tests  49 passed (49)`.
   - `scan-thread.test.ts` alone at its own 5 s limit: `      Tests  13 passed (13)`. It is unchanged.
3. prettier over 44 changed files: `All matched files use Prettier code style!`
4. eslint: no output, exit 0.
5. `svelte-check --tsconfig ./tsconfig.json`, without the `svelte-kit sync` of `npm run check`, which writes: `COMPLETED 4979 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`
6. ASCII gate over the changed files and the report: nothing printed.
7. `sh utils/unused-exports.sh | wc -l`: `323`
8. The two greps of the report's section 8: the same files and the same two lines as it says.

The report's programs, rebuilt from its section 11 with HOME and TMPDIR in my scratch folder. `first-ps.ts`, which is for the unchanged tree, was not rerun.
- `names-cases.ts`: `175 ok, 0 not`
- `process-cases.ts`: `66 ok, 0 not`
- `live-ps.ts`: `526 rows read, 527 listed, 3 ended`
- `ps-words.ts`, before and after: `528 lines, 415 different`. The same five lines show other words, and the same two more change the program's name alone.
- `time-names.ts`: 20 scans read `0 bytes` on the server's thread, a hook `0 bytes`, a rename `1 bytes`, on both 278 MB files. A hook ahead of the first scan read 278,622,772 bytes in 133.2 ms, and 278,688,676 bytes in 123.1 ms.
- `time-scan.ts`: the byte counts equal the report's in every row.

My own programs are `mine.ts`, `mine2.ts`, `paths.ts` and `paths2.ts` in `/private/tmp/claude-502/s/403018600655/scratchpad/O236-review-1/`.

### Rulings of the round

| Ruling | Verdict |
|---|---|
| 1 Clearing a name where there is none | Closed. Cases 24, 24b and 24c rerun. One state where a shown name is taken for none: Behaviour 1 |
| 2 What a scan has read is not read again | Closed for every scan asked after the rename. One gap, a scan already under way: Behaviour 2 |
| 3 The given name of a file still being read | Closed. `earlier` is gone. In my run C the name was right at each answer (`K`, cleared, `L`, `Q`), including a line cut in two and a file that grew past a piece. It did not flip when the pass ended |
| 4 Where a program's path ends | Every case the round names holds, and `Info.plist` is gone for `.app`. The rule brings one new wrong result (Spec 1) and leaves one old one (Spec 3) |
| 5 The report | Judgment calls 1 and 11 and section 11 are done. Two sentences are false: Proof 1 |

**The five lines that now show their whole path.** The rules do ask for that result:
- `suhelperd`, `softwareupdated`, `mbuseragent` and `chrome-native-host` stand outside `Contents/MacOS`, so they go by the brief's rule. Their next word holds a `/`, so they are shown as they are.
- `PAH_Extension` has `Input Methods`, a folder with a space, ahead of its first bundle.

**Whole-file reads left on the server's thread.** The ruling allows these: the first rename of a session with no name waiting, and a hook or a write ahead of the first scan's answer. The largest transcript on this machine is 5,484 MB (`find ... -exec stat -f %z`, sizes only). If it holds no name line near its end, such a read would hold the server for about 2 s. That is my estimate from the 278 MB timings, not a measurement.

### Verdicts

| Item | Verdict |
|---|---|
| 1 What Claude calls a session | holds |
| 2 A name reaches Claude | violated in one state: Behaviour 1 |
| 3 Which name is shown | holds |
| 4 A session that ends while its name waits | holds; see Behaviour 3 for a file rewritten in place |
| 5 A cleared name | holds; see Behaviour 1 |
| 6 The append | holds, its `truncated` sentence included |
| 7 The hook | holds |
| 8 The hooks block | holds |
| 9 What says otherwise | holds for the places it names; two head comments are false, Standards 1 |
| 10 A process that has ended | violated for a parent whose path does not read: Spec 2 |
| 11 The command shown | violated: Spec 1 |
| 12 One line per process | holds by reading; the look settles it |
| 13 A press opens the full command | holds by reading; the look settles it |

Cases of the brief:
- **Session names:** all met, but for one. The group from no `nameSource` to another writer is partial: a registry file that does not read in one scan, Behaviour 1. Its `truncated` record is now met. That `curl -f` prints nothing at a 429 is by reading.
- **Processes:** all met.

Cases of the round:
- **Item 1:** `derived`, `auto`, and a waiting name cleared: met.
- **Item 2:** many scans on both 270 MB files, the hook on them, a name given between scan and settle, a shorter file, a server just started: met.
- **Item 3:** both review cases, 14c2, and `scan-thread.test.ts` unchanged: met.
- **Item 4:** every line named, and the before and after of `ps`: met.

### Findings

**Spec**

1. **A folder with two or more spaces ahead of a bundle is cut in its middle.** `src/lib/data/helpers/run/program.ts:24`, `:101`
   ```ts
   const SPACED = new RegExp(String.raw`^/(?:[^ /]*/)*[^ /]* [^/]*\.(?:${KINDS})/`);
   ...
   if (word.endsWith('/') || next.slice(1).includes('/') || SPACED.test(path)) {
   ```
   - What is wrong: `bundled` gives up at a spaced folder ahead of the first bundle. `SPACED` then protects the path only when that spaced folder is itself the bundle. With two spaces the next word holds no `/`, so the folder is cut at the first space. The brief says a path whose folder holds a space "is shown as it is", and the ruling says "shown as it is where that rule says so".
   - Results (`paths.ts`, `paths2.ts`), each right before the round:

     | Line | Before | After | Parent's name after |
     |---|---|---|---|
     | `/Applications/Utilities/Adobe Creative Cloud/ACC/Creative Cloud.app/Contents/MacOS/Creative Cloud --showwindow=false` | `Creative Cloud --showwindow=false` | `Adobe Creative Cloud/ACC/Creative Cloud.app/Contents/MacOS/Creative Cloud --showwindow=false` | `Adobe` |
     | `/Applications/Adobe Acrobat DC/Adobe Acrobat.app/Contents/MacOS/AdobeAcrobat` | `AdobeAcrobat` | `Adobe Acrobat DC/Adobe Acrobat.app/Contents/MacOS/AdobeAcrobat` | `Adobe` |
     | `/Applications/Adobe Photoshop 2025/Adobe Photoshop 2025.app/Contents/MacOS/Adobe Photoshop 2025 --x` | `Adobe Photoshop 2025 --x` | `Adobe Photoshop 2025/Adobe Photoshop 2025.app/...` | `Adobe` |

   - Outside a bundle the same cut stood before the round: `/Library/My Big Folder/x --y` gives `My Big Folder/x --y`, name `My`.

2. **The parent of an ended process is named by its folder and its arguments.** `src/lib/data/helpers/run/program.ts:102`, used at `src/lib/server/machine/processes/read.ts:118`
   ```ts
   return found(0, path);
   ```
   - What is wrong: item 10 asks for "the parent's program name alone, without folder or arguments". The round's ruling 4 speaks of the words shown and does not change that. Before the round this place gave the last segment.
   - Scenario, the parent `/Library/Application Support/JAMF/Remote Assist/jamfRemoteAssistConnector /console`, a line of this machine. Its name was `jamfRemoteAssistConnector`. The row would now read "Ended, waiting for /Library/Application Support/JAMF/Remote Assist/jamfRemoteAssistConnector (PID ...) to collect its result".
   - Under Claude's `chrome-native-host` the name also holds the argument `chrome-extension://fcoeoabgfenejglbffodgkkbkcdhcgfn/`.
   - The report states this as its own choice (judgment call 11).

3. **A relative argument that is itself a bundle can still replace the program.** `src/lib/data/helpers/run/program.ts`, `bundled`
   ```ts
   if (kind === 'framework') bundle = { start: at, name };
   else if (path.startsWith(PROGRAMS, at)) bundle = { start: at + PROGRAMS.length, name };
   ```
   - What is wrong: the folder `PlistBuddy My.framework` is read as a bundle's own folder with a space in it. A framework needs no `Contents/MacOS`, so it always counts.
   - Results (`paths.ts`), the same before the round:
     - `/usr/libexec/PlistBuddy My.framework/Resources/Info.plist` gives `Info.plist`, name `Info.plist`.
     - `/Applications/A.app/Contents/MacOS/A My.framework/Resources/Info.plist` gives `Info.plist`.
     - `/Applications/A.app/Contents/MacOS/A My.app/Contents/MacOS/D` gives `D`.
   - The ruled rules give this result by their letter, so the gap is in the rules. It is the fault of the first review's Spec 3, closed for `.app` arguments without a program in them and open for these.

**Proof**

1. **Two sentences of the report do not hold.**
   - Section 6, limits: "Each happens once, at the act; the next scan carries the session." With a scan under way at the rename there are three whole reads: the rename, that scan's settle, and a hook after it (Behaviour 2).
   - Judgment call 17: "A line with a folder that holds a space, outside a bundle, stays whole". `/Library/My Big Folder/x --y` does not.

**Standards**

1. **Two head comments and one sentence of a third are false.**
   - `src/lib/server/sessions/stores/transcripts.ts:12`: "No file holds up a scan's answer." The first answer over a file with no cache entry now waits for a search of all of it. `time-scan.ts` counts 287,013,263 bytes for the first scan and 16,785,276 for the next. The search is ruled; the comment, and the report's visible-changes row "from the first list on", do not say that the first list waits for it. This machine holds 33 transcripts over 8 MB, 8.6 GB together, and the landing discards the cache.
   - `src/lib/server/sessions/names/session-names.ts:15`: "what the last scan read of it is not read again". That is true only of a session whose name already waits. A first rename reads again all that the scan had folded: 278,700,767 bytes in `time-scan.ts`.
   - `src/lib/data/helpers/run/program.ts:7`: "A path whose end cannot be told is left whole". False for the lines of Spec 1.

**Behaviour**

1. **A rename is lost, and a clear does nothing, while the session's registry file does not read, when the name stands in the registry alone.** `src/lib/server/sessions/names/session-names.ts:133`, `:200`
   ```ts
   const live = entry ?? (running ? { name: seen?.registryName ?? '', nameSource: 'auto' } : null);
   ...
   if (asked === '' && shown === null) return setOverride(id, fields, into.overrides);
   ```
   - What is wrong: the stand-in entry says `auto`, so a name the last scan read as given (`user`) counts as none. It is then missing from `replaces`.
   - Scenario (`mine2.ts` E2): a running session shown as `K`, `nameSource: user`, with no `custom-title` line. Its registry file is unreadable at the write and reads again after it.
     - Renamed to `N`: `200 ["title"]`, entry `{"title":"N","replaces":[]}`, hook `200 {}`. After the next scan `K` is shown and the wait is over, so `N` never reaches Claude.
     - Cleared: `200 [] []`, and `K` stays shown. This refusal is the round's new line.
   - With `K` in the transcript as well, both work. The lost rename stands in the round's snapshot too, by reading. How often Claude holds a `user` name with no `custom-title` line is not verified.

2. **A scan under way at a rename makes the settle after it search the whole transcript on the server's thread.** `src/lib/server/root/watch/sessions.ts:310-311`, `src/lib/server/sessions/stores/transcripts.ts:528`
   ```ts
   names.take(answer.names);
   waits.settle(payload.records, before?.records ?? []);
   ```
   - What is wrong: the scan read the overrides file before the rename, so its answer carries nothing for that session. `NameWaits.settle` and any hook until the next answer then start from byte 0.
   - Scenario (`mine.ts` A): a running session, a 206 MB transcript with no name line that ends mid-line, so the rename appends nothing. The rename read 206,404,307 bytes, the scan under way 206,404,306, a hook then 206,404,306, the next scan 62.
   - When the file ends in a newline, the appended lines are found at once: 1,179,809 bytes (`mine2.ts` A2). So the gap is limited to a file that took no lines.

3. **A transcript rewritten in place under the same inode, no shorter, has the Oculus name written over a name given in Claude.** `src/lib/server/sessions/names/transcript-name.ts:78`
   ```ts
   const held = known?.inode === ino && known.end <= size ? known : { end: 0, name: null };
   ```
   - What is wrong: the ruling names another inode or a shorter file as the only signs of another content, and the code follows it. Before the round each decision searched the whole file, so this result is new.
   - Scenario (`mine.ts` B): `N` waits over `K`. The session ends, and its file is overwritten in place (as `cp` over it does) with a longer one in which every name line says `M`. The next scan takes `K` from the kept read, and appends `N`: the lines read `M, M, M, N`.
   - The transcript cache trusts the same two facts (`cache.ts:465`, `usable`), so the scan's own fold is wrong in the same case. No case shows that Claude Code rewrites a transcript this way.

No finding on:
- A name line cut in two by the byte a read came to: a read's end is always a line's start.
- The write's own read: it goes on from the read that decided it, on the opened file.
- Two renames, or a rename and a settle, together: nothing is awaited between their read and their write.

### Declined to judge

- Whether the diagrams match the source: regenerating them writes into the worktree.
- The look of the Processes rows: the ellipsis inside the button, the opened row's width, the muted row, focus and pointer. No page was started.
- What Claude Code itself does with the lines or the hook's answer, and whether it ever rewrites a transcript in place.
- The copy of the names already given, the third hook in `~/.claude/settings.json`, and `agents/guarded.md:129`: all the orchestrator's.

Reviewer usage: afaa0472ecee786f3, claude-opus-5-6, 275575 tokens, 43 tool uses, 11.4 minutes

## Closed after round 1

- Spec 1, 2 and 3 (where a program's path ends): fixed at landing. `ps` gives each process's program path in its own column (`comm`), which agrees with the start of the command line of each of the 529 processes compared on this machine. The table carries it, and `program.ts` cuts the line after it, for the words drawn and for the parent's name; the reading of bundles by their folders goes. A line whose program the column does not give, as one behind Claude's own `sh`, goes by the brief's rule for a path outside a bundle.
- Proof 1: the two sentences are in the builder's report, which stays as delivered; this list holds what is true instead. The whole read of Behaviour 2 is gone, and judgment call 17's line is cut by the program's own path.
- Standards 1: fixed at landing, the three comments.
- Behaviour 1 (the registry file does not read at the write): fixed at landing in `claudeNow`: a name the last scan showed as given stands as given.
- Behaviour 2 (a scan under way at a rename): fixed at landing. A scan's answer carries its read of each Claude transcript it took, not only of those whose name waits, so the settle and a first rename go on from there too.
- Behaviour 3 (a transcript overwritten in place, no shorter): no change. The round's ruling names another inode and a shorter file as the signs of another content, the same two the transcript cache reads every session by (`cache.ts`, `usable`), and Claude Code only appends to a transcript.
