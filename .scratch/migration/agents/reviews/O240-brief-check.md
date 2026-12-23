# O240 brief check

Checked against main at a5b03affb (`git rev-parse --short HEAD`), with no uncommitted change under `src`, `tests`, `config` or `docs`. The brief is not ready to dispatch. These need closing first:
- 3.1 and 5.1: Claude's question has more forms than the one the brief knows.
- 3.2: a move between two workspaces without a hub closes nothing.
- 6.1 and 6.2: two races that end a live question.
- 6.3: a folder that becomes trusted while its own question stands.
- 2.1: the before and after lines are missing.

## 1. Names

Command: `grep -rnE "UsageRefresher|refresher|logged_out|oculus-usage|USAGE_PREFIX|oculus_remote|REMOTE_OPTION|parseRemoteMark|remote ?:|runningState|hasPrompt|refresherTone|usageState|usageWords|usageTip" src tests config docs README.md utils --exclude=local.yml`

Hits outside "Paths this step writes" that the change makes false or can break:

1.1. `src/lib/data/model/machine/model-machine.ts:485`. The comment on `Terminal.remote` says "True for the terminal of a remote folder's server (tmux user option `@oculus_remote`), which the Usage view connects and disconnects". It becomes false once a usage session is listed under the same flag, and wrong by omission if a new flag is added. The file is 872 lines, so 8 lines are left to 880. Close: add the path.

1.2. The same sentence ("the servers of the remote folders") stands in five client files, none listed. They are also the places that keep a session out of the reader's lists, so C18 depends on them:
- `src/lib/state/sessions/terminals.svelte.ts:135`, `:411`, `:659-666`
- `src/lib/state/sessions/folds.ts:510`, `:573`
- `src/lib/state/sessions/terminal/terminal-payloads.ts:73`, `:86`, `:107`
- `src/lib/views/sessions/terminal/Terminal.svelte:23`, `:66`
- `src/lib/views/sessions/terminal/list/tab-actions.svelte.ts:69`

`src/lib/data/model/machine/session-link.ts:45` and `:54` is a sixth reader. Close: add them, or have the brief decide that `remote: true` is reused and its meaning widened in all of them.

1.3. `tests/server/machine/pty/agent-pane.test.ts:171`, `:178` lists a session `oculus-usage-1` and expects no row for it. If the builder drops the prefix rule from `isOculusSession` and `parseTerminal`, this test changes. The brief does not say whether the prefix rule for tmux names stays. Close: say so (see 6.10).

1.4. `src/lib/views/system/machine/usage/RemoteFolders.svelte` is not listed. It is needed only if `usage.remote_asking` is renamed. Only `remote-words.ts:28` reads the key, so keeping the key avoids it.

1.5. `src/lib/data/model/index.ts` is listed and is exactly 880 lines (`wc -l`), the most `spec.md` allows. One new exported type forces a split. Close: say that no new type is exported there, or name the split.

Readers checked that the change does not make false:
- The zod shape of the usage payload, `payloads.ts:112`, takes `accounts` as any list (`listShape = z.instanceof(Array)`, `:19`), so neither a new state nor a new field is refused.
- `docs/apps.md:404` and `:443` name only the top-level keys of the payload.
- `docs/data-map.md` and `README.md` have no hit for refresher, `logged_out` or `oculus-usage`.
- `transcripts.ts:269`, `transcript-name.ts:114` and `accounts.ts:344` know the run by Claude's `--name`, which item 5 keeps.
- `Usage.svelte:88` goes through `refresherWords`.
- `tests/server/root/inert-context.ts:67` is a stand-in with no state.

## 2. The step line

| Part of the step line and ruling 1008 | Item |
|---|---|
| no hub: each account starts in the first folder of the workspace it already trusts | 1 |
| read from the account file the figures come from | 1 |
| in place of the home folder | 1 |
| none trusted: the account says "Claude asks a question" | 2, 3, 6, 7 |
| a press opens Claude's screen in a terminal tab, as a Remote Control row does | 5, 6 |
| the figures are read once it is answered | 3 |
| with a hub, starts where it starts today | 1 |

No part lacks a requirement.

2.1. Requirements with no part in the step line or the ruling:
- Item 7, the status bar's words, colour and attention.
- Item 8, the Help text.
- The hub half of item 2: a hub the account does not trust now shows the question. The brief calls it decision 2.

All three are visible. `spec.md` requires the before and after lines to be in the open items and in the brief word for word, with neighbours named and a mockup. The brief has no such section; O239's brief has one at its line 34, with a drawing. `grep -n "O240\|1008" .scratch/migration/*.md` finds no before and after line for O240. Close: write the lines for the dot, the heading words, the press, the Refresher line, the bar (item, hover, Connections group), the No answer's words and the Help text, plus a mockup.

2.2. Help. Ruling 711 says no builder adds to `docs/HELP.md` and Axel sees its lines. Item 8 gives the content but no wording, so no ruled text exists for the builder. Close: write the sentences in the brief and put them in the open items.

## 3. Premises

These hold as written:
- `context.ts:447`, `pollers.ts:188` and `hub: cwd()`, `local.ts:164`, `model-usage.ts:39`, `terminal-ids.ts:7`, `folders.ts:65`, `sessions.ts:375`, `listing.ts:81` and `:185`, `read.ts:88` and `:93`.
- The four line counts: 440, 875, 227, 304.
- `sh utils/unused-exports.sh | wc -l`: 322.
- `grep -rn "Trust this folder" src`: `remote/screen.ts:21` only.
- `ls docs/adr`: no such folder.
- The captured screen, given to the tree's own functions with `node`: `hasPrompt` true, `paneReason` `refresh_failed`, `runningState` `asking`.

3.1. "`runningState` ... knows Claude's trust question by its line" is true for one form only. The installed Claude 2.1.357 also holds these question texts, read as text from its program file at `~/.local/share/claude/versions/2.1.357`, with no Claude started:
- "Trust this repository?"
- "Trust this repository and your home folder?"
- "Trust every worktree listed in this folder, now or later?"
- "New MCP server found in this project:"
- "Allow external CLAUDE.md file imports?"
- "Choose the text style that looks best with your terminal"

`QUESTIONS` matches none of them. A probe with an MCP question whose first choice carries U+276F gave `hasPrompt` true and `runningState` `connecting`. Which form Claude shows for which folder is not verified. A workspace folder is usually a git repository, so "Trust this repository?" is the likely form in the very case this step is for. The check would then type `/usage` and Enter into it, as today. For the MCP question, Enter picks the choice the mark stands on; my probe assumed that is "Use this and all future MCP servers in this project", which is not verified. Close: the orchestrator captures the forms for a plain folder, a git repository, a worktree and a folder with `.mcp.json`, and the brief lists them. Item 2 also needs a rule for a form it does not know: nothing is typed unless the screen is positively Claude's prompt.

3.2. "A changed workspace builds the refresher again" is false for the case this step is about. `context.ts:866` computes `moved` from `primaryDir` and `primary` alone, and only `moved` passes the `workspace` key (`reloadLocal(moved)`). A move from one workspace without a hub to another, or a folder added to or removed from one, rebuilds nothing and starts no check. A question about a folder of the old workspace then stands in the new one, and a new trusted folder waits for the next tick (`usage_refresh_min` is 10). Item 3's fourth end never fires there. Close: correct the premise and state what a change of the folders does to a standing question and to the figures.

3.3. "`close()` ends no usage session" is incomplete. A check under way sees `closed` within one poll (250 ms) and ends the session itself (`promptShown` returns null, then `stop`). This is the race of 6.2.

3.4. Decision 1 says a folder Claude would accept for another reason "is still found: the check starts in the first folder, and Claude does not ask". That holds only when that folder is the first one. With A untrusted and B trusted through a folder above it, the check starts in A and asks. Claude's program says "no trust dialog will appear there because a folder above it is already trusted" and speaks of a folder "where that directory's trust is recorded", so trust recorded elsewhere than on the folder itself does occur. Reading a folder's own record alone therefore misses folders "the account already trusts", which are the ruling's words. Close: count a folder as trusted when it or a folder above it is recorded, settle by one real check where a repository's subfolder and a worktree are recorded, and add the cases.

3.5. Minor: "A terminal tab opens only a session whose id `isOwnTerminal` takes". `showTerminal` tests `isTerminalId` (`terminals.svelte.ts:364`), which also takes by-hand ids. The conclusion for `oculus-usage-<label>` is unchanged.

## 4. Cases and checks

4.1. C12 against `rebuild.ts`: "the session is ended" passes while the next refresher's session of the same id is killed too (6.2). Add: a new refresher started right after `close()` keeps its own session.

4.2. C13 covers a different folder only. The question's own folder becoming trusted elsewhere is missing (6.3).

4.3. C8 covers a tick and a press after the question stands. A press made before the question is seen, which is the one that starts the check, and a press queued behind it are missing. Item 4 demands both be answered at once. The route awaits the check (`refresh`, then `refreshOf`), and the reader's Refresh control turns until the answer (`usage-refresh.svelte.ts`).

4.4. C14 needs the text of a second question, and the brief gives none (3.1).

4.5. C5 does not cover folders that exist in the workspace while none is there on disk. "With no folder at all, the home folder" does not say it.

4.6. C10 expects `down` with "a reason the reader can act on" (item 3), but no words are given. The existing texts are "the usage refresh failed" and "the Claude Code prompt did not return" (`usage.yml:49-61`), and neither can be acted on. This is an untaken visible choice.

4.7. C17 leaves the words of the Connections group open. A group draws `attention` and its hover draws `alert` (`groups.ts:96`, `:130`). Today `attention` is `usage {0}` (`statusbar.yml:41`), which would give "usage Claude asks a question". One account `asking` with another `refreshing` is also missing; it is the normal state at every tick.

4.8. Existing test: `logged-out.test.ts` asserts `['kill-session', '-t', 'oculus-usage-backup']` and passes `hub:`. Both change with the id and the folder's choice, and the file is listed. G170 stays true.

4.9. No case asks about a place the step does not change. The case-run rule and the no-new-test rule agree with `spec.md`: `guarded.md` has G170, G78 and G27 on usage, and none covers these cases.

4.10. Verify 8 passes whether or not the other question forms are known, so it proves nothing about 3.1.

## 5. The question

5.1. C7, C8, C9, C11 to C14 and C16 could pass without the goal. They all use the one captured screen, so a repository's question can still be answered by the check's own Enter. Closed by 3.1.

5.2. C1 to C6 could pass without the goal. They prove the folder chosen, and none proves that Claude asks nothing there or that figures arrive. Close: name in the brief the landing's real check in a workspace without a hub, with a trusted repository folder, ending in a moved "ok, last" time.

5.3. C10 could pass with a `down` whose words tell the reader nothing (4.6).

5.4. C15 cannot pass in a way that hides a miss. A probe with the path `~/x/Trust this folder?` on a ready screen gave no `asking`.

5.5. C17 could pass with the group wording wrong (4.7).

5.6. C18 could pass on the server while the client lists still count the session. It names no client reader (1.2).

5.7. C19 could pass while a usage id equals a remote folder's id or a reader's terminal id. Ids are 24 bits, and only account against account is asked.

5.8. The step line's check: the brief gives none beyond the cases and "the orchestrator checks a real question, answered and refused, at landing". That check could pass in the home folder alone, where the known form is shown. It must be done in a repository folder.

5.9. Items:
- 1: could pass and still ask for a folder trusted through its parent (3.4).
- 2: could pass on the known form only.
- 3 and 4: could pass with one server and still fail with two (6.1).
- 5: could pass with the tab opened, and the check's own typing appearing in it later (6.6).
- 6 and 7: could pass by reading alone; the look must include a real question.
- 8 and 9: text, no proof of the goal.

## 6. Implied inputs

Each with the expected result the brief should state.

6.1. Two Oculus servers on one tmux. Item 5 gives both servers one id for an account and says a leftover is ended. `one` begins with `stop(account)`, so server B's start or tick kills the question server A shows while the reader is answering, and A then reads `down`. This contradicts item 4 across servers. Expected: a session of this id that shows a question is taken over, not ended, and one server's close does not end a question another still shows. If that is not wanted, the brief must say so as a decision.

6.2. The rebuild race. `rebuild.ts` calls `close()` and starts the next refresher in the same turn, and the id is the same. The old check's late `stop` (up to one poll later) and `close()`'s own `kill-session` can both reach the new session. A standing question makes this happen at every rebuild. Expected: the old refresher ends its session once, and the new one starts after that end.

6.3. The question's own folder is trusted elsewhere while it stands: the reader says Yes in a Claude of their own. The folder the check would choose is then the same, so by item 4 the question stands for ever, though Claude would no longer ask. Expected: the question is ended and the check starts again there. The same holds for the hub's folder.

6.4. The chosen folder changes for another reason: the folder is removed from the workspace, unmounted or reordered. Item 4 covers only "because that folder was trusted elsewhere". Expected: stated.

6.5. One failed screen read while the question stands. Today any throw in `one` ends the session and publishes `down`. tmux calls have a 5 s timeout (`tmux.ts:34`), and a question may stand for hours. Expected: `asking` stays unless tmux lists no such session, as the remote keeper keeps the last state.

6.6. The opened tab when the session ends. The page takes an ended terminal out of its tab and closes a tab left with none unless it is pinned (`terminal-lists.ts`, `closeEnded`). After a Yes, the reader sees `/usage` typed into the tab, then the tab closes; keys the reader types meanwhile mix with it. Expected: the brief says this is what is seen, or chooses otherwise. It is a visible choice.

6.7. The poll while a question stands. At `USAGE_POLL_MS` it is four tmux processes a second per account with no end. Expected: a stated slower cadence, for example the 5 s `POLL_MS` the remote keeper uses.

6.8. The state between the answer and the figures. It would read "Claude asks a question" for the rest of the check. Expected: `refreshing` once the prompt shows, as `outOf` does for a login.

6.9. The question's text still on the screen or in the history after the answer. The probe with the question above a prompt gave `asking` and `hasPrompt` true together. If the read takes history (C16 on a small tab), the last of the two must win. Expected: the prompt after the question counts.

6.10. A session under the old name `oculus-usage-<label>`, left or still run by the installed older app on the same tmux. If the prefix rules are removed, it appears as a foreign terminal and its Claude counts as an agent. Expected: stated, kept or accepted.

6.11. The mark. The remote keeper ends any session carrying `@oculus_remote` with its own record that its file does not hold (`settle`, `parseSession`), unless the id does not follow from the mark. The Processes read treats a marked server's children that run the same program as agents (`read.ts`), where a usage session's whole tree is left out. Expected: the usage session is told apart from a remote server in `Pane` (`usage: true`), and the keeper never takes it.

6.12. Closing Oculus. `context.close()` and then `process.exit` do not wait for the `kill-session` that `close()` starts. After a crash or a kill, the session stays until the next start with the same account. A saved tab on it closes at the page's first list, or shows the new question if one is up. Expected: stated.

6.13. A press on the words just after the session ended. `showTerminal` opens a tab on an id no list holds, and it closes at a later list. Expected: accepted or refused, stated.

6.14. An account that never ran Claude shows its first-run screens before any prompt. Expected: `asking`, by the rule of 3.1.

## 7. ADRs

None. `ls docs/adr`: "No such file or directory". `find . -iname "adr*" -o -iname "glossary*"` outside `node_modules` prints nothing. `orchestrator-state.md:11` lists only `spec.md` under `standards`.

## 8. Dictated text

`grep -n "Claude asks a question" .scratch/migration/agents/briefs/O240.md`: lines 34, 48, 49, 73, 122. The words are the existing value at `config/text/views/system/machine/usage.yml:73`. Holds.

No other line of a file is given word for word:
- Line 50 (item 8) gives the content of the Help text, not its words (2.2).
- The reason after a No answer has no words (4.6).
- The brief itself is ASCII: a grep for any byte outside printable ASCII printed nothing.

## Contradictions, untaken choices and paths

- Item 4 (a tick never ends the question) against item 5 (one id for two servers, a leftover is ended): see 6.1.
- Item 2 asks for every question to be known by its text, while the builder may start no Claude and is given one text: see 3.1.
- Item 3's fourth end against `context.ts:866`: see 3.2.
- Untaken visible choices: the words after a No answer, the group's words, what the opened tab does after the answer, the Help wording, and what happens when no folder of the workspace is there.
- Item 6's pressable words. `TreeSection`'s `end` stands outside the fold's press, so it fits, but it is handed no tabindex, unlike `actions`. A raw button is banned, so the brief should name the primitive and say that `ToolButton` or another draws amber words there.
- Missing paths: `model-machine.ts`, the client files of 1.2, and `tests/server/machine/pty/agent-pane.test.ts` if the prefix rule goes. `context.ts` has 5 lines left and `pty/sessions.ts` 13 (867 lines); the brief names only the first.
- Probably not needed: `src/lib/state/system/machine/usage/usage.ts`, and `src/lib/data/model/index.ts` unless a type is added. `config/text/statusbar.yml` is needed only if the group's words get a key.

## Declined to judge

- Which question Claude shows for a repository, a worktree or a folder with `.mcp.json`, and where it records a repository's trust: I may start no Claude and read no account file. The program's texts show the forms exist, not when each appears.
- The captured home-folder screen: taken as given.
- Whether the races of 6.1 and 6.2 occur in a live run: read from the code, not run.
- The look of the amber words in the heading: no page was run.
- The test files and checks of "Verify before you report", other than `unused-exports.sh` and the grep of check 8: not run. All 13 folders check 2 names exist (`ls -d`).

## Closed

Each by a change to `agents/briefs/O240.md`, before the preparation commit. The screens were captured by the session in a private tmux, none answered: a plain folder, a repository's top folder, a folder inside a repository, a worktree, a folder with `.mcp.json`, a repository and a plain folder below a trusted folder.

- 1.1, 1.2, 1.4: item 5 names the flag `background` with every reader, and the paths are listed; the key `remote_asking` stays the one key.
- 1.3, 6.10: item 5 has the mark decide what the prefix decided; `agent-pane.test.ts` is listed.
- 1.5: decision 8; `index.ts` is off the paths.
- 2.1: the section "What a reader sees, before and after", with a drawing; its lines are in the state file.
- 2.2: item 8 gives the three bullets word for word.
- 3.1, 5.1, 6.14, 4.10: the captured screens are premises; item 2 goes by the list of choices; case C7; check 8.
- 3.2, 6.3, 6.4: the premise is corrected; item 3's fourth end; case C13.
- 3.3: the premise says it.
- 3.4: the premise on what Claude trusts; item 1; case C3b; decision 1.
- 3.5: no change needed, as the finding says.
- 4.1, 6.2: item 5, "Two servers on one tmux, and a rebuild"; case C12.
- 4.2: case C13. 4.3: item 4 and case C8. 4.4: case C14. 4.5: item 1 and case C5.
- 4.6, 5.3: item 3's reason and its words.
- 4.7, 5.5: item 7 and case C17. No group draws usage since O238, and the words stand in front of the figures.
- 4.8, 4.9, 5.4: no change needed.
- 5.2, 5.8: the landing's checks are named under "Verify before you report".
- 5.6: case C18. 5.7: item 5 and case C19.
- 6.1: item 5 and case C12b; decision 7.
- 6.5: item 3 and case C10. 6.6, 6.13: item 5. 6.7: item 3, `POLL_MS`. 6.8, 6.9: items 2 and 3, case C9.
- 6.11: item 5 and case C20. 6.12: item 5's last bullet.
- Item 6's primitive: item 6 says one of `src/lib/ui`.
- Dictated after the check, held against `spec.md`: the three Help bullets and the words of `question_refused`.

## Usage

ac3eeff5e5a1fabb6, claude-opus-5-6, 295846 tokens, 49 tool uses, 418 s.
