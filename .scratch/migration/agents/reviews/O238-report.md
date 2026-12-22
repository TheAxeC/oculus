# Report: O238, usage and HPC in the status bar, one server item, and Focus's findings flowing over both columns

Everything in the brief is done. What only a drawn page shows was read in the source and is named for the look at landing (section "For the look at landing").

One line outside the write list is made partly false by the brief's own item 4 and is not edited here: `.scratch/migration/agents/guarded.md:77` (G170) says the status bar's usage word "reads 'logged out' when every account is". The bar now draws the last figures in that state, as case 8 asks; "logged out" stands in the hover's last line, and in the bar's accessible name and group row only when no account has a figure. Proposed wording: "The usage item's hover says 'logged out' when every account is, and names the logged-out accounts." The test of G170 is green with its expected values unchanged.

## Open items of the state file, verbatim

`sed -n 215,219p .scratch/migration/orchestrator-state.md`:

```
## Open items (only what Axel must rule on; every report tells him these in plain words, decisions first, until he has ruled)

An entry leaves this list for the closed log the moment Axel rules on it. What a review or a look found and no brief covered is not an open item: it is folded into an existing step in `plan.md` (Z468), never booked as a step of its own.

## Closed items
```

The list is empty, and this step adds nothing to it.

## The cases: first run on the unchanged tree, then the built tree

A case-run program renders the real `StatusBar.svelte`, `FocusFindings.svelte` and `CommandCenterView.svelte` through Vite's module loader, with no port and no page, and writes nothing in either tree. Its source is in the appendix. It was run as `node cases.mjs <tree root>` in `/private/tmp/claude-502/s/403018600655/scratchpad/O238-build/`, first on the unchanged tree before any source change (`base.txt`), last on the built tree (`new2.txt`). On the unchanged tree HPC, usage, server and host are "not in the bar by itself", since each was a member of Connections. No case contradicted a rule of the brief.

| Case | Unchanged tree | Built tree |
| --- | --- | --- |
| 1 shipped groups | groups Repository, Connections (`host hpc usage server`), File; findings `[]`; left items `... debug, host, hpc, usage, server, latex` | groups Repository and File; findings `[]`; left items `repository, branch, sync, problems, findings, debug, server, hpc, usage, latex` |
| 1 drawn left | `problems`, `findings`, `Connections [opener status] {server} HPC 4 running` | `{cross} 0 {warn} 0`, `{flag} 3`, `server [tool compact status]`, `{hpc} HPC 4 running, 2 pending`, `{usage} 5h / week<gap>gmail 12 / 33%<gap>backup - / 0%<gap>codex 13% month` |
| 2 Net, jobs run | says "HPC 4 running", rows "Server: up", "HPC: 4 running, 2 pending", "Usage: ok" | says "HPC 4 running", findings `[]`, rows "Server: connected, mac, served at http://127.0.0.1:8790", "HPC: 4 running, 2 pending", "Usage: 5h / week, gmail 12 / 33%, backup - / 0%, codex 13% month" |
| 2 Net, refresher down | says "usage down, HPC 4 running", warning | the same, row "Usage: usage down, 5h / week, gmail 12 / 33%" |
| 3 `host` in a list | findings `[]`, Net draws host | finding "status_groups: Net: no bar item host", members `server, hpc`; `host in an item list false`; menu "Net (Show Net, Server, HPC)", no Machine row |
| 4: 4 and 2 | "4 running, 2 pending" | "HPC 4 running, 2 pending" |
| 4: 4 and 0 | "4 running, 0 pending" | "HPC 4 running" |
| 4: 0 and 2 | "0 running, 2 pending" | "HPC 2 pending" |
| 4: 0 and 0 | "0 running, 0 pending" | glyph alone, named "HPC: no jobs" |
| 4: before the first message | "polling" | glyph alone, "HPC: polling" |
| 4: no cluster named | "no cluster" | glyph alone, "HPC: no cluster" |
| 4: one failed, another with 4 | "4 running, 0 pending", warning | "HPC unreachable, 4 running", warning |
| 4: every cluster failed | "unreachable", warning | "HPC unreachable", warning |
| 5: 5h 12, week 33 | "ok", hover "Usage refreshers: ok. Open Usage." | "5h / week  gmail 12 / 33%", hover "gmail: 5h 12% (resets in 2h 10m), week 33% (resets in 2d 4h)", then "Usage refreshers: ok. Open Usage." |
| 5: 5h not open | "ok" | "gmail - / 33%", hover "gmail: 5h - (no 5-hour window is open), week 33% (resets in 2d 4h)" |
| 5: no week read | "ok" | "gmail 12 / -" |
| 5: no window at all | "ok" | glyph alone, hover the last line only |
| 5: a model's own week beside both | "ok" | "gmail 12 / 33%", hover "..., Opus this week 40%" |
| 5: only a model's own week | "ok" | glyph alone, hover "gmail: Opus this week 40%" |
| 6: 43200 | "no refresher" | "codex 13% month", hover "codex: month 13% (resets in 13d 21h)" |
| 6: 300 and 10080 | "no refresher" | "5h / week  codex 13 / 40%" |
| 6: 10080 alone | "no refresher" | "codex 33% week" |
| 6: 4320 | "no refresher" | "codex 33% 3d 0h" |
| 6: 300 and 43200 | "no refresher" | "codex 33% 5h, 10% month" |
| 7: only a month window | "no refresher" | "codex 13% month", no "5h / week" |
| 8: down with figures | "down", warning false | "usage down  5h / week  gmail 12 / 33%", warning |
| 8: every refresher logged out | "logged out", hover "Usage refreshers: logged out. Logged out: gmail, backup. Open Usage." | the figures, no warning, the same last line |
| 8: no account | "no refresher" | glyph alone, hover "No usage accounts are configured.", then the last line |
| 8: payload not arrived | "no refresher" | glyph alone, hover the last line only |
| 9: one label, two tools | "ok" | "uni 12 / 33%  uni 13% month", both drawn |
| 9: one label, one tool | "no refresher" | "codex 13% month  codex 20% month", both drawn |
| 10: 74.6 and 91 | "ok" | `{"text":"75","tone":"green"}`, `{"text":"91%","tone":"red"}` |
| 11: connected | "up" | glyph alone, "Server: connected", hover "Connected to mac, served at http://127.0.0.1:8790. Open Status." |
| 11: connected, machine not named | "up" | glyph alone, hover "The server has not said which machine it runs on yet. Open Status." |
| 11: connecting, not named | "waiting" | "server waiting", hover "Connection to the server: waiting. Open Status." |
| 11: connecting, named | "waiting" | "server waiting", hover "The connection to the server at http://127.0.0.1:8790 on mac is being made. Open Status." |
| 11: closed, named | "down", warning false | "server down", warning, hover "The connection to the server at http://127.0.0.1:8790 on mac is down. Open Status." |
| 11: closed, not named | "down", warning false | "server down", warning, hover "Connection to the server: down. Open Status." |
| 11: `NO_STATUS` | empty words | glyph alone for server, HPC and usage |
| 11: a reset passed | "ok" | `{"text":"80","tone":"amber"}`, hover "gmail: 5h 80%, week 33% (resets in 2d 4h)" |
| 12 usage hidden | Connections drawn, usage unchecked in it | drawn `problems, findings, server, hpc`; menu row "- Usage" |
| 13 narrow bar | item 40vw at most (`StatusBar.svelte` `.group > :global(*)`) | `box <span data-status="usage" style="--status-item-max: none;">`; `hpc` and `server` have no such style; the bar scrolls by its `overflow-x: auto` |
| 14 debug session | no coloured word in the bar | reading: `.bar.debugging` sets `--status-ink: var(--on-c-orange)`, which `.toned` and `.muted` of `GlyphWords.svelte` take before their own colour |
| 15 no record group | `<div.no-records>`, then one block with every group's line | "Hubs and folders" alone, one block per group, no empty block |
| 15 records only; both | one unbroken group per caption | one block per group, the caption in the first block |
| 15 a group open, a choice in its middle | the choice in one list, the next groups' lines in the list after it | one block: the group's line, "message h1", "message h2", the choice, "message h3"; the next group in its own block |
| 15 search leaves one group | `<div.no-records>` first | that group's block, then "no muted findings" |
| 15 an open group longer than the other column; a narrow pane | reading: `.grp { break-inside: avoid }` kept a whole caption together | reading: `.block { break-inside: avoid }`, `.grp.split { break-inside: auto }`, box `columns: 2 22em`, which gives one column when 2 x 22em and the gap do not fit |
| 16 the findings press | reading: `openFocusFindings` (`status.ts`) and the `findingsReveal` effect of `FocusFindings.svelte` | reading: neither is changed (`git diff` shows no line of either) |

Item 6, from the same run: `heading, 0 hidden Unfold Command center Command center` and `heading, 3 hidden Unfold Command center Command center 3 hidden`.

## Done and not done

| Item | State | Proof |
| --- | --- | --- |
| 1 places | DONE | cases 1, 2, 3, 12; `Test Files 1 passed (1)`, `Tests 2 passed (2)` with 12 skipped for the slow rows, and the file's other rows in check 2 |
| 2 server item | DONE | case 11 |
| 3 HPC item, glyph-alone form | DONE | case 4; classes `tool compact status`; `ToolButton.svelte` leaves a status item out of the compact hover rule, so the bar's own fill applies |
| 4 usage item | DONE | cases 5 to 13; the G170 tests in check 2 |
| 5 coloured words | DONE | cases 5, 10, 14; readers of `MenuWords`: `MenuOpener.svelte` and `EntryItem.svelte` draw through `GlyphWords.svelte`, `spoken` of `entry.ts` reads the parts for `GroupItem.svelte` and `bar-entries.svelte.ts`, `groups.ts` hands them on; no test helper reads them |
| 6 Focus's heading | DONE | the two heading lines above |
| 7 Focus's findings | DONE | case 15 |
| 8 what the change makes false | DONE | check 8 and the list "Head comments and documents" |
| Check 1 `npm run diagrams` | DONE | exit 0, last line `docs/diagrams/writes.svg` |
| Check 2 vitest | DONE | `Test Files 4 failed / 38 passed (42)`, `Tests 6 failed / 571 passed / 9 skipped (586)`; each of the 6 is `Error: Test timed out in 5000ms.` (three of `diagrams.test.ts`, one each of `palette.test.ts`, `catalog-file-keys.test.ts`, `history.test.ts`). Those four files alone with `--testTimeout 180000 --hookTimeout 180000`: `Test Files 4 passed (4)`, `Tests 55 passed (55)`. The slow rows with `--tagsFilter slow` and the same limits: `Tests 2 passed / 12 skipped (14)` |
| Check 3 prettier | DONE | `All matched files use Prettier code style!` |
| Check 4 eslint | DONE | exit 0, no output |
| Check 5 `npm run check` | DONE | `COMPLETED 4977 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS` |
| Check 6 ASCII gate | DONE | 0 lines |
| Check 7 unused exports | DONE | `322`, the base `323`; no line added. The line of `status.ts` went from `socketWords, usageWords, hpcWords, liveCount` to `liveCount`, and `status.ts: HpcWords` left the types |
| Check 8 grep | DONE | 28 lines, each read; judged below |

Check runs: the round of checks was run twice. The first had two red lines in files of this step (`comment-width.test.ts`, `boundaries.test.ts`); the second, after the last change, is the one quoted. Case 13's and item 6's lines are from the case-run program after the last change too.

Check 8, the 28 lines: `'host'` as a word of other features (`hooks.server.ts:144`, the apps' manifest and frame, recover, the watch paths, `ClusterSteps.svelte`, and test values); "right column" of the record page (`CardDocs.svelte`, `RecordCard.svelte`, `RecordDetails.svelte`, `CardDetails.svelte`). None names the Connections group, the Machine item, the buttons of Focus or the findings' columns.

Names removed, `grep -rnE --exclude=local.yml "socketClosed|status\.socket|hpc_live|attention_server|attention_hpc|host_waiting|group_label|pill_running|pill_pending|usage\.button|Connections" src config tests utils docs README.md`: the remaining hits are `closeAllConnections`, `clusterConnections` and the form section "Connections" of the schemas, of `docs/templates.md`, of the demo hub's `data.yml` under `tests/fixtures` and of `config/options/behavior.yml:684`.

History words over the added comment lines: 10 hits, each about order or a git run and none about an earlier state ("before the language itself", "before git runs", "before the page has handed one", "before the first config push", "the first failed cluster", "before the counts", "polled for the first time", "inside the first", "stands before it", "still stands for its other members", the last kept from the comment of `hub.mjs`).

## Tests changed

No test is added. `status-groups.test.ts` on the unchanged source: `Tests 3 failed / 20 passed (23)` for the two files, each failure `AssertionError: expected [ { name: 'Repository', ...(2) }, ...(2) ] to deeply equal [ { name: 'Repository', ...(2) }, ...(1) ]`, in the row "ships Repository and File, with no finding (G13)", the row of a value that is no list, and the slow row of a hub's `status_groups`. `logged-out.test.ts` passes on the unchanged source too: only its input changes.

| File | Before | After |
| --- | --- | --- |
| status-groups | `SHIPPED` holds `{ name: 'Connections', glyph: 'server', members: ['host', 'hpc', 'usage', 'server'] }` | the row is gone |
| status-groups | `const CONNECTIONS = SHIPPED[1];` | `const NET = { name: 'Net', glyph: 'server', members: ['server', 'hpc', 'usage'] };` |
| status-groups | title "ships Repository, Connections and File, with no finding (G13)" | "ships Repository and File, with no finding (G13)" |
| status-groups | members `['hots', 'hpc', 'usage', 'server']`, drawn `['hpc', 'usage', 'server']`, "Connections: no bar item hots" | `['hots', 'server', 'hpc', 'usage']`, drawn `NET`, "Net: no bar item hots" |
| status-groups | members `[{ id: 'host' }, 'hpc', 'usage', 'server']`, `Connections: no bar item {"id":"host"}` | `[{ id: 'server' }, 'hpc', 'usage']`, drawn `['hpc', 'usage']`, `Net: no bar item {"id":"server"}` |
| status-groups | `['branch', 'host']`, drawn `['host']`, "Connections: branch is a member of Repository" | `['branch', 'server']`, drawn `['server']`, "Net: branch is a member of Repository" |
| status-groups | the rows "usage twice", "no glyph nosuch", "has no members", a repeated name and an empty name, over `CONNECTIONS` | the same rows over `NET`, "Connections" in each sentence now "Net" |
| status-groups, slow | `{ name: Connections, glyph: server, members: [hpc, usage, server, hots] }`, expects that group with three members, "Connections: no bar item hots" | `{ name: Net, glyph: server, members: [server, hpc, usage, hots] }`, expects `[NET]`, "Net: no bar item hots" |
| logged-out | fixture without `windows` and `builtAt` | `windows: []` per account and `builtAt: ''`; no expectation changed |

## Files

From `diff -rq` against the base copy; every path is in the write list. Lines before and after.

| File | Before | After |
| --- | --- | --- |
| config/defaults/behavior.yml | 1030 | 1029 |
| config/options/behavior.yml | 2147 | 2147 |
| config/text/statusbar.yml | 289 | 293 |
| config/text/views/system/machine/hpc.yml | 246 | 242 |
| config/text/views/system/machine/usage.yml | 71 | 76 |
| src/lib/data/model/index.ts | 874 | 874 |
| src/lib/data/sources/config/sections/status-groups.ts | 229 | 228 |
| src/lib/shell/status/StatusBar.svelte | 379 | 382 |
| src/lib/shell/status/entries/EntryItem.svelte | 74 | 79 |
| src/lib/shell/status/entries/GroupItem.svelte | 43 | 33 |
| src/lib/shell/status/entries/bar-entries.svelte.ts | 270 | 268 |
| src/lib/shell/status/entries/entry.ts | 150 | 175 |
| src/lib/shell/status/status-items.ts | 110 | 109 |
| src/lib/state/system/machine/hpc/hpc.svelte.ts | 180 | 169 |
| src/lib/state/system/machine/usage/usage-bar.ts | new | 119 |
| src/lib/state/system/machine/usage/usage-words.ts | 136 | 163 |
| src/lib/state/workbench/navigation/status.ts | 772 | 830 |
| src/lib/ui/controls/heads/FoldHead.svelte | 116 | 117 |
| src/lib/ui/controls/tool-button/ToolButton.svelte | 513 | 513 |
| src/lib/ui/display/ticker/TickerGroup.svelte | 190 | 218 |
| src/lib/ui/menu/menu-items.ts | 241 | 253 |
| src/lib/ui/menu/trigger/GlyphWords.svelte | 23 | 66 |
| src/lib/views/boards/focus/CommandCenter.svelte | 289 | 278 |
| src/lib/views/boards/focus/CommandCenterView.svelte | 229 | 203 |
| src/lib/views/boards/focus/command-lines.ts | 126 | 78 |
| src/lib/views/boards/focus/findings/FocusFindings.svelte | 325 | 317 |
| src/lib/views/boards/focus/findings/finding-lines.ts | 168 | 167 |
| tests/data/sources/config/settings/status-groups.test.ts | 176 | 172 |
| tests/server/machine/usage/logged-out.test.ts | 244 | 246 |
| utils/shots/hub.mjs | 369 | 368 |
| docs/diagrams/channels.dot, .svg | 373, 1969 | 372, 1963 |
| docs/diagrams/layer-shell, layer-state, layer-views, layers (.dot, .svg) | generated | the same line counts, contents generated again |

`config/text/views/boards/focus.yml`, `hpc.ts` and `Menu.svelte` are in the write list and needed no change.

## Head comments and documents

- Rewritten: `StatusBar.svelte`, `status-items.ts`, `bar-entries.svelte.ts`, `EntryItem.svelte`, `status.ts`, `usage-words.ts`, `hpc.svelte.ts`, `FoldHead.svelte`, `TickerGroup.svelte`, `GlyphWords.svelte`, `menu-items.ts` (`MenuWords`), `CommandCenter.svelte`, `CommandCenterView.svelte`, `command-lines.ts`, `FocusFindings.svelte`, `finding-lines.ts`, `HostInfo` of `data/model/index.ts`, `HIDDEN_ITEMS` of `hub.mjs`; the help of `status_bar.hidden` and the member list of `status_groups`; the `attention` comment of `entry.ts`.
- Still true after a re-read: the head comments of `entry.ts` and `groups.ts` (neither names Connections; "usage down" and "HPC 4 running" are what a group says), of `GroupItem.svelte`, `status-groups.ts`, `hpc.ts`, `ToolButton.svelte`, `MenuOpener.svelte`, and the comment over `status_groups` in `config/defaults/behavior.yml`.
- `README.md` shows `docs/images/`, taken with the former bar and the former findings columns. They change when `utils/shots` is next run; no page was opened in this step.

## Ids and keys

- `status_groups` member ids: an unknown one, `host` included, is the finding "no bar item"; an empty list, a repeat and a clash are the rows of `status-groups.test.ts`.
- The usage item makes no key: its parts are keyed by place in `GlyphWords.svelte`, so two accounts of one label cannot collide.
- Findings: a block is keyed by the group's key, a run by `line:<group>`, `choice:<finding>` or `rest:<group>`, and the line that says nothing is muted by `none`. The prefixes keep the four apart, and group keys are `muted`, `workspace`, `oculus` or hold a colon, so `none` meets none of them. A group with no line is not drawn, so no run is empty.
- `TickerGroup.svelte`: a run with no `block` is its own block, as each deadline category is.
- No asynchronous path is added.

## Judgment calls

Each can be reversed.

1. In spoken text (accessible names, the group's row) the 8px gap is a comma.
2. The gap also stands after "usage down" and after "5h / week", as before each account; none stands right after the icon, which has the bar's 4px.
3. The connected state's word is "connected" where it was "up", since the brief's accessible name is "Server: connected".
4. The server's row in a group's menu reads "connected, mac, served at http://127.0.0.1:8790".
5. With no figure to draw, the usage item's accessible name and its group row say the refreshers' state ("Usage: ok", "Usage: logged out").
6. A closed connection turns the server item to the warning tone by itself; before, only its group did.
7. The hover joins an account's windows by ", ", the shortest first, as the Usage view orders them.
8. A group's line in Focus is a list of its own under its block, so opening it moves no line to another list. The 2px between two lines is a margin between lists.
9. A choice of a primary key that ends a group is followed by the same 2px before the next group's line.
10. The usage item lifts its cap through a field of its entry (`whole`), not by its id in the bar, so the bar names no item.
11. The compact hover rule of `ToolButton.svelte` now leaves out every status item. The Publish item, the one compact status item there was, gets the bar's fill too.
12. `usage-bar.ts` is a file of its own beside `usage-words.ts`: `status.ts` is at 830 of 880 lines and its folder holds ten items.

## Every visible change

| View and state | Before | After |
| --- | --- | --- |
| Bar, jobs running | one item "HPC 4 running" with the server icon, a menu of Machine, HPC, Usage, Server | the server icon; the HPC icon with "HPC 4 running, 2 pending"; the usage icon with "5h / week   gmail 12 / 33%   backup - / 0%   codex 13% month" |
| Bar, no job, first poll, or no cluster | rows "0 running, 0 pending", "polling", "no cluster" | the HPC icon alone, the hover says which |
| Bar, a cluster failed | the counts, warning | "HPC unreachable, 4 running", warning |
| Bar, a refresh failed | "usage down" on the group | "usage down" in front of the figures, warning |
| Bar, usage hover | the refreshers' state | a line per account with each limit and its reset, then that state |
| Bar, server down or connecting | rows "down", "waiting" | "server down" in the warning colour, "server waiting" in the bar's ink |
| Bar, right-click menu | Connections with four members | Server, HPC and Usage, a row each |
| A group a workspace sets | rows "Server: up", "Usage: ok" | rows with the machine and address, and with the figures |
| Bar, a branch with no upstream, pointer on Publish | the compact chip fill | the bar's own fill, on the debug bar too |
| Focus, command center heading | the hidden count, a button per account, the HPC button | the hidden count alone, or nothing |
| Focus, Findings | "Hubs and folders" always on the right | both captions flow over both columns, and "Hubs and folders" starts at the left when alone |

## For the look at landing

- The bar with jobs and two accounts: the distances (4px after an icon, 8px between accounts), an icon-only item centred with 8px either side, its hover fill, each number in the colour of its bar in the Usage view, in a light, a dark and a terminal theme.
- The bar in a narrow window: the usage item whole, the bar scrolling sideways, other long items ending in an ellipsis.
- The bar while a debug session runs: every word in the bar's ink, the hover fill on the icon-only items.
- A refresher down: "usage down" and the labels in amber, the figures in their own colours, "5h / week" muted.
- Focus, Findings: with and without a record group; one group open that is longer than the other column; a group with a primary-key choice in its middle; a search; a narrow pane; Tab from Records to Hubs and folders; a fold opened by the keyboard keeps the focus.
- Focus, the command center: its deadlines keep their distances, since they share `TickerGroup.svelte`. By reading, the new 2px margin falls together with the 6px of the note line above each category.

## `docs/HELP.md`

No line is made false. Read: lines 84 to 98 (the status bar), 103 to 106 (Focus) and 574 to 576 (Usage). None names Connections, the Machine item, the buttons of Focus or the columns of its findings.

## The brief

Nothing in it was found wrong. Its rule for a logged-out account (case 8) and the sentence of G170 differ, as said at the top.

## Appendix: the case-run program

`Probe.svelte` beside it hands out the entries: `const bar = barEntries(() => ({ status, debugShown: false, bellOpen: false, onbell: () => undefined })); take(bar.entries);`. The program, its long lines broken here:

```js
// Prints the result of each case of O238's brief over the tree given as argument 1. Writes nothing.
const root = process.argv[2];
const here = new URL('.', import.meta.url).pathname;
const req = createRequire(join(root, 'package.json'));
const { createServer } = await import(req.resolve('vite'));
const { svelte } = await import(join(root, 'node_modules/@sveltejs/vite-plugin-svelte/src/index.js'));
const server = await createServer({
    root, configFile: false, appType: 'custom', logLevel: 'error', cacheDir: join(here, 'cache'),
    server: { middlewareMode: true, hmr: false, ws: false, watch: null, fs: { strict: false } },
    optimizeDeps: { noDiscovery: true, include: [] },
    resolve: { alias: { $lib: join(root, 'src/lib') } },
    plugins: [svelte({ configFile: false })]
});
const M = (p) => server.ssrLoadModule(join(root, p));
// config.ts, words/text.ts, status.ts (st), status-groups.ts (sg), groups.ts (gr), entry.ts (en),
// tests/fixtures/client.ts (fx), Probe, StatusBar (Bar), FocusFindings, CommandCenterView
const { config } = cfg.loadConfig(cfg.engineDir());
words.setCatalog(cfg.textCatalog(config));
words.setGlyphs(cfg.glyphCatalog(config));
const HOST = { name: 'mac', address: 'http://127.0.0.1:8790' };
const BUILT = '2026-12-22T12:00:00.000Z';
const at = (min) => Math.floor(Date.parse(BUILT) / 1000) + min * 60;
const win = (name, usedPercent, windowMinutes, reset, more = {}) =>
    ({ name, usedPercent, windowMinutes, resetsAt: reset === null ? 0 : at(reset), observedAt: 'x', ...more });
const H5 = (n, r = 130) => win('five_hour', n, 300, r);
const NOH5 = { name: 'five_hour', usedPercent: 0, windowMinutes: 300, resetsAt: 0, observedAt: '' };
const WK = (n, r = 3120) => win('seven_day', n, 10080, r);
const MW = (n, model = 'Opus') => win('weekly_model', n, 10080, null, { model });
const PR = (n, m, r = null) => win('primary', n, m, r, { observedAt: '' });
const SE = (n, m, r = null) => win('secondary', n, m, r, { observedAt: '' });
const status = ({ state = 'open', usage = null, h = null, host = HOST, findings = 3 } = {}) =>
    st.statusWords(state, usage, h, null, { host, findings, findingsSection: true,
        problems: { errors: 0, warnings: 0, infos: 0 }, repo: null, choices: [] });
// made(over): fx.emptyClient() with the config installed; entriesOf: Probe's entries;
// bar(client, s): the left group of <StatusBar status={s}> rendered on the server, by data-status;
// item(name, id, s): the entry's words, label, warning, attention, busy, row, title and markup;
// menu(client): gr.hideChoices over gr.barSlots(...).left
const NET = { status_groups: [{ name: 'Net', glyph: 'server', members: ['server', 'hpc', 'usage'] }] };
const OLD = { status_groups: [{ name: 'Net', glyph: 'server', members: ['host', 'server', 'hpc'] }] };
for (const [n, h] of [
    ['4 and 2', hpc(cl('hpc1', 'ok', 4, 2))], ['4 and 0', hpc(cl('hpc1', 'ok', 4, 0))],
    ['0 and 2', hpc(cl('hpc1', 'ok', 0, 2))], ['0 and 0', hpc(cl('hpc1', 'ok', 0, 0))],
    ['before the first message', null], ['no cluster named', { clusters: [], hint: 'No cluster is named' }],
    ['starting', hpc(cl('hpc1', 'starting', 0, 0))],
    ['one failed, another with 4', hpc(cl('a', 'unreachable', 9, 9), cl('b', 'ok', 4, 0))],
    ['every cluster failed', hpc(cl('a', 'unreachable', 9, 9), cl('b', 'slurm_down', 1, 1))]
]) item(n, 'hpc', status({ h }));
U('5h 12 and week 33', pay(acc('gmail', [H5(12), WK(33)], 'running')));
U('5h not open and week 33', pay(acc('gmail', [NOH5, WK(33)], 'running')));
U('no week read', pay(acc('gmail', [H5(12)], 'running')));
U('no window', pay(acc('gmail', [], 'running')));
U('a model week beside both', pay(acc('gmail', [MW(40), H5(12), WK(33)], 'running')));
U('only a model week', pay(acc('gmail', [MW(40)], 'running')));
U('month', pay(acc('codex', [PR(13, 43200, 20000)], null, 'codex')));
U('300 and 10080', pay(acc('codex', [PR(13, 300, 100), SE(40, 10080, 5000)], null, 'codex')));
U('10080 alone', pay(acc('codex', [PR(33, 10080)], null, 'codex')));
U('4320', pay(acc('codex', [PR(33, 4320)], null, 'codex')));
U('300 and 43200', pay(acc('codex', [PR(33, 300), SE(10, 43200)], null, 'codex')));
U('down with figures', pay(acc('gmail', [H5(12), WK(33)], 'down')));
U('every refresher logged out', pay(acc('gmail', [H5(12), WK(33)], 'logged_out'), acc('backup', [], 'logged_out')));
U('no account', pay());
U('payload not arrived', null);
U('one label, two tools', pay(acc('uni', [H5(12), WK(33)], 'running'), acc('uni', [PR(13, 43200)], null, 'codex')));
U('one label, one tool', pay(acc('codex', [PR(13, 43200)], null, 'codex'), acc('codex', [PR(20, 43200)], null, 'codex')));
U('74.6 and 91', pay(acc('gmail', [H5(74.6), WK(91)], 'running')));
U('a reset passed', pay(acc('gmail', [H5(80, -10), WK(33)], 'running')));
// 'server' over state open, connecting and closed, each with and without HOST, and st.NO_STATUS
// FocusFindings over two record groups, a hub group with a choice on its second finding, and
// Oculus: no record group, records only, both, the hub group open, a record group open, a search
// CommandCenterView with hidden 0 and 3
```

The lines given as comments are the program's helpers in short; the whole file is `/private/tmp/claude-502/s/403018600655/scratchpad/O238-build/cases.mjs`, its outputs `base.txt` and `new2.txt` beside it.
