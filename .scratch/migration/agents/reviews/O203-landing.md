# O203 landing

Position: the migration plan, step O203, the terminal grid works as a Claude session in VS Code's terminal does, landed with parts A to I (505 of the plan's 549 step lines ticked). Next: the app rebuilt from main and installed, with `tmux list-sessions` before and after.

## Open items

None.

## Check of Steps 1

The builder a6697cef6cef32933 and the reviewers a06d1fd1fec2fa865 and a9716c6ebd40620fe are stopped; no agent of the step runs.

## NOT DONE

- Part J is not built: ruling O203 without J took it out of the step.
- The popped-out window of part G is looked at in the installed app, since a browser makes none.

## What landed

Parts A to I, on main from base 32350e8c9 (wip commit 77a48aba2 of the build and repair round 1), 105 paths, with the fixes at landing:

- `terminal.claude_renderer` ships `fullscreen` (`config/defaults/appearance.yml`). Before: every terminal oculus started carried `CLAUDE_CODE_DISABLE_ALTERNATE_SCREEN=1`, so Claude drew in its classic renderer. After: a terminal runs its command behind `env -u CLAUDE_CODE_DISABLE_ALTERNATE_SCREEN`, so a Claude started in it draws full screen; a Claude already running keeps its renderer.
- Part J taken out: `panes/resize.ts` and `grid/grid-repaint.ts` deleted; the resize of `channel.ts`, `sessions.ts`, `routes.ts`, the terminal endpoint and `TerminalGrid.svelte` as at the base; J's sentence dropped from the option's help.
- The by-hand guard of `channel.ts` `#output`: focus mode is followed only on oculus's own terminals, with its test in `tests/server/machine/pty/agent-pane.test.ts`.
- Ruling 812 (b): the two G1 cases of `tests/server/sessions/hooks.test.ts` kept; `heading.client.test.ts` and the `linkedTerminal` fixture removed. The Test lines of G1, G2, G3, G51 and G146 in `agents/guarded.md`.
- `programOf` in `tests/routes/sessions/terminal-fixture.ts` reads a start's command behind the `fullscreen` words and requires them; used by `compose.test.ts`, `terminal-chat.test.ts`, `terminal-actions.test.ts` and `run.test.ts`.
- Four files O203 does not change tagged slow (ruling 807): `schema-rules.test.ts`, `hub-words.test.ts`, `tests/routes/git/deposit.test.ts`, `hub-portfolio.test.ts`; each timed out in the run on main and passed alone (57, 5, 10 and 16 tests). `config-value.test.ts` timed out the same way, passed alone (24 tests) and was already tagged.
- The main checkout's Finder `.DS_Store` files, which failed the ASCII gate and `history.test.ts`, deleted.

## Verification on main

```
ok      ASCII gate
ok      prettier: All matched files use Prettier code style!
ok      svelte-kit sync
ok      svelte-check: 597 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
ok      eslint
ok      vitest checks
ok      vitest
ok      vitest slow
checks: 1 commands passed
```

Main's staged change equals the gate's: `cmp` of the two `git diff --cached` outside the ledger printed no difference.

## The look

On a scratch server from the gate build, a logged-in Claude 2.1.337 on a private tmux socket:

- A: Shift+Enter then Enter sends two lines as one message.
- G: a Stop and a permission prompt each put `(1)` in the browser tab's title and a badge with 1 on its icon while the terminal is not in front, in the theme's `--accent`, `--bg` and `--on-accent`; the count survives a reload and clears when the terminal is brought to the front.
- E: focus reports reach a program (`cat -v` printed `^[[I^[[O^[[I`), again after a reload; a Claude oculus starts gets `@oculus_focus` 1 in three starts.
- I: each terminal row shows one name.
- The popped-out window: not seen; looked at in the installed app.

## Agents

- Builder a6697cef6cef32933, claude-opus-5-5: the build 170,629 tokens, 937 tool uses, 94m 6s; round 1 121,670 tokens, 426 tool uses, 47m 46s.
- Brief check ac7d244b4e3794cfd, claude-opus-5-5: 231,611 tokens, 74 tool uses, 9m 21s.
- Reviewer a06d1fd1fec2fa865, claude-opus-5-5: 334,878 tokens, 76 tool uses, 15m 12s.
- Reviewer over round 1 a9716c6ebd40620fe, claude-opus-5-5: 276,676 tokens, 85 tool uses, 16m 11s.

The builder's first report did not pass its bar (round 1 sent).
