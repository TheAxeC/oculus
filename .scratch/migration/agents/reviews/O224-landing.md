# O224 landing

Roadmap entry: the oculus migration. Plan step O224: a project strip's marks on the project's own button, red for a `blocked` chip and `waiting-on:`, muted for `parked`. Next: O223, the Session view, an agent's transcript and the Deposits view's row of commands, building.

## Open items

None (`orchestrator-state.md`, Open items).

## Check of Steps 1

The runner's agent listing names one subagent, a118703777ac2fe69, the builder of O223, running. None of O224's agents is listed: the builder a7ba2a399b16b5b56, the brief check a25c61376eeb3554e, the reviewer af7e51f1bebc9c83d and the reviewer over round 1 aeeb3099d054e0c3c had each ended before the landing.

## Not done

Nothing in the brief.

## What landed

O224 landed on main from base 78ea07c90, the whole range (one wip commit of the builder's build and repair round 1) with three fixes at landing, 26 paths (`git diff --cached --name-only --no-renames`; 26 files changed, 537 insertions, 293 deletions).

A project strip draws its mark on the project's own button, inside it before the name: the red warning glyph for a `blocked` chip, the red waiting glyph for a project with `waiting-on:` and no blocked chip, and the muted `parked` glyph (`||`, the icon `pause`) for a chip whose row in `config/catalogs/vocab.yml` carries the new flag `parked`, which the `parked` row now has. Each marked button's tooltip gives the name, the chip's words and "waiting on" with the names, one per line. A group's head carries the strongest mark of its members only while folded, with a tooltip of one line per marked project. The Settings chip rows show the `parked` toggle beside `blocked`. `project-facts.ts` exports `listedWords` as the one rule for a chip's words, and the catalog keys are `strip_head_line` and `strip_join`.

## What was found, and the fixes at landing

1. B-r1 of the review over round 1: the head of a marked group was drawn again on every press, so the focus fell to the page. `src/lib/ui/menu/Tooltip.svelte` now draws its wrapper and the control it holds once whatever its words. The reviewer's focus case printed "after open: same element false ... active is BODY" on the step's tree and "after open: same element true ... active is BUTTON" with the fix. The file is a `ui/` primitive outside the brief's paths, fixed so every caller whose tooltip empties on its own press keeps its focus.
2. B-r2 and P-r1: a marked project's button was taller than an unmarked one. `.member .mark` in `CrossLinks.svelte` gains `margin-block: -1px`; measured at the look, 22 px unmarked and 22.1 px marked.
3. The first gate run was red on `tests/checks/source/comment-width.test.ts` at `ArchivalCard.svelte:7` and `:9`; the head comment is rewrapped to 100 columns.

S-r1 of the review over round 1, a `sed -i` call while building, changes nothing landed and is booked.

## Verification

The gate (`.agents/worktrees/gate` at 02bfa39cb), `npm run diagrams && npm run docs:palette && npm run test:quick`, run after the three fixes:

- prettier, the ASCII gate, svelte-kit sync, eslint, svelte-check (`613 FILES 0 ERRORS 0 WARNINGS`), vitest and vitest checks: ok.
- vitest slow: one test failed, `tests/server/git/deposit/compare/checks.test.ts` 'gives each row its verdict and its finding, and keeps the results in the results file', timed out at 20000 ms under a load average near 14 while O223's builder ran (`test:quick: 205.8 s; failed: vitest slow`). The step changes no deposit code. Run alone with `--testTimeout=180000 --hookTimeout=180000`: `Tests  7 passed (7)` in 24.8 s. The first gate run had failed the same file and `deposit-rows.test.ts` on timeouts the same way, each passing alone with the long timeouts.

On main the staged diff equals the gate's (`cmp` of the two `git diff --cached` outputs: identical). No A/B: the configuration has no `bench:` line.

## The look

On 8790, the app built from the gate (`npm run app:release -- --platform darwin --arch arm64`, the old app in the Trash as `oculus-before-O224.app`):

- Pillars, "Interpretable Structured-Tensor Methods": the folded "8 ideas" head carries the red mark, its bubble "Faithful-Interp Position: blocked (external), waiting on BTTN, BTTR-AF, Readable-FM-ECG, COVERT" and "HCCNet FL Sweden: blocked (external), waiting on Mattias Ekstedt". Opened, the head is unmarked and the red mark sits inside the two buttons before the name; a member's tooltip reads on three lines; the focus stays on the head after a click and after Enter.
- Axel's person card, "21 in flight" opened: Missal with the red mark ("Missal / blocked (external) / waiting on Cathedra"), Scotoma with the muted pause ("Scotoma / parked (not being worked)").
- Archive, the HCCNet-FL card: "1 idea" with the red mark.
- Settings, Primary hub, the chips rows: the `parked` toggle, not set on blocked and ticked on parked. The view was put back to Workspace and its search "arrow", with no unsaved change; `git diff --exit-code -- config` exits 0 after the look.

On a scratch server on 8797 from the gate, with a scratch HOME and a scratch hub of the hub's manifests and data, since the hub has no project waiting and not blocked, and the ASCII glyphs and the light theme need a setting changed (Faithful-Interp Position's `blocked` chip taken out in the copy; Scotoma's folder added read-only):

- Phosphor with `rice.icons: false`: `/!\` for blocked, a red `(w)` for the waiting-only project, a muted `||` for Scotoma, and a folded head whose only marked member is parked drawn as a muted `||` with "Scotoma: parked (not being worked)".
- Light Modern: the red warning and the red clock inside the buttons of Cirrhosis iDT, HCCNet FL Sweden and Faithful-Interp Position (rgb(204, 32, 32), each button 22.1 px high), and the folded "19 in flight" head muted grey (rgb(113, 113, 113)) for Scotoma.
- The server is stopped (`lsof -iTCP:8797 -sTCP:LISTEN` lists nothing) and its tabs are closed.

## Usage

- Brief check a25c61376eeb3554e (claude-opus-5-5): 205376 tokens, 65 tool uses, 6 min.
- Builder a7ba2a399b16b5b56 (claude-opus-5-5): the first run was stopped by the pause with no completion notice (its transcript: 185 tool uses); the resumed run 322350 tokens, 4 tool uses, 2 min; round 1 199899 tokens, 115 tool uses, 18 min.
- Reviewer af7e51f1bebc9c83d (claude-opus-5-5): 224873 tokens, 72 tool uses, 13 min.
- Reviewer over round 1 aeeb3099d054e0c3c (claude-opus-5-5): 232391 tokens, 65 tool uses, 19 min.
- The builder's first report did not pass its bar (one repair round); three fixes at landing.

## Next

O223's report, the whole diff read, /refute, one repair round at most, /land with the look.
