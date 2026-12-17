# O233 landing

Roadmap entry: the oculus migration. Plan step O233: Live HPC in a narrow pane. Next: O229 lands, then O230 and O232 side by side.

## Open items

None.

## Check of Steps 1

`ListAgents` before the landing: O233's builder a8c8e4176af29050e not listed, its reviewers af323e690925c7ad1 and a852dedede902b46e completed; the only running agent was O229's builder.

## Not done

Nothing of O233.

## What landed, what was found, what is next

Booked 2026-12-17: O233 landed on main from base 1e28f0770, the whole range (one wip commit, 214efac55, of the builder's build and its repair round 1) with three fixes at landing, 19 paths (`git diff --cached --name-only --no-renames`). Built: below 40em of the view's text (520 px at the normal text size, the pane body's own border box measured in `Hpc.svelte`), the queue, the finished jobs, the capacity and the Login node draw two-line rows through one shared row, `hpc/NarrowRow.svelte`; a job's other fields on hover and in its fold, the folds kept per list for the tab's life; the head line breaking between parts; the ssh sentence on one line with its whole text on hover; the Help line of open item 935 (4) (a). Fixes at landing, from the review over round 1: T2, `NarrowRow.svelte` no longer takes every list-item attribute, and the unread `data-job` attribute is gone from `jobs/JobRow.svelte`; T3, the comment's reason about a scaled float removed from `Hpc.svelte`; T4, the head comment's contrast rewritten as "the bound is the width of the pane's body, its padding included". S5 needed no change. Verification on main: the landing's `npm run test:quick`, "test:quick: 63.4 s; every command passed", and after the fixes "test:quick: 70.2 s; every command passed"; prettier, eslint and svelte-check (4813 files, 0 errors) clean on the three fixed files. Look on 8790 (the app built from main with O233 staged, `npm run app:release -- --platform darwin --arch arm64`, the old app in the Trash as `oculus-before-O233.app`, codesign clean, listening on 8790): the Live HPC float at 317 px draws 152 two-line rows and no table, the lists with no bullets and no inset; at 510 px rows, at 530 px the three tables; at text scale 1.25, rows at 640 px and tables at 660 px. First report: did not pass its bar (B1 and T1 sent in repair round 1). Usage: builder a8c8e4176af29050e 326621 tokens, 148 tool uses, 25 min 0 s, round 1 138571 tokens, 53 tool uses, 10 min 49 s; brief check a07d0526190fec80f 175337 tokens, 52 tool uses, 5 min 3 s; reviewer af323e690925c7ad1 190069 tokens, 32 tool uses, 8 min 42 s; reviewer over round 1 a852dedede902b46e 164576 tokens, 36 tool uses, 7 min 39 s. A/B: no bench.

Next: O229's builder reports; its review, then its landing; then /spec O230 and O232.
