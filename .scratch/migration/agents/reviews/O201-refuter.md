# O201 refuter report

## Verification lines, verbatim (run from /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O201)

1. `npx prettier --check src/lib/state/client/socket.svelte.ts tests/state/client/socket.test.ts`
```
Checking formatting...
All matched files use Prettier code style!
exit 0
```
2. `npx eslint src/lib/state/client/socket.svelte.ts tests/state/client/socket.test.ts`: printed nothing, `exit 0`.
3. ASCII gate (the perl command of the brief) over the two files: printed nothing, `exit 0`.
4. `nice -n 10 npm run check`:
```
1795989135615 COMPLETED 4692 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
```
5. `npm run diagrams`: `exit 0`. A `shasum docs/diagrams/*` taken before and after the run compared equal (`diff exit 0`), so it rewrote nothing beyond what the diff already holds. `git status --short` afterwards:
```
 M docs/diagrams/channels.dot
 M docs/diagrams/channels.svg
 M src/lib/state/client/socket.svelte.ts
?? .scratch/migration/agents/reviews/O201-report.md
?? tests/state/client/socket.test.ts
```
6. `unset TMPDIR; nice -n 10 npx vitest run tests/state/client tests/state/sessions/terminal --reporter=dot --maxWorkers=4`:
```
 Test Files  12 passed (12)
      Tests  106 passed (106)
```
7. `sh utils/unused-exports.sh > <scratchpad>/unused.txt` diffed with `.agents/worktrees/migration-O201-base/unused-exports.txt`: `unused exit 0`, `diff exit 0`. The step adds no line.
8. History-word grep over the added lines of `socket.svelte.ts` (`git diff 79e2ed836 -U0`) plus the whole new test file:
```
36:import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
231:beforeEach(() => {
```
Both hits are the vitest function name in code. Neither is in a comment or a test title.
9. Head and doc comments: my own read is under Standards below.
10. Cases after the change: `npx vitest run tests/state/client/socket.test.ts tests/state/sessions/terminal/moved-pane-screen.test.ts --reporter=verbose --maxWorkers=4`. All 11 rows and both G90 tests printed `<check mark>`, for example:
```
 <check mark> |unit| tests/state/client/socket.test.ts > the channels a subscribe message names > 'the open of the socket names every ch<ellipsis>' 13ms
 <check mark> |unit| tests/state/sessions/terminal/moved-pane-screen.test.ts > a Terminal pane that arrives in a page by a move > asks for the screen while another pane of the page reads the terminal 13ms
 <check mark> |unit| tests/state/sessions/terminal/moved-pane-screen.test.ts > a Terminal pane that arrives in a page by a move > keeps the channel while one pane reads, and lets it go with the last 1ms
 Test Files  2 passed (2)
      Tests  13 passed (13)
```

Extra runs:
- `npx vitest run tests/checks/diagrams --maxWorkers=4`, as asked, at a load average of 5.22. All three failures are `Error: Test timed out in 5000ms.`:
```
     <multiplication sign> is what the palette gives now 5276ms
     <multiplication sign> are what the source gives now, each file byte for byte 10290ms
     <multiplication sign> are named stale, every one at once, when an import and a publish are added 5488ms
 Test Files  2 failed (2)
      Tests  3 failed | 45 passed (48)
```
- To get the content result, I reran the byte-for-byte test alone with a longer timeout on my command line only (no config change): `npx vitest run tests/checks/diagrams/diagrams.test.ts --maxWorkers=1 --testTimeout=120000 -t "byte for byte"`:
```
 Test Files  1 passed (1)
      Tests  1 passed | 46 skipped (47)
```
  So the committed diagrams match the source byte for byte. The two other tests ran only under the 5 s timeout.
- `npx vitest run tests/checks/source/comment-width.test.ts tests/checks/source/history.test.ts tests/checks/source/strip-types.test.ts --maxWorkers=2 --testTimeout=120000`: `Test Files  3 passed (3)`, `Tests  9 passed (9)`.
- `awk 'length > 100'` over the two files: no line.

Commands the builder's report quotes, rerun:
- V6 reproduces: 106 passed.
- V4 reproduces: 4692 files, 0 errors.
- V7 reproduces: diff exit 0.
- V8 reproduces: the same two hits.
- `wc -l` reproduces: 493, 222, 349, 1844.
- `git diff 79e2ed836 --numstat` reproduces: `25 23` socket, `2 2` dot, `5 5` svg.
- `ls tests/state/client | wc -l` gives 4.
- The caller grep gives the same eight lines.
- The open items are empty in the current state file, now at lines 184-187 rather than the report's 175-183; the content is the same.
- Not reproduced: the report says the base copy holds `plan.yaml` and `unused-exports.txt`. `ls` of `migration-O201-base` shows only `unused-exports.txt`. No decision rests on this.

## Verdicts, items of "What to build"

1. Only the added channels: **holds.** `subscribe` (`socket.svelte.ts:245-251`) dedupes the names (`given`), adds the ones it does not hold, and sends either `added` or, with `again`, every name given, once and only when the list is non-empty. `subscription(names)` sets `sentToken`. The open listener (`:302`) sends `subscription(channels)`. The doc comment `:237-244` is rewritten. Rows 2, 3, 4, 5, 7, 10 and 11 pass.
2. connect on an open socket: **holds.** On an open socket (`:178-183`) `connect` calls `subscribe(names)`. Otherwise it sets `channels = [...new Set(names)]` and opens a socket only when `live === null`. The comment at `:179-181` says this. Row 9 passes. See Proof P1 and P2 for what the rows do not distinguish.
3. Comments and diagrams: **holds.** I read the head comment `:1-37` and the comment above `subscription()` `:208-209`; both are still true. `shapes.ts:144-145`, `apps.svelte.ts:92` and `apps.svelte.ts:351-353` are still true. `npm run diagrams` leaves the diagrams in the diff, which match byte for byte. Standards S1 covers one sentence in the rewritten `connect` comment.
4. The test: **holds.** `tests/state/client/socket.test.ts` has one describe 'the channels a subscribe message names' with an 11-row `it.each` table. Its head comment opens 'Layer 2, client state tests.' and says it does not cover the server's answer. It uses fake timers (`beforeEach`), and the 106 tests of the folders ran in 250ms. G90's test is unchanged (not in `git status`). The brief predicted six rows failing on the unchanged tree; eight do (rows 5 and 8 fail on their setup frames). The builder reported this in its first section, and my reading of the base code reproduces it.

## Verdicts, Cases

- Case 1: **met.** The row passes; on the base, the open sends `subscription()` of the list (base `:300`).
- Case 2: **met.** The row passes. On the base it fails: an added name sends the whole list (base `:241-246`).
- Case 3: **met.** The row passes; the base sends nothing too.
- Case 4: **met.** The row passes; on the base, the whole list.
- Case 5: **met.** The row passes. Its third frame (`['pty:t1']`) can only come from the `again` branch. On the base the row fails on its setup frame, as reported.
- Case 6: **met.** The row passes; `send` returns false on a socket that is not open, and the open names the list.
- Case 7: **met.** The row passes. On the base `added` keeps `x` twice.
- Case 8: **met.** The row passes. On the base it fails on its setup frames, as reported.
- Case 9: **met** as the case is written; see P1.
- Case 10: **met.** The row passes; on the base both subscribes are the whole list.
- Case 11: **met.** The row passes; on the base the second message is the whole list.
- Case 12: **met by reading; the run is not verifiable by me.** `subscription(named)` reads `writes.writeToken()` at every send (`:210-212`), so the next subscribe carries a newly installed token. The builder's case-run program was removed, and recreating it would be a file write.
- Case 13: **met.** My run: both G90 tests pass.
- Case 14: **met by reading.** The callers are `apps.svelte.ts:355`, `disk.svelte.ts:168` (`track` subscribes only when its `channels` map lacks the name, `:165-169`, so one name per open), `pty-wire.ts:91` and `pty-wire.ts:111` (both with `again`), and `+page.svelte:296` (`connect` in `onMount`, before any socket). The senders are the open listener `:302`, `connect` `:176-191`, `subscribe` `:245-251`, `onToken` `:218-223` (unchanged) and `wholeOf` `:452`. Each sends what the report's caller section says.

## Spec

none. Every changed path is on the write list (`git status --short`). No dependency is added. Each premise I checked reproduces at base 79e2ed836: connect `:176-177`, subscription `:208`, onToken `:216`, subscribe `:241`, open send `:300`, wholeOf's subscribe `:450`, diagram line `:438`, `PER_SOCKET = 200` at `open-files.ts:54`, `Hub.subscribe` at `channels.ts:137`, `subscribed` and `#attach` at `channel.ts:444` and `:591`, `trackLanguages` at `apps-hosts.ts:216`, and `docs/adr` absent.

## Proof

- **P1** (`tests/state/client/socket.test.ts:176-184`): item 2's rule that `connect` on an open socket keeps the names it held (decision 4) has no row that depends on it.
  ```
  one.socket.connect([...CONNECTED, 'y']);
  ...
  sent: [subscribed(...CONNECTED), subscribed('y'), subscribed(...CONNECTED, 'y')]
  ```
  The argument contains every held name. A `connect` that replaced the list with `names` and sent only the added names would produce exactly these frames. **Failure scenario:** a later change makes `connect` on an open socket drop held channels from the list. They stay subscribed on the server, are never asked again at a reconnect, and this row stays green. A row such as `connect(['y'])` on the open socket followed by a reconnect naming `portfolio`, `config` and `y` would cover it. Case 9 as the brief wrote it has the same blind spot, so adding the row needs the orchestrator's word.
- **P2** (`socket.svelte.ts:185`, `channels = [...new Set(names)]`): the dedupe in `connect` on a socket that is not open has no row; every row connects with `['portfolio', 'config']`. The duplicate-name `again` path (`subscribe(['pty:t1','pty:t1'], true)`) also has none. **Failure scenario:** the dedupe in `connect` is lost, and a page that passes a name twice names it twice at every open with the suite green. G154 says the open names each channel once. No caller passes a duplicate today. Same remedy and same need for the orchestrator's word as P1.
- **P3** (report, "The cases' first run"): the per-row failing frames on the unchanged tree are paraphrased from diffs, not quoted as printed. The quoted vitest lines (`expected [ { type: 'subscribe', <ellipsis>(2) }, <ellipsis>(1) ] ...`) are vitest's own abbreviation and do not show the channels. My reading of the base `subscribe` and `connect` (`git show 79e2ed836:src/lib/state/client/socket.svelte.ts`) gives the same frames: 8 rows fail and rows 1, 3 and 6 pass. No decision rests on the wording.

## Standards

- **S1** (`src/lib/state/client/socket.svelte.ts:179-181`): one sentence of the new comment is false.
  ```
  // Already connected: the server keeps every channel the socket subscribed until it
  // closes, so the list keeps the channels it holds and a subscribe message names the
  // added ones alone, as subscribe() sends it.
  ```
  "The server keeps every channel the socket subscribed until it closes" does not hold for a `source:` channel the page unsubscribed: the server drops it (`src/lib/server/root/socket.ts`, the unsubscribe branch calling `openFiles.unsubscribed` and `hub.unsubscribe`), and `unsubscribe`'s own doc comment (`:253-259`) says so. **Failure scenario:** a reader takes the comment as the server's rule and relies on an unsubscribed file channel staying polled. Rewording to "every channel the list holds stays subscribed on the server until the socket closes" would make it true.
- Otherwise none.
  - No non-ASCII (gate).
  - No history words (grep above).
  - Both files are under the size limit (493 and 222 lines).
  - No file-scope mutable state in the test (`rows`, `CONNECTED`, `TOKEN` and `A` are only read).
  - Comment width passes `comment-width.test.ts`.
  - The other changed names: `subscribe`, `subscription` and `connect` appear in docs only in the diagrams. The comments of `moved-pane-screen.test.ts:1-10`, `terminals.svelte.ts:36-38` and `data/model/index.ts:274-276` are still true.

## Behaviour

- **B1** (report, "Behaviour that changes", second bullet): the before of the terminal bullet names only file opens ("at each file open"). By reading the base, the whole-list resend also happened in three other places:
  - when a pane started reading a terminal the list did not hold (`pty-wire.ts:111`, `again` true with an added name, base `:242-245` sends the whole list);
  - when `wholeOf` asked again for a channel the list did not hold;
  - on the first `app-` subscribe on an open socket.
  Each of these attached every held `pty:` channel again. `#attach` sends version 0, which `subscribePty` passes on as scrollback (`received.version === 0`, `pty-wire.ts:105-107`). It also resent `portfolio`, `config` and `feeds`. The caller section gives each of these a one-clause before and after, but not the effect on the other terminal panes. **Failure scenario:** the look on landing checks only file opens. A change in what other Terminal panes receive when a new terminal pane opens (no scrollback resent to them now) goes unlooked-at. What the grid draws on such a resend was not verified by me.
- Checked and found as stated:
  - `connect` on a socket that exists but is still connecting (`live !== null`, not OPEN): the list is set to `names` with duplicates removed and nothing is sent. This is the base's behaviour apart from the dedupe; the report's judgment call 2 states it.
  - The `again` path from `wholeOf`: one message naming that channel. Before, a channel the list held gave the same message, and one it did not hold gave the whole list. Stated.
  - `sendResize` (`pty-wire.ts:85-93`): it asks again only for a held `pty:` channel, which was `[pty]` alone before and after. Unchanged.
  - `onToken`: unchanged (`channels: []`).
- The server with each message (read, not run):
  - `attachSocket` (`root/socket.ts:202-221`) marks the sink writable on a valid token, passes `source:` names to `openFiles.subscribed` (which skips held ones), gives the Hub the non-`pty:`, non-`lsp:`, unrefused names (`Hub.subscribe` replays only the named channels and keeps every earlier one in `subscriber.channels`), and gives `terminals.subscribed` only the named `pty:` channels.
  - `trackLanguages` raises `opened` only for the `source:` names in the message.
  - The refused-channel bullet of the report matches `open-files.ts:203-231`.

## Declined to judge

- The first run of the new test on the unchanged tree, as a run: it needs the base `socket.svelte.ts` placed where its imports resolve. Writing into the worktree is forbidden, and the permission system refused building that copy in my scratchpad. I judged it by reading the base through `git show 79e2ed836:src/lib/state/client/socket.svelte.ts` (see Cases and P3).
- Case 12's case-run program: it was removed before the report, and recreating it would be a file write. Judged by reading.
- The builder's Case 14 grep "on the unchanged tree": I ran the same grep on the changed tree. Only `socket.svelte.ts` changed under `src`, so the hits are the same.
- `palette.test.ts` and diagrams' 'are named stale ...': they timed out at 5000 ms under load. I did not rerun them with a longer timeout; only the byte-for-byte test was.
- The server's answer to the new messages, and what a Terminal grid draws on a resent scrollback: read, not run.
- The landing timing in Chrome: it is the orchestrator's measure.
- `npm run test:quick` and `npm test`: not run, per the brief.
- Any fact needing another git command (log, the branch, the commit graph): not checked.

Usage: aad9008f620bbe6c0, claude-opus-5-5, 159907 tokens, 34 tool uses, 8m 18s.

## Closed

- P1: fixed at landing. A row of the test has `connect(['y'])` on the open socket and a reconnect, which must name `portfolio`, `config` and `y`, so a `connect` that dropped held names fails it.
- P2: fixed at landing. A row connects with a name given twice and checks the open names it once, and a row asks again for `['pty:t1', 'pty:t1']` and checks the message names it once.
- P3: no change. The reviewer's reading of the base reproduces the eight failing rows; the landing quotes the rows' first run as the builder's report gives it.
- S1: fixed at landing. The comment in `connect` says that every channel the list holds stays subscribed on the server until the socket closes.
- B1: the booking states it. Before, every subscribe that added a channel (a file opened, a Terminal pane reading a terminal the page did not hold, `wholeOf`'s ask for a channel the page did not hold, the first `app-` subscribe) named the whole list, which attached every held terminal again and sent its scrollback to its panes again, and resent `portfolio`, `config` and `feeds`. After, each such message names its own channels. The landing look opens a Terminal pane beside one that reads a terminal and checks the other pane is not drawn again.
