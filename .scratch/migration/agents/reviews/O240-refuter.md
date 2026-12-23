# O240, refuted

## Verification

All commands ran from the worktree on Node v24.21.0, at nice -n 10.

1. `npm run diagrams`: exit 0. `git status --short` gives the same 48 entries as at my start (44 changed files, the report, 3 new files).
2. The brief's vitest list, once: `Tests  39 failed | 4792 passed (4831)`, 17 files red. My output filter cut off the reasons, so I did not see why they failed. The load average was 18 when I started the rerun. Those 17 files alone with `--testTimeout 180000 --hookTimeout 180000`: exit 0, `Test Files  17 passed (17)`, `Tests  276 passed (276)`. The builder's run had 5 timeouts in 4 files.
3. Prettier over the changed files: `All matched files use Prettier code style!`
4. Eslint over the changed source and test files: exit 0, no output.
5. `npm run check`: `COMPLETED 5009 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`
6. ASCII gate over the changed files: nothing printed.
7. `sh utils/unused-exports.sh | wc -l`: `322`
8. `grep -rn "Trust this" src`: one line, `usage/remote/screen.ts:31`.
9. `grep -rn "USAGE_PREFIX" src`: `names.ts`, `transcript-name.ts`, `stores/transcripts.ts`, `usage/accounts.ts`, `usage/session.ts`. Each reads or writes Claude's own `--name`.

`grep -rnE "usageDown|remote_asking|usageSessionName|hasPrompt|PROMPT_TAIL"` over src, tests, docs and config (without local.yml) prints nothing.

My case runs used my own stand-in for tmux and a stepped clock, in `.agents/scratch`, now removed. No process of the worktree is left (`ps`).

- C2: B, and C for the second account.
- C3b: a folder in a repository, a worktree and a folder inside it are trusted. A repository and a worktree below a recorded folder are not. A plain folder below a recorded one is trusted (run on `/usr/share/man`, since my scratch folder lies inside a repository).
- C7: five screens (home, repository, worktree, MCP, a list of unknown words), each with and without a hub: `asking`, one `new-session`, no key, no kill.
- C8: starting, queued and later press all answered; `asking`, same `since`, one `new-session`.
- C9: refreshing, asking, refreshing, running; `/usage`, Enter, one kill.
- C10: a failed look leaves `asking`; gone gives `down(question_refused)`; the next tick asks again.
- C11: `logged_out(login_required)`, no key.
- C12: nothing published after close; one kill, then the second refresher's `new-session`.
- C12b: own question taken over with no command; question elsewhere and prompt give kill and `new-session`; no mark gives `down(start_failed)`, session left.
- C13: all five ways go `asking` to `running` in the right folder.
- C14: `asking`, no key.
- C16: a narrow question with wrapped lines, one without its rule, and one below a prompt under its own rule are all `asking`.
- C17: down gives `usage down`; running, refreshing and logged_out give `Claude asks a question`; the hover names both; tone amber.
- C18: `background true`, `foreign false`; pane `usage: true`; no agent counted and no own process row; no session linked.
- C19: two sessions, four different ids.
- C20: `asking` for repository and folder.
- `close()` every 125 ms from 0 to 6500 ms, tmux slowed by 300 ms, asking and ready screens, a second refresher following (106 runs): none published after close, all settled, no session left.

## Verdicts

Items
1. Start folder: holds (C2, C3b, C13; code read).
2. Question known before typing: holds for every screen the brief describes; see Spec 3 for one it does not.
3. `asking` and its ends: violated (Spec 1).
4. Checks while a question stands: holds within one server (C8); violated across two (Spec 2).
5. Terminal tab, mark, two servers: violated (Spec 1, Spec 2). The flag, the mark, the lists, Stop and the rebuild hold.
6. Usage view: holds by reading. `ToolButton plain cut` stands outside the fold button and takes tabindex 0 once the focus is in the heading, as Refresh does. Amber is `--c-amber-txt`, as in the Remote Control rows.
7. Status bar: holds (C17; `bar-entries.svelte.ts` read).
8. Help: holds, three lines word for word.
9. Comments: holds, but for Standards 1.

Cases
- Met by my run: C2, C3b, C7, C8, C9, C10, C11, C12, C12b, C13, C14, C17, C18 (lists, panes, processes, link), C19, C20 (screens).
- Met by reading: C1, C3, C4, C5, C6; C18 closing of a tab and Stop; C20 keeper's round.
- C5, no folder: home, met by run.
- C15: met for a folder and a session name holding the words, by run.
- C16: met for the screens listed above, by run. A real resized tab is not verifiable here.

## Spec

1. **One failed look by a starting server ends the question the reader is answering on another server.** `refresh.ts:284-291` and `:348-350`.
```
        } catch {
            return false;
        }
```
```
            } catch (error) {
                if (place === null) throw error;
```
Item 3 says one look that fails changes nothing. Item 5 says a marked session showing its own question is taken over and not ended. Both places break this for a session another server shows.
   - Scenario A: server 1 shows the question, server 2 starts, and its first capture fails. Run: `new /A,kill-session,new /A`. The session the reader is typing in is ended and replaced.
   - Scenario B: `asksHere` reads the question, then the next capture fails. `lane.asking` is not set yet, so the error is thrown and `lane.end()` runs. Run: `new /A,kill-session`, no session left, server 2 `down(refresh_failed)`, server 1 later `down(question_refused)`, with no answer given by the reader.
   - The builder lists the first place as judgment call 4 without saying it goes against item 3. The second is not in the report.

2. **A standing check never looks at the mark again, so it types into and ends another server's session.** `refresh.ts:344-374` and `:414-431`. `prompted` compares the check's own `mark` with the place. It never compares it with the mark of the session now holding the id. `usageSession` is called only after a capture fails.
   - Scenario, two servers with different workspaces, A and B: server 1 asks about A; server 2 starts, ends that session and asks about B. Server 1 stays `asking`, and its words open the question about B.
   - Yes to B: server 1 may type `/usage` and end the session. Run: `running / down(question_refused)`, so the server whose question was answered says it was not.
   - A trusted elsewhere instead: server 1 ends server 2's question. Run: `new /A,kill-session,new /B,kill-session,new /A`, the last kill being server 1's.

3. **A list below a prompt with no rule of its own reads as a ready prompt (low).** `screen.ts:87`: `} else if (ruled && (TRUST.test(line) || ENABLE.test(line) || MARKED.test(line))) {`. Item 2 says the later one counts, whatever the words. Run: prompt, then the MCP question without its U+2500 line, gives `ready`. A list with the mark in the first column directly under a rule, with a rule below it, also gives `ready`. The check would then type `/usage` and Enter, and Enter picks an answer. Every question the brief captured has a rule and an indented mark, so this needs a screen not seen yet, which is the case item 2 asks to cover.

## Proof

1. **The two-server result is stated too widely.** Report, "Runs beside the cases": "A yes in a workspace folder: both `running`." It does not hold for a question other than trust. Run, an MCP question in a trusted workspace folder, answered with yes: `running / down(question_refused)`. `moved(mark, place, true)` at `:354` can be true only when the folder was untrusted at the start. The report's note on the brief names the home folder alone, so the orchestrator would rule on too small a case.

2. **A named risk is left unverified.** Report, "Limits": both servers "may type `/usage` into the one session ... not verified; at worst that check says `down`". spec.md: a risk you name is a task you own. In my run with both servers looking at the same moment, `/usage` was typed once and the second server said `down(question_refused)`. The doubled text did not appear, and what Claude does with it stays unknown. A fix for Spec 2 should settle who may type.

## Standards

1. **Two settings sentences the step makes doubtful, not listed in the report (low).** `config/options/behavior.yml:593` ("which hidden usage sessions make") and `:600` ("The model the hidden usage sessions are started with"); the comment at `config/defaults/behavior.yml:21` says the same. The step removes "hidden" from `names.ts`, `listing.ts`, `read.ts` and `local.ts`, since a usage session can now be opened in a tab. spec.md asks for every catalog paragraph that describes the behaviour to be listed as still true or rewritten. Scenario: a reader of Settings is told the sessions are hidden while Usage offers to open one.

## Behaviour

1. **After a yes, a second server says the question was not answered with yes.** `refresh.ts:410-411`: `publish(account, 'down', 'question_refused');`. State: two servers show one question, and the reader says yes in the home folder or to an MCP question. The first server reads the figures and ends the session. The second shows, in red, "down since 16:40: Claude's question was not answered with yes" until its next check, and its status bar says "usage down". Runs: `mcp yes, trusted folder` and `home yes`, both `running / down(question_refused)`. The brief allows a plain `down` when a server closes; it does not cover this. The report gives it as a note on the brief, for the home folder only, and not among the visible changes.

## Declined to judge

- Everything on screen (colour beside the neighbours, focus ring, narrow heading, the tab closing or staying when a check starts anew under the same id): no page may be run here.
- Whether a real Claude 2.1.357 ever draws a notice between its upper rule and a prompt with text. My run of such a screen gives `asking`, which would hold the account there; the brief describes no such screen.
- First-run lists drawn inside a box (U+2502 before the mark): my run gives `starting`, so nothing is typed and the account goes `down`. Whether Claude draws one is unknown.
- Whether trust in a submodule follows its own top or the outer repository: the brief does not say.
- A second server starting while the first server's check is under way still ends that check (run: `down(refresh_failed) / running`). Not raised: item 5 says any other leftover is ended, as today.
- A real tmux, a real rebuild and a real answer: left to the landing, as the brief says.

## Usage

a5b902f17e186c1d2, claude-opus-5-6, 253541 tokens, 46 tool uses, 6403 s (the span holds a standstill from 17:13 to 18:43)

## Repair round 1, refuted

One finding needs a decision (Spec 1): two Oculus servers that live in one process, as at every restart of the dev server, get the same session id, and the old one ends the new one's session. Everything else in the round held in my runs.

### Verification lines

Run from the worktree on Node v24.21.0, at nice -n 10.

1. `npm run diagrams`: exit 0. `docs/diagrams` keeps the same bytes and `git status --short` the same 53 entries.
2. The brief's vitest list, once: `Test Files  8 failed | 344 passed (352)`, `Tests  19 failed | 4812 passed (4831)`. All 19 are `Error: Test timed out in 5000ms.` (load average 12 to 15).
   - Files: `diagrams`, `palette`, `catalog-file-keys`, `history`, `keys`, `hub-portfolio`, `self`, `config-save`.
   - Those eight alone with `--testTimeout 180000 --hookTimeout 180000`: exit 0, `Test Files  8 passed (8)`, `Tests  118 passed (118)`.
3. Prettier: `All matched files use Prettier code style!`
4. Eslint over the 42 changed `.ts` and `.svelte` files: exit 0, no output.
5. `npm run check`: `COMPLETED 5009 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`
6. ASCII gate over the changed files: nothing printed.
7. `sh utils/unused-exports.sh | wc -l`: `322`
8. `grep -rn "Trust this" src`: one line, `src/lib/server/machine/usage/remote/screen.ts:31`.
9. `grep -rn "USAGE_PREFIX" src`: `names.ts`, `transcript-name.ts`, `stores/transcripts.ts`, `usage/accounts.ts`, `usage/session.ts`. Each reads or writes Claude's own `--name`.

Other greps:
- `asksHere`, `usageSession(`, `remote_asking` and `usageDown` have no line left in src, tests, config (without local.yml) or docs. The `markOf` hits are other modules' functions.
- "hidden" beside usage or refresher over src, docs, config, tests, utils and README.md gives only CSS and `aria-hidden`.

My runs used my own tmux stand-in, which holds the sessions of both servers, with a stepped clock and stand-in process ids. They lay in `.agents/scratch`, now removed. No process of mine is left (`ps`).

- **R1**: `asking / down(refresh_failed)`. Server 2 started and killed its own session alone; no key was typed in either.
- **R2**: two ids. A yes to B's gives `asking / running`, one `/usage` in B's session, no key in A's, which still runs in A.
- **R3**, starts 0, 1300 and 4900 ms apart: both `refreshing, asking, refreshing, running`. Server 2's question was killed and started anew; neither was ever `down`.
- **R4**, MCP and home folder: server 1 `running`, server 2 `asking`, no key in server 2's.
- **R5**: one kill, server 1's. Server 2 stays `asking`, nothing published after the close.
- **R6**: the three leftovers ended, the two of a server that runs left. With a list that fails, none ended.
- **R7**: own mark gives kill, then `new-session`, `asking`. No mark gives `down(start_failed)`, session left, no key.
- **R8**: one kill, then the second refresher's `new-session` under the same id. Nothing published by the first.
- **R9**, second start at 300, 700, 1200 and 9000 ms: `running / running`, one `/usage` in each session.
- **C7**: five screens, with and without a hub: `asking`, one `new-session`, no key, no kill.
- **C8**: starting, queued and later press all answered; same `since`; one `new-session` through two ticks.
- **C9**: refreshing, asking, refreshing, running; one `/usage`, one kill.
- **C10**: a failed look keeps `asking`, and so does a tmux that answers nothing for 30 s. Gone gives `down(question_refused)`; the next tick starts anew.
- **C11**: `logged_out(login_required)`, no key.
- **C12**: one kill, then the second's start; nothing published late.
- **C13**: all five ways end `running` in the right folder.
- **C14**: `asking` after the first answer, no key; `running` after the second.
- **C16**: narrow, without a rule, below a prompt, drawn twice: all `asking`.
- **C18**: usage sessions of two servers are `background true`, `foreign false`; panes `usage: true`; own process rows are only the reader's shell's; one agent counted; no session linked. Stop answers `400 {"error":"not-ours"}` with only `list-sessions` sent, for this server's session and another's.
- **C19**: two accounts of one label give two ids, and two others for Remote Control.
- **C20**: `asking` for repository and folder.
- **Two servers clearing the same six leftovers at once**, tmux slowed by 100 ms: all four accounts `asking`, four sessions left, their own.
- **`close()` every 125 ms from 0 to 7000 ms**, with a second refresher following: 228 runs. None published late, all promises settled, no session left.
- **150 random runs** of two servers, each tmux call delayed up to 600 ms, the first closed at a random moment: no kill, key or start ever hit the other's id, and server 2 was never `down`.

### Verdicts

Items of the brief
1. Start folder: holds (C1 to C5 run; `start-folder.ts` is unchanged by the round).
2. Question known before typing: holds (C7, C14, C16, C20).
3. `asking` and its ends: holds within a process per server; violated in the state of Spec 1, where `question_refused` is published though Claude did not end by itself.
4. Checks while a question stands: holds (C8).
5. Terminal tab, mark, servers: violated (Spec 1). The flag, mark, lists, Stop and rebuild hold.
6. Usage view: holds by reading; unchanged by the round.
7. Status bar: holds by reading; unchanged by the round.
8. Help: holds, the three lines word for word.
9. Comments: holds, but for the sentences named in Spec 1.

Items of the round
1. A session per server: violated (Spec 1). The mark, the clearing, the end of the taking over and the comments are built as written.
2. Settings sentences: holds. "hidden" is gone from both helps, the default's comment and `watch.ts`, and each sentence is whole.

Cases
- Met by my run: R1 to R9, C1 to C5, C7 to C14, C16, C19, C20, and C18 for lists, panes, processes, link and Stop.
- C6: met. The file that is not JSON by run, the other shapes by reading `trustedFolders`.
- C15, C17: met by reading; the code is unchanged by the round.
- C18, closing of a tab: met by reading `terminals.svelte.ts` `runningOf`.
- C16 on a real resized tab: not verifiable here.

### Findings

#### Spec

1. **A restart of the dev server gives two servers one id, and the old one ends the new one's session.** `src/lib/server/machine/usage/refresh.ts:190`, `:295-298`, `:318`, `:564`; `session.ts:40-42`.
```
    const server = options.pid ?? process.pid;
...
                !runs(mark.server) || (mark.server === server && mark.account === account.dir)
...
        lane.end = once(() => stop(idOf(account)));
```
   - **What is wrong.** The round rests on "the server's process id ... so two servers never hold the same id for one account". That premise does not hold in this tree. A Vite restart runs two server contexts in one process, and the next is built before the old closes.
   - **Evidence.** `src/lib/server/root/vite-plugin.ts:52-56` says so ("Vite makes the next server before it closes the old one"), `tests/server/root/vite-restart.test.ts` tests that order, and `restartServer` in `node_modules/vite/dist/node/chunks/node.js:24707` and `:24720` shows it. Vite restarts by itself when a file `vite.config.ts` imports changes (`:24896`). The config imports `vite-plugin.ts` and through it the server's source.
   - **Why the rebuild chain does not help.** `ended` in `pollers.ts` lives in one context, so the next context does not wait for the old one.
   - **Scenario.** `npm run dev`, an account shows "Claude asks a question", and a server source file is saved. The next server's `clear` takes the old one's session for its own leftover, ends it and starts its own under the same id. The old server then closes and kills that id.
   - **Wrong result.** The Usage view says, in red, "Claude's question was not answered with yes" (or "the usage refresh failed") until the next check, though the reader answered nothing.
   - **Run through the real `oculusViteServer`, old question standing:**
```
next [ 'refreshing', 'asking', 'down(question_refused)' ]
old new S1, next kill S1, next new S1, old kill S1    sessions 0
```
   - With the old server closed 0 and 200 ms after the next starts, the next ends `down(refresh_failed)`; at 1500 and 6500 ms, `down(question_refused)`. With no question but a check under way at the restart: `down(refresh_failed)`.
   - **Sentences that are false in this state.** `refresh.ts:12-13` ("a session of its own for an account, which no other server types into, or ends while it runs"), `session.ts:1-4` ("two servers on one tmux each have their own").
   - **Brought by the round or there before.** Read, not run: the same end was there before the round, when the id was shared on purpose. At the base, a check under way at a restart broke the same way, but no question stood for longer than a check. The round set out to end it and does not. The app (`src/server.ts`) builds one context per process and is not affected.
   - **What a fix has to settle.** The id and mark were built as the round's text says, so its `process.pid` sentence has to change too: a server needs an identity finer than its process, and a leftover still has to be told by a process that no longer runs.

#### Proof

1. **The report confirms the premise that fails.** `O240-report.md`, "Anything in the brief that was wrong": "Round 1's sentence that two servers never hold the same id for one account holds but for a clash of the digest". My run above gives one id to two servers with no clash. The orchestrator would rule the round closed on this sentence. Brought by the round.

The other results I reran agree with the report's: R1 to R9 (its R9 times differ from mine, the outcome is the same), C7 to C14, C16, C18 to C20, checks 1 and 3 to 9, and check 2 in kind (timeouts only, all green alone).

#### Standards

None beyond the false sentences named in Spec 1.

#### Behaviour

None beyond the red line described in Spec 1, which the report does not state. The two settings sentences are stated with before and after.

First review's findings:
- Spec 1 and 2, Proof 1 and 2, Behaviour 1: closed by a change of the cause for servers in separate processes (R1, R2, R4, R5, R9 and the 150 random runs). No check was removed to get there.
- Spec 3: closed by the round's sentence, no code asked.
- Standards 1: closed.

No parameter or branch that serves the taking over is left.

### Declined to judge

- Everything on screen, a real tmux, a real Claude and a real Vite restart: left to the landing. Saving a server file under `npm run dev` while a question stands shows Spec 1.
- `pid` and `runs` in `UsageRefreshOptions` have no caller in src or tests; the server passes neither. The round asks for runs with a stand-in for the process ids, so I do not raise them.
- The report says the last round of checks ran twice whole and once more in part, stopped for a change to a comment. `spec.md` allows the second run after a red line only. It changes nothing in the code.
- A leftover whose dead server's process id went to another program stays until that program ends. The report states it, and the round's rule by `processRuns` asks for no more.

Reviewer usage: a5169e01f8d44c564, claude-opus-5-6, 282128 tokens, 38 tool uses, 693 s

## Closed

- First run, Spec 1, Spec 2, Proof 1, Proof 2, Standards 1 and Behaviour 1: closed in repair round 1 (`agents/briefs/O240-round1.md`).
- First run, Spec 3 (a question under a prompt without its rule line): closed by the round's replaced sentence of the brief, with no change of code.
- Round 1, Spec 1 and Proof 1 (two servers of one process share a session id): fixed at landing by an identity per refresher (`agents/reviews/O240-landing.md`, Fix at landing).
