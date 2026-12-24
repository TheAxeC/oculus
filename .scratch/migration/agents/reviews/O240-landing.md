# O240 landing

Roadmap entry O (the cockpit-to-oculus migration). Plan step O240, usage figures in a workspace without a hub. Next: no step is queued.

## Open items

None.

## The check of Steps 1

The runner lists no running agent of O240: the builder, the brief check and the two reviewers are finished.

## Not done

Nothing. `~/Applications/oculus.app` is the build of 5afdfed22 since 2026-12-23; the build before it is in the Trash as `oculus-before-O240.app`.

## What landed

O240 from base 5568b8afe with the fix at landing, 49 paths. Built: in a workspace without a hub a usage check starts Claude in the first folder of the workspace the account trusts, by Claude's own rule for repositories and worktrees; a check types nothing while Claude asks a question; the account then says "Claude asks a question" in amber in the Usage view and in the status bar, and a press on the words opens Claude's screen in a terminal tab, where the check goes on once Claude takes a prompt; a question answered with No is said so in the Refresher line; each usage refresher has a session of its own, and a session a killed server left behind is ended at the next check; a Remote Control folder inside a repository the account does not trust says "Claude asks a question" in place of "connecting".

## Fix at landing

1. Each usage refresher has an identity of its own, made once for it, in the id of its sessions and in their mark beside the server's process id, so two refreshers of one process, as at a rebuild and at a restart of the dev server, never end each other's session; the wait of a refresher for the one before it, which the shared id needed, is gone (`src/lib/server/machine/usage/refresh.ts`, `session.ts`, `src/lib/server/machine/pty/start/usage-mark.ts`, `src/lib/server/root/watch/pollers.ts`; review of round 1, Spec 1 and Proof 1).

## Before and after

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

## What was found

Nothing outside the step.

## Verification

The full gate `npm run diagrams && npm run docs:palette && npm run test:quick` in the gate worktree with the fix in: every command passed (svelte-check 0 errors and 0 warnings) but `vitest slow`, `Tests 6 failed | 1449 passed | 453 skipped`, the six all `Test timed out in 20000ms` in `tests/data/hubs/hub-portfolio.test.ts` while a build and the look's servers ran beside it; that file alone with longer limits: `Tests 16 passed (16)`. The fix was run against a stand-in for tmux: the old refresher closed 0, 200, 1500 and 6500 ms after the new one's start, with a question and with a check under way, and at every 125 ms from 0 to 7000 ms, `114 runs 0 bad`; a rebuild, leftovers of a dead server, a yes and a No; and with real Claude and real tmux, two refreshers in one process: one question left after a restart and after a rebuild, none after the close. `npm run build` exit 0. Unused exports 322 (322 before). Main's staged tree was made from the gate's staged change, 49 paths, both `git write-tree` dcd7f5cd5.

## The look

With real Claude and real tmux, the build run from the gate worktree on port 8795 with its page state apart from Axel's; his app was not touched. Seen: the workspace of oculus and officium without a hub, green with its figures; youtube-downloader, which gmail does not trust, "Trust this folder?", the amber dot and words with the account open and folded, their hover, the focus ring by Tab, Enter opening the question in a tab with the keyboard in it and the account left folded; the status bar's words and hover; No, the tab closed, "down 0m" and the Refresher line whole on its hover; Refresh asking again and ending the session of a second server that was killed; two servers side by side, a session each; a folder inside that repository, "Trust this repository?", for the usage check and for a Remote Control folder, the row disconnected again; the words, the question and the status bar in the dark theme; a question about an MCP server in a trusted folder, answered with "Continue without using this MCP server": `/usage` ran in the tab, the account went green and the tab closed; the research hub with gmail, backup and uhasselt; the two help texts in Settings; the three Usage lines of Help. No question of trust was answered with yes.

## Agents

Builder ab334a923021edcfb (claude-opus-5-6): 502308 tokens, 391 tool uses, 66 min 9 s, of which round 1 310345 tokens, 83 tool uses, 23 min 14 s. Brief check ac3eeff5e5a1fabb6 (claude-opus-5-6): 295846 tokens, 49 tool uses, 6 min 58 s. Reviewer a5b902f17e186c1d2 (claude-opus-5-6): 253541 tokens, 46 tool uses, 106 min 43 s, most of it standing still. Reviewer over round 1 a5169e01f8d44c564 (claude-opus-5-6): 282128 tokens, 38 tool uses, 11 min 33 s. The builder's first report did not pass its bar; one repair round; 1 fix at landing.

## Next

No step is queued.
