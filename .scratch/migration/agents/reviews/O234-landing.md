# O234 landing

Roadmap entry O (the cockpit-to-oculus migration). Plan step O234: headings and narrow rows. Next: O235, the status bar's groups and the software's name written Oculus (ruling 969, ruling "Oculus with a capital O").

## Open items

None.

## The check of Steps 1

The runner's agent listing (ListAgents) shows no agent of O234: the builder aa472fa515b795fe0 and the reviewers a4c2907b91238ef0c, a6a971d691de8b18b, a7c2a946b7e571216 and ad45c0aadaede5972 are all stopped or finished.

## Not done

- The Processes tab of the System page stands in the left pane, after Settings and Account setup, in place of beside Pages; a drag of the tab puts it back.
- Live HPC's switch to rows where a table does not fit was not seen on 8790 in a pane between 520 px and its tables' width; its float is 391 px, where it draws rows by the fixed bound as before.

## What landed

O234 from base cd3df40e0, the whole range (the build, repair round 1 and repair round 2), with the fixes at landing the booking under the O234 line of `plan.md` lists, 190 paths (`git diff --cached --name-only --no-renames`). The guarded list gains G172 (the Stop of a Login node row), named in G7.

## What was found

The review over round 2's findings and the first review's open findings are closed as `agents/reviews/O234-refuter.md` "Closed" lists them. Axel's looks on 8790 found the defects the booking lists as fixes at landing; his rulings at the landing are the Rulings line "O234 at its landing".

## Verification on main

- `npx svelte-check --threshold error`: 0 errors, 0 warnings.
- `npx eslint --no-error-on-unmatched-pattern` over the 156 changed source and test files: exit 0.
- `npx vitest run tests/server/machine tests/routes/machine tests/server/files tests/ui tests/views/system tests/state/system tests/checks`: 168 files, 2135 passed, 9 skipped.
- The plan's whole verify list was not run, by the standing demand that a landing runs only the related tests.
- A/B: none; the configuration names no `bench:`.

## The look

On 8790, each build swapped in as ruling 827 says, the last running as pid 90822. Seen: Settings' file boxes; Live HPC's Log and Cancel buttons, Your jobs with Pending, Running, Finished and Log, a finished job's Started and Ended, the Login node with Recover, Your programs, and tmux and screen, a Stop on an idle tmux session pressed through its question and the session gone, the Files heading and its sorted tree; Usage with its reset times, no time where none is known and the dash; the Apps state line; Processes as rows with a process's details open.

## Agents

- Builder aa472fa515b795fe0 (claude-opus-5-5): 337768 tokens, 802 tool uses, 5440 s; round 1 364956 tokens, 432 tool uses, 4464 s; round 2 285135 tokens, 899 tool uses, 7013 s.
- Brief check a3d5a0f30f36bcb42 (claude-opus-5-5): 237739 tokens, 81 tool uses, 594 s.
- Reviewer a4c2907b91238ef0c (claude-opus-5-5): 372848 tokens, 87 tool uses, 1043 s.
- Reviewer over round 1 a7c2a946b7e571216 (claude-opus-5-5): 365873 tokens, 102 tool uses, 612 s; a6a971d691de8b18b over round 1 was stopped at the pause and its report not used.
- Reviewer over round 2 ad45c0aadaede5972 (claude-opus-5-5): 369369 tokens, 112 tool uses, 1120 s.
- The builder's first report did not pass its bar: the step took two repair rounds, and the fixes at landing are as the booking lists them.

## Next

`/spec O235`.
