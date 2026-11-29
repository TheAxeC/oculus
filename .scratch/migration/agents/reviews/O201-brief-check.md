# Brief check of O201 (read on main at 9fde8730f)

`git log -1 --format=%h` printed `9fde8730f`. I changed nothing.

The brief can go ahead once these are fixed, most serious first:
- **F1.** The write list and the verify list leave out `docs/diagrams/`. `docs/diagrams/channels.dot` holds `src/lib/state/client/socket.svelte.ts:438`, and spec.md:26 makes the builder run `npm run diagrams`. See check 1.
- **F2.** The text of G154 is broken by its own Case 5 and by `wholeOf`'s resend. Both send, on the open socket, a subscribe message naming a channel the page already holds. See checks 4 and 8.
- **F3.** The brief does not say whether `connect` on an open socket still replaces the list. See checks 2 and 6.
- **F4.** Case 8 is ambiguous, and one row holds two units. See check 4.
- **F5.** The step-line timing check has no target. "drop from 4.0 to 4.5 s" passes on any drop. See check 5.
- **F6.** No row covers unsubscribing a name and subscribing it again on the open socket. See check 6.
- Smaller items: G154's Code line leaves out the open listener; two line ranges are slightly off; plan.md has no Goal section.

## 1. Names

**Commands run:**
- `grep -rn -e "\.subscribe(" src/lib src/routes | grep -v "^src/lib/server"`
- `grep -rnw "subscribe" src | grep -v "^src/lib/server" | grep -v "\.subscribe("`
- `grep -rnw "subscribe\|subscription\|connect" tests docs README.md config`
- `grep -rn "subscription()" src tests`
- `grep -rn -i "subscri" docs README.md`
- `grep -o "src/lib/state/client/socket.svelte.ts:[0-9]*[^<]*" docs/diagrams/channels.dot | sort -u`

**Hits outside "Paths this step writes":**
- **`docs/diagrams/channels.dot` and `docs/diagrams/channels.svg` (F1).** The grep printed `src/lib/state/client/socket.svelte.ts:438 entities.message(channel)`; the svg names `socket.svelte` 5 times.
  - That line is in `wholeOf`, below `connect` (:176-189) and `subscribe` (:241-249). Any change in the line count of those functions makes the diagram false.
  - `tests/checks/diagrams/diagrams.test.ts:84` reads "are what the source gives now, each file byte for byte".
  - spec.md:26 says `npm run diagrams` "runs right before that last round of checks". The builder would then write two files outside the write list.
  - Earlier briefs list them: `grep -n diagrams briefs/O190.md briefs/O191.md` printed `` `docs/diagrams/` (only what `npm run diagrams` rewrites) `` and "`npm run diagrams` exits 0; the report names every file it rewrote".
  - Fix: add the path line and that verify line.
- **`src/lib/state/shared/stores/shapes.ts:144-145`.** "Add channels; `again` asks the server for listed ones as well, as a load asks for them." Still true. `connect` has no comment there.
- **`src/lib/state/system/apps/apps.svelte.ts:92` and `:351-353`.** The comment says "the subscription is asked again at every link change, since a connect names the channels it starts with and a reconnect asks for them again". Still true, because `connect` on a socket that is not open keeps replacing the list. It becomes doubtful only if F3 is settled as a merge.
- **`src/lib/state/sessions/terminals.svelte.ts:37-38`.** "the socket carries it in its subscribe message". Still true.
- **`src/lib/state/sessions/terminal/pty/pty-subscribe.ts:2,9,14` and `pty-wire.ts:19,82`.** Still true.
- **`src/lib/server/core/channels.ts:128-136`** (the `Hub.subscribe` doc) and **`src/lib/server/root/socket.ts:207-211`** (the comment). Still true.
- **`tests/state/sessions/terminal/moved-pane-screen.test.ts:1-8`** (head comment). Still true. Its rows are judged under check 4.
- **`tests/server/machine/pty/channel.test.ts:189-244`, `tests/server/machine/lsp/relay.test.ts:3-158`.** Server-side frames written by hand, not affected.
- **`tests/server/machine/debug/channel.test.ts:2`.** Mentions `handle` only, not affected.
- **`docs/`, `README.md`, `config/`.** No sentence about the subscribe message. The only hits are `docs/HELP.md:614` (`\textsubscript`) and the diagram above.
- **`src/lib/state/client/queries/queries.svelte.ts:82`.** `cache.subscribe` is TanStack's, not the socket's. The brief's caller list correctly leaves it out but does not say so.
- **The new test file name `tests/state/client/socket.test.ts`.** Named only in guarded.md:72 and the brief. No test-tier list names test files: `grep -rn "socket.test\|state/client" tests/tiers vite.config.ts package.json` printed nothing.

## 2. The step line

`grep -n "^- O201 " .scratch/migration/plan.md` printed line 1811. Its parts, mapped to "What to build":
- **"`subscribe` ... sends only the channels it adds"**: item 1. Holds.
- **"which the server takes as more channels on the same sink (`Hub.subscribe`)"**: a premise, read in "What is on the tree" bullet 3 and Decision 1. Holds.
- **"so an open no longer has the server send the current message of every channel again"**: the opening sentence of "What to build". Holds.
- **"a reconnect still names every channel"**: item 1 ("The open of a socket, the first and every reconnect, still sends the whole list"), with Cases 1, 6 and 8. Holds.
- **"the `again` resend of a terminal's screen is kept"**: item 1 ("unless `again` is true"), with Case 5. Holds.
- **"every other caller of `subscription()` and `connect()` is read for the same resend"**: partly mapped.
  - `connect` is item 2.
  - Case 11 covers the callers of `subscribe` and `connect`, not the callers of `subscription()`. `grep -rn "subscription()" src tests` printed :188 (`connect`), :245 and :248 (`subscribe`) and :300 (the open listener).
  - The open listener is covered by item 1 and Cases 1, 6 and 8. `onToken` (:216-221), which builds its own message, is covered only by the reading in "What is on the tree".
  - No report requirement asks the builder to state its reading of the open listener and `onToken`.
- **"a new entry of `agents/guarded.md`, 'a subscribe after the first names only the channels it adds, and a reconnect names them all'"**: G154. Its wording differs from the step line's quoted text; see check 8.
- **"with its test in a new `tests/state/client/socket.test.ts`"**: item 4. Holds.
- **"and G90's tests run"**: item 4, Case 10, verify 5. Holds.
- **The check (timing in Chrome)**: brief line 56, the orchestrator at landing. Not a "What to build" item, correctly. It has no target (F5).

On item 2: it says what `connect` sends on an open socket, but not what the list holds after the call. Today `connect` sets `channels = [...names]` (:177), which drops held names that are not in `names` (F3).

**plan.md has no Goal section.** `grep -n "^## " .scratch/migration/plan.md` printed only "Steps, in execution order", "Could run in parallel", "Rulings", "Agents" and "Blocked, and by what". The header names `tools/oculus/DESIGN.md`, which does not exist (`ls tools/oculus/DESIGN.md`: "No such file or directory"). I read the goal from the step line and from Rulings line 3850 (open item 804).

## 3. Premises

| Brief claim | Re-read | Result |
|---|---|---|
| `subscribe` :241-249 | `cat -n socket.svelte.ts` | holds |
| `subscription()` :208-211, comment :206-207 | same | holds |
| `connect` :176-189, comment :186-187 | same | holds |
| open listener :287-317 | same | holds |
| `onToken` :216-221 | same | holds |
| `wholeOf` resend :448-451 | same | holds |
| doc comment of `subscribe` :235-240, head comment :1-37 | same | holds |
| `track` disk.svelte.ts:158-172 | `grep -n "function track("` printed 157 | off by one: 157-172 |
| subscribe branch socket.ts:207-221 | `grep -n` printed `parseSubscription(text)` at 204, `terminals?.subscribed` at 220 | holds (branch 204-221) |
| `Hub.subscribe` channels.ts:137-158 | `grep -n "subscribe(sink: Sink"` printed 137; the block closes at 158 | holds |
| `openFiles.subscribed` open-files.ts:203-231 | `grep -n` printed 203; `unsubscribed` at 233 | holds |
| `terminals.subscribed` channel.ts:444-451 | sed 435-455 | holds |
| `#attach` channel.ts:591-640 | `grep -n "async #attach"` printed 591; awk printed close at 649 | ends at 649, not 640 |
| `trackLanguages` apps-hosts.ts:217-226 | `grep -n` printed `function trackLanguages` at 216 | holds (body) |
| connect's one caller `+page.svelte:296`, in `onMount` | sed 285-317; grep for `connect(` outside the server found only this, besides unrelated TreeView, lsp `#connect` and AccountList | holds; the list has 20 names (`grep -c` printed 20) |
| callers of `subscribe` | the brief's grep rerun printed apps:355, disk:168, pty-wire:91, :111 (plus queries:82, TanStack) | holds |

**Server behaviour of a second subscribe message: holds.**
- `channels.ts:150-156`: `subscriber.channels.add` for each name; with `replay`, `sent.delete` and `#deliver` only for the named channels.
- `open-files.ts:210`: `if (mine.has(channel)) continue;`. No path drops a channel.
- `channel.ts:447-450`: `#attach` for each named `pty:` channel. `#attach` either sends the scrollback again (`#sendReplay`, :612-614) or reads the pane again (:615-640).
- `apps-hosts.ts:220-223`: `hosts.opened` for every source channel that was not refused.
- `socket.ts:206`: `writable.add` only on a match and never removed. So a message carrying the old token never takes admission away.

**The duplicate-name defect: holds.**
- :242 `names.filter((name) => !channels.includes(name))` keeps both copies of `['x','x']`, and :244 appends both.
- "No caller passes a name twice today": holds. Apps passes four distinct names, the others one each, and the 20 `connect` names are distinct.
- The same defect exists in `connect` (`channels = [...names]`, :177), and no case covers it there.

**Other claims:**
- `ls tests/state/client/` printed `created-ids.test.ts held-unsaved.test.ts terminal`. Holds; the folder has 3 items, below the limit of ten.
- `.agents/plan.yaml:6` is `standards: [../.scratch/migration/agents/spec.md]`. Holds.
- `orchestrator-state.md:9` is `- npm run diagrams && npm run docs:palette && npm run test:quick`. Holds.
- The base copy `.agents/worktrees/migration-O201-base` does not exist yet: `ls .agents/worktrees | grep -i O201` printed nothing. This is expected before preparation; verify 6 depends on it.
- The measured figures (34 channels, the byte counts, 4.0 to 4.5 s, 20 s with no message) are found only in the brief: `grep -rln 1988040 .scratch/` printed only `briefs/O201.md`. I did not rerun them (see "Declined to judge").

## 4. Cases and checks

**"Today" results against the unchanged code:**
- **Case 1** (open sends `['portfolio','config']`). Today the same: :300. Holds.
- **Case 2.** Today :244-245 send the whole list `['portfolio','config','source:r/a.md']`. Holds, and fails today.
- **Case 3.** Today `added` is empty and `again` is false, so nothing is sent. Holds.
- **Case 4.** Today the whole list `['portfolio','config','source:r/b.md']`. Holds, and fails today.
- **Case 5.** Today the second call sends `{...subscription(), channels: ['pty:t1']}` (:248). Holds.
  - The first call today sends the whole list, so the row must assert only the second message, as the brief says, or it fails today.
- **Case 6.** Today the stand-in's `readyState` is 0, so `send` returns false (:230), and the open sends the list with `source:r/c.md`. Holds.
- **Case 7.** Today the message is `['portfolio','config','x','x']` and the reconnect names `x` twice. Holds, and fails today.
- **Case 8.** Today the reconnect is the same, and `connect` sends `['portfolio','config','y']` (:177, :188). Holds, and fails today.
- The brief's list of rows that fail today (Cases 2, 4, 7 and 8) matches the unchanged code.

**Inconsistencies with spec.md and the test rule:**
- **G154 against Case 5 (F2).** G154 says "a subscribe message after the socket's open names only the channels the page did not hold". Case 5, a row of G154's own test, asserts such a message naming a channel the page holds. `wholeOf` (:448-451) and `sendResize` (pty-wire.ts:91) do the same. The entry's text must name the `again` exception.
- **Case 8 holds two units and three inputs in one row** (a reconnect after an unsubscribe, and `connect` on an open socket). This conflicts with "one row per input that gives a different outcome" (spec.md:60, guarded.md:3). It should be two rows.
- **Case 8's wording is ambiguous.** "an `unsubscribe(['source:r/a.md'])` of another added name" names the channel Case 2 added, yet says "another added name". As written, the list after the unsubscribe is `['portfolio','config']`. The reconnect then exercises neither "each once" nor an added name that is kept.
  - The probable intent: add a second name, take one out, and have the reconnect name `portfolio`, `config` and the kept name once each. The brief must say which.
- **G154's Code line names `subscribe` and `connect` only.** Cases 1, 6, 7 and 8 assert what the open listener in `open()` (:287-317) sends, and item 1 constrains that listener ("still sends the whole list"). The Code line should name it.
- **Case 7's "names x once" has no clause in G154.** G154 says "names every channel the page holds", not "each once". The row is acceptable under "only the channels the page did not hold", but the entry text could say "each once".
- **Cases 9, 10 and 11** are runs rather than test rows, which agrees with spec.md:60 (Case 9's token is not in G154's text).

**Cases that check a place the step does not change:** none improperly.
- Case 10 is the test that spec.md:60 requires for an entry whose code is touched.
- Case 11 and "Behaviour that changes" are readings of files the step does not change, which is appropriate.

## 5. The question (could it pass without the goal being reached?)

- **Case 1: yes.** It passes today and guards the reconnect, not the goal.
- **Case 2: no, on the page side.** Its message names only the file's channel. Given the server premises above, the server then replays only that channel. It calls `subscribe` directly, so it does not prove `track` (disk.svelte.ts:168) still sends one name; Case 11 covers that by reading. It cannot show the main thread.
- **Case 3: yes.** It passes today.
- **Case 4: no.** Same reason as Case 2.
- **Case 5: yes.** It passes today and guards the kept `again`.
- **Case 6: yes.** It passes today.
- **Case 7: yes.** It is the duplicate defect, not the goal.
- **Case 8: yes.** The reconnect part passes today, and the `connect` part is on a branch no caller reaches.
- **Case 9: yes.** It is about the token.
- **Case 10: yes.** It guards G90; it connects with `[]`, so the whole list and the added names are the same there.
- **Case 11: no, if it is read honestly.** It is the only place that shows the file-open path goes through `subscribe` alone. `grep -rn "'subscribe'" src` outside the server shows only socket.svelte.ts:210 and :219 building the message.
- **Item 1: no.** It is the cause.
- **Item 2: yes.** No caller reaches it (Decision 2). It is a judgment that it is consistency work rather than goal work, and under spec.md:89 (YAGNI) it is defensible only because it keeps the two senders alike.
- **Item 3: yes.** Comments only.
- **Item 4: no, for the page side.** It is unit level only; the server's answer and the main thread are not read, as the head comment is to say.
- **The step-line check (F5): yes, as worded.**
  - "drop from 4.0 to 4.5 s" names no figure to drop to, so a drop of 0.1 s passes while the main thread is still taken.
  - "no `portfolio`, `config` or `feeds` message follows it" names 3 of the 34 channels. A resend of `sessions`, `git`, `files` or `state` would pass it.
  - A check that could not pass without the goal: no message of any channel other than the file's own, at an unchanged version, follows the open; and the long frames in the 5 s after an open fall below a stated bound (for example the frames of an open measured with the resends removed, or a fixed figure).

## 6. Implied inputs

- **The token at a reconnect after a restart.** The open sends the old token (:300). A `subscribe` before `renewToken` lands carries `writes.writeToken()`, still the old token. The server subscribes the channels whatever the token (socket.ts:206-220) and never takes admission away. Admission then comes from `onToken`'s empty message.
  - Expected: the message of added names carries `writes.writeToken()` and sets `sentToken`, as `subscription()` does.
  - A wrong answer costs nothing: `sentToken` is only compared in `onToken`, and `setToken` fires listeners synchronously (writes.svelte.ts:119-129). No row is needed; Case 9 is enough.
- **`onToken`.** Unchanged; it sends `channels: []`. No row is needed.
- **`wholeOf`'s resend.** For a held channel: `again` gives a message of `[channel]`, unchanged and covered by Case 5's path.
  - For a channel the page took out of the list (the server keeps non-source channels until close): `added` is `[channel]`, the list takes it back and the message names it alone.
  - Not stated; low cost.
- **A subscribe during connecting.** Case 6. Also between reconnects (`live === null`): the same outcome. Not stated, but it follows from the same code.
- **Unsubscribing a name and subscribing it again on the open socket (F6): missing.** This happens whenever a tab is closed and the same file reopened (disk.svelte.ts:154 `unsubscribe`, then :168 `subscribe`), and when a terminal's last pane goes and a new pane reads it.
  - Expected for a source name: an unsubscribe message, then one subscribe message naming that channel alone.
  - Expected for `pty:t1` with `again`: one message `['pty:t1']`.
  - A wrong answer (the list confused with what the server holds) costs a reopened file that gets no disk updates, or a pane drawn blank. It needs a row.
- **A refused source channel.** The page is never told about the refusal; the name stays in the list.
  - Expected after the change: asked again only at a reconnect, or after the tab closes and opens it again. Today it is asked again at every other file's open.
  - The brief lists this under "Behaviour that changes", so it is not silent. A file refused because the socket reached `PER_SOCKET = 200` (open-files.ts:54) is now never polled once room frees, until a reconnect. That is user visible, rare, and worth one sentence to Axel. No row is possible, since no page input shows it.
- **`connect` called twice (F3).** Unspecified. Today the second call replaces the list (:177).
  - If that stays, held names not in `names` drop out of the list without an unsubscribe message. The server keeps polling their `source:` files, and the next reconnect does not ask for them.
  - Expected: the brief states the list after the call, either replaced (with an unsubscribe of dropped source channels) or merged, and Case 8's `connect` row asserts it.
  - No caller reaches this today, so the cost is low.
- **Duplicate names in `connect`.** Decision 3 says a name passed twice is kept once. For `connect` on a socket that is not open, "behaves as today" keeps duplicates. Unspecified.
- **A mixed `again` call** (`subscribe(['pty:t1','pty:t2'], true)` with t1 held). Today the whole list is sent, so t1 is resent. Under item 1 as written only t2 is sent, and `again` is silently ignored for t1. No caller passes more than one name with `again`, so the cost is low, but the rule should say which.

## 7. ADRs

`ls docs/adr` printed "ls: docs/adr: No such file or directory". No record exists, as the brief says.

## 8. Dictated text

`grep -n "G154\|the channels a subscribe message names\|^  Code:\|^  Test:" briefs/O201.md` printed lines 17, 22, 24, 25, 26, 35 and 39.

The brief's copy matches guarded.md: `diff <(sed -n 24,26p briefs/O201.md) <(sed -n 70,72p guarded.md)` printed SAME. On ASCII: `LC_ALL=C grep -c '[^ -~]' briefs/O201.md` printed 0, and the same count over guarded.md:70-72 printed 0.

The history-word grep over brief lines 24-26 (before, used to, no longer, still, as before, previously, the step adds) printed nothing.

- **G154 text (brief:24, guarded.md:70).** ASCII and plain prose hold; no history.
  - It is inaccurate (F2): "names only the channels the page did not hold" is false for an `again` message (Case 5, `wholeOf`, `sendResize`).
  - It also departs from the step line's quoted text ("a subscribe after the first names only the channels it adds, and a reconnect names them all"), which has the same `again` gap.
- **G154 Code line (brief:25).** ASCII, plain, no history. Incomplete: the open listener is missing (check 4).
- **G154 Test line (brief:26).** Holds.
- **The describe title 'the channels a subscribe message names' (brief:26, :35).** Holds: ASCII, plain, no history word.
- **Quoted comments.** None dictated. Items 1 to 4 prescribe content only: the doc comment of `subscribe` "says what a message names", `connect`'s comment "says so", and the test's head comment "says what it covers and what it does not". spec.md:52 also requires the layer line ("Layer 2, client state tests", as in moved-pane-screen.test.ts:1), which the brief does not repeat.

## Declined to judge

- The Chrome measurements in "What is on the tree" bullet 1 (34 channels, 1988040, 2069297 and 1511980 bytes, 4.0 to 4.5 s of long frames, the `config` handler at 0.9 to 1.3 s, 20 s with no message). They need a scratch server and Chrome, which this check does not run, and the ledger holds no record of them other than the brief and plan.md:3850.
- Whether Decision 2 (changing `connect`'s open-socket branch, which no caller reaches) is worth building. That is the orchestrator's call under spec.md:89.

Usage: a706961de9ac6003d, claude-opus-5-5, 164769 tokens, 41 tool uses, 7m 44s.

## Closed

- F1: `docs/diagrams/` (only what `npm run diagrams` rewrites) added to "Paths this step writes", item 3 asks for `npm run diagrams` after the last change, and verify 5 checks it; "What is on the tree" names the diagram's line.
- F2: G154's text, in the brief and in `guarded.md`, now names the `again` exception ("unless it asks again for the channels it names (a terminal's screen)") and "each once"; its Code line names the open listener of `open`. The rewritten line was read against spec.md: ASCII (`LC_ALL=C grep -c` printed 0), plain prose, no history word, the brief's copy equal to `guarded.md`'s (`diff` printed nothing).
- F3: item 2 says `connect` on an open socket keeps the names it held and adds the new ones, each once; on a closed socket it sets the list to `names`, each once (Decisions 3 and 4).
- F4: Case 8 split into Case 8 (a reconnect after two adds and an unsubscribe of one) and Case 9 (`connect` on the open socket).
- F5: the landing timing check now asks for one subscribe message naming the file's own channel alone, no message of any other channel at a held version, no long frame with the socket's message handler as its script, and the long frames in 5 s adding up to under 1.0 s, the bound named as the orchestrator's judgment.
- F6: Case 10 (unsubscribe and subscribe the same file again on the open socket) added as a row.
- The mixed `again` call: item 1 says `again` names every name given, held or not (Decision 5), and Case 11 is its row.
- Duplicates in `connect`: kept once (item 2, Decision 3).
- The refused channel past `PER_SOCKET`: stated under "Behaviour that changes".
- The layer line of the new test's head comment: named in item 4.
- The comments of `shapes.ts:144-145` and `apps.svelte.ts:92`, `:351-353`: item 3 has them read, and `shapes.ts` is in the reading list.
- The callers of `subscription()` and `onToken`: Case 14 covers every sender of a subscribe message in the file.
- Line ranges: `track` 157-172 and `#attach` 591-649 corrected; the TanStack hit named.
- plan.md has no Goal section: the goal of this step is its line and ruling 804, which the brief states; no change.
