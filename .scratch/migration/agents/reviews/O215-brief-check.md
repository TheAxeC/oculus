Brief check of O215 (brief `.scratch/migration/agents/briefs/O215.md`, main at 6fc986769)

Main finding: the cause the brief states does not hold on the path a page reads through, by reading the code, and case 1 as written cannot produce it. When a control client is attached, the capture and the cursor read go to tmux in one write. The code's own comment, citing a measurement, says tmux runs the lines of one write with no pane output read between them. So no output can fall between the capture's reply and the cursor's reply, and emptying `after` at the cursor's reply loses nothing. Dispatched as it stands, the builder will most likely hit the brief's own stop clause ("case 1 does not fail on the unchanged tree") before changing any code. I recommend finding the real cause with a run of the session's own before dispatch, then rewriting What to build and the cases around it. Details are under check 3.

## 1. Names

The brief renames nothing. It changes what `#attach`, `#output`, `#opening`, `paneScreen`, `readPane`, `alternateCaptures`, `TerminalDriver.read` and `control().command`/`replied` do, and it allows changing `captureArgs` and `cursorArgs`.

Command: `grep -rn --exclude=local.yml -- "<name>" src tests config docs README.md`, with the eight write-list files filtered out, for paneScreen, readPane, alternateCaptures, captureArgs, cursorArgs, #opening, replied, TerminalDriver and ".read(".

Hits outside the write list:
- `src/lib/server/machine/pty/sessions.ts:50` `import { captureArgs } from './panes/capture.ts';` and `:794` `return (options.run ?? run)(captureArgs(sessionName(id), lines), options);`
  - If `captureArgs` becomes a combined command line (capture plus display-message), `scrollback` here breaks or changes meaning.
  - This file is not in the write list.
- `tests/fixtures/doubles.ts:12` imports `TerminalDriver`; `:73-85` `idleDriver()` has `read: () => Promise.resolve('')`.
- `tests/server/machine/pty/agent-pane.test.ts:382` and `:528` have `read: () => Promise.resolve(''),`.
  - These three implement `TerminalDriver`. Any change to its shape (a new screen-read method, or a different `read` signature) breaks `npm run check` in files outside the write list.
  - The "one control command line" option in What to build item 1 points that way.
- `readPane` in `Toolbar.svelte` and `saved.ts`, `replied` in `lsp/relay/*`, and `.read(` everywhere else are unrelated names. The change does not make them false.
- docs and README.md: `grep -rn -i "display-message\|capture-pane\|held output\|last read's reply\|the output that came after" docs README.md config` printed nothing. No document describes this read.
- `src/lib/state/sessions/terminal/pty/pty-wire.ts:13-17` (head comment on the re-read after a resize) is outside the write list. A server-only change leaves it true.
- `.scratch/migration/agents/guarded.md:330`, G90's Code line, names `src/lib/server/machine/pty/capture.ts`. `ls src/lib/server/machine/pty/capture.ts` prints "No such file or directory"; the file is at `panes/capture.ts`.
  - This line is already false today.
  - What to build item 3 rewrites G90's text but does not ask for the Code line to be corrected, or for `panes/driver.ts` to be added to it, though item 1 may change that file.

## 2. The step line (plan.md:1860) mapped to What to build

- "a terminal's grid shows what its tmux pane holds after every resize": the goal; items 1 and 2.
- "when a pane running Claude Code changes size ... bar twice while the tmux pane holds it once (read 2026-12-14 ... rows 27-28 ...)": the symptom and its evidence; What must hold.
  - No case contains a resize.
  - No case uses the pane's size (102 by 29) or a two-row bar drawn at a resize.
- "after a resize settles the grid matches the pane": item 2. No case tests item 2: cases 1 to 4 read a pane that was never resized.
- "under the screen read again after a resize (pty-wire.ts head comment)": Decision 1 (the page stays as it is) and item 2.
- "and Claude Code's redraw that follows it": item 2; the program of case 1.
- "(ruling 855)": What must hold. plan.md:3965, ruling 855, says it runs beside O214 because the two share no file. `awk` over O214's "Paths this step writes" grepped for pty, terminal and guarded printed nothing, so that holds.
- Step 0 line (plan.md:1861), "cause read ... by reading, its run still owed": the brief's "The cause" bullet. That premise is contradicted by the code (check 3).

## 3. Premises

- pty-wire.ts head comment 13-20, `sendResize` 85-94: hold (`cat -n`). Lines 85-94 are `sendResize`, and line 91 is `socket.subscribe([ptyChannel(id)], true);`.
- channel.ts `#attach` 600-660: `grep -n "async #attach"` gives 600, and the function closes at 658. Holds within two lines.
- The quoted `after` code holds at channel.ts:694 `for (const after of this.#opening.get(id)?.values() ?? []) after.push(bytes);` and channel.ts:636 `this.#driver.read(id, args, () => (after.length = 0));`.
- capture.ts line numbers drift:
  - The brief says `paneScreen` is at 244-262. It is at 241-259, with its doc comment at 230-240.
  - The brief says `readPane` is at 268-284. It is at 268-286.
  - The captureArgs, cursorArgs, Promise.all and alternateCaptures descriptions hold (capture.ts:27-29, 94-104, 273, 296-317).
- tmux.ts:326-335 (the `command` doc comment) and :405-416 (`waiting.replied?.()` at 414): hold.
- G90 is at guarded.md:329, G51 at :140 and G52 at :143: hold. The quoted test titles exist:
  - pane-screen.test.ts:49 and :74
  - tmux.test.ts:157 `'decodes a reply to the text the pane holds: $name'`
  - moved-pane-screen.test.ts:54-55 and :68
- `ls docs/adr` prints "ls: docs/adr: No such file or directory": holds.

### The cause, read from channel.ts, capture.ts, tmux.ts and driver.ts

It does not hold on the control-client path. The brief quotes `Promise.all` and leaves out three passages that settle it:

- driver.ts:186-198 `read`: with a client present it returns `client.ready().then((attached) => attached && client.live() ? client.command(args, replied) : runRead(id, args, replied))`. Its comment (189-190) says: "Reads asked in one turn are written in that order before any reply is read, so tmux takes them together."
- tmux.ts:383-388: "The commands asked in this turn, written in one write when it ends: tmux runs the lines of one write together, with no pane output read between them (measured on tmux 3.7c: two captures written in one write while the pane printed a counter matched 20 times in 20, two written in two writes differed in 14 of 20), so the reads of one screen see one moment."
  - `command` (442-450) pushes onto `batch` and `queueMicrotask(flush)` when `batch.length === 1`.
  - `flush` (389-401) writes the whole batch in one `child.stdin.write`.
- capture.ts:261-266, `readPane`'s own doc comment: "Both reads are asked at once, the cursor after the capture, so a control client hands them to tmux together and tmux runs them with no output between (tmux.ts, `control`)".

Order of jobs, by reading:
1. `readPane` calls `read(capture)` and `read(cursor)` in the same synchronous turn.
2. Each runs `ready().then(...)`, which queues two reaction jobs.
3. The first runs `command`, which queues `flush` behind the second job.
4. The second job adds the cursor line to the same batch.
5. One write carries both lines.

So no `%output` arrives between the capture's `%end` and the cursor's `%begin`, and emptying `after` at the cursor's reply drops nothing. The same holds for the read after a resize: the sink is already attached, `#attach` awaits `this.#queue.get(id)` (resize-window via `this.#driver.run`, channel.ts:754-767) and then reads in one batch.

Case 1's way of driving the race cannot produce it on this path. Output written to the pane from the capture's `replied` hook reaches the pane after tmux has already run the cursor read, because the two ran together. That output arrives after both replies and is correctly held in `after`.

The race exists in the brief's form in two places only:
- The `runRead` path (driver.ts:159-175), used when no control client is attached or its attach failed. There each read is its own tmux process, and `replied` runs before the next process starts. That path has no `%output` stream at all, so `after` is always empty, and it is not the path of a page that streams.
- The alternate-screen path (capture.ts:241-251), where the moment is not one by reading:
  - The cursor, the height, the history size and the modes come from `readPane`'s batch.
  - The texts come from the later batch of `alternateCaptures`.
  - `after` is emptied at each of that later batch's replies.
  - Output between the two batches is therefore in the text but not in the cursor or modes that `screenAt(captures.alternate, answer)` and `modesAt(answer)` use.
  - Whether Claude Code was in its alternate screen in Axel's pane was not read: no `#{alternate_on}` of oculus-0542d3-shell is on record. Not verified.

Things that could explain the bar drawn twice while the normal screen is already read at one moment. Each was found by reading and none is verified:
- (a) A grid whose size differs from the pane's. `sendResize` (pty-wire.ts:85-94) asks for a new screen only on the page that sent the resize. A second page or window reading the same terminal keeps its own grid size and gets no new screen, while `resize-window` (sessions.ts:747) has resized the pane.
- (b) Characters whose width tmux and xterm.js count differently in a line joined by `-J`, which then wraps onto different rows in the grid.
- (c) A cursor tmux holds at the right margin waiting to wrap (a full-width box line). `screenAt`'s `ESC[row;colH` (capture.ts:152) does not carry that state.
- (d) The alternate-screen path above.

The brief's Decision 1 (the fix is on the server and the page stays as it is) would rule out (a).

## 4. Cases against spec.md

- Cases 1, 2, 3 (and 4) are each "A test". spec.md says "An entry keeps one test per unit it covers ... written as a table where a unit has several outcomes, with one row per input that gives a different outcome." Output before, between and after the reads are three inputs of one unit, so they should be rows of one table under G90.
- Cases 2, 3 and 4 run a real tmux pane but only case 1 is tagged slow. spec.md: "A test runs in well under a second; one that cannot (a real process ...) is tagged slow."
- Case 1 checks a place the step may not change. "The screen plus the held output" is put together by `#attach` (channel.ts:628-650). A test at the `paneScreen` level, as in pane-screen.test.ts, would have to rebuild `after` and the `replied` emptying in the test, so it would check the test's copy and not channel.ts. The brief does not say the test drives `Terminals` with a real `tmuxDriver` and a sink.
- The channel.test.ts recording driver (`read` at :96-101 answers each read on its own and calls `replied`) models reads as independent replies. A channel-level case built on it can show the race that the batching prevents in tmux, which would be a test of a model tmux does not follow.
- Libraries checked: `grep -n '"@xterm' package.json` lists addon-fit, addon-search, addon-serialize, addon-unicode11, addon-web-links and `@xterm/xterm` ^6.0.0, but no `@xterm/headless`. `grep -rln "@xterm/xterm\|@xterm/headless\|@xterm/addon-serialize" tests` prints nothing. The fallback the brief names ("`@xterm/xterm`'s own test means already used in `tests/`") does not exist. Cases 1 and 4 ("a headless grid", "the grid's alternate buffer") have no comparison means on the tree. One means that does exist is printing the screen into a second private tmux pane of the same size and capturing it (Q123's look did this). It compares against tmux's rendering and would not show a difference between xterm.js and tmux, such as (b) and (c) above.
- Verify item 1, "with the slow tag included the way the repository's slow run includes it": the slow run is `vitest run --tagsFilter slow` (package.json:20). That filter leaves out the untagged tests of channel.test.ts, tmux.test.ts and moved-pane-screen.test.ts. The plain `npx vitest run <files>` that spec.md names is the run that includes both. The wording is ambiguous.

## 5. Could each pass without the goal (the grid shows what tmux holds after a resize)?

- Item 1: yes. On the control-client path the normal screen is already one moment (check 3), so making it "more one moment" can land while the bar still shows twice from another cause.
- Item 2: yes. No case resizes, so "follows the same rule" is shown only by reading.
- Item 3: yes. It is text.
- Item 4: yes. It is comments.
- Case 1: yes, in two ways.
  - Run through `run` (no control client) it fails on the unchanged tree and passes after a fix to `runRead` alone, which is not the streaming path a page uses.
  - Run through the control client it cannot fail on the unchanged tree (check 3).
  - Built at the `paneScreen` level it passes without `#attach` being right.
- Case 2: yes. It holds today by reading: output tmux read before the capture comes before its `%begin`, is pushed to `after` and emptied at the capture's reply.
- Case 3: yes. It holds today: output after the last reply is in `after`, sent once behind the screen (channel.ts:650).
- Case 4: partly. It is the one case aimed at a real non-one-moment read (the alternate path), but a pass says nothing about a program in its normal screen, which is Claude Code's default (not verified for Axel's pane).
- Case 5: yes. It only checks that nothing regressed.
- Cases 6 and 7: yes. They only check that nothing regressed, and both hold today by reading:
  - Case 6: capture.ts:274-283 logs and returns ''.
  - Case 7: channel.ts:642 `if (!this.#attached.get(id)?.has(sink)) return;`.

No case compares oculus's grid with tmux's pane after a resize, with a program that redraws relative to its cursor, through `#attach`.

## 6. Implied inputs not stated

- Two pages or windows reading one terminal at different grid sizes, one of them resizing. The pane takes the last size, and only the resizing page is sent a new screen (pty-wire.ts:85-94). Expected: every grid reading the terminal shows the pane as tmux holds it, or a ruling on which size wins. Cost: the same symptom as ruling 855; whether it has happened is not verified.
- A second resize while the first re-read is still in flight (two SETTLE timeouts in a drag). spec.md asks for every asynchronous path "superseded by a later one". Expected: the later screen replaces the earlier one, and no held output is applied twice or lost.
- A resize from a socket that may not write (`socket.admitted()` false, pty-wire.ts:76 and :90). No resize goes out and no new screen comes. Expected: the grid keeps the pane's size, or is re-read; not stated.
- A by-hand terminal (pty-wire.ts:86 returns before any resize). Expected: the grid shows the pane at the user's size; not stated.
- The `runRead` path (no attached control client). Expected: one moment too, for example one tmux invocation holding both reads. Item 1 does not say whether it covers this path.
- A line holding characters whose width tmux and xterm.js count differently, joined by `-J`. Expected: the grid wraps it onto tmux's rows.
- A cursor waiting to wrap at the right margin when the screen is read. Expected: the program's next character lands where tmux puts it.

## 7. ADRs

`ls docs/adr` prints "ls: docs/adr: No such file or directory". There is no ADR folder.

## 8. Dictated text

- brief:93 "Everything in the brief is done": holds (spec.md, Report: First line).
- brief:18 quoted code `for (const after of this.#opening.get(id)?.values() ?? []) after.push(bytes);` matches channel.ts:694, and `this.#driver.read(id, args, () => (after.length = 0))` matches channel.ts:636: holds.
- brief:22 test titles: hold, with tmux.test.ts:157 carrying the `: $name` suffix of its `it.each`.
- No code, comment or test title is dictated word for word. G90's new clause (item 3) is left to the builder.
- `grep -nP '[^\x00-\x7F]'` over the brief printed nothing.

## Declined to judge

- Whether tmux really runs the lines of one write with no pane read between them in every version: I relied on the measurement in the tmux.ts:383-388 comment and ran no tmux, since the brief check is read-only and the machine's tmux server is off limits.
- Which of the candidate causes (a) to (d) in check 3 is the real one: that needs a run against a pane like Axel's, which this check may not make.
- Whether Claude Code was in its alternate screen in oculus-0542d3-shell: no record of `#{alternate_on}` for it.
- Whether `@xterm/xterm` can be constructed in the jsdom project (`*.dom.test.ts`, vite.config.ts:528-534) to serve as the headless grid: not tried.

Usage: ad12d595b6182c58f, claude-opus-5-5, 165259 tokens, 35 tool uses, 380.4 s

## Closed

The brief was rewritten after ruling 857, around the cause measured at /spec (two grids of one terminal at different sizes), so each finding is closed in the brief as it now stands.

- Check 3, the stated cause does not hold: the brief states the measured cause and says the first-read cause does not hold, with `tmux.ts:383-388` and `driver.ts:186-198`.
- Check 3, candidate (a): it is the cause; What to build items 1 to 4 build ruling 857 on it.
- Check 1, `captureArgs` used by `sessions.ts`: the step changes `cursorArgs` only (item 1), not `captureArgs`.
- Check 1, `TerminalDriver` implementers in `tests/fixtures/doubles.ts` and `agent-pane.test.ts`: the step does not change the driver's shape.
- Check 1, G90's Code line naming the old path of `capture.ts`: "Guarded entries" asks for it to name `panes/capture.ts`.
- Check 2, no case resizes: cases 1, 2, 5, 6 and 7 resize.
- Check 4, cases as rows of one table: cases 1, 5, 6, 7 and 8 are rows of one table; case 3 is one table.
- Check 4, real-tmux tests untagged: case 2 is the only real-tmux test, tagged slow.
- Check 4, no headless grid on the tree: no case needs one; the grid's size is a pure function (case 3).
- Check 4, the slow-run wording: Verify 1 names the plain run and the `--tagsFilter slow` run separately.
- Check 5, cases that pass without the goal: case 1 fails on the unchanged tree (B is sent nothing), case 3 fails there (no such decision exists), and the look puts two windows of different sizes on one terminal running Claude Code.
- Check 6, two pages at different sizes: items 2 to 4 and cases 1 and 3. A second resize in flight: case 7. A socket not admitted: case 8. A by-hand terminal: case 3 and "What is on the tree". The `runRead` path, character widths and a cursor waiting to wrap: not the measured cause, and no case of the step.
- Check 8, dictated text: the brief dictates ruling 857's booked words only.
