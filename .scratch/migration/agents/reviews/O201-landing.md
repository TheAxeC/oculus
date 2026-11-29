# O201 landing

Position: the migration plan, step O201, a file opened in the editor subscribes to its own channel alone, landed (503 of the plan's 547 step lines ticked). Next: Axel's ruling on open item 805; the app rebuilt from main and installed.

## Open items

- Open item 805 (2026-11-29, O201's look, no unticked step to fold it into): with the resend gone, a file opened in the editor still takes 0.4 to 1.0 s of the page's main thread in long frames in the 5 s after the open, all of it the editor's own work: a `ReadableStreamDefaultReader.read.then` handler in `build/client/_app/immutable/chunks/DCwtSfT0.js` (a 479812-byte chunk that holds katex and a stream read) of 117 to 185 ms per open, `setTimeout` handlers in the page node `nodes/2.eYe0Rnrm.js` of 72 to 125 ms, a `Response.json.then` in `chunks/CIkapcxl.js` of 83 ms, and smaller ones. Measured in Chrome on a scratch server on 8797 built with O201, over a copy of the research hub (`CLAUDE.md` 394 ms in 5 frames, `revision-roadmap.md` 1021 ms in 12 frames, a Python file 1035 ms in 12 frames). Which code these are is not yet read. (a) A new step: read which code each of those handlers is (the stream read first), and move it off the open's path or cut it, measured before and after with the same probe on the same opens. Pro: ends the editor slowdown Axel asked about, which is now the larger part of an open. Con: the cause is not yet known, so the step starts with finding it. (b) No step; the lazy option, since an open still blocks the page for up to a second. Recommendation (a).

## Agents stopped

The builder a43e82c8fb3459439, the brief check a706961de9ac6003d and the reviewer aad9008f620bbe6c0 had ended before the landing; the runner's agent listing (ListAgents) showed the reviewer as completed and no other subagent.

## NOT DONE

- The brief's last timing bound, each open's long frames under its before figure minus its socket frames, does not hold: 394 ms against 314 ms for `CLAUDE.md`. The frames left are the editor's own work, open item 805.

## What landed

O201 from base 79e2ed836, the whole step (wip commit baf55bd03) with the fixes at landing, 6 paths:

- `src/lib/state/client/socket.svelte.ts`: `subscribe` adds the names the list lacks, each once, and sends a message of those alone; with `again` it names every name given, each once. `subscription(names)` takes the names it sends, and the open listener passes the whole list, so a reconnect names every channel. `connect` on an open socket goes through `subscribe` and keeps the names held.
- `tests/state/client/socket.test.ts`: the test of the new entry G154, 'the channels a subscribe message names', 14 rows.
- `tests/state/client/socket-fixture.ts` (fix at landing): the WebSocket stand-in, the page's socket and the fake-page hooks, which `socket.test.ts` and G90's `moved-pane-screen.test.ts` import.
- `tests/state/sessions/terminal/moved-pane-screen.test.ts` (fix at landing): imports the stand-in from the fixture; its rows and their assertions are unchanged.
- `docs/diagrams/channels.dot` and `channels.svg`: `npm run diagrams` moved the reference `socket.svelte.ts:438` to `:440`.

Before, every subscribe that added a channel (a file opened, a Terminal pane reading a terminal the page did not hold, `wholeOf`'s ask for a channel the page did not hold, the first `app-` subscribe) named the whole list. The server then sent `portfolio`, `config`, `feeds` and every other held channel again, attached every held terminal again (sending its scrollback to its panes again), and raised `opened` for every open file in the app hosts. Now each such message names its own channels. A file the open files refused at their bound of 200 is asked again only at a reconnect or when its tab opens it again.

Fixes at landing:
- the `connect` comment (review S1);
- three rows: `connect(['y'])` on the open socket, a name `connect` is given twice, `again` with a name twice (review P1 and P2), their outcome on the unchanged code read, not run;
- the stand-in moved into the fixture, after the gate's first run failed `tests/checks/tree/duplication.test.ts` ('is not held anywhere under tests', three copies of 23, 13 and 9 lines).

## Checks

- Gate: `npm run diagrams && npm run docs:palette && npm run test:quick` in `.agents/worktrees/gate` at 4ea8d7873 with the range and the fixes: prettier, ASCII gate, svelte-kit sync, eslint, svelte-check (`0 ERRORS 0 WARNINGS`), vitest, vitest slow and vitest checks passed, `test:quick: 69.3 s; every command passed`.
- `sh utils/unused-exports.sh` against the base list: `diff` printed nothing.
- Main's staged diff equals the gate's: `git diff --cached` on main piped to `diff` against the gate's, which printed nothing.

## The look (the timing)

On a scratch server on 8797 with a scratch HOME over a copy of the research hub, in Chrome, with one probe: `WebSocket.prototype.send` wrapped for subscribe messages, `JSON.parse` wrapped for strings over 100000 characters, and a `long-animation-frame` observer. The 5 s after each of three Quick Open opens (`CLAUDE.md`, `ROADMAP.md`, `make_figures.py`, first match) were measured.

- Before, on main at 9fde8730f: each open sent a subscribe of 26 to 28 channels and got `portfolio` (1988040 bytes), `config` (2069297) and `feeds` (1511980) back. Long frames: 972, 1265 and 1494 ms, the largest a socket message frame of 450, 557 and 608 ms. 6 s idle: no long frame.
- After, on the gate's build with O201, the three tabs closed and the page loaded again first: `CLAUDE.md` sent one subscribe, `source:research-hub/CLAUDE.md`, and no message of a held channel followed; 394 ms of long frames in 5. The second open (Quick Open's first match was `second-hub/.../revision-roadmap.md` this time) sent one subscribe of its own channel; 1021 ms in 12. The third matched a file already open, so it sent no subscribe; 1035 ms in 12, with the Python language server's own messages. No long frame had the socket's message handler as its script, except one of 79 ms holding 6 ms of the opened file's own message.
- The frames left are the editor's own work (open item 805).
- The step changes no view, so no screenshot of a changed view was owed; no Terminal pane was opened on the scratch server, so what a Terminal grid draws when its scrollback is no longer resent was read, not looked at.

## Found

- The brief check (`agents/reviews/O201-brief-check.md`) found six points (the diagrams, G154's text, `connect`'s list, Case 8, the timing target, the unsubscribe and subscribe again row) and smaller ones, all closed in the brief before the build.
- The review (`agents/reviews/O201-refuter.md`) found two Proof points and one Standards point, fixed at landing, one Proof point closed with no change, and one Behaviour point, which this report and the booking state.

## Usage

- Builder a43e82c8fb3459439 (claude-opus-5-5): 151816 tokens, 50 tool uses, 9m 43s.
- Brief check a706961de9ac6003d (claude-opus-5-5): 164769 tokens, 41 tool uses, 7m 44s.
- Reviewer aad9008f620bbe6c0 (claude-opus-5-5): 159907 tokens, 34 tool uses, 8m 18s.
- The builder's first report passed its bar, with no repair round; the fixes at landing are listed above.
