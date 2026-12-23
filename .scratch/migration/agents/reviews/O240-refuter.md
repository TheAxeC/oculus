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
