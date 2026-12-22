# Step O236 brief check (on main at 8af44dfb8)

Brief check of O236, read on main at 8af44dfb8. Nothing was changed. The Claude Code behaviour facts were not rerun.

The findings that would lose a name or damage a transcript are 6.1 to 6.8. The one that blocks the build as written is 1.1.

## 1. Names

Commands: `grep -rnE --exclude=local.yml --exclude-dir=diagrams "<name>" src tests config docs README.md CLAUDE.md utils`, `git grep -n "overrides\.ts\|sessions/overrides"`, `wc -l`, `ls | wc -l`.

Importers of `overrides.ts`:
- `edit/writes.ts:55`
- `edit/writes/undo.ts:39`
- `machine/pty/start/chat.ts:14`
- `root/process/context/machine-defaults.ts:14`
- `root/watch/sessions.ts:80`
- `sessions/group.ts:32`
- `sessions/index.ts:10`
- `sessions/stores/transcripts.ts:66`
- `tests/server/sessions/overrides.test.ts:10`

Places that name its path without importing it:
- `src/lib/server/git/deposit/deposit-git.ts:184` says "as sessions/overrides.ts does". The move makes it false.
- `src/lib/server/core/json.ts:164` gives the bare name and stays true.
- `docs/diagrams/writes.dot` and `writes.svg` are generated.
- `guarded.md:129` (G31, Code line) is made false by the move. The builder may not edit it.
- `guarded.md:93` and `:130` name only the test file and stay true.

Hits outside the write list that the change breaks:
- `tests/fixtures/sessions-fixture.ts:57` builds a `SessionRecord`. A new required field fails `npm run check`.
- `src/lib/server/sessions/stores/codex.ts:472-480` builds a `LiveEntry`, with the same effect if `nameSource` is required on it.
- `tests/server/machine/terminal-whole.test.ts` (G175) feeds `entryOf` a line with no `stat`.
- `tests/server/machine/pty/agent-pane.test.ts:66` builds an `Entry`.

No hit is made false in `docs/HELP.md:543`, `:559-563`, `docs/data-map.md:218` or `docs/templates.md:967`.

Findings:
1. `src/lib/server/root/context.ts` is exactly 880 lines, so one added line breaks the size rule. `root/`, `root/process/` and `root/process/context/` each hold ten items, so no file can be added beside it. Add: "`context.ts` stands at 880 lines and gains none: the `HookTarget` it builds at lines 266-271 moves into a function of `root/hooks.ts` (234 lines), which takes the hub, the overrides path and the accounts."
2. Add to the paths: `src/lib/server/sessions/stores/codex.ts`, `src/lib/server/git/deposit/deposit-git.ts` (comment), `tests/fixtures/sessions-fixture.ts`, `tests/server/machine/terminal-whole.test.ts`, `tests/server/machine/pty/agent-pane.test.ts`.
3. Add for the orchestrator: "At landing, `guarded.md:129` gets the new path of `overrides.ts`."

## 2. The step line and the rulings

| Part | Item |
|---|---|
| Oculus name reaches Claude at once | 2, 6 |
| A name given in Claude is shown | 1, 3 |
| Names already given copied once, no code for the older form | the closing sentence of Session names (orchestrator) |
| Third hook, running session at its next message | 2, 7, 8 |
| Hook added to `~/.claude/settings.json` at landing | none |
| Status block and words, no "both accounts" | 8 |
| Defunct sentence, muted, stays listed | 10 |
| Claude's wrapping left out, unrecognised line as it is | 11 |
| Program by name, git without its settings | 11 |
| One line, wide and narrow; press opens the full command | 12, 13 |

Items 4 and 5 are not in the step line, but the first part needs them.

Findings:
1. The settings.json part has no line. Add beside the copy sentence: "The orchestrator adds the third hook to `~/.claude/settings.json` at landing."
2. "Wherever a session is named" is not met by `group.ts` alone. It lays the title on the grouped copy only, and `payload.records` keeps the record's own title. These read `records`:
   - the notifications (`notice-sources.ts:93-105`)
   - a message's sender (`transcript-routes.ts:114`)
   - an export's file name and heading (`transcript-routes.ts:279`, `:304`)

   Add to item 3: "The shown name is laid on the record in `payload.records` as well as in the tree. The record's own title is kept in a field of its own, which item 5 reads."
3. Details also renames (`DetailsBody.svelte:152-155`). In "What is on the tree" and item 2, write "from the list, from Details or from an undo".

## 3. Premises

| Premise | Result |
|---|---|
| `setOverride` 159-217, `before === wanted` | holds (159, 192) |
| `writes.ts:430-440`, `undo.ts:515-520`, `record.ts:476`, `transcripts.ts:251`, `hooks.ts:26` | hold |
| `answered` at `watch/sessions.ts:283` | line 284 |
| 931 of each name line in one transcript | 945 of each now (`grep -c`); the file grows |
| Five running sessions, three `auto`, two `user` | holds |
| Nine names in `sessions.json`, one transcript gone | holds |
| "two of them are of running sessions whose Claude name differs" | four are of running sessions, all four differ: two `user`, two `auto` |
| Three defunct processes, each under a `claude` | three; `ps` named two of the three parents, the third gave an error in my command |
| Ten items in `sessions/` and `stores/` | holds |
| `ProcessTable.svelte` 401 lines; 323 unused-export lines | hold |
| Both wrapped forms | hold against live `ps` lines |
| The base copy `O236-base` | does not exist yet, nor does the worktree |
| Claude Code runs | not rerun |

Findings:
1. Replace the sentence with: "four of them are of running sessions; two of those have a given name in Claude that differs, two an automatic one".
2. The landing copy has to write `replaces` with those names. With nothing waiting, item 3 shows Claude's given name, so two Oculus names would stop being shown. Say so in the landing sentence.

## 4. Cases and checks

Findings:
1. "An undo of the first rename clears it" is wrong for a session with a name given in Claude. `K` in Claude, renamed to `N`, then undone, appends an empty name and `K` is lost. The change record's `before` is only what `sessions.json` held. Change it to: "The change record's `before` is the name shown when it was a given one, else nothing. An undo of the first rename gives `K` back, and clears the name only where there was none."
2. Undo compares `change.after` with `sessions.json` (`undo.ts:284`, `:451`). After `N` is taken and `M` is given in Claude, the file still holds `N`, so the undo passes and overwrites `M`. Add a case: "then an undo of the rename to `N`: refused as moved". Either the end of a wait writes the Claude name as `title`, or `valueNow` answers the shown name. Name which.
3. "The first run of every case on the unchanged tree" cannot run where the function does not exist. Add: "a case whose function does not exist yet is answered by a reading".
4. Verify line 2 leaves the other tests to be found. Name them: `tests/server/machine/terminal-whole.test.ts`, `tests/server/core/reason-whole.test.ts`, `tests/server/machine/pty/agent-pane.test.ts`, `tests/server/edit/writes.test.ts`, `tests/routes/edit/undo`.

## 5. Could it pass without the goal being reached?

Findings:
1. **Item 2.** It passes with `changed: []` for a re-passed equal name, and an undo with nothing changed answers `refused`. Add: "a name passed on counts as changed and is recorded, also when `sessions.json` held it."
2. **Clearing a name that only Claude holds.** `setOverride` skips it, because `before` is undefined. Add a case: "Claude's name `K`, no name in Oculus, cleared in the list: passed on as item 5 says."
3. **Item 10, "the parent's name as its own row would name it (item 11)".** Item 11 gives `claude --resume y`, while the case wants `claude`. A parent in Claude's shell form is named nowhere. Write: "the parent's program name alone, without folder or arguments; for either of Claude's wrapped forms, `zsh` or `sh`."
4. **Item 10, "no parent in the table".** This can mean `ps`'s table or the view's rows. Write: "the table is `ps`'s whole table: `read.ts` puts the parent's command on the row." The row's new field is a wire shape, so name it.
5. **Item 11, bundle paths.** "The last folder before the program's name" does not say where the program ends. Paths with spaces outside a bundle are on this machine too: `/Library/Application Support/JAMF/Remote Assist/jamfRemoteAssistConnector /console`, `/System/Library/Image Capture/Support/icdd`. A first-word cut shows `Application Support/JAMF/...`, a wrong command. Write an anchored rule, "a line whose program path cannot be told from its arguments is shown as it is", and add as cases:
   - both lines above
   - `/bin/sh /Applications/X.app/Contents/MacOS/Y`
   - `/Applications/A.app/Contents/MacOS/A /b/C.app/Contents/MacOS/D`
6. **Item 11, git.** No rule says where a `-c` value with spaces ends. `git -c user.name=A B commit` would show `git B commit`. Write: "a value ends at the next ` -c <key>=`, at one of the named options or at ` -C `; the last value is one word; when the word after it is no git command, the line is shown as it is", and add that case.
7. **Item 11, the command inside `eval`.** It does not say whether the next points apply. Write that the command is shown whole as Claude ran it, or that they do apply, and add `eval '/opt/homebrew/bin/git -c a=b status'`.
8. **Item 13, wide pane.** The words would sit in a `RowButton`, a `<button>`, where text can be hard to select (not checked in a browser). Say which text stays selectable, and that the row's keyboard stop is one `ui/` control in the command cell.

## 6. Implied inputs

Each line gives the input, then the expected result to add.

Findings:
1. **A record that stands in for a file not read to its end** (`truncated`, from `standIn` or `fromEntry`). Its given name is old, so item 4 would append at every scan. 33 transcripts here are over 8 MiB. Expected: "A record marked `truncated` neither ends a wait nor causes an append. `takeNow` takes the given name from the tail, and the accumulator tells 'no `custom-title` line' (null) from 'an empty name'."
2. **A scan that read the file before the append and answers after it.** It appends twice. Two servers over one `~/.oculus` do the same. Expected: "Before item 4 appends, the main thread reads the last `custom-title` at the transcript's end, and appends only when that is a replaced name."
3. **Two renames of a running session.** `K` to `N`, a message is sent, then `P` before the scan. The registry then says `N`, which is neither `P` nor `K`, so `P` is dropped as "given later in Claude". Expected: "`replaces` is a list: the given name, and every name Oculus passed on since. Any of them means Claude has not taken the new one."
4. **`/rename M` in Claude, then a message within a second.** The scan has not run and the hook answers `N` over `M`. Expected: "The hook reads the session's registry entry at the request and applies item 3 to it. A rename also reads the given name there, not from the published payload."
5. **A registry file unread for one scan** (caught mid-write). The running session looks ended, its transcript says `N`, and the wait ends though Claude never took it. Expected: "A session counts as ended only when the pid of its published record no longer runs."
6. **A running session mid-write.** The file has no final newline, and item 6's leading newline splits Claude's record in two. One transcript here has a line of 2,474,677 bytes. Expected: "Nothing is appended to a running session's transcript that does not end in a newline; item 4 appends once it has ended." The gap between check and write stays, and the report states it.
7. **A session outside the published payload** (an undo of an old rename, an archived session, a server just started). Its path, tool and given name are unknown, so a later scan reads `K` as "given later" and drops the name. Expected: "Its transcript is found by its id among the accounts' stores and its given name read from it. With no transcript found, only `sessions.json` changes."
8. **A name starting with `oculus-usage-`.** Oculus now writes it as `agent-name`, and G78 then removes the session from every list. Expected: refused, or kept in Oculus alone. Name which.
9. **Two accounts sharing `projects` through links.** `~/.claude-backup/projects` and `~/.claude-work/projects` both link to `~/.claude/projects`. Expected: "The real path of the transcript lies inside the real path of a configured Claude account's `projects`; the file itself is no link."
10. **`nameSource` missing.** "Not `auto`" makes that name a given one, which could override an Oculus name. Expected: "no given name from the registry; the transcript decides."
11. **`sessions.json` unreadable, or its write failing, when a wait ends.** Expected: "the file is left as it is, the payload is still published, and nothing throws in `answered`" (G31).
12. **A liveness re-check that changes no live id.** `answered` returns early there. Expected: waits are ended before that return.
13. **Order of the two writes.** Expected: "`sessions.json` first, then the append, so a refusal appends nothing."
14. **The rate limit.** The new hook shares 20 requests a second with Stop. Expected: "a 429 prints nothing, and the name goes with the next message." Add as a case.
15. **A cleared running session with no `ai-title`.** Its own title is the first 60 characters of the prompt and may hold a newline. Expected: drawn on one line. Also say whether `sessions.json` then holds that title or none.
16. **Modification time.** An append moves the file to the newest in the scan's order, and possibly in Claude's resume list (not run). Expected: state it in before and after, or that it is accepted.
17. **An opened wide row.** Its long text must not widen the table. `narrow.svelte.ts` measures `scrollWidth` and would switch the pane to lines. Expected: "the opened text breaks anywhere and the table keeps its width"; name it for the look.
18. **`stat` values such as `Z+` or `ZN`.** Expected: read as ended, by the first letter.

An archived session needs nothing beyond 6.7: a session is archived only once ended.

## 7. ADRs

`ls docs` lists no `adr`, and `find . -type d -iname "*adr*"` outside `node_modules`, `.git` and `.agents` prints nothing. The brief is right.

Findings: none.

## 8. Dictated text

`grep -n` on the brief:
- 52: the hook answers
- 53: the hooks words
- 60: the two ended-process sentences

All are plain ASCII with no dash and no contrast form. The hooks words fit one unwrapped YAML line. No line of the brief holds a character outside ASCII.

Findings:
1. Line 60 fixes "claude" and "97800" inside the sentence. Give the catalog form: `Ended, waiting for {0} (PID {1}) to collect its result`.

## Does the structure allow each item?

- **The name rule.** Yes, as a pure function in `sessions/names/` over a record and its override. `group.ts` calls it in the worker for the shown name. `answered` calls it on the main thread to end waits and re-append. The record must carry the given name and its own title.
- **`writes.ts`.** Yes. `target()` already receives `server.hub` and `local`, and `sessionRecord(hub, id)` (`stores/hooks.ts:210`) finds the record. The new `WriteTarget` fields must be optional, since targets are built without a server.
- **`undo.ts`.** Yes, through the same `into`.
- **Sizes.** `context.ts` is at 880 (finding 1.1). These have room for a few lines only:
  - `model-sessions.ts`: 862
  - `model-machine.ts`: 860
  - `writes.ts`: 826

  `undo.ts` (654) and `ProcessTable.svelte` (401 of 520) have room.
- **Folders.** Moving `overrides.ts` into `names/` keeps `sessions/` at ten. `data/model/`, `data/model/machine/`, `edit/writes/` and `tests/server/sessions/` are at ten and take no new file. The two `processes/` folders on the page side have room.

## Declined to judge

- How Claude Code behaves: the name lines, the hook's effect, and which `nameSource` a hook's rename leaves. Not rerun.
- Whether Claude Code writes its registry file or a long transcript line in one step. 6.5 and 6.6 rest on that being unknown.
- How the wide table looks with a row open. That is for the look at landing.
- Whether findings 4.1, 6.3, 6.7 and 6.8 need Axel's word under the ruling "Brief check scope". That is the orchestrator's call.

Agent usage: ad9e6dac8a042080a, claude-opus-5-6, 310076 tokens, 58 tool uses, 7.1 minutes.

## Closed (the session's change to the brief for every finding above, made before the preparation commit)

Each finding corrects the brief inside the step's line, so none is an open item under the ruling "Brief check scope"; the added paths and the moved `HookTarget` are internal (open item 374).

- 1.1, 1.2: "What is on the tree", the paragraph after item 9 and "Paths this step writes" name `context.ts`'s size, the function in `root/hooks.ts` and the five files. 1.3: `guarded.md` gets the new path of `overrides.ts` at landing.
- 2.1, 3.2: the paragraph on what the orchestrator does at landing holds the hook in `settings.json` and the names written as waiting names. 2.2: item 3 lays the shown name on `payload.records`. 2.3: item 2 and the premise name Details.
- 3.1: the premise on the nine names reads as found.
- 4.1, 4.2: the change record's `before` and what an undo compares with, after item 9, with their cases. 4.3: the first run's sentence. 4.4: check 2 names the tests.
- 5.1, 5.2: items 2 and 5, with a case. 5.3, 5.4, 8.1: item 10. 5.5, 5.6, 5.7: item 11, with cases. 5.8: item 13.
- 6.1, 6.6, 6.7, 6.8, 6.9: item 6. 6.2, 6.5: item 4. 6.3: item 2 and decision 1. 6.4: item 7. 6.10: item 1. 6.11, 6.12: item 3. 6.13: item 2. 6.14: a case. 6.15: item 5. 6.16: the before and after lines. 6.17: item 13. 6.18: item 10 and a case.
- Found by the session's own runs on Claude Code 2.1.356 after the check: a session opened on appended lines has its name with `nameSource: auto`, so item 1 judges by the transcript's `custom-title` as well.
- Dictated lines added or rewritten: the catalog form of item 10's sentence. Holds.
