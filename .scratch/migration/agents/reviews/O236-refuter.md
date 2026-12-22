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
