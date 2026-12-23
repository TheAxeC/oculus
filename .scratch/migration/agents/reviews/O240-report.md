# O240 report: the usage figures of a workspace without a hub, and Claude's question at the start of a usage check

Everything in the brief and in repair round 1 is done. No screen was looked at in a browser and no real Claude or tmux was started, as the brief forbids: every run below is against a stand-in for tmux and for the clock, and the looks the landing owes are listed at the end.

## Open items of the state file, verbatim

Visible changes of O240, before and after (nothing to rule on):
- Usage view, a workspace without a hub, an account that trusts one of its folders: before, red with "down 5m"; after, green with new figures.
- An account whose Claude asks a question: before, a red dot and "down 5m" at the right of its heading; after, an amber dot and "Claude asks a question" there, and a press on the words opens Claude's screen in a terminal tab.
- After No: the Refresher line says "down since 16:40: Claude's question was not answered with yes"; the next refresh asks again.
- Status bar: before, "usage down" in front of the figures; after, "Claude asks a question" there.
- Remote Control, a folder inside a repository the account does not trust: before, "connecting" for ever; after, "Claude asks a question".
- Help, Usage: three new lines (`agents/briefs/O240.md`, item 8).

## Repair round 1

### Item 1: a usage session belongs to the server that started it

Built:

- `usageId({ account, server })` in `session.ts`: the id follows from the account's folder and `process.pid`.
- The mark (`usage-mark.ts`) holds the account's folder and the server's process id. A mark without a process id does not parse, so it is no mark. The folder and the trust it held served only the taking over and are out of it; the check keeps them itself.
- Before a check starts its session, `clear` in `refresh.ts` reads the list and ends every marked session whose server no longer runs (`processRuns`), and this server's own for the account. A list that fails ends nothing.
- A check always starts its own session. `asksHere`, `markOf` and `usageSession` are gone, and so is the branch that explained a missing session by another server's yes. A session gone while its question stands is `question_refused`.
- `watchUsageRefresh` takes `pid` and `runs` beside `run`, `now` and `pause`, so a run can stand in for two servers. The server passes neither.
- The comments of `refresh.ts`, `session.ts`, `usage-mark.ts`, `pollers.ts` and `idFrom` in `remote/sessions.ts` say what is true with a session per server.

Proof: R1 to R9 and the brief's cases below.

### Item 2: the settings say what the sessions are

"hidden" is gone from the help of `usage_refresh_min` and of `usage_refresh_model` in `config/options/behavior.yml`, from the comment in `config/defaults/behavior.yml`, and from a comment in `usage/watch.ts` found by the search. Proof: `git diff config/options config/defaults`, and a search for "hidden" beside usage or refresher over src, tests, docs, config (without `local.yml`) and utils, whose other hits were CSS and `aria-hidden`.

### The round's cases

Two servers with the process ids 101 and 102 on one tmux stand-in, one clock, and a stand-in for the process ids that run. S1 and S2 are the first and the second session id. The states are server 1 / server 2.

| Case | First run, the worktree as it stood | Run after the change |
|---|---|---|
| R1 | server 1's session killed and replaced; `asking / asking` | `asking / down(refresh_failed)`; server 1's session kept, no key in it; server 2 started and killed S2 alone |
| R2 | one session, about B; a yes to B: `running / asking`, server 1 typed into it | two sessions, `/A /B`, two ids; a yes to B: `asking / running`; one `/usage` in B, no key in A |
| R3, looks 0, 1300 and 4900 ms apart | `running / running`, both through one id | `running / running`; S1 read and ended; S2 ended, started anew, read, ended; events of 2: refreshing, asking, refreshing, running; no `down` |
| R4, MCP question in a trusted folder | `running / down(question_refused)` | `running / asking`; events of 2: refreshing, asking |
| R4, home folder | `running / down(question_refused)` | `running / asking`; events of 2: refreshing, asking |
| R5 | server 2 `down(question_refused)`, no session | one kill, S1; server 2 `asking`, 1 session |
| R6, left by processes 7, 7 and 8, two more of 102, which runs | all five still there | the three ended, the two of 102 left |
| R6, the list fails | all five still there | all five still there |
| R7, own id and own mark | taken over, no command | kill, then `new-session`; `asking` |
| R7, own id, no mark | `down(start_failed)`, left alone | `down(start_failed)`, left alone, no key |
| R8 | one kill, then `new-session` under the same id | the same; published by the first since its close 0; events of the second refreshing, asking |
| R9, server 2 starts at 3100 and 4000 ms | `down(refresh_failed) / running` | `running / running`; one `/usage` in S1, one in S2 |
| R9, server 2 starts at 9000 ms, after the first check | `running / running` | `running / running` |

One case beside the round's, run after the change: two servers with two accounts each start together over five sessions a dead server left. All four accounts `asking`, none of the five left, four ids, four sessions; both closed, no session left.

The brief's cases gave the same results before and after the round, but for C12b's first line, which item 1 changes.

### The findings of the review

- Spec 1 and 2, Proof 1 and 2, Behaviour 1: ended by item 1 (R1, R2, R4, R5, R9).
- Spec 3: closed by the round's sentence; no code changed.
- Standards 1: ended by item 2.

## The cases of the brief: first run on the unchanged tree, and the run on the built tree

Each case is a run of a small program under `node`, with a tmux stand-in, a stepped clock and account files in a scratch folder. The programs lay in `.agents/scratch/` and are removed. "keys" counts `send-keys` commands; HOME is the home folder. The right column is the last run, after the round's last change.

| Case | First run, unchanged tree | Last run, built tree |
|---|---|---|
| C1 | `/hub` | `/hub` |
| C2 | both accounts HOME | `/B /C` |
| C3 | both ways HOME | link in the workspace `/link`; link in the record `/B` |
| C3b | all seven HOME | in a repository `/over/repo/sub`, its top `/over/repo`, a worktree `/wt`, inside it `/wt/in`, a plain folder below a recorded one `/plain/deep`; a repository below a recorded folder, and a folder inside it: not trusted, `/first` |
| C4 | HOME | `/C` |
| C5 | none trusted HOME; no folder HOME; none there HOME | `/A`; HOME; HOME |
| C6 | all HOME, no throw; figures `x@y.z five_hour 12` where the other parts read | odd files `/A`, a bad record beside a good one `/B`, no throw, the same figures |
| C7 | six screens, with and without a hub: `down(refresh_failed)`, 1 `new-session`, 2 `kill-session`, keys 2, sessions 0 | all twelve `asking`, 1 `new-session`, no key, no kill, sessions 1 |
| C8 | first, queued and later press not answered; 5 `new-session`, 9 `kill-session`, keys 10; refreshing and down in turn | `starting press answered true queued answered true asking`, `later press answered true`, `since kept true`, 1 `new-session`; events refreshing, asking |
| C9 | `/usage` and Enter typed into the question; events refreshing, running | events refreshing, asking, refreshing, running; `/usage`, Enter, one `kill-session`; sessions 0 |
| C10 | failed look `down(refresh_failed)`; gone the same; next tick starts anew, keys 4 | `after failed look asking`, `looked again asking`, `gone down(question_refused)`, `next tick asking` with a second `new-session` |
| C11 | `running`, keys 2 | `logged_out(login_required)`, keys 0, sessions 0 |
| C12 | published after close 0; the first refresher's late kill falls after the second's start; second `down(refresh_failed)`, sessions 0 | published after close 0; one kill, then `new-session`; second `asking`, sessions 1; after both closed 0 |
| C12b, now R6 and R7 | every leftover killed, started in HOME, `/usage` typed, also the one without the mark | this server's own leftover, whatever it shows: kill, `new-session`; no mark: only a refused `new-session`, `down(start_failed)`, session left |
| C13 | five ways: ended and started again in HOME or the hub, never in B or C | all five `asking -> running`: B in `/B`, A in `/A`, the hub in `/hub`, A taken out in `/B`, another workspace in `/C` |
| C14 | `refreshing`, keys 2 | `asking`, 1 `new-session`, no key |
| C15 | four screens, all `running` | all `running` |
| C16 | six screens, all `down(refresh_failed)`, keys 2 | all `asking`, keys 0 |
| C17, with down | `usage down`, warning | `usage down`, warning |
| C17, with running | no words, no warning | `Claude asks a question`, warning |
| C17, with refreshing | `refreshing`, no warning | `Claude asks a question`, warning |
| C17, with logged_out | hover `Usage refreshers: ok. Logged out: b. Open Usage.` | hover `Usage refreshers: Claude asks a question. Logged out: b. Open Usage.` |
| C18 | `oculus-usage-gmail` left out of the terminals; pane `{terminal: null, usage: true}` by prefix; one running agent | the marked session listed `background true`, `foreign false`; pane `usage: true` by mark; the reader's list leaves it out; no rename (`byHand true`); no session linked to it; own process rows only the reader's shell; Stop answers `400 {"error":"not-ours"}` with only `list-sessions` sent |
| C19 | both start `oculus-usage-same`: one session, the second `down(start_failed)` | two ids, both `asking`; two other ids for Remote Control over the same folder |
| C20 | repository `connecting`, folder `asking`; keeper over a usage session: no command | repository `asking`, folder `asking`; keeper over a usage session: no command, sessions 1 |

- C9, C11 and C15: the first program did not tell the prompt's Enter from the question's. The results above are from the corrected program, run on the unchanged tree too.
- C18, the closing of a tab: read off `terminals.svelte.ts:666`, where `runningOf` leaves out a terminal with `background`, so closing the tab ends nothing.
- C18, the press on the words: read off `Account.svelte`, `showTerminal(terminal, '', false)`, the call a Remote Control row makes.

Beside the cases: `close()` at 0, 500, 1500 and 6000 ms with a slow list, start, capture or none, over an asking and a ready screen (32 runs): published 0, sessions 0, `ended`, `ready` and the press all settled, at most 1 kill.

## DONE / NOT DONE

| Item | State | Proof |
|---|---|---|
| 1. Start folder | DONE | C1 to C6 |
| 2. Question known before typing | DONE | C7, C14, C15, C16, C20 |
| 3. `asking` and its ends | DONE | C9, C10, C11, C12, C13 |
| 4. Ticks and presses | DONE | C8 |
| 5. Terminal tab, mark, `Terminal.background`, a session per server, rebuild | DONE | R1 to R9, C12, C18, C19, C20, the close runs |
| 6. Usage view | DONE in code, not seen in a browser | C17 words `amber`, `Claude asks a question`; `Account.svelte` read; `npm run check` |
| 7. Status bar | DONE in code, not seen in a browser | C17 |
| 8. Three Help bullets | DONE | `git diff docs/HELP.md`, three added lines, word for word |
| 9. Comments and documents | DONE | the lists under "Comments" |
| Round 1, item 1 | DONE | R1 to R9 |
| Round 1, item 2 | DONE | `git diff config/options config/defaults` |
| Check 1, `npm run diagrams` | DONE | exit 0 |
| Check 2, vitest over the brief's list | DONE | see below |
| Check 3, prettier | DONE | `All matched files use Prettier code style!` |
| Check 4, eslint | DONE | exit 0, no output |
| Check 5, `npm run check` | DONE | `COMPLETED 5009 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS` |
| Check 6, ASCII gate | DONE | nothing printed |
| Check 7, unused exports | DONE | `322` |
| Check 8, `Trust this` | DONE | one line, `src/lib/server/machine/usage/remote/screen.ts:31` |
| Check 9, `USAGE_PREFIX` | DONE | `names.ts`, `transcript-name.ts`, `stores/transcripts.ts`, `usage/accounts.ts`, `usage/session.ts`: each reads or writes Claude's own `--name` |

Check 2: `Test Files  11 failed | 341 passed (352)`, `Tests  12 failed | 4819 passed (4831)`. All twelve are `Error: Test timed out in 5000ms.`; `uptime` gave a load average of 28.83 as the run ended. The files: `diagrams`, `palette`, `catalog-file-keys`, `comment-width`, `history`, `keys`, `decks`, `hub-portfolio`, `host-manager`, `placeholders` and `website-watch`. Those eleven files alone with `--testTimeout 180000 --hookTimeout 180000`: `Test Files  11 passed (11)`, `Tests  127 passed (127)`.

In this round the last round of checks ran twice whole: the first had one red line in a file of the step, prettier on `session.ts` (one missing space), fixed before the second, which is quoted above. A run before those two was stopped during vitest, for a change to a comment. No whole-suite command was run. The step adds no test.

## Files, with line counts

The brief names no base copy, so the list is from `git status` and `git diff`: 47 files changed and 3 new. "Outside" marks a path outside the write lists of the brief and the round, with its reason.

| File | Lines |
|---|---|
| `src/lib/server/machine/usage/session.ts` (new) | 91 |
| `src/lib/server/machine/usage/start-folder.ts` (new) | 68 |
| `src/lib/server/machine/pty/start/usage-mark.ts` (new) | 35 |
| `src/lib/server/machine/usage/refresh.ts` | 573 |
| `src/lib/server/machine/usage/accounts.ts` | 598 |
| `src/lib/server/machine/usage/watch.ts` | 217 |
| `src/lib/server/machine/usage/remote/screen.ts` | 119 |
| `src/lib/server/machine/usage/remote/sessions.ts` | 177 |
| `src/lib/server/machine/pty/sessions.ts` | 871 |
| `src/lib/server/machine/pty/panes/listing.ts` | 217 |
| `src/lib/server/machine/pty/routes.ts` | 562 |
| `src/lib/server/machine/processes/read.ts` | 159 |
| `src/lib/server/transcripts/names.ts` | 10 |
| `src/lib/server/transcripts/account-file.ts` | 67 |
| `src/lib/server/root/context.ts` | 875 |
| `src/lib/server/root/watch/pollers.ts` | 234 |
| `src/lib/data/model/accounts/model-usage.ts` | 115 |
| `src/lib/data/model/machine/model-machine.ts` | 873 |
| `src/lib/data/model/machine/session-link.ts` | 73 |
| `src/lib/state/sessions/terminals.svelte.ts` | 760 |
| `src/lib/state/sessions/folds.ts` | 597 |
| `src/lib/state/sessions/terminal/terminal-payloads.ts` | 146 |
| `src/lib/views/sessions/terminal/Terminal.svelte` | 494 |
| `src/lib/views/sessions/terminal/list/tab-actions.svelte.ts` | 150 |
| `src/lib/state/system/machine/usage/usage-words.ts` | 165 |
| `src/lib/state/system/machine/usage/remote-words.ts` | 47 |
| `src/lib/state/workbench/navigation/status.ts` | 840 |
| `src/lib/shell/status/entries/bar-entries.svelte.ts` | 271 |
| `src/lib/views/system/machine/usage/Account.svelte` | 330 |
| `src/lib/views/system/machine/usage/AccountSection.svelte` | 90 |
| `config/text/views/system/machine/usage.yml` | 101 |
| `config/options/behavior.yml` | 2147 |
| `config/defaults/behavior.yml` | 1029 |
| `docs/HELP.md` | 676 |
| `docs/diagrams/layer-server.dot`, `.svg`, `layers.dot`, `.svg` | 173, 855, 101, 556 |
| `tests/server/machine/usage/logged-out.test.ts` | 261 |
| `tests/server/machine/pty/agent-pane.test.ts` | 672 |
| Outside: `src/lib/server/core/paths.ts`, takes `isFolder` and `sameFolder` from the keeper, so the start folder uses the one copy | 105 |
| Outside: `src/lib/server/machine/usage/remote/keeper.ts`, its two private copies are gone | 364 |
| Outside: `src/lib/server/files/roots.ts`, `repositoryTopOf` is exported, so the rule for a repository's top exists once | 252 |
| Outside: `src/lib/server/machine/usage/command.ts`, its comment names `session.ts` | 19 |
| Outside: `src/lib/data/sources/config/local.ts`, a comment said the label names hidden usage sessions | 835 |
| Outside: `src/lib/state/system/machine/usage/usage-bar.ts`, the comment on `lead` | 119 |
| Outside: `src/lib/ui/tree/item-props.ts`, `TreeItem.svelte`, `TreeSection.svelte`: `end` is handed the tabindex, as `actions` is, so the words are reached by the keyboard | 139, 498, 264 |
| Outside: `tests/server/root/context-fixture.ts`, the stand-in refresher gains `ended` | 278 |

On the write list and unchanged, since nothing in them became false: `pty/start/remote-mark.ts`, `config/text/statusbar.yml`, `docs/apps.md` (it does not name the flag). `src/lib/server/machine/usage/` holds 10 items, the limit.

### Existing assertions changed

- `logged-out.test.ts`: `['kill-session', '-t', 'oculus-usage-backup']` is `['kill-session', '-t', SESSION]`, with `SESSION = sessionName(usageId({ account: ACCOUNT.dir, server: process.pid }))`. The held capture is found by `args.includes(SESSION)` where it was `args.join(' ').includes('backup')`. The option `hub: '/oculus-test-no-such-folder'` is `workspace: () => WORKSPACE`, three times.
- `agent-pane.test.ts`: the session `oculus-usage-1` is `oculus-d4e5f6-claude` with the usage mark. A new line expects that it alone is `background`. The row `['d4e5f6-claude', false, undefined]` stands first, so `read[2]` is `read[3]`, twice.

## Judgment calls

1. "The folder the question is about is trusted by now" starts the check anew only while the question about trust is on the screen and the folder was not trusted at the start. Without that, a question about an MCP server in a trusted folder would start the check anew without end, against C14.
2. The whole history of the session is read to tell a question, and only the part in view to tell a missing login and to read the sheet, since a login made at a question leaves its words above.
3. This server's own leftover is told by its mark, the account and the process id together. An id that two servers' digests happened to share would otherwise let one end the other's session.
4. The refresher answers `ended`, and the next one waits for it through the option `after`; `pollers.ts` holds the chain.
5. The tab of a usage session is named by the folder it runs in, as a Remote Control row's tab is.
6. The text key `usage.remote_asking` is `usage.asking`, read by the Usage view, the Remote Control rows and the status bar.
7. In `StatusWords`, `usageDown` (yes or no) is `usageNeeds` (the words, empty for nothing), so the bar's words, warning and attention follow one value.
8. A line that starts with `>` does not count as Claude's prompt; the brief describes only U+276F.

## Every visible change, before and after

- Usage view, a workspace without a hub, an account that trusts one of its folders: before, red, "down 5m", no new figures; after, green and new figures.
- The dot of an account whose Claude asks a question: before, red; after, amber.
- The right of its heading: before, "down 5m" in red; after, "Claude asks a question" in amber, also with the account folded; a press opens Claude's screen in a terminal tab.
- Its Refresher line: before, "down since 16:40: the usage refresh failed"; after, "Claude asks a question".
- Claude's screen after a yes: before, there was none to open; after, `/usage` runs in it and the tab closes once the figures are read.
- After No, or a Claude closed without a yes: "down since 16:40: Claude's question was not answered with yes"; the next refresh asks again.
- Status bar: before, "usage down" in front of the figures; after, "Claude asks a question" in the warning colour. Hover: before, "Usage refreshers: down. Open Usage."; after, "Usage refreshers: Claude asks a question. Open Usage."
- Remote Control, a folder inside a repository the account does not trust: before, "connecting"; after, "Claude asks a question".
- Help, Usage: the three lines of item 8.
- Settings, the help of `usage_refresh_min`: before, "which hidden usage sessions make"; after, "which usage sessions make". Of `usage_refresh_model`: before, "The model the hidden usage sessions are started with"; after, "The model the usage sessions are started with".

## Anything in the brief that was wrong

- The sentences about two servers that share a question are the ones round 1 replaces.
- `config/text/statusbar.yml` is on the write list; the words come from `usage.asking`, so the file needed no change.
- Round 1's sentence that two servers never hold the same id for one account holds but for a clash of the digest: an id has six hexadecimal digits, the shape `isOwnTerminal` takes. On a clash neither ends the other's session, and the second to start is `down(start_failed)`; this is read off `clear` and `begin`, not run.

## Limits and sharp edges

- The question is told from screens the brief quotes from Claude 2.1.357. No live Claude confirmed them here.
- Two Oculus servers each ask their own question. A yes that Claude records as trust reaches the other at its next look, within 5 s (R3). Any other yes, the home folder's or one about an MCP server, is given once in each server (R4).
- A session left by a killed server stays while another program has that server's process id, and goes at the first check after that program ends.
- A tmux session named `oculus-usage-<label>`, left running by an Oculus without this step, is listed as a terminal Oculus did not start, until it is ended by hand: item 5 takes the prefix's meaning away.
- With no tmux server running, a check first asks again for a short while before it takes "no server" for an answer, as the Remote Control folders do.
- A server that ends before tmux answers its last commands can leave a session, which the next check of any server ends.

## Ids and async paths

- `usageId({ account, server })`: the same at each check of one server (R8); another account or another server gives another id (C19, R2). The words in front, `usage` and the process id, keep it from a Remote Control folder's id, which starts from an absolute path. Held by a session without the mark, that session is left alone (R7).
- A second check while one runs waits in the account's lane; while a question stands it is answered at once (C8). After `close()` nothing is published and each session is ended once (the close runs). A refresher that follows waits for the first's end (C12, R8). Two servers that end the same leftovers at once both go on (the run over five sessions).

## Comments

Rewritten, since the change made them false: the head comments of `refresh.ts`, `screen.ts`, `sessions.ts` (remote), `names.ts`, `account-file.ts`, `command.ts`, `core/paths.ts`, `Account.svelte`, `Terminal.svelte`, `TreeItem.svelte`; the doc comments of the flag in `model-machine.ts`, `session-link.ts`, `terminals.svelte.ts`, `folds.ts`, `terminal-payloads.ts`, `tab-actions.svelte.ts`, `routes.ts`, `processes/read.ts`, `listing.ts` and `pty/sessions.ts`; and those of `accounts.ts`, `model-usage.ts`, `usage-words.ts`, `usage-bar.ts`, `status.ts`, `pollers.ts`, `local.ts`, `watch.ts`, `item-props.ts`, `TreeSection.svelte`, `AccountSection.svelte`, `config/defaults/behavior.yml`. Read and still true: `remote-mark.ts`, `keeper.ts`.

History words, `grep -nEi` over the added lines for used to, no longer, previously, formerly, hidden and earlier: one hit, "a server that no longer runs", which speaks of a process. `history.test.ts` passes.

Changed names: `asksHere` and `usageSession(` have no line left in `src`, and the lines with `markOf` are other modules' functions. `remote_asking` and `usageDown` have no line in `src` or `tests`.

## Looks the landing owes

- Usage view, a workspace without a hub, an account that trusts a repository of it: green, and a new time of the last refresh.
- Usage view, an account whose Claude asks: the amber words at the right of the heading beside a neighbour's plan, open and folded, their focus ring whole, reached with the arrow keys and Tab, a press that opens the tab and does not fold the section.
- The terminal tab after a yes: `/usage` runs, the tab closes; after No: the Refresher line.
- Status bar with the question: the words in the warning colour in front of the figures, and the hover.
- A rebuild (a changed account) while a question stands: one session, still asking.
- Two servers on one tmux: two sessions, a yes in one, the other as R3 and R4 say.
- Remote Control, a folder inside a repository the account does not trust: "Claude asks a question".
