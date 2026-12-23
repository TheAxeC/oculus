# Step O239 refuted

## Verification lines

1. `npm run diagrams` was not run, since it rewrites files. Instead, `git status --short` lists the same eight files under docs/diagrams (layers, layer-server, layer-state, layer-views, each .dot and .svg) after all my runs. `tests/checks/diagrams/diagrams.test.ts`, whose case is "are what the source gives now, each file byte for byte", passes when run alone (below).
2. The brief's vitest line: `Test Files  4 failed | 261 passed (265)`, `Tests  5 failed | 3724 passed (3729)`.
   - Each of the five is `Error: Test timed out in 5000ms.`: diagrams.test.ts twice, palette.test.ts, catalog-file-keys.test.ts, history.test.ts.
   - Those four files alone with `--testTimeout 180000 --hookTimeout 180000`: `Test Files  4 passed (4)`, `Tests  55 passed (55)`.
   - `tests/shell/panes/floats tests/server/sessions/names` alone, verbose: `Test Files  3 passed (3)`, `Tests  28 passed (28)`.
3. `grep -rl state-server tests`: the float test and four files under tests/state/workbench, all inside check 2 and not among its failures.
4. `All matched files use Prettier code style!` (with `--ignore-unknown`).
5. eslint: no output, exit 0.
6. `COMPLETED 5005 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`
7. ASCII gate: nothing printed. Added lines of docs/HELP.md and docs/apps.md outside ASCII: 0.
8. `322`
9. `ls: tests/server/sessions/overrides.test.ts: No such file or directory`; `overrides.test.ts`, `transcript-name.test.ts`.
10. `src/lib/server/machine/usage/refresh.ts:96:const USAGE_SETTINGS = JSON.stringify({ remoteControlAtStartup: false });`

The report's programs `usage-start.ts`, `keeper-cases.ts` and `route-cases.ts` were rerun from a `mktemp -d` folder, since removed. Their output is the report's, but for ids that follow from the scratch path. "My run" below means a program of mine over the report's `fake-tmux.ts`, in that same folder.

## Verdicts per item

- 1: holds. Rerun of cases 1 and 2; `accountCommand` in usage/command.ts is shared; the setting is named in refresh.ts only.
- 2: holds. transcript-name.test.ts compares whole files as bytes.
- 3: holds. The eight float-window cases pass. `restore` only frees the float, and `goesBack` is true only for a float's page.
- 4: holds. The move changes imports only (`diff` of the old and new file).
- 5: violated. Behaviour 1, 2, 3 and 4.
- 6: holds. Case 24 rerun; `usage/remote` is closed to apps.
- 7: violated, only for a served folder whose path holds a tab. Behaviour 6.
- 8: holds. The parts, dot, indent, failure line and compact glyph buttons are those of Account.svelte and Live HPC (Cluster.svelte `.said`, ClusterTree.svelte `dismiss`).
- 9: violated. The new HELP line is false in the scenario of Behaviour 1.
- 10: holds. Both entries are in the file's form, G182 is the highest, and `grep -no` finds the moved name at line 93 twice and line 130 once.

## Verdicts per case

- 1, 2: met (rerun).
- 3 to 10: met (the 18 passing rows of transcript-name.test.ts).
- 11 to 17: met (float-window.client.test.ts, read and run).
- 18 to 23: met, over the tmux stand-in (rerun).
- 24: met (rerun).
- 25: met for the server's part (rerun). The page's part is met by reading `terminalsReader`, `runningOf` and `attachable`.
- 26: met by reading RemoteFolders.svelte, TreeItem.svelte and TreeView.svelte. The report's mounted run was not repeated (see Declined to judge).

## Spec

1. The brief's item 5 and ruling 1007 Q2 (a) ("a folder stays connected until Disconnect is pressed") pull apart when the open workspace changes. The step built "a folder whose account leaves the settings has its session ended" literally. It does not name in the report that "the settings" are those of the hubs now open. The consequence is Behaviour 1. The report's judgment call 1 mentions another Oculus only as the reason a refresh leaves such servers; it does not say that building the keeper ends them.

## Proof

1. Report, judgment call 2: "so nothing is served without a row". My run disproves it (Behaviour 2): one session served, no row, after two refreshes.
2. Report, "Visible changes" and judgment call 11: "a refused Add: after, a line under the rows". `RemoteFolders.svelte:126-129` draws it above the rows, directly under the heading: `{#if addRefused !== ''}<li class="said" ...>` comes before `{#each folders as one}`. The look at landing is read against this section, so it would look in the wrong place. The placement in the code matches Live HPC; the report's sentence is what is wrong.

## Standards

1. `src/lib/server/machine/usage/remote/keeper.ts:45-49`: "Another Oculus holds it for as long as a Disconnect takes, which is its wait for Claude and a few commands, so a turn waits twice that."
   - False: `settle` (237-242) stops every session not kept, one after another, under one hold of the lock, each up to `STOP_WAIT_MS`. Presses of the same Oculus queue on the lock too.
   - The wait drawn from this comment is what fails in Behaviour 3. Item 5.
2. `keeper.ts:252`: "one that does not get the lock is left to the next refresh". False for the turn at 302-305, whose condition no refresh repeats (311-314 keeps every entry). The head comment at 8-10, "so no folder is served without a row that says so", is false for the same reason. Item 5.

## Behaviour

1. **Opening another workspace, or starting a second Oculus on another hub, ends the reader's connected folders.** Items 5 and 9.
   - `keeper.ts:302-305`:
     ```
     void turn(
         (entry) => accountOf(entry) !== undefined,
         () => false
     );
     ```
   - `accounts` is joined from the `.oculus/local.yml` of the hubs of the open workspace (`src/lib/data/sources/config/machine.ts:1-6, 173-184`). A move of the workspace or of its hubs runs `reloadLocal`, which builds `usageRefresh` again (`root/context.ts`, `unfollowWorkspace`; `root/watch/local.ts` `BUILT_FROM`).
   - Scenario A: research-hub is connected with two phone sessions running, and the reader opens a folder or workspace whose hubs list no such account. The new keeper sends Ctrl+C to the server and kills its tmux session. The sessions end with no question, no row and no message. The folder comes back only when a workspace with the account is opened again.
   - Scenario B: a second Oculus sharing the state folder, opened on a hub without that account row, ends the first one's folders at its start. The first starts them again at its next refresh.
   - Evidence: my run and the report's own case 18 ("work left the settings") both show the session gone when the keeper is built without the account. The path from a workspace move to that build is by reading.
   - HELP.md's new line "A folder stays connected until you press Disconnect, also while Oculus is closed" is then false.

2. **A server whose account left the settings can stay served for good, with no row.** Item 5.
   - The ending above runs once, when the keeper is built. It does nothing when `list-sessions` fails (`settle`, line 235: `if (entries === null || sessions === null) return;`), when the lock is not had in 20 s, or when the stop fails (only `console.error`, 239-241). `renew` keeps every entry of the record (`() => true`, line 312), so no later turn ends it. The account is not drawn, so there is no Disconnect.
   - My run, with the list failing once while the keeper was built: `B, list failed at build, two refreshes later: sessions [ 'oculus-1ebe35-claude' ] rows gmail 0`.
   - The reader's folder stays open to the phone while the Usage view shows nothing.

3. **A press is refused with a false reason when several folders are disconnected in a row.** Item 5.
   - `LOCK_WAITS.waitMs` is 20 s, a stop may take 10 s, and the presses of one Oculus take turns on the lock with no order among them.
   - My run, four folders and a Claude that outlasts the ten seconds:
     ```
     press 1 after 10 s {"ok":true}
     press 2 after 20 s {"ok":true}
     press 4 after 21 s {"ok":false,"refusal":"busy","said":""}
     press 3 after 30 s {"ok":true}
     still served 1
     ```
   - The row then says "not disconnected: another Oculus window is changing the folders, try again" with one Oculus running, and the folder is still served. An Add pressed during such a run is refused the same way. A folder's line leaves the file only once its press has the lock, so the refused one is started again if it ends.

4. **A served folder can read "connecting" after its screen was shown in a small tab.** Item 5.
   - `remote/sessions.ts:141` reads the visible screen only: `['capture-pane', '-p', '-J', '-t', sessionName(id)]`. The session starts at 120 x 60 "until a tab shows it" (27-32). A tab that attaches resizes the tmux window (`pty/channel.ts:623`, `resizeArgs`), and nothing in this step sets the size back.
   - Scenario: the row says "Claude asks a question", the reader answers in a terminal tab of about 15 rows, and Claude then draws its QR code and lines taller than that. The `Capacity:` line is above the visible part. `runningState` on such a screen gives `{ state: 'connecting' }` (my run).
   - The row stays amber while the folder is served, its session count is lost, and Disconnect ends running sessions without asking, since `remoteQuestion` asks only for `connected`.
   - This is the path every folder needing the trust question takes. How tall Claude's real screen is was not checked.

5. **The reading of the screen matches Claude's words anywhere in a line.** Item 5, low.
   - `remote/screen.ts:9, 15, 45`: `CAPACITY`, `QUESTIONS` and `text.includes(LOGIN)` are not tied to the start of a line, and the last match wins.
   - My runs: `Capacity: 1/32` followed by a line `  Trust this folder? review` reads `asking`; `Trust this folder?` followed by ` /w/Capacity: 1/32 notes` reads `connected`, 1 session.
   - A folder, or a session listed under the capacity line, that carries those words gives a wrong state. A false `asking` also skips the question of Disconnect.

6. **A remote folder whose path holds a tab is listed as the reader's own terminal.** Item 7, low.
   - `pty/sessions.ts:392` reads the mark at `fields[15]`, after the pane's folder at field 5, which is written raw. A tab in it moves the mark.
   - My run, folder `/w/a<tab>b/hub`: `remote undefined`.
   - That server is then in the lists and counts and is offered by Attach to Session. Closing its tab ends it, because the guard in `pty/routes.ts:519-522` reads the same flag. The keeper's own list (`remote/sessions.ts:98-103`) puts no path before the mark and is not affected.

## Declined to judge

- What a real tmux 3.7c does with `@oculus_remote` in formats, `remain-on-exit`, `respawn-pane` and the empty `remain-on-exit-format`: I was to touch no tmux server.
- What a real Claude does: whether the usage session stays out of the phone's list, whether Ctrl+C ends `claude remote-control` within ten seconds and with sessions running, whether it writes a session record of its own, and what else its screen shows during a network loss.
- The look of the section in both themes and in a narrow pane, and the feel of its keys: no browser was run.
- The report's `o239-run.client.test.ts` (case 26 and the page's part of 25): it has to be written into the worktree to run, which I may not do.
- The report's first-run results on the unchanged tree: they need the base source under the new tests.
- The app's own two-second close after the reader closes a float window whose save is refused: the brief leaves that wait as it is.

## Usage

- Reviewer: a9249ea9373eff964, claude-opus-5-6, 355844 tokens, 57 tool uses, 8 min 26 s.

## Closed

- Spec 1, Behaviour 1 and 2, Standards 2: repair round 1, item 1. The brief's sentence on an account that leaves the settings is replaced: ruling "Open item 1007" Q2 (a) keeps a folder connected until Disconnect.
- Behaviour 3, Standards 1: repair round 1, item 2.
- Behaviour 4: repair round 1, item 3. Measured on Claude 2.1.357 at 80 by 12: the QR code stands above the capacity line, which stays visible, so only a tab of a few rows or a long list below the line hides it.
- Behaviour 5: repair round 1, item 4.
- Behaviour 6: repair round 1, item 5.
- Proof 1 and 2: repair round 1, item 6.
