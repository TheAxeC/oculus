# O231 builder report: stopped at the first run, before any change

NOT done: nothing of "What to build" is built, and no file under `src`, `tests`, `config` or `docs` is changed. The first run of the cases on the unchanged tree shows that case C14, and the brief's "What changes on screen" lines for Needs attention, contradict the brief's own rule "its two own rows first, as today" (brief line 65), Axel's ruling on open item 926 ("Needs attention stays one list that looks as now", orchestrator-state.md:225) and each other. Under the spec I stop before changing code and hand back the case, the rule and the result. The orchestrator's ruling is needed on the order of Needs attention before the build starts.

## Open items of the state file, verbatim

`.scratch/migration/orchestrator-state.md:217-219` holds no open item:

```
## Open items (only what Axel must rule on; every report tells him these in plain words, decisions first, until he has ruled)

An entry leaves this list for the closed log the moment Axel rules on it. What a review or a look found and no brief covered is not an open item: it is folded into an existing step in `plan.md` (Z468), never booked as a step of its own.
```

## The case the brief's rules get wrong

### C14, Needs attention's order

The case: "C14. Needs attention's order: the two Focus rows first, then the views' lines in the view catalogue's order." (brief line 87)

The rules it is held against:

- Brief line 65 (item 4): "draws Needs attention as one list: its two own rows first, as today, then each view's lines in the view catalogue's order".
- Brief line 38-39 (screen list, built exactly): "Focus, Needs attention (one list, as now): Before: manifests behind their docs; projects no lane shows; unread emails (folding open to the threads); LinkedIn; venue load. After: the same lines with the same words and the same fold, then the new lines below."
- Ruling 926 (orchestrator-state.md:225): "(3) and (5): Needs attention stays one list that looks as now".

The result on the unchanged tree (reading of the markup):

- `src/lib/views/boards/focus/CommandCenterView.svelte:201` hands the group its rows as `runs={attentionRows.length > 0 ? [{ key: 'attention', rows: attentionRows }] : []}` and `:204` hands the two Focus rows as `after={behind}`.
- `src/lib/ui/display/ticker/TickerGroup.svelte:85-95`, the `body` snippet, draws the runs first (`:88`, `{@render run(one)}`), then the note, then `after` (`:94`, `{@render after()}`).
- So today the list reads: unread emails (with its fold), LinkedIn, venue load, then manifests behind their docs, then projects no lane shows. The two Focus rows are drawn last, not first. The brief's "Before" line and its "as today" describe an order the tree does not have.

The view catalogue's order of the seven views that hand lines, read from their registrations and the rail of `config/defaults/layout.yml:10-21` (Incoming before Explorer before Registries; `arrange` in `src/lib/state/workbench/navigation/catalogue.ts` sorts by `order` inside a group):

```
inbox        group incoming   order 0
linkedin     group incoming   order 3
calendar     group incoming   order 4
repositories group explorer   order 1
deposits     group explorer   order 2
session-list group explorer   order 3
venues       group registries order 0
```

So "each view's lines in the view catalogue's order" gives: emails, LinkedIn, Calendar, Repositories, Deposits, Sessions, venue load. That contradicts the screen line "the same lines ... then the new lines below" twice: the Calendar line falls between LinkedIn and the Repositories line, and venue load falls after the Sessions line instead of above the new lines.

The orders the brief's sentences ask for, side by side:

| Source | Order of Needs attention |
| --- | --- |
| Today, and ruling 926 "looks as now" | emails, LinkedIn, venue load, manifests behind, projects no lane shows |
| Brief item 4 and C14 | manifests behind, projects no lane shows, emails, LinkedIn, Calendar, Repositories, Deposits, Sessions, venue load |
| Brief screen line 39 | manifests behind, projects no lane shows, emails, LinkedIn, venue load, then the new lines |

Any of the three moves a line a reader sees, and the brief says a visible change not among its lines is a finding, so the choice is the orchestrator's (or Axel's) and not the builder's. The ruling the build needs: which of these orders Needs attention is drawn in, and where the four new kinds of line go.

## The cases' first run

The runs are a case-run program, `.agents/scratch/first.cases.ts`, run with a vitest config of its own, `.agents/scratch/cases.config.ts` (the worktree's `vite.config.ts` with its file list replaced by `.agents/scratch/*.cases.ts`), so the state modules compile as the suite compiles them. Both files print and assert nothing and are removed before this report; their source is quoted below so the reviewer can run them again.

Command:

```
nice -n 10 npx vitest run --config .agents/scratch/cases.config.ts --maxWorkers 1 --silent=false --reporter=verbose
```

Output as printed (the test-name lines and the timing lines left out):

```
C1 focusFilter(undefined): {"mine":true,"roles":[],"tiers":[],"pillars":[],"hubs":[]}
C2 focusFilter(old): {"mine":false,"roles":["lead"],"tiers":["software"],"pillars":[],"hubs":[]}
C3 horizon 30 deadlines: []
C3 horizon 30 hidden.command: 0
C3 horizon 90 deadlines: [["p45",45],["Conf",45]]
C3 horizon 90 hidden.command: 0
C4 months 1 deadlines: []
C4 months 3 deadlines: [["Conf",2]]
C5/C6 tasks: [["f - ten",-10],["f - three",-3],["f - undated",null],["f: ahead20",20]]
C5/C6 snoozed: [["f: asleep",2]]
C5/C6 hidden.tasks: 0
C7 saved: {"closed":["tasks"],"filter":{"mine":false,"roles":[],"tiers":["software"],"pillars":[],"hubs":[]}}
C7 read: {"mine":false,"roles":[],"tiers":["software"],"pillars":[],"hubs":[]}
C7 awaiting: {"id":"review:BSPC","row":"review","name":"BSPC","label":"x","filter":{"mine":false,"roles":[],"tiers":["software"],"pillars":[],"hubs":[]}}
C9 excluding software, kept projects: ["r"]
C9 excluding software, deadlines: ["r"]
C13 attention whole: [{"kind":"inbox","count":3},{"kind":"linkedin","count":40},{"kind":"venue","id":"bspc","count":5,"label":"BSPC"}]
C13 attention over the kept records: [{"kind":"inbox","count":3},{"kind":"linkedin","count":40},{"kind":"venue","id":"bspc","count":4,"label":"BSPC"}]
 Test Files  1 passed (1)
      Tests  8 passed (8)
```

Each case:

- C1. Run: a new tab's filter is `{"mine":true,"roles":[],"tiers":[],"pillars":[],"hubs":[]}`; the tree holds no window picks (the windows are the settings, `ticker.ts:202-203,365`). Reading: `grep -rn "filter_clear\|usage()" src/lib/views/boards/focus/` prints nothing, so the Focus view draws no Clear all.
- C2. Run: an older tab's state `{ filter: { mine: false, roles: ['lead'], tiers: ['software'], pillars: [], hubs: [] } }` reads back as itself, `{"mine":false,"roles":["lead"],"tiers":["software"],...}`; it is the current shape on this tree, and no window picks exist.
- C3. Run: with `focus.deadline_horizon_days` at 30 the project deadline and the conference call 45 days ahead are both left out (`deadlines: []`) and `hidden.command` is 0; at 90 both are lines (`[["p45",45],["Conf",45]]`) and `hidden.command` is 0. The window is a setting, and a row it hides is never counted.
- C4. Run: a call with only a usual month two months ahead is left out at `conf_horizon_months` 1 and listed at 3 (`[["Conf",2]]`). There is no "any".
- C5. Run: no Overdue tasks window exists; the follow-ups overdue by 10 and by 3 days and the undated one are all lines; the snoozed subtask is in `snoozed`, not in `tasks`; `hidden.tasks` is 0.
- C6. Run: no Tasks ahead window exists; the subtask 20 days ahead is a line (`["f: ahead20",20]`).
- C7. Run: the filter is saved under `filter` beside `closed` and reads back unchanged; the awaiting tab carries `filter`. No windows exist to save.
- C8. Reading: no Clear all on the Focus view (the grep under C1 prints nothing); the filter has no include picks and no windows to set back.
- C9. Run: the old Tier list excludes only (`tiers: ['software']` unticked): the kept projects are `["r"]` and the deadlines `["r"]`. Including a tier (Tier including research) has no form on this tree.
- C10. Run: `grep -rn "deadline_horizon_days\|leads_horizon_days\|conf_horizon_months" src config --exclude=local.yml` prints 10 lines: `src/lib/state/boards/ticker.ts:189,202,203,365`, `config/options/behavior.yml:595,600,605`, `config/defaults/behavior.yml:114,115,116`; `grep -n "Thresholds and horizons" config/options/behavior.yml` prints lines 597, 602, 607, 612, 617, 622, the first three of which are the three keys.
- C11. Reading: `grep -n "attention\b\|attention?:" src/lib/state/workbench/navigation/registry.ts` prints nothing; no registration carries an attention hook, so Repositories, Deposits, Sessions and Calendar hand no line.
- C12. Reading: as C11, no view hands a line in any state.
- C13. Run: `attention()` gives the inbox line (count 3), the LinkedIn line (40 days, the cadence being 30) and the venue line; over the whole snapshot the venue counts 5 projects at BSPC, over the records the filter keeps with software unticked it counts 4. The words and presses are `CommandCenter.svelte:208-244` and `:299-310`.
- C14. Reading: the order today is the views' lines, then the two Focus rows (the section above). This is the case the brief's rules get wrong.
- C15. Reading: `CommandCenterView.svelte:132-139`, the `end` snippet, draws the hidden count and the HPC button only; no usage button exists.
- C16. Reading: no Repositories line exists on this tree, so no line names a branch with no upstream. The Repositories view's words for such a branch are `repositories.publish`, "Publish Branch" (`src/lib/views/shared/changes/refs/RepoRow.svelte:193-200`, drawn where `canPublish` holds, `src/lib/state/sources/repositories/repositories.ts:592-600`).

The case-run program's source, `.agents/scratch/first.cases.ts`:

```ts
// Case-run program, first run on the unchanged tree: prints what each case of the brief reads
// there. It asserts nothing and writes nothing.
import { it } from 'vitest';
import type { Project, Snapshot, Venue } from '../../src/lib/data/model/index.ts';
import { hubVocabs } from '../../src/lib/data/index.ts';
import {
    awaitingTab,
    focusFilter,
    focusPage,
    withFocusFilter
} from '../../src/lib/state/boards/focus/filter.ts';
import { ticker } from '../../src/lib/state/boards/ticker.ts';
import { attention } from '../../src/lib/state/feeds/feeds.ts';
import { setCatalog } from '../../src/lib/state/shared/words/text.ts';
import { CATALOG, CONFIG, MINE, SELF, project, snapshotOf } from '../../tests/state/boards/board/board-fixture.ts';

setCatalog(CATALOG);

const NOW = Date.parse('2026-10-27T12:00:00Z');
const DAY = 86_400_000;
const iso = (days: number): string => new Date(NOW + days * DAY).toISOString().slice(0, 10);
const LISTS = hubVocabs({ primary: null, folders: [], own: CONFIG }, null, []);
const scope = { self: MINE, hubs: [], wordsOf: () => CONFIG, lists: LISTS };
const EVERY = { mine: false, roles: [], tiers: [], pillars: [], hubs: [] };
const show = (name: string, value: unknown): void => console.log(`${name}: ${JSON.stringify(value)}`);

/** The merged config with `focus.<key>` set. */
function withFocus(key: string, value: number): Record<string, unknown> {
    return { ...CONFIG, focus: { ...(CONFIG.focus as Record<string, unknown>), [key]: value } };
}

function withVenues(snapshot: Snapshot, venues: Venue[]): Snapshot {
    return {
        ...snapshot,
        entities: { ...snapshot.entities, venues: Object.fromEntries(venues.map((v) => [v.id, v])) }
    };
}

const lead = (id: string, over: Partial<Project>): Project =>
    project(id, { tier: 'research', lead: [SELF], stage: 'exploring', ...over });

it('C1 a new Focus tab', () => {
    show('C1 focusFilter(undefined)', focusFilter(undefined));
});

it('C2 an older saved tab', () => {
    const old = { filter: { mine: false, roles: ['lead'], tiers: ['software'], pillars: [], hubs: [] } };
    show('C2 focusFilter(old)', focusFilter(old));
});

it('C3 Deadlines', () => {
    const base = snapshotOf([lead('p45', { deadline: iso(45) })]);
    const snap = withVenues(base, [{ id: 'conf', name: 'Conf', deadline: iso(45) } as Venue]);
    for (const days of [30, 90]) {
        const config = withFocus('deadline_horizon_days', days);
        const week = ticker(snap, config, NOW, () => config, LISTS);
        const page = focusPage(snap, config, NOW, EVERY, { ...scope, wordsOf: () => config });
        show(`C3 horizon ${days} deadlines`, week.deadlines.map((l) => [l.label, l.days]));
        show(`C3 horizon ${days} hidden.command`, page.hidden.command);
    }
});

it('C4 Calls', () => {
    const month = new Date(NOW + 62 * DAY).toLocaleString('en', { month: 'short' });
    const snap = withVenues(snapshotOf([]), [{ id: 'conf', name: 'Conf', deadlineMonth: month } as Venue]);
    for (const months of [1, 3]) {
        const config = withFocus('conf_horizon_months', months);
        const week = ticker(snap, config, NOW, () => config, LISTS);
        show(`C4 months ${months} deadlines`, week.deadlines.map((l) => [l.label, l.months]));
    }
});

it('C5 and C6 the tasks windows', () => {
    const snap = snapshotOf([
        lead('f', {
            followups: [
                { key: 'a', do: 'ten', after: iso(-10), done: false },
                { key: 'b', do: 'three', after: iso(-3), done: false },
                { key: 'c', do: 'undated', done: false }
            ],
            subtasks: [
                { key: '1', do: 'ahead20', deadline: iso(20), done: false },
                { key: '2', do: 'asleep', deadline: iso(2), done: false, snooze: iso(5) }
            ]
        })
    ]);
    const page = focusPage(snap, CONFIG, NOW, EVERY, scope);
    show('C5/C6 tasks', page.sections.week.tasks.map((l) => [l.label, l.days]));
    show('C5/C6 snoozed', page.sections.week.snoozed.map((l) => [l.label, l.days]));
    show('C5/C6 hidden.tasks', page.hidden.tasks);
});

it('C7 save and read, the awaiting tab', () => {
    const saved = withFocusFilter({ closed: ['tasks'] }, { ...EVERY, tiers: ['software'] });
    show('C7 saved', saved);
    show('C7 read', focusFilter(JSON.parse(JSON.stringify(saved))));
    show('C7 awaiting', awaitingTab('review', 'BSPC', 'x', focusFilter(saved)));
});

it('C9 the filter', () => {
    const snap = snapshotOf([
        lead('r', { tier: 'research', deadline: iso(5) }),
        lead('s', { tier: 'software', deadline: iso(6) })
    ]);
    const page = focusPage(snap, CONFIG, NOW, { ...EVERY, tiers: ['software'] }, scope);
    show('C9 excluding software, kept projects', Object.keys(page.snapshot.entities.projects));
    show('C9 excluding software, deadlines', page.sections.week.deadlines.map((l) => l.label));
});

it('C13 the attention lines', () => {
    const projects = ['a', 'b', 'c', 'd', 's'].map((id) =>
        lead(id, { stage: 'in-prep', venueId: 'bspc', tier: id === 's' ? 'software' : 'research' })
    );
    const base = snapshotOf(projects);
    const snap: Snapshot = {
        ...withVenues(base, [{ id: 'bspc', name: 'BSPC' } as Venue]),
        entities: {
            ...withVenues(base, [{ id: 'bspc', name: 'BSPC' } as Venue]).entities,
            feeds: { ...base.entities.feeds, linkedin: { lastPost: iso(-40) } as never }
        }
    };
    show('C13 attention whole', attention(snap, CONFIG, NOW, 3, () => CONFIG));
    const kept = focusPage(snap, CONFIG, NOW, { ...EVERY, tiers: ['software'] }, scope).snapshot;
    show('C13 attention over the kept records', attention(kept, CONFIG, NOW, 3, () => CONFIG));
});
```

The config, `.agents/scratch/cases.config.ts`:

```ts
// The case-run program's vitest config: the worktree's own config, its file list replaced by the
// case-run files under .agents/scratch/, so the state modules compile as the suite compiles them.
import { resolve } from 'node:path';
import base from '../../vite.config.ts';

export default (env: { mode: string; command: string }) => {
    const made = (base as (env: unknown) => Record<string, any>)(env);
    return {
        ...made,
        root: resolve(import.meta.dirname, '../..'),
        test: {
            ...made.test,
            projects: undefined,
            expect: { requireAssertions: false },
            include: ['.agents/scratch/*.cases.ts']
        }
    };
};
```

## DONE / NOT DONE

| Deliverable | State | Proof |
| --- | --- | --- |
| First run of C1 to C16 on the unchanged tree | DONE | the command and output above, each case's reading above |
| C14 against the brief's rules | stopped | `CommandCenterView.svelte:201,204`, `TickerGroup.svelte:85-95` |
| Items 1 to 7 of "What to build" | NOT DONE | stopped before any change, as the spec asks for a wrong case |
| Verify list (prettier, eslint, ASCII gate, check, unused exports, the test files, diagrams) | NOT DONE | no file changed; nothing run |
| Runs of the last round of checks | 0 | no whole-suite command and no last round was run |

## Files

`git status --short` after the case-run folder's removal prints only `?? .scratch/migration/agents/reviews/O231-report.md`. No file under `src`, `tests`, `utils` or `config` differs from the base copy.

## Judgment calls the brief left open

None taken; no code was written.

## Visible changes

None made. The order of Needs attention above is the one visible point the build cannot settle without a ruling.

## Sentences of docs/HELP.md the change makes false

Not assessed; nothing changed.

## What in the brief was wrong or impossible, with the evidence

- The order of Needs attention, as above: "its two own rows first, as today" (brief line 65) and the Before line of the screen list (line 39) describe an order the tree does not draw; the tree draws the feed lines first and the two Focus rows after them (`CommandCenterView.svelte:201,204`, `TickerGroup.svelte:88,94`). "The view catalogue's order" (item 4, C14) and "then the new lines below" (line 39) give different orders under the shipped catalogue (the table of registrations above).
- The write list names `src/lib/views/shared/forms/bar/filter-menu.ts`, which does not exist: `ls src/lib/views/shared/forms/bar` prints `BoardBar.svelte FilterBar.svelte ModeButtons.svelte PickMenu.svelte SliceLine.svelte`. The file holding `groupWords` is `src/lib/state/boards/board/filter-menu.ts` (`find src -name filter-menu.ts`).
- Found while reading for the build, for the orchestrator to weigh with the ruling: the Calendar line needs `remainingToday`'s rule to list the events (it only counts them, `src/lib/state/life/calendar.ts:250-255`, with `ahead` private at `:100-104`), and the Deposits line needs the deposit rows to name a mirror (`DepositRow.mirror` of `src/lib/data/model/machine/model-deposits.ts:48-49`, held by `src/lib/state/system/deposit.svelte.ts` `rows`, asked of `/api/deposit?list` on first read). Neither file is on the write list; the build would widen it to `src/lib/state/life/calendar.ts` and `calendar.svelte.ts`, and read the deposit store through `BadgeClient`.
