# O225 landing

Roadmap entry: the oculus migration. Plan step O225: a folded group head's marks inside the head's own button, one mark per kind its projects carry. Next: O223, the Session view, an agent's transcript and the Deposits view's row of commands, in repair round 1; then O226, the flaws the looks of 2026-12-16 found in deposits and in Group by Owner's feed files.

## Open items

None (`orchestrator-state.md`, Open items).

## Check of Steps 1

The runner's agent listing names one subagent, a118703777ac2fe69, the builder of O223, running. None of O225's agents is listed: the brief check ad713506bc377ac9f, the builder a29a91fd2d4ac918e and the reviewer a0d43000d8554d361 had each ended before the landing.

## Not done

Nothing in the brief.

## What landed

O225 landed on main from base 1bc07b036, the whole range (one wip commit of the builder's build) with two fixes at landing, 4 paths (`git diff --cached --name-only --no-renames`; 4 files changed, 73 insertions, 44 deletions).

A folded group head on a project strip draws one mark per kind its projects carry, in the order blocked, waiting, parked, inside the head's own button before its count: the red warning, the red clock, the muted pause. Nothing is drawn after the button. An open head carries no mark, each project then showing its own mark inside its own button. The button stays the same element whether marks come or go, so the focus stays on it through a press. The tooltip is the one O224 landed, a line per marked project.

## What was found, and the fixes at landing

The review found no defect that needed a repair round (`agents/reviews/O225-refuter.md`). Closed without a change: Spec 1, the brief's "byte for byte" for a Disclosure with no lead is met up to the one hydration anchor `<!---->` that a render tag writes, which draws nothing; Spec 2, the brief's ArchivalCard path, which is `src/lib/views/shared/card/record/sets/ArchivalCard.svelte`; Behaviour 1, a press on a head's glyph opens the group and a project both waiting and parked adds only the waiting mark, both as the brief builds them.

1. Standards 1: the head comment of `src/lib/ui/tree/Disclosure.svelte` said an absent lead is drawn; it now says the lead's place is inside the one button whether a lead is given or not.
2. Standards 2: `tests/checks/tree/allow-styling.ts` cited `CrossLinks.svelte:169` and `:163`; the two rules stand at `:255` and `:249`.

## Verification

The gate (`.agents/worktrees/gate` brought to b9b9fc329, the range cherry-picked and the two fixes made), `npm run diagrams && npm run docs:palette && npm run test:quick`:

- prettier, the ASCII gate, svelte-kit sync, eslint, svelte-check (`613 FILES 0 ERRORS 0 WARNINGS`), vitest and vitest checks: ok.
- `test:quick: 66.2 s; every command passed`. The diagrams are unchanged.

On main the staged diff equals the gate's (`cmp` of the two `git diff --cached` outputs: identical). No A/B: the configuration has no `bench:` line.

## The look

On 8790, the app built from the gate (`npm run app:release -- --platform darwin --arch arm64`, the old app in the Trash as `oculus-before-O225.app`):

- People, Axel's card: the folded "21 in flight" head holds the red warning and the muted pause inside one pill before its count, 19 px high, nothing after it; its tooltip reads "Missal: blocked (external), waiting on Cathedra" and "Scotoma: parked (not being worked)".
- Archive, the HCCNet-FL card: "1 idea" with the red warning inside its pill.
- History's "3 values" and "4 values" folds, and a pillar's record page count buttons, drawn as before: 19 px, the count first.
- The People search held "Axel", typed at O224's look and not cleared then; it is cleared, and `~/.oculus/layouts.json` reads back with People's state empty, Registries on Archive and System on Findings.

On a scratch server on 8797 from the gate, with a scratch HOME and a scratch hub of the hub's manifests and data, Block-term NCA given `waiting-on: [loewner]` and Multiway FM a `parked` chip in the copy so the tensor pillar's ideas hold all three kinds:

- Pillars, the folded "8 ideas" head: the red warning, the red clock and the muted pause inside one pill, its tooltip one line per marked project.
- A click opens it: the head unmarked, the focus on the head, each project's mark inside its own button. Enter folds it: the three marks back, the focus kept.
- Dark Modern: every head 19 px, marked or not. Light Modern at `--text-scale` 1.25: every head 22.5 px; the marks rgb(204, 32, 32), rgb(204, 32, 32) and rgb(113, 113, 113).
- Phosphor with `rice.icons: false`: `/!\`, `(w)` and `||` inside the button before the count.
- A card 240 px wide: the head wraps to its own line inside the card.
- The Archival card: the stage glyph before each button, nothing after.
- The server is stopped (`lsof -iTCP:8797 -sTCP:LISTEN` lists nothing) and its tabs are closed.

## Usage

- Brief check ad713506bc377ac9f (claude-opus-5-5): 168810 tokens, 44 tool uses, 5 min.
- Builder a29a91fd2d4ac918e (claude-opus-5-5): 267111 tokens, 117 tool uses, 16m 17s. The first report passed its bar; no repair round.
- Reviewer a0d43000d8554d361 (claude-opus-5-5): 197793 tokens, 59 tool uses, 8m 31s.
- Fixes at landing: 2.
