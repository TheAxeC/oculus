# Step O238 brief check (on main at da3cad017)

`git status --short` shows only `orchestrator-state.md`, `plan.md` and the new brief. Three kinds of finding below: [brief] is closable by a change to the brief inside the step's line; [visible] changes what a reader sees beyond the step's line and rulings; [note] needs no change to be buildable.

The findings that matter most:
- 4.1: the pair rule gives a weekly-only Codex plan a dash for a five-hour limit it does not have.
- 1.1: `utils/shots/hub.mjs` is outside the write list, and the change would put this machine's name into the README screenshots.
- 4.2: the G170 test breaks unless two fields keep their meaning.
- 6.1: two Codex rows may share a label.

## 1. Names

Command: `git grep -nE` over the repository, without `.scratch`, `docs/diagrams` and `config/local.yml`, for the names the brief lists, plus `'host'`, `data-status`, `HPC pill`, `usage button` and `status bar`.

Hits outside "Paths this step writes":

| Hit | Made false? |
|---|---|
| `utils/shots/hub.mjs:89-112` (`HIDDEN_ITEMS` holds `'host'`; comment names "both members of the Connections group" and "the Connections group with its HPC state") | yes |
| `src/lib/ui/controls/heads/FoldHead.svelte:7` ("CommandCenterView.svelte, its HPC pill at the end") | yes |
| `src/lib/data/model/index.ts:320-321` (`HostInfo`: "The status bar's first item draws the one and says the other") | yes; "first" is already wrong today, and after the step no item draws the name |
| `config/text/views/boards/project.yml:103` `machine_glyph: host`, `config/catalogs/glyphs.yml:193`, `icons.yml:192` | no |
| `src/lib/state/workbench/ui.svelte.ts:193`, `src/lib/shell/Workbench.svelte:134`, `src/routes/+page.svelte:246` (the only caller of `statusWords` under `src`) | no |
| `config/text/findings.yml:251-259`, `tests/checks/config/config-folder.test.ts:154`, `tests/checks/tree/layer-rows.ts:149` | no |
| `section: Connections` in `config/schemas/**` and `docs/templates.md` | no, another thing |
| `docs/HELP.md:84-98` | no; it names no group, item or button this step changes |

Size room:
- `wc -l`: `status.ts` 772 of 880, `StatusBar.svelte` 379, `MenuOpener.svelte` 318, `FocusFindings.svelte` 325, `TickerGroup.svelte` 190. All have room.
- `ToolButton.svelte` is 513 of 520.
- `src/lib/state/workbench/navigation`, `src/lib/ui/menu` and `src/lib/views/boards/focus` hold 10 items each, and `src/lib/shell/status/entries` holds 9.

Findings:
1. [brief] `utils/shots/hub.mjs` must be in the write list.
   - `host` and `usage` are hidden there because they draw this machine and its user. With `host` gone, the kept `server` item's hover and row name the machine and its address, and the id `host` hides nothing.
   - Smallest change: add the file to the paths and to item 8, with "`host` leaves `HIDDEN_ITEMS`; `usage` stays hidden; the comment names the items in their own places". At rest `server` draws only its icon, so whether it joins the list can be left to the builder with a reason.
2. [brief] Add `src/lib/ui/controls/heads/FoldHead.svelte` and `src/lib/data/model/index.ts` (one comment each) to the paths and to item 8.
3. [brief] Check 8's grep misses these hits.
   - It searches `src config tests`, not `utils`, and none of its words match "HPC pill", "Command Center pill" (`hpc.svelte.ts:2`) or the id `'host'`.
   - Smallest change: search `utils docs` too, and add `HPC pill|Center pill|usage button|first item draws|'host'`.
4. [brief] `ToolButton.svelte` has 7 lines of room.
   - The no-cap rule needs none of it: `.group > *` and `.tool.status` both read `--status-item-max`, so setting `--status-item-max: none` on the item's own box in `EntryItem.svelte` lifts both.
   - Say so, or say the file is split if it passes 520.
5. [note] `src/lib/shell/status/entries/bar-entries.svelte.ts` is also on O237's write list (`sed` over `briefs/O237.md`). The state file's `shared_paths:` line I found (line 49) names only `docs/diagrams/`.
6. [note] A new file cannot go in `state/workbench/navigation`, since it is full. `state/system/machine/usage/` (3 files) is on the list and has room.

## 2. The step line

| Part of the step line and ruling | Requirement |
|---|---|
| Usage an item of its own; "5h / week" once; label and two shares; dash; "codex 13% month"; colours; hover; press; warning with its word | 4, 5 |
| HPC an item before it, both counts, icon alone with no job | 1, 3 |
| Machine and server one item, three states, hover | 1, 2 |
| Connections group goes | 1, 8 |
| Usage and HPC buttons leave the heading | 6 |
| Findings flow, Records first, no empty column | 7 |
| Order repository, problems, findings, server, HPC, usage | 1 |

No part is without a requirement. Ruling 508's one line per cluster, summed counts and warning tone are kept by item 3.

Findings:
1. [brief] "What a reader sees" is not complete, and `spec.md` makes a visible change that is not listed a finding. Missing lines:
   - HPC with a failed cluster. Today "4 running, 2 pending" in amber with no word; after, "HPC unreachable, 4 running, 2 pending".
   - HPC while polling or with no cluster. Today the words "polling" and "no cluster" (`status.ts:343-347`); after, the icon alone.
   - The new hovers of usage and server.
   - The usage and server rows in a workspace's own group.
2. [brief] "Decisions taken in this brief (none silent)" omits four choices a reader sees:
   - "5h / week" is drawn only while a pair is drawn; the ruling says "once at the front".
   - Windows of other lengths are joined by commas.
   - The entry that never breaks is the whole open group (see 5.1).
   - The icon stands alone while polling and with no cluster.
3. [brief] The icons need plain words.
   - `config/catalogs/icons.yml:115` maps `hpc` to the lucide icon `server` (a rack), and `:193` maps `server` to `plug`.
   - So "its icon alone" for the server item is a plug, and the rack stands on HPC. The sketch shows this; the before and after lines 1 and 4 do not. Name them there ("the plug icon", "the server rack icon").

## 3. Premises

Re-checked and true:
- `behavior.yml:1025-1028` and `LEFT_ITEMS`.
- `MenuWords`, with a space between each two parts, and no colour on any part.
- The 40vw cap and the debug properties.
- `usageWords` says states only.
- `host` is also a project glyph.
- The window names and lengths (`accounts.ts:184-193, 240-250, 302-306, 497-524`).
- The unopened five-hour window (`observedAt: ''`, `resetsAt: 0`).
- `usageButtons` and `pillText` have no other reader.
- The two-column box, `split`, `.no-records`, and the runs cut only at a key choice.

`sh utils/unused-exports.sh | wc -l` on main prints 323.

Findings:
1. [brief] The Codex premise is incomplete. The tree does not say which plans occur; the rollouts on this machine do. Counting only window lengths in `~/.codex/sessions`:
   ```
   8909 primary 10080, secondary null
    262 primary 300, secondary 10080
    223 primary 43200, secondary null
   ```
   A plan with one weekly limit and no five-hour limit is a real shape, and the brief's fact list does not name it. See 4.1.
2. [brief] The cap has a third place, `MenuOpener.svelte:284`. It matters only for a usage item drawn as a group or list, so it changes nothing in item 4.
3. [brief] Missed readers: those in 1.1 and 1.2.

## 4. Cases and checks

Guarded entries:
- G13 names `status-groups.test.ts`, "every row". The rows with `host` need new members, and `SHIPPED` and one title change. The entry's text stays true.
- No case asks for a place the step does not change, except through 1.1.

Findings:
1. [brief] The pair rule and case 6 give a wrong dash.
   - "Windows all last five hours or a week is a pair" makes a weekly-only Codex account "codex - / 33%". The ruling's dash is for "a 5h window that is not open"; this plan has no five-hour limit.
   - The same brief says a lone 30-day limit as "13% month", so a lone week reads differently for no reason in the data.
   - `mergeClaudeWindows` always adds a five-hour row for a Claude account, so the only account affected is this Codex shape.
   - Smallest change: "a pair is an account that has a 300-minute window and otherwise only 10080-minute ones; one with a week alone reads `codex 33% week`". In case 6 replace "one of 10080 alone, a pair with a dash" with "one of 10080 alone, `codex 33% week`". Extend decision 2 to match.
2. [brief] G170's test survives only if two fields keep their shape.
   - It asserts `statusWords(...).usage` is `ok`, `refreshing`, `logged out` or `down`, and that `.usageTip` is exactly `Usage refreshers: ... Open Usage.` (`logged-out.test.ts:174, 197-242`).
   - Its fixture accounts have no `windows` and no `builtAt`, so a hover that reads windows throws until the fixture gains `windows: []` and `builtAt`. That part is input shape.
   - Item 4 lets the builder reshape `StatusWords`. Add: "`StatusWords.usage` keeps the refreshers' word and `usageTip` the whole hover; an account with no window adds no line, so the test's expected values do not change."
3. [brief] After the step the bar no longer shows a "usage word" that "reads logged out when every account is", as G170's text says; only the hover's last line does. The builder may not edit `guarded.md`. Name this for the orchestrator to reword at landing.
4. [brief] Item 4 contradicts itself on a down refresher: "the item is in the warning tone", but "labels, slashes and dashes keep the bar's ink".
   - The warning rule colours everything in the item that sets no colour of its own (`ToolButton.svelte:273`).
   - Smallest change: "labels, slashes and dashes take the item's colour, which is the bar's ink, or the warning colour while a refresher is down; the numbers keep their tones".
5. [brief] An account with only a model's own week contradicts itself.
   - "An account with no window read is not drawn: none of its windows has a figure" would draw it, since that window has a figure. Case 5 says it is not drawn.
   - Smallest change: "none of its windows, a model's own week aside, has a figure".
6. [brief] Cases 2, 4, 8, 11 and 15 list inputs, several with no expected result. Case 8's "payload not yet arrived" has none in the rules either (see 6.3).
7. [brief] The verify list leaves out `tests/checks/look` (`contrast.test.ts`), though item 5 adds tone-coloured text to the bar. That test already measures each `--c-*-txt` on `--bg` and `--panel`, so I expect it to pass; adding it costs one path.

## 5. The question

Items 1, 2, 3, 6 and 8 cannot pass as written without their part of the goal being reached, apart from the gaps in sections 1 and 4. Cases 13 to 16 need a page, so `spec.md` makes the look at landing their proof.

Findings:
1. [brief] Item 7 can pass with one column nearly empty.
   - A group with 40 open findings is one unbreakable block, so it fills one column and the other holds whatever is left.
   - The ruling says "breaking only between entries". The brief reads "entry" as a group with its findings. The ruling's "flows its groups" and the command center's unbroken runs support that, but it is a reading.
   - Smallest change: list it under Decisions, and give case 15's "one group open with more lines than the other column" its result: "the group stands whole in one column and the columns end uneven". Breaking between two findings of one group instead would be [visible].
2. [brief] Case 10 could pass on the function alone. Add "the drawn part carries the tone name `windowTone` gives" so the reading reaches the words the bar draws.
3. [brief] Case 3 already holds today for any unknown id. It proves the removal only if the case also says `host` is absent from `STATUS_ITEMS` and from the right-click menu.

## 6. Implied inputs

I printed today's words with a small read-only program, since removed.

Findings:
1. [brief] Two accounts of one label under one tool.
   - Case 9 covers two tools. Claude labels are unique within and across hubs, but Codex labels are not checked at all: `local.ts:366` and `machine.ts` (`joinRows` gets `null` for Codex). Two Codex rows of one label, in one hub or two, both arrive.
   - The Usage view keys by `tool:label` (`Usage.svelte:75`), which repeats there already. The bar must not copy that key.
   - Expected: both drawn, no key repeated.
2. [brief] A window whose reset has passed.
   - The server does not drop it, and `windowReset` answers `{share: '90%', reset: '', title: ''}` with tone red.
   - Expected, matching the Usage view: the last share in its colour, and in the hover the share with no reset time.
   - Also say that hover times count from the payload's `builtAt`, as the view's do.
3. [brief] Payload not yet arrived against no account configured.
   - Today both give "no refresher". The brief's "with no account configured the hover says so" would be false before the first payload.
   - Expected: glyph alone in both. Before the payload, the hover says only the refreshers' line or that usage has not been read. With an empty list, it says `usage.no_accounts`.
4. [brief] The server item before and during a reconnect.
   - The socket starts `closed` (`socket.svelte.ts`, `createSocket`), and while the server is down it alternates `closed` and `connecting` at up to 5 s. So the bar can first paint an amber "server down", then switch between "server down" and "server waiting", moving HPC and usage sideways each time.
   - `NO_STATUS` has `socket: ''`, a fourth input with no result given.
   - State the results: the words follow the socket's state as ruled, and with no state yet the glyph stands alone. Holding one word through a reconnect would be [visible].
5. [brief] Accessible names of the glyph-alone items. The brief gives one for usage only. Expected for server and HPC: the name and state as text, such as "Server: connected" and "HPC: no jobs", since the button then draws no words.
6. [brief] How a glyph alone is drawn. The tree has two ways, each with a flaw:
   - `compact` (used by Publish) takes the more specific `.tool.compact:not(.active):hover` fill, so on the orange debug bar it hovers in the chip colour and not `--status-hover`. That breaks the brief's "the same hover fill".
   - The bell's `words: ['']` leaves an empty label and its 4px gap.
   - Name the result: centred in 8px either side, with the bar's hover fill, on the debug bar too.
7. [brief] The spacing between groups in Findings. Today neighbouring lines stand 2px apart by the ticker's `gap`. One block per group ends that list at each group, and `TickerGroup`'s `.category` has no gap, so closed groups would sit 0px apart while the findings inside one stay 2px apart. State: "two groups' lines keep the 2px between lines".
8. [brief] Focus and typed state while groups open, close or leave.
   - Runs are keyed `column:<index>` today (`finding-lines.ts:139`). With blocks per group, an index key would remount later groups when an earlier one goes, losing the keyboard's place and a field picked in `KeyChoice.svelte`.
   - Expected: blocks keyed by the group's key and a choice by its finding's id. DOM order stays Records, then Hubs and folders, so Tab goes down the first column and then the second.
9. [note] A screen reader will hear one list per group where it now hears one per run. The command center's deadlines already do this.

Looked at, no finding:
- Narrow window: case 13; the bar scrolls, and focus brings an item into view.
- Light, dark and terminal themes: `--c-<tone>-txt` exists per theme and is measured.
- Wallpaper: not measured by the contrast test, as for today's amber.
- Settings editor for `status_groups`: free-text list; item 8 covers its help.
- Apps' items: they still follow `latex`.
- `break-inside: avoid` on block boxes: already relied on by `.grp` and `.category`.
- A saved `group:Connections` or `host` hide: harmless, and `research-hub.yml` holds neither.

## 7. ADRs

`ls docs/adr` prints "No such file or directory". Confirmed. Findings: none.

## 8. Dictated text

| Dictated words | Verdict |
|---|---|
| "Connected to <machine>, served at <address>. Open Status." | holds; the shape of `host_tip` |
| "server down", "server waiting", "usage down" | hold; `attention_server`, `attention_usage` |
| "HPC 4 running, 2 pending" | holds; `hpc_live` with "HPC" before it |
| "HPC unreachable, 4 running" | holds; with the other words it reads "HPC Slurm down, 4 running" and "HPC error, 4 running" |
| "5h / week", "gmail 12 / 33%", "codex 13% month" | hold; "5h" and "week" are `usage.button_*`'s words, "month" is new |
| "-" for no share | holds; `usage.no_share` |
| "gmail: 5h 12% (resets in 2h 10m), week 33% (resets in 2d 4h)" | holds; `usage.resets_in`, lower case inside the line |

Findings:
1. [brief] Visible hover words the brief leaves to the builder, though `spec.md` wants every visible part named. Suggested text from neighbouring words:
   - Closed, machine known: "The connection to the server at <address> on <machine> is down. Open Status."
   - Connecting: the same with "is being made".
   - Machine not known: today's "Connection to the server: down. Open Status."
   - A model's own week in the usage hover: "<model> this week 40%" (`usage.weekly_model`).
   - An unopened window: "5h - (no 5-hour window is open)".
   - A month window: "month 13%".
2. [brief] The three spaces in "5h / week   gmail" are a drawn gap. HTML collapses them, and the accessible name should not hold them. Item 4 says "a gap wider than a word space"; name a size (such as 8px, the item's own side padding) so the drawn part can be judged.

## Declined to judge

- How the bar and the two columns look on screen: no page was driven.
- Whether merging `bar-entries.svelte.ts` with O237 is simple: that is the orchestrator's call.
- Whether the flicker in 6.4 is acceptable to the user.
- No test suite was run. That the G170 fixture would throw is read from the code.

## Closed

Every finding is closed by a change to `agents/briefs/O238.md`, inside the step's line:

- 1.1 to 1.4: `utils/shots/hub.mjs`, `FoldHead.svelte` and `data/model/index.ts` in the paths and in item 8; check 8 widened; the room of `ToolButton.svelte` and the one property that lifts the cap in "What is on the tree". 1.5: `bar-entries.svelte.ts` and `data/model/index.ts` in the entry's `shared_paths`. 1.6: stated.
- 2.1 to 2.3: the missing before and after lines, decisions 2, 7 and 8, the icons in plain words.
- 3.1 to 3.3: the three Codex shapes and the cap's readers in "What is on the tree".
- 4.1: a pair needs a five-hour window; a week alone reads "codex 33% week". 4.2: the two fields of G170 keep their meaning. 4.3: G170's text is reworded by the orchestrator at landing. 4.4, 4.5: item 4 reworded. 4.6: results given. 4.7: `tests/checks/look` in check 2.
- 5.1: decision 7 and case 15's result. 5.2, 5.3: cases 10 and 3.
- 6.1 to 6.8: items 2, 3, 4 and 7, cases 8, 9 and 11. The words follow the socket's state as ruled. 6.9: no change.
- 8.1, 8.2: the hovers' words and the 8px gap in items 2 and 4.

Dictated lines added after the check, each held against `spec.md`'s prose rules and the neighbouring words of `config/text/**`: "The connection to the server at <address> on <machine> is down. Open Status." (and "is being made"), "5h - (no 5-hour window is open)", "<model> this week 40%", "month 13%", "codex 33% week", "Server: connected", "HPC: no jobs": each holds.

Usage: a269423ddf5eda3a1, claude-opus-5-6, 321434 tokens, 59 tool uses, 7.9 minutes
