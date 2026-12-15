# O222 landing

Roadmap entry: the oculus migration. Plan step O222: the Repositories view's Changes section with Group by Owner, a collection's own data file drawn directly under its collection's group. Next: no step is queued (`queue.md`).

## Open items

None (`orchestrator-state.md`, Open items).

## Check of Steps 1

The builder (a77da6764f971f464) and both reviewers (a338725a047d23876, a1f606603c2afd70b) had each sent its completion notice before the landing; none was running, and no other agent of the step was started.

## Not done

Nothing in the brief. Not looked at on 8790: a data file beside a changed file of one of its entries, and a changed feed file, since Axel's tree holds neither; cases 2 and 3 of the case-run program, rerun by both reviewers, cover them.

## What landed, what was found, the look, usage

O222 landed on main from base a9ed21cb2, the whole range (the builder's build and repair round 1), 3 paths of the step and `docs/HELP.md` (`git diff --cached --name-only --no-renames`: `docs/HELP.md`, `src/lib/state/sources/repositories/changes/owner-rows.ts`, `src/lib/state/sources/repositories/changes/owners.ts`, `src/lib/views/shared/changes/groups/GroupList.svelte`; 4 files, +70 -35).

Built (ruling 891, the approved screen list, open item 892 closed in automode): `OwnerRecord` carries `own?: true`, set on a collection's data-file record and a feed's record; `groupByOwner` puts an entry such a record holds into its collection kind's `loose` list, which `groupRows` draws directly under the kind after the entry rows, with no record row; the fallback kind is one local function, `kindOfRecord`; the comments of `owners.ts`, the head comment of `owner-rows.ts` and `GroupList.svelte:61-68` say so. `owner-rows.ts` has no code change.

Found: the brief's premise `ls -d ~/workspace/*/.oculus/data` prints the hub's own folder, where the brief said it prints nothing (review Spec 1.1); corrected in the brief, the one-hub conclusion unchanged. The builder edited its deleted case-run program once with `sed -i ''` (Spec 1.2); nothing in the diff comes from it, both reviewers reproduced the program's output from its quoted source. First review St 3.1 (a comment saying every record draws a row) and B 4.1 (the controls missing from the look list) closed in repair round 1; the review over round 1 found nothing.

Fixes at landing, one: `docs/HELP.md:223` rewritten as the builder's Doc text gives it (open item 893, closed in automode).

Verification, in the gate `.agents/worktrees/gate` at main's head with the range and the fix: `npm run diagrams` exit 0 and `npm run docs:palette` exit 0, neither changing a file; `test:quick: 83.1 s; every command passed`. `git diff --cached` on main equals the gate's (`cmp`). A/B: none (`bench:` names none).

Look, on 8790 after the app swap (built from the gate with `npm run app:release -- --platform darwin --arch arm64`, codesign ok, the old app in the Trash as `oculus-before-O222.app`): Repositories, research-hub, Changes, Group by Owner on. List mode: Education & Service (1) with `education.yml` directly under it, its folder `.ocul...` dimmed, +6 -1, M; Venues (1) with `venues.yml`; Data (1) with `data.yml`; no row named after a data file; Projects unchanged (Physics-Tensor HCC with `README.md` and `project.yml`). Tree mode: each collection group with its one joined folder row (`.oculus/data/academic`, `.oculus/data/research`) and the file under it, as the brief's Tree mode note says. List mode put back as it was.

Usage: builder a77da6764f971f464 (claude-opus-5-5) first run 216361 tokens, 57 tool uses, 8m 45s, round 1 269949 tokens, 37 tool uses, 4m 1s; brief check aaf75fb94a57f87cc 165915 tokens, 36 tool uses, 5m 6s; reviewer a338725a047d23876 178876 tokens, 37 tool uses, 5m 40s; reviewer over round 1 a1f606603c2afd70b 142082 tokens, 27 tool uses, 3m 7s. The builder's first report did not pass its bar (a repair round); one fix at landing.

## Next

No step is queued.
