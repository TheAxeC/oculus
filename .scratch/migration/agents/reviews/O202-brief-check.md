# Brief check of O202 (brief `.scratch/migration/agents/briefs/O202.md`, uncommitted; tree at main 18b994dbd)

The brief gets the three causes right, and its line numbers mostly hold. It is not ready to dispatch as written, for five reasons:
- Its Cases ask the builder to run a page, which spec.md bans.
- Two cases contradict the code or the brief's own item 1 (Case 2, Case 3).
- The board memo has no key for presets that `boardPreset` does not make.
- Diff.svelte and DiffSection.svelte are left out of the size and folder limits, although DiffSection is already at 520 lines.
- The no-test decision is not put to Axel.

## Names

Command: `grep -rn -- "<name>" src tests config docs README.md`, plus grep of guarded.md for each file name.

1. `editorPaintLimit`: the only hits are in `selectors.svelte.ts:308,801`. The store field it backs, `paintLimit`, is read at `context.ts:368`, `Source.svelte:184`, `DiffSection.svelte:245` (in the write list), `Editor.svelte:176` and `tests/views/sources/source/SaveKeyHost.svelte:35`. As long as the signature `() => number | null` stays, none of them is made false.
2. `boardPreset`: hits outside `selectors.svelte.ts` and `rail-badges.svelte.ts` are `Projects.svelte:158,199`. A memo does not make them false.
3. `board`, hits outside the write list: `views/academic/present/acts/filter.svelte.ts:104`, `views/boards/collection/Collection.svelte:193`, `views/boards/projects/Projects.svelte:202`, `views/structure/map/Map.svelte:105`, and the comment at `selectors.svelte.ts:6`, which stays true, since the key read still tracks the payload. These callers become wrong if the memo is keyed by the payloads plus the preset's id: `Projects.svelte:197-198` passes `awaitingPreset`/`recordPreset` presets with a fixed id (`AWAITING_VIEW`, `RECORD_VIEW`) whose `rule.ids` change with the minute clock and the record. See Implied inputs 1. To close: state the key.
4. `badgeFor`: only `RailPages.svelte:65,196`. None outside.
5. The effect at `DiffEditor.svelte:355-361`: its only description is the DiffEditor head comment (lines 30-33, "its view state ... as it changes"), which stays true after the fix.
6. `viewKeeper`: hits are `diff-view.ts:3,142` and `Diff.svelte:90,156`, all unchanged by the step.
7. Comments outside the write list that describe `reads`: `entities.svelte.ts:13-15`, `shared/stores/shapes.ts:82`, `read-memo.ts:1-6` ("Every card of a view asks the same question"). Once the selectors' joins live in `reads`, these become incomplete but not false. To close: list them in verify item 10 as files to mark "still true", or add them to the write list.
8. The concern moved out of `selectors.svelte.ts` (item 4). If it is the session joins or the type re-exports, these comments become false, all outside the write list: `state/boards/board/presets.ts:108-110` (a guarded file, G124), `state/sessions/terminals.svelte.ts:111-113`, `state/sessions/transcript.svelte.ts:44-46`. `grep -rln 'selectors.svelte' src tests` lists about 40 importers, none under `tests`. To close: name these comment lines in the write list, conditional on the move, or say which concern may move.
9. `docs/diagrams/channels.dot:104,200,205,219,254` and `channels.svg` draw a node `state/client/selectors`. A move changes them, and the write list covers this through its diagrams line.

## The step line

Command: `grep -n '^- O202 ' .scratch/migration/plan.md` gives line 1813 (uncommitted).

1. Each part of the line is served: the idle loop by item 1, the board rebuild by item 2, the catalog read by item 3, the check by the look at landing, "(ruling 805)" by the Rulings line. No part of the line lacks a requirement.
2. Item 4 and item 5 support the line rather than serve a part of it. `RailPages.svelte` is in "Paths this step writes" but no item of "What to build" asks for a change there. To close: say what changes in RailPages, or drop it from the paths.
3. The line says "92 to 156 ms" for the boards; the brief says "79 to 156 ms". To close: make them agree.

## Premises

1. The head comment is already false: `grep -n '\$derived' src/lib/state/client/selectors.svelte.ts` prints `317: const editorOptionsNow = $derived.by(`, `344: const languageMapNow = $derived(`, `749: const repositoriesNow = $derived.by(` and `752: const repositoriesEvery = $derived.by(`; the comment at lines 8-10 says "The one $derived here is `languageMapNow`". To close: say so, so that item 4's rewrite names every per-store `$derived`.
2. The paint limit wiring is misattributed: `context.ts:368` is `paintLimit: selectors.paintLimit()` inside `saveRulesOf` (save rules, `editor-text.ts:104,140`). Source-options' `input.paintLimit` is wired at `Source.svelte:184` and `DiffSection.svelte:245`. To close: correct the line and list all the readers.
3. The size and folder limits omit two files: `wc -l` gives `517 Diff.svelte`, `520 DiffSection.svelte`, `518 DiffEditor.svelte`; `ls src/lib/views/sources/repositories/diff | wc -l` gives 10. DiffSection is at the 520 limit in a full folder; DiffEditor has 2 lines of room, and `ui/controls/editor/diff/` holds 7 items, but a split file there is not in the paths. To close: state these limits and add the split paths.
4. Minor: `viewKeeper` is at `diff-view.ts:142-181`; `paintLimit` has its doc comment at `files.ts:261-265` and its function from 266; the quote attributed to `entities.svelte.ts:79` comes from `read-memo.ts:1-2`; `badgeOf` (`registry.ts:202`) calls `badge`, `badgeTitle` and `badgeCells`, and `countPart` is called by `railPartOf` (`registry.ts:236-240`), `badgeFor` calling both.
5. `board(preset)` reads `entities.portfolio()` (`selectors.svelte.ts:365-368`) and the sessions payload through `sessionsOf` -> `sessionsForProject` -> `grouped()` (`:456-460`, `:845-851`, `:605-611`); it reads config only through the preset, and reads `vocabOf`, tones.ts module state set by `setVocab` at `socket.svelte.ts:396`. The brief's list omits the preset, the main input of the key.
6. Premises that hold, each re-read: the sizes 877, 518, 314, 413; the folder counts; `guarded.md:190` (G124) and `:259` (G13); no guard entry names the changed files (G116 at `:402` names `rail-badges.ts`, a different file); the docs grep prints nothing; no ADR; the verify list; and the cited lines of Diff.svelte, DiffEditor.svelte, RailPages, Projects, rail-badges, selectors, items.ts, presets.ts, options.ts, Editor.svelte and entities.svelte.ts.
7. The code paths named for the timings exist and call each other as the brief says. Compiled with `svelte/compiler` 5.57.1: Diff gives `get mode() { return $.get(view).mode; }`, DiffSection `get mode() { return $$props.mode; }`, and DiffEditor's effect `const side = $$props.mode === 'side';`, so the effect tracks the new `view` object. DiffSection's `hideUnchanged` is already a derived, so it does not have this fault.
8. `.agents/worktrees/migration-O202-base/unused-exports.txt` does not exist yet; /spec creates it after the brief check. The brief names no worktree and no base copy folder, as the O201 brief did not.

## Cases and checks

1. The Cases conflict with spec.md: the builder is to run cases with "a temporary counter or stack log ... read off the page on a scratch server", and spec.md says "A builder runs no page: it starts no scratch oculus for a browser and drives no headless browser, whatever a brief says", and a page-only case "names the look on landing as its proof". To close: mark the page cases as read by the builder with the look at landing as proof.
2. Counters edited into `src` files put measuring code into the step's diff while it runs; spec.md allows a case-run program only when it "writes nothing into the step's diff". Closes with finding 1.
3. Case 3 contradicts item 1: the inline press runs `keep({ mode })` at once (`Diff.svelte:375`), then the effect reruns on the changed `mode` and writes again 400 ms later. To close: expect the mode write at the press, one view state write 400 ms later, then none.
4. Case 2 and item 1 misdescribe the keeper: `viewed` arms `timer ??= setTimeout(keep, after)` (`diff-view.ts:167`), so the write comes 400 ms after the first view state, and a longer scroll gives a write every 400 ms while it lasts. To close: "a write at most every 400 ms while it scrolls, the last within 400 ms of its end, then none".
5. Case 5 ("no call of `presetFor`") contradicts decision 4: `boardItemOf` calls `presetFor` for each board on every read (`selectors.svelte.ts:517,520`; readers `Project.svelte:97`, `ProjectCards.svelte:32`), and `Collection.svelte:192` and `filter.svelte.ts:103` build `mapPreset(...)` on every call. To close: name what is on screen in Case 5, or widen item 2 to these callers.
6. Case 9 asks more than item 3 delivers: `readCatalog` is also reached on an open by `programApps` (`files.ts:73`; `FileBarActions.svelte:50`, `File.svelte:401`), the repository settings (`source-options.ts:109` -> `parseRepoSettings` -> `settingEntry`, `editor-options.ts:57`) and `staleLag` (`focus.ts:33`). To close: limit Case 9, or widen item 3 to every catalog read on the open path; the second is the fuller fix.
7. The no-test decision gives a circular reason (no entry names these reads, so none is asked for). The memo's rule is client store logic testable without a DOM, and a wrong answer shows stale counts, cards or paint; `grep -rln 'boardCells\|boardRail\|boardBadge\|\.board(\|paintLimit()' tests` prints nothing. To close: book an open item for Axel with the entry text, or record his ruling that none is wanted.
8. Cases 4, 10 and 12 check unchanged consumers (the keeper's `close` path, `shownLanguage`, a reload); each can only be seen in a page, so its proof is the look.
9. G107 (`guarded.md:371-373`) guards "before the config channel's first message", item 3's null case; the brief does not name it. Its test, `tests/views/sources/source/save-key.client.test.ts`, runs under verify item 6.

## The question

1. Case 1 can pass without the goal: the landing look counts long frames of 50 ms or more, so a loop with frames under 50 ms passes; a count of `setInstanceState` calls over 30 s would not.
2. Cases 2 to 4 are regressions, not the goal.
3. Case 5 can pass on the unchanged tree on a hub whose `counts` rows say neither `tab: true` nor `rail: true` for the boards (`registry.ts:204-209`, `:236-240`); it should name boards whose rows say both, as `config/defaults/layout.yml` does for projects, supervision, coauthor and personal.
4. Cases 6, 7, 8, 10, 11 and 12 guard staleness and regressions, by reading only.
5. Case 9 passes if the file opened is not a source tab; it should name a text file.
6. Item 1's sentence is the goal, checked only by reading.
7. Item 2 holds for `boardPreset` callers only; the `mapPreset` callers built per call still join on each run.
8. Item 3 removes the read the goal names. Items 4 and 5 are not checks of the goal.
9. The step's check sets no bound. To close: the after profile shows 0 ms under `boardItems`, `presetFor` and `readCatalog` reached from `editorPaintLimit` during each open; each open's busy time is below its before figure minus those subtrees; the 30 s idle run counts no `setInstanceState` after the first.

## Implied inputs

1. Presets that `boardPreset` does not make: `awaitingPreset` and `recordPreset` (`presets.ts:612-631`; `Projects.svelte:196-199`), with a fixed id and a rule that changes with the minute clock and the record; `mapPreset`, made once at `Map.svelte:104` and on every call at `Collection.svelte:192` and `filter.svelte.ts:103`. `reads.held(owner, name, read)` takes one owner and a string name (`read-memo.ts:14`), so three payloads plus a preset need a stated composition. Expected: one answer per preset object, or per id where the rule is constant; never an answer kept under an id whose rule can change.
2. `sessions` before its first message while `portfolio` is held: "a null payload is not kept" means every read joins until sessions arrives. Expected: state whether that is acceptable, or key null with a fixed sentinel per client.
3. A memo keyed by a Svelte `$state` proxy: `messages` is `$state({})` (`entities.svelte.ts:31`); in Svelte 5.57.1 the set trap stores `proxy(value)` once (`proxy.js` line 305) and the get trap caches one source per property (`proxy.js:179-196`), so the key is stable per message. The brief should say to key on what `entities.portfolio()`, `entities.config()` and `entities.sessions()` return, never on `configMap()`, which gives a fresh `{}` before the first message (`selectors.svelte.ts:293-295`).
4. Payloads changed in place: none found (`grep -rn '\.receive(' src/lib/state src/lib/views src/lib/shell` gives only `socket.svelte.ts:418,428,475`; the greps for in-place changes printed nothing). The memo will share one items array among every caller, which the brief should state as a constraint.
5. A config message that changes only hub vocabularies: `handle` calls `entities.receive(message)` before `installConfig` -> `setVocab` (`socket.svelte.ts:475-476`), and `receive` tells its listeners in between (`entities.svelte.ts:45`); a board read in that window would keep a preset of the old words under the new payload. No listener reads boards or the paint limit now. Expected: tones and categories follow at the message; the brief should state the constraint.
6. A reconnect's first message at the same version is a new object, so one fresh join follows; correct, no case needed.
7. A diff pane torn down while its timer is armed: `keeper.close` and `onDestroy` are unchanged; covered by Case 4.
8. Two clients on one page: the memo is per client; expected the same as now.
9. A board whose preset names `hub:`: `boardRail` reads `preset.words(hub)` lazily, so a kept preset still reads the installed words.
10. A memo name is a new key in `held`'s per-owner map (an empty view id, the first board through `presetFor('')`, a name shared with other reads on the same owner); spec.md "Every id or key a step introduces is checked empty, duplicated, and colliding" asks for these as acceptance items.

## ADRs

None. `ls docs/adr` gives "No such file or directory", and `grep -n adr .agents/plan.yaml` prints nothing.

## Dictated text

1. The report's first line "Everything in the brief is done" (`grep -n 'Everything in the brief is done'` of the brief): holds.
2. No other dictated text; the brief holds no byte outside printable ASCII.

## Declined to judge

1. The Chrome long-animation-frame figures and the CPU-profile figures, which cannot be rerun here; only the code paths were checked.
2. The chunk mappings and the stack stand-ins, from a build not on disk.
3. Svelte's effect flush order at runtime (only the compiled output was read).
4. Whether Monaco raises `onDidContentSizeChange` on an `updateOptions` call that changes nothing.
5. Whether any of the four other `$derived` reruns on a file open.
6. A complete proof that no payload is changed in place.
7. Ruling 805's "60 to 108 ms ... while 10 editors are open" against the brief's diff pane figures.

## Closed

- Names 1, 2, 4, 5, 6, 9: no change needed; the brief keeps the signatures and the diagrams line.
- Names 3 and Implied inputs 1: item 2 states the key (preset object, portfolio and sessions payloads), stable presets for `mapPreset`, `awaitingPreset`, `recordPreset` and `boardItemOf`, and no answer under an id whose rule can change; Case 10 added.
- Names 7: verify item 10 lists `entities.svelte.ts:13-15`, `shapes.ts:82` and `read-memo.ts:1-6`.
- Names 8: item 4 and the paths name the three comments a move can make false.
- The step line 2: item 5 says what is read in `RailPages.svelte` and that it changes only if needed. The step line 3: the plan line now reads 79 to 156 ms.
- Premises 1: the brief states the head comment is already false and item 4 names the four `$derived`.
- Premises 2: the paint limit's readers are corrected and listed.
- Premises 3: the sizes of `Diff.svelte` and `DiffSection.svelte` and the full folders are stated; item 1 and the paths say where a moved helper goes.
- Premises 4: the line ranges, the quote and the `badgeOf`/`railPartOf` calls are corrected.
- Premises 5: the inputs of `board(preset)` are listed under "What is on the tree" and in item 2.
- Premises 8: the base list is made after this check, at the worktree.
- Cases 1 and 2: the Cases section says the builder runs no page and adds no measuring code; each case is read by the builder, and the page cases are marked "look", proved by the orchestrator's counters at landing.
- Cases 3 and 4: Cases 2 and 3 and item 1 now give the keeper's real behaviour.
- Cases 5 and 6: item 2 widens to every preset caller and item 3 to every catalog read on the open path; Cases 5, 6 and 11 name what is on screen.
- Cases 7: the reason is now the cost rule (no lost work, no configuration accepted); no guard entry is asked for, and the report to Axel names this decision.
- Cases 8: Cases 4, 12 and 15 are marked as regressions; 4 and 15 are proved by the look.
- Cases 9: G107 is named in "What is on the tree", item 3 and Case 13.
- The question 1, 3, 5, 10: the look's bounds are decision 5 (0 ms under the three subtrees, busy time below before minus those, no `setInstanceState` after the first in 30 s idle); Case 5 names the four boards whose rows say both flags; Cases 5, 6 and 11 name a text file.
- Implied inputs 2: item 2 keys a null `sessions` by a fixed sentinel per client.
- Implied inputs 3: "What is on the tree" and item 2 say to key on the payload getters, never `configMap()`.
- Implied inputs 4: item 2 states that no caller changes the shared array, with the grep in the report.
- Implied inputs 5: item 2 states the `afterReceive` window constraint; Case 8 covers a change of hub words alone.
- Implied inputs 6 to 9: no change needed.
- Implied inputs 10: item 2 and Case 14 ask for the empty, duplicated and colliding checks of every memo name.
- Dictated text: no change needed. No dictated line was added after the check.

Usage: a5624b4e992f97efa, claude-opus-5-5, 218583 tokens, 81 tool uses, 11m 16s.
