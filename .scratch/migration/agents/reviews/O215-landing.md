# O215 landing

Roadmap entry migration (the oculus migration plan). Plan step O215: a terminal's grid shows what its tmux pane holds after every resize. Next: O214, the Deposits view drawn as the Repositories view, at its landing.

## Open items

None.

## Check of Steps 1

The runner's agent listing (`ListAgents`) shows no agent of this session running: the builder a635a0a539ecceabb, the brief-check agent ad12d595b6182c58f and the reviewers a4dbc59e99f692807, a06496ea22f37c0d1 and a43cd782f4ac82df6 had all ended with their completion notices. The four sessions it lists are Axel's own Claude Code sessions.

## NOT DONE

Nothing inside the step. The reconnect of a socket and a resize through the terminal route were not looked at in the app (they need the server restarted or the socket cut); the tests of the 859 fix check them.

## What landed

O215 landed on main from base f20e74c00, the whole range (one wip commit of the builder's build, the cases ruling and repair rounds 1 and 2) with nine fixes at landing, 27 paths (`git diff --cached --name-only --no-renames`; 27 files changed, 2258 insertions, 392 deletions). Built (rulings 857 (a) and 858 (a)): the grid last typed in, clicked, focused or mounted sets a terminal's size, a tmux pane's or an app's stream terminal's alike, and every other grid is sent tmux's screen again and drawn at the pane's columns and rows, with empty space or scrolling in its box, and sends nothing when its box changes (`grid-size.ts`, `pty-wire.ts` `claimSize` and `heldBy`, `panes/sizes.ts` `TerminalSizes`, `channel.ts` `#sendAgain`, `resized` and `#resize`, `stream-terminals.ts`, `stream-actions.ts`); a grid whose box cannot be measured (a background tab) asks for its terminal with no size; the page's resize carries `turn` and every screen `held` and `turn`; G90 rewritten and G165 new in `agents/guarded.md`.

## What was found and fixed at landing

Fixes at landing, nine: B1 of the review over round 2 (open item 859, withdrawn as a defect of the delivered step inside its brief): the server leaves `held` out while no socket holds the size (`of`, `panes/sizes.ts`), the wire hands the grid 'free' for such a screen (`heldBy`, type `Held` in `pty-subscribe.ts`), the grid that holds the size keeps it and sends its box when the pane has another size (`gridSize`), and a resize while the socket is open but not admitted goes by the terminal route (`sendResize`, since `channel.ts:490-493` drops it), with five tests, four seen failing on main before the fix ('Tests  4 failed | 36 passed (40)') and the payload doc of `model-machine.ts`; St1, the two comments of `TerminalGrid.svelte` restored and the size calls moved to `sizeCalls` in `grid-size.ts` (521 lines); St2, the wire's calls named one by one in `terminals.svelte.ts` (881 lines); St3, the wire hears the socket's link from when it is built, the flag removed and `show-focus.client.test.ts` given a socket with `onLink`; St4, the wording of `pty-wire.ts`'s head comment and of `channel.ts`'s `#resize` doc; S1, P1 and P2 of the review over round 2 and P1 of the review over round 1, the report brought to the step as it landed (`agents/reviews/O215-report.md`) and G165's text. P3 of the review over round 1 (two first runs of round 1 through a scratch vitest config the report does not quote) is recorded under the standing ruling "Unapproved builder scripts"; no decision rests on those runs.

## Verification

Verification on main: the landing script's run before the fixes 'checks: 1 commands passed', exit 0; after the fixes a first run red on svelte-check (a list typed `(boolean | null)[]` in the new wire test, fixed) and timeouts under a load average of 16, a second run red only on three timeouts at 20 s in `hub-portfolio.test.ts` (65 passed alone), and a third run 'test:quick: 287.1 s; every command passed', 'checks: 1 commands passed', exit 0; `npm run diagrams` and `npm run docs:palette` exit 0, the four diagram files carried in the range. The verify list equals the verification page (the state file itself). No A/B: the configuration block names no bench.

## Look

Look on 8790, the app built from main with the range and every fix staged (`npm run app:release -- --platform darwin --arch arm64`, 308254188 bytes) and swapped in: a scratch terminal (`c6f268-shell`) running Claude Code shown in two Chrome tabs of 8790, two pages on two sockets; the second page, mounted last, set the pane to 117x37 and the first was drawn at 117x37 in its taller box; a click in the first set 117x40 and the second was drawn at 117x40; a click in the second set 117x37 again; with both boxes fitting 117x40, a click in the first and then a shrink of the second's panel left the pane at 117x40 and drew the second at the pane's size; every grid read showed Claude Code's bottom bar once. The reconnect and the route resize were not looked at on 8790 (they need the server restarted or the socket cut) and are checked by the five tests. One letter and its Backspace went into the Claude Code session the second page's panel showed when it switched to another terminal on its own (net change nothing); the scratch terminal was ended (`tmux kill-session`, after the panel's Kill did not take) and both tabs closed.

## Agents

Agents: builder a635a0a539ecceabb (claude-opus-5-5) first run and hand-back 228175 tokens, 47 tool uses, 653.8 s, build after the cases ruling 261783 tokens, 280 tool uses, 2407.9 s, round 1 237510 tokens, 147 tool uses, 1114.5 s, round 2 199912 tokens, 133 tool uses, 1378.5 s; brief check ad12d595b6182c58f 165259 tokens, 35 tool uses, 380.4 s; reviewer a4dbc59e99f692807 252131 tokens, 75 tool uses, 783.2 s; reviewer over round 1 a06496ea22f37c0d1 259231 tokens, 56 tool uses, 623.4 s; reviewer over round 2 a43cd782f4ac82df6 285348 tokens, 56 tool uses, 773.5 s. The builder's first report passed its bar (a hand-back of cases before any code, ruled in `agents/briefs/O215-cases.md`, then every item built, no send-back); the review found items violated, closed in rounds 1 and 2; nine fixes at landing.

## Next

O214's landing, with the review over its round 1's findings fixed at landing (Spec 1 and 2, Proof 1 and 2, Standards 1) and its look against both screen lists.
