# O231 builder report: the Focus filter line with its five windows, the attention lines each view hands Focus, and one usage button per account

Everything in the brief is done, under the orchestrator's ruling on C14 (`.scratch/migration/agents/briefs/O231-cases.md`). Left to the look, since they need the DOM: how the filter line, its single-choice lists, Clear all, the folds of Needs attention and the usage buttons are drawn.

## Open items of the state file, verbatim

`.scratch/migration/orchestrator-state.md:217-219` holds no open item:

```
## Open items (only what Axel must rule on; every report tells him these in plain words, decisions first, until he has ruled)

An entry leaves this list for the closed log the moment Axel rules on it. What a review or a look found and no brief covered is not an open item: it is folded into an existing step in `plan.md` (Z468), never booked as a step of its own.
```

## The ruling carried

The first run found C14 and item 4 wrong: "its two own rows first, as today" (brief line 65) described an order the tree does not draw; today the group draws the inbox, LinkedIn and venue lines first and the two Focus rows after them (`CommandCenterView.svelte:201,204` and `src/lib/ui/display/ticker/TickerGroup.svelte:85-95` of the base copy). The orchestrator ruled (O231-cases.md):

- Needs attention is drawn in today's order, unchanged: the inbox line (with its fold to the threads), the LinkedIn line, the venue-load line, then "manifests behind their docs" and "projects no lane shows". The new lines come below all of them, in this order: Repositories, Deposits, Sessions, Calendar. No catalogue order is used; the hooks are read in that fixed order.
- C14 reads: the inbox, LinkedIn and venue lines, then the two Focus rows, then the Repositories, Deposits, Sessions and Calendar lines.
- Path corrections: `src/lib/views/shared/forms/bar/filter-menu.ts` is `src/lib/state/boards/board/filter-menu.ts`; `src/lib/state/life/calendar.ts` and `calendar.svelte.ts` are added; the client's deposit store is added. That store is `src/lib/state/system/deposit.svelte.ts` (its `rows()` reads `/api/deposit?list`).

Built as ruled: `src/lib/views/boards/focus/command-lines.ts` holds `BEFORE = ['inbox', 'linkedin', 'venues']` and `AFTER = ['repositories', 'deposits', 'session-list', 'calendar']`; `CommandCenterView.svelte:235` hands the `BEFORE` rows as the group's run, and its `after` snippet (`:182-188`) draws `behind()` (the two Focus rows) and then the `AFTER` rows (`laterRows`).

## The cases: first run on the unchanged tree, and run on the built tree

Both runs are case-run programs under `.agents/scratch/` (`first.cases.ts` on the unchanged tree, `built.cases.ts` on the built tree), run with the vitest config `.agents/scratch/cases.config.ts` (the worktree's `vite.config.ts` with its file list replaced by `.agents/scratch/*.cases.ts`). They print and assert nothing; the folder is removed before this report (`ls .agents` prints only `plan.yaml`). Their source is quoted at the end of this section.

Command, both runs:

```
nice -n 10 npx vitest run --config .agents/scratch/cases.config.ts --maxWorkers 1 --silent=false --reporter=verbose
```

First run, output as printed (the test-name and timing lines left out):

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

Built run, output as printed (the test-name and timing lines left out):

```
C1 focusFilter(undefined): {"mine":true,"filters":{},"excluded":{}}
C1 windows: ["Deadlines: 90 days","Leads: 21 days","Calls: 1 month","Overdue tasks: any","Tasks ahead: any"]
C1 Clear all drawn: false
C2 focusFilter(old): {"mine":true,"filters":{},"excluded":{}}
C2 windows: ["Deadlines: 90 days","Leads: 21 days","Calls: 1 month","Overdue tasks: any","Tasks ahead: any"]
C2 Clear all drawn: false
C3 deadlines 30 lines: []
C3 deadlines 30 hidden.command: 2
C3 deadlines 90 lines: [["p45",45],["Conf",45]]
C3 deadlines 90 hidden.command: 0
C4 calls 1 lines: []
C4 calls 1 hidden.command: 0
C4 calls 3 lines: [["Conf",2]]
C4 calls 3 hidden.command: 0
C4 calls null lines: [["Conf",2]]
C4 calls null hidden.command: 0
C5 overdue null tasks: [["f - ten",-10],["f - three",-3],["f - undated",null],["f: ahead20",20]]
C5 overdue null snoozed: ["f: asleep"]
C5 overdue null hidden.tasks: 0
C5 overdue 7 tasks: [["f - three",-3],["f - undated",null],["f: ahead20",20]]
C5 overdue 7 snoozed: ["f: asleep"]
C5 overdue 7 hidden.tasks: 1
C6 ahead 14 tasks: [["f - ten",-10],["f - three",-3],["f - undated",null]]
C6 ahead 14 hidden.tasks: 1
C6 ahead null tasks: [["f - ten",-10],["f - three",-3],["f - undated",null],["f: ahead20",20]]
C6 ahead null hidden.tasks: 0
C7 saved: {"closed":["tasks"],"picks":{"mine":false,"filters":{},"excluded":{"tier":["software"]}},"windows":{"deadlines":30,"leads":21,"calls":1,"overdue":null,"ahead":null}}
C7 read picks: {"mine":false,"filters":{},"excluded":{"tier":["software"]}}
C7 read windows: {"deadlines":30,"leads":21,"calls":1,"overdue":null,"ahead":null}
C7 awaiting: {"id":"review:BSPC","row":"review","name":"BSPC","label":"x","picks":{"mine":false,"filters":{},"excluded":{"tier":["software"]}}}
C7 awaiting read back: {"id":"review:BSPC","row":"review","name":"BSPC","label":"x","picks":{"mine":false,"filters":{},"excluded":{"tier":["software"]}}}
C8 before: [{"mine":true,"filters":{},"excluded":{"tier":["software"]}},["Deadlines: 30 days","Leads: 21 days","Calls: 1 month","Overdue tasks: any","Tasks ahead: any"]]
C8 Clear all drawn before: true
C8 after: {"closed":["tasks"],"picks":{"mine":true,"filters":{},"excluded":{}},"windows":{"deadlines":90,"leads":21,"calls":1,"overdue":null,"ahead":null}}
C8 after buttons: ["Deadlines: 90 days","Leads: 21 days","Calls: 1 month","Overdue tasks: any","Tasks ahead: any"]
C8 Clear all drawn after: false
C9 including research, kept projects: ["r"]
C9 including research, deadlines: ["r"]
C9 including research, tasks: ["r - r-task"]
C9 including research, lanes: {"run":["r"],"push":[],"revise":[],"review":[],"blocked":[],"backburner":[],"scope":[],"derisk":[],"build":[],"umbrella":[],"idea":[]}
C9 including research, hidden: {"command":2,"tasks":2,"awaiting":0,"lanes":{"run":2,"push":0,"revise":0,"review":0,"blocked":0,"backburner":0,"scope":0,"derisk":0,"build":0,"umbrella":0,"idea":0},"band":{"funding":0,"jobs":0,"teaching":0}}
C9 excluding software, kept projects: ["r","a"]
C9 excluding software, deadlines: ["r","a"]
C9 excluding software, tasks: ["r - r-task","a - a-task"]
C9 excluding software, lanes: {"run":["r","a"],"push":[],"revise":[],"review":[],"blocked":[],"backburner":[],"scope":[],"derisk":[],"build":[],"umbrella":[],"idea":[]}
C9 excluding software, hidden: {"command":1,"tasks":1,"awaiting":0,"lanes":{"run":1,"push":0,"revise":0,"review":0,"blocked":0,"backburner":0,"scope":0,"derisk":0,"build":0,"umbrella":0,"idea":0},"band":{"funding":0,"jobs":0,"teaching":0}}
C9 the line buttons: ["Role","Tier: not Software"]
C11 before rows: []
C11 after rows, folds closed: [["attention:repositories:all","2 repositories with work not pushed","",false,false],["attention:deposits:linfoot-estimator","linfoot-estimator: 1 commit not pushed","",null,false],["attention:session-list:s1","Session \"Fix deposits\" waits for your answer","",null,false],["attention:calendar:all","2 events left today","",false,false]]
C11 after rows, folds open: [["attention:repositories:all","2 repositories with work not pushed","",true,false],["attention:repositories:all:/w/oculus","oculus: 3 changed files, 2 commits not pushed","",null,true],["attention:repositories:all:/w/hub","hub: 1 commit not pushed","",null,true],["attention:deposits:linfoot-estimator","linfoot-estimator: 1 commit not pushed","",null,false],["attention:session-list:s1","Session \"Fix deposits\" waits for your answer","",null,false],["attention:calendar:all","2 events left today","",true,false],["attention:calendar:all:e1","15:00 Group meeting","",null,true],["attention:calendar:all:e3","All day: Conference","",null,true]]
C11 presses: [["attention:repositories:all",{"view":"repositories"}],["attention:deposits:linfoot-estimator",{"view":"deposits","set":{"chosen":"linfoot-estimator"}}],["attention:session-list:s1",{"session":"s1","label":"Fix deposits"}],["attention:calendar:all",{"view":"calendar"}]]
C12 rows: {"before":[],"after":[],"presses":[]}
C13 whole, folds closed: {"before":[["attention:inbox:emails","3","emails to reply / act on",false,false],["attention:linkedin:linkedin","40 days","since your last LinkedIn post",null,false],["attention:venues:bspc","BSPC x5","(>=4 in flight; consider spreading)",null,false]],"after":[],"presses":[["attention:inbox:emails",{"view":"inbox"}],["attention:linkedin:linkedin",{"view":"linkedin"}],["attention:venues:bspc",{"view":"venues","set":{"reveal":{"hub":"","key":"bspc"},"search":""}}]]}
C13 whole, folds open: [["attention:inbox:emails","3","emails to reply / act on",true,false],["attention:inbox:emails:t3","Plain","1h",null,true],["attention:inbox:emails:t1","Ann","5h",null,true],["attention:inbox:emails:t2","bob@x.org","1d",null,true],["attention:linkedin:linkedin","40 days","since your last LinkedIn post",null,false],["attention:venues:bspc","BSPC x5","(>=4 in flight; consider spreading)",null,false]]
C13 over the kept records: [["attention:inbox:emails","3","emails to reply / act on",false,false],["attention:linkedin:linkedin","40 days","since your last LinkedIn post",null,false],["attention:venues:bspc","BSPC x4","(>=4 in flight; consider spreading)",null,false]]
C14 BEFORE then the two rows then AFTER: [["inbox","linkedin","venues"],"behind, unplaced",["repositories","deposits","session-list","calendar"]]
C15 one account: [{"id":"claude:University","label":"University: 5h 34%, week 82%"}]
C15 two accounts: [{"id":"claude:University","label":"University: 5h 34%, week 82%"},{"id":"claude:Personal","label":"Personal: 5h 10%, week 40%"}]
C15 codex: [{"id":"codex:Codex","label":"Codex: primary 12%, secondary 3%"}]
C15 no window read: []
C16 rows: [["attention:repositories:/w/new","new: Publish Branch","",null,false]]
 Test Files  1 passed (1)
      Tests  15 passed (15)
```

A row in C11 to C13 is printed as `[row id, words, tail, fold (true open, false closed, null none), drawn under its line]`.

Each case, first run beside built run:

- C1. First: a new tab's filter is `{"mine":true,"roles":[],...}`; no window picks exist and the Focus view draws no Clear all (`grep -rn "filter_clear\|usage()" src/lib/views/boards/focus/` printed nothing). Built: the picks are Mine only and nothing else, the five buttons read "Deadlines: 90 days", "Leads: 21 days", "Calls: 1 month", "Overdue tasks: any", "Tasks ahead: any", and `tabSet` (the rule Clear all is drawn by, `FocusBar.svelte`) is false. Held.
- C2. First: an older tab's `filter` reads back as itself; no windows exist. Built: the same older state (`filter` key, old field names) reads as a new tab's picks and windows, Clear all not drawn. The reader reads the key `picks` field by field (`tab.ts` `focusFilter`); nothing reads `filter`. Held.
- C3. First: the window is the setting; at 30 both lines are left out and `hidden.command` is 0. Built: Deadlines at 30 days leaves out the project deadline and the exact-date call 45 days ahead and counts both hidden (`hidden.command: 2`); at 90 both are lines and nothing is counted. Held.
- C4. First: the month-only call is left out at 1 month and listed at 3; no "any". Built: hidden at 1 month, shown at 3 months and at "any" (`null`). At 1 month nothing is counted, since the window is at its start (the brief's rule that a row a window hides counts only while that window differs from its start). Held.
- C5. First: no Overdue tasks window; every task is a line. Built: at 7 days the follow-up overdue by 10 days is gone and counted (`hidden.tasks: 1`), the one overdue by 3 days and the undated one stay, the snoozed subtask stays out of the lines (in `snoozed`). Held.
- C6. First: no Tasks ahead window. Built: at 14 days the subtask 20 days ahead is gone and counted (`hidden.tasks: 1`); at "any" it is a line and nothing is counted. Held.
- C7. First: the filter was saved under `filter` and the awaiting tab carried it. Built: the picks are saved under `picks` and the windows under `windows`, beside `closed`, and read back unchanged after a JSON round trip; the awaiting tab carries `picks` and no window, and `awaitingTabOf` reads it back the same. Held.
- C8. First: no Clear all. Built: after Tier excluding software and Deadlines at 30 days, Clear all is drawn; `clearedTab` keeps the folds (`closed: ["tasks"]`) and sets the picks and windows to a new tab's start, after which Clear all is not drawn. Held.
- C9. First: only exclusion existed (`["r"]` kept). Built: Tier including research keeps only `r` in the command center, the tasks and the lanes; Tier excluding software keeps `r` and `a`; the hidden counts on the headings follow. The line's buttons read "Role" and "Tier: not Software" (the boards' `groupWords`; the tier's word in the fixture is "Software"). Held.
- C10. First: the grep printed 10 lines (`ticker.ts:189,202,203,365`, `config/options/behavior.yml:595,600,605`, `config/defaults/behavior.yml:114,115,116`). Built: `grep -rn "deadline_horizon_days\|leads_horizon_days\|conf_horizon_months" src config --exclude=local.yml` prints nothing (exit 1); the section "Thresholds and horizons" holds `focus.venue_conc_warn`, `focus.venue_card_warn` and `focus.linkedin_cadence_days` only (`grep -n -B2 "section: Thresholds and horizons" config/options/behavior.yml | grep "^[0-9]*-    [a-z]"` printed lines 595, 600, 605 with those three keys). Held.
- C11. First: no hook existed (reading of `registry.ts`). Built: over the stub stores the case names, the views hand one Repositories line "2 repositories with work not pushed" folding open to "oculus: 3 changed files, 2 commits not pushed" and "hub: 1 commit not pushed", one Deposits line "linfoot-estimator: 1 commit not pushed", one Sessions line naming "Fix deposits", one Calendar line "2 events left today" folding open to "15:00 Group meeting" and "All day: Conference". The deposit mirror `/m/linfoot` is in the repository list (5 commits ahead there) and gives no Repositories line; the hidden session and the ended event give none. The event's time is drawn in the machine's time zone (12:00Z plus 2 hours printed as 15:00). Held.
- C12. First: no hook existed. Built: a clean repository, a clean mirror, a session not waiting and no event give no line in either list. Held.
- C13. First: `attention()` gave inbox 3, LinkedIn 40 days and BSPC 5 over the whole snapshot, 4 over the kept records. Built: the Inbox, LinkedIn and Venues hooks give "3" with "emails to reply / act on", "40 days" with "since your last LinkedIn post" in red, and "BSPC x5" with "(>=4 in flight; consider spreading)" in amber; over the records the filter keeps with software excluded the venue reads "BSPC x4". The words are the base catalog's (`focus.command.emails`, `days`, `since_linkedin`, `venue_count`, `venue_load_tail` of `config/text/views/boards/focus.yml:18,28,72,81,82` in the base copy), now under each view's catalog. The presses are today's: the inbox line opens the Inbox, LinkedIn the LinkedIn view, the venue line the venue's page or, with no registry venue of that id (as in the fixture), the Venues view with the venue revealed and the search cleared, as the base `reveal` did (`CommandCenter.svelte:273-281,299-310` of the base copy). The inbox line folds open to its threads, newest first, each with the base row's words (name, subject when it differs, age; base `threadRow`, `:176-187`), a thread opening the Inbox at its card. Held.
- C14. First: the order was the views' lines, then the two Focus rows (the case handed back). Built, under the ruling: a run of the constants prints `["inbox","linkedin","venues"]`, then the two rows, then `["repositories","deposits","session-list","calendar"]`; reading `CommandCenterView.svelte:235` (the `BEFORE` rows as the group's run) and `:182-188` (the `after` snippet: `behind()`, then the `AFTER` rows), with `TickerGroup.svelte` drawing runs before `after`. Held as ruled.
- C15. First: no usage button (`CommandCenterView.svelte:132-139` of the base drew the hidden count and the HPC button only). Built: "University: 5h 34%, week 82%" with no model window named; two accounts give two buttons; a Codex account reads "Codex: primary 12%, secondary 3%"; an account with no window read gives none. Drawn before the HPC button (`CommandCenterView.svelte:150-164`); the `end` snippet is handed over while a usage button, the HPC words or hidden rows are there (`:112`, `:222`). Held.
- C16. First: no Repositories line existed; the view's words for a branch with no upstream are `repositories.publish`, "Publish Branch" (`RepoRow.svelte:193-200`, under `canPublish`, `repositories.ts:592-600`). Built: a branch with no upstream and 2 local commits gives "new: Publish Branch" and counts no commits not pushed. Held.

The built-run program, `.agents/scratch/built.cases.ts`:

```ts
// Case-run program, run on the built tree: prints what each case of the brief reads there. It
// asserts nothing and writes nothing.
import { it } from 'vitest';
import type {
    CalendarEvent,
    DepositRow,
    GitEntry,
    GitState,
    Project,
    Snapshot,
    Venue
} from '../../src/lib/data/model/index.ts';
import { hubVocabs } from '../../src/lib/data/index.ts';
import { groupWords } from '../../src/lib/state/boards/board/filter-menu.ts';
import {
    awaitingTab,
    awaitingTabOf,
    focusGroups,
    focusPage
} from '../../src/lib/state/boards/focus/filter.ts';
import {
    START_WINDOWS,
    clearedTab,
    focusFilter,
    focusWindows,
    tabSet,
    windowGroups,
    withFocusFilter,
    withWindow,
    withWindows,
    type FocusFilter,
    type FocusWindows
} from '../../src/lib/state/boards/focus/tab.ts';
import { leftToday } from '../../src/lib/state/life/calendar.ts';
import { setCatalog } from '../../src/lib/state/shared/words/text.ts';
import { createRailBadges } from '../../src/lib/state/workbench/rail-badges/rail-badges.svelte.ts';
import { AFTER, BEFORE, attentionRun, usageButtons } from '../../src/lib/views/boards/focus/command-lines.ts';
import { registration as inboxView } from '../../src/lib/views/feeds/inbox/Inbox.svelte';
import { registration as linkedinView } from '../../src/lib/views/feeds/linkedin/Linkedin.svelte';
import { registration as venuesView } from '../../src/lib/views/sources/venues/Venues.svelte';
import { registration as repositoriesView } from '../../src/lib/views/sources/repositories/Repositories.svelte';
import { registration as depositsView } from '../../src/lib/views/boards/deposits/Deposits.svelte';
import { registration as sessionsView } from '../../src/lib/views/sessions/session-list/SessionList.svelte';
import { registration as calendarView } from '../../src/lib/views/personal/calendar/Calendar.svelte';
import {
    CATALOG,
    CONFIG,
    MINE,
    SELF,
    project,
    snapshotOf
} from '../../tests/state/boards/board/board-fixture.ts';

setCatalog(CATALOG);

const NOW = Date.parse('2026-10-27T12:00:00Z');
const DAY = 86_400_000;
const iso = (days: number): string => new Date(NOW + days * DAY).toISOString().slice(0, 10);
const LISTS = hubVocabs({ primary: null, folders: [], own: CONFIG }, null, []);
const scope = { self: MINE, hubs: [], wordsOf: () => CONFIG, lists: LISTS };
const EVERY: FocusFilter = { mine: false, filters: {}, excluded: {} };
const show = (name: string, value: unknown): void =>
    console.log(`${name}: ${JSON.stringify(value)}`);
const at = (over: Partial<FocusWindows>): FocusWindows => ({ ...START_WINDOWS, ...over });

function withVenues(snapshot: Snapshot, venues: Venue[]): Snapshot {
    return {
        ...snapshot,
        entities: { ...snapshot.entities, venues: Object.fromEntries(venues.map((v) => [v.id, v])) }
    };
}

const lead = (id: string, over: Partial<Project>): Project =>
    project(id, { tier: 'research', lead: [SELF], stage: 'exploring', ...over });

/** The words of the five window buttons, as the line draws them. */
const buttons = (windows: FocusWindows): string[] => windowGroups(windows).map(groupWords);

it('C1 a new Focus tab', () => {
    show('C1 focusFilter(undefined)', focusFilter(undefined));
    show('C1 windows', buttons(focusWindows(undefined)));
    const filter = focusFilter(undefined);
    show('C1 Clear all drawn', tabSet(filter, focusWindows(undefined), true, ['role', 'tier']));
});

it('C2 an older saved tab', () => {
    const old = {
        closed: ['tasks'],
        filter: { mine: false, roles: ['lead'], tiers: ['software'], pillars: [], hubs: [] }
    };
    show('C2 focusFilter(old)', focusFilter(old));
    show('C2 windows', buttons(focusWindows(old)));
    show('C2 Clear all drawn', tabSet(focusFilter(old), focusWindows(old), true, ['tier']));
});

it('C3 Deadlines', () => {
    const base = snapshotOf([lead('p45', { deadline: iso(45) })]);
    const snap = withVenues(base, [{ id: 'conf', name: 'Conf', deadline: iso(45) } as Venue]);
    for (const days of [30, 90]) {
        const page = focusPage(snap, CONFIG, NOW, EVERY, scope, at({ deadlines: days }));
        const lines = page.sections.week.deadlines.map((l) => [l.label, l.days]);
        show(`C3 deadlines ${days} lines`, lines);
        show(`C3 deadlines ${days} hidden.command`, page.hidden.command);
    }
});

it('C4 Calls', () => {
    const month = new Date(NOW + 62 * DAY).toLocaleString('en', { month: 'short' });
    const venue = { id: 'conf', name: 'Conf', deadlineMonth: month } as Venue;
    const snap = withVenues(snapshotOf([]), [venue]);
    for (const months of [1, 3, null]) {
        const page = focusPage(snap, CONFIG, NOW, EVERY, scope, at({ calls: months }));
        const lines = page.sections.week.deadlines.map((l) => [l.label, l.months]);
        show(`C4 calls ${String(months)} lines`, lines);
        show(`C4 calls ${String(months)} hidden.command`, page.hidden.command);
    }
});

const TASKS = snapshotOf([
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

it('C5 Overdue tasks', () => {
    for (const overdue of [null, 7]) {
        const page = focusPage(TASKS, CONFIG, NOW, EVERY, scope, at({ overdue }));
        show(`C5 overdue ${String(overdue)} tasks`, page.sections.week.tasks.map((l) => [l.label, l.days]));
        show(`C5 overdue ${String(overdue)} snoozed`, page.sections.week.snoozed.map((l) => l.label));
        show(`C5 overdue ${String(overdue)} hidden.tasks`, page.hidden.tasks);
    }
});

it('C6 Tasks ahead', () => {
    for (const ahead of [14, null]) {
        const page = focusPage(TASKS, CONFIG, NOW, EVERY, scope, at({ ahead }));
        show(`C6 ahead ${String(ahead)} tasks`, page.sections.week.tasks.map((l) => [l.label, l.days]));
        show(`C6 ahead ${String(ahead)} hidden.tasks`, page.hidden.tasks);
    }
});

it('C7 save and read, the awaiting tab', () => {
    const filter = { ...EVERY, excluded: { tier: ['software'] } };
    const saved = withWindows(withFocusFilter({ closed: ['tasks'] }, filter), at({ deadlines: 30 }));
    const read = JSON.parse(JSON.stringify(saved)) as unknown;
    show('C7 saved', saved);
    show('C7 read picks', focusFilter(read));
    show('C7 read windows', focusWindows(read));
    const tab = awaitingTab('review', 'BSPC', 'x', focusFilter(read));
    show('C7 awaiting', tab);
    show('C7 awaiting read back', awaitingTabOf(JSON.parse(JSON.stringify(tab))));
});

it('C8 Clear all', () => {
    const state = withWindow(START_WINDOWS, 'deadlines', '30');
    const set = withWindows(
        withFocusFilter({ closed: ['tasks'] }, { ...EVERY, mine: true, excluded: { tier: ['software'] } }),
        state
    );
    show('C8 before', [focusFilter(set), buttons(focusWindows(set))]);
    show('C8 Clear all drawn before', tabSet(focusFilter(set), focusWindows(set), true, ['tier']));
    const cleared = clearedTab(set);
    show('C8 after', cleared);
    show('C8 after buttons', buttons(focusWindows(cleared)));
    show('C8 Clear all drawn after', tabSet(focusFilter(cleared), focusWindows(cleared), true, ['tier']));
});

it('C9 the filter', () => {
    const followup = (key: string) => [{ key, do: key, after: iso(-1), done: false }];
    const snap = snapshotOf([
        lead('r', { tier: 'research', deadline: iso(5), followups: followup('r-task') }),
        lead('s', { tier: 'software', deadline: iso(6), followups: followup('s-task') }),
        lead('a', { tier: 'applied', deadline: iso(7), followups: followup('a-task') })
    ]);
    const cases: [string, FocusFilter][] = [
        ['including research', { ...EVERY, filters: { tier: ['research'] } }],
        ['excluding software', { ...EVERY, excluded: { tier: ['software'] } }]
    ];
    for (const [name, filter] of cases) {
        const page = focusPage(snap, CONFIG, NOW, filter, scope);
        show(`C9 ${name}, kept projects`, Object.keys(page.snapshot.entities.projects));
        show(`C9 ${name}, deadlines`, page.sections.week.deadlines.map((l) => l.label));
        show(`C9 ${name}, tasks`, page.sections.week.tasks.map((l) => l.label));
        show(`C9 ${name}, lanes`, Object.fromEntries(Object.entries(page.sections.lanes).map(([k, v]) => [k, v.map((i) => i.id)])));
        show(`C9 ${name}, hidden`, page.hidden);
    }
    const groups = focusGroups(snap, { ...EVERY, excluded: { tier: ['software'] } }, scope);
    show('C9 the line buttons', groups.map(groupWords));
});

/** A git state with the lists given, every other field empty. */
function git(over: Partial<GitState>): GitState {
    const lists = {
        staged: [] as GitEntry[],
        unstaged: [] as GitEntry[],
        untracked: [] as GitEntry[],
        conflicted: [] as GitEntry[],
        ...over
    };
    return {
        branch: 'main',
        ahead: 0,
        behind: 0,
        upstream: true,
        detached: false,
        held: {
            staged: lists.staged.length,
            changes: lists.unstaged.length,
            untracked: lists.untracked.length,
            merge: lists.conflicted.length
        },
        untrackedByFolder: [],
        sequence: { kind: 'none' } as never,
        mergeMessage: '',
        remotes: ['origin'],
        stashes: [],
        tags: [],
        log: [],
        branches: [],
        top: '',
        inWorkspace: true,
        worktrees: [],
        worktreesDir: '',
        ignoresWorktrees: false,
        present: true,
        repository: true,
        error: null,
        ...lists,
        ...over
    } as GitState;
}

const entry = (path: string, status = 'M'): GitEntry => ({ path, status, added: 1, deleted: 0 });

type World = {
    git: Record<string, GitState>;
    mirrors: Record<string, GitState>;
    sessions: unknown[];
    events: CalendarEvent[];
    threads: unknown[];
};

/** The client a registration's attention hook reads, over stub stores holding `world`. */
function clientOf(world: World, rows: DepositRow[]) {
    const entities = {
        mirrors: () => world.mirrors,
        sessions: () => ({ workspaces: [{ areas: [{ sessions: world.sessions }] }] }),
        portfolio: () => null
    };
    const calendar = { left: () => leftToday(world.events, new Date(NOW)) };
    const inbox = {
        actionable: () => world.threads.length,
        split: () => ({ replies: world.threads, actions: [], unsorted: [] })
    };
    const selectors = {
        configMap: () => CONFIG,
        catalog: () => undefined,
        vocabOf: () => CONFIG,
        registryKey: () => '',
        collectionsOfKey: () => [],
        repositories: () =>
            Object.keys(world.git).map((root) => ({ shown: root, top: world.git[root].top || root })),
        gitFor: (root: string) => world.git[root] ?? null
    };
    const railBadges = createRailBadges(
        entities as never,
        {} as never,
        {} as never,
        calendar as never,
        inbox as never,
        {} as never,
        { total: () => 0 } as never,
        selectors as never,
        { refused: () => [] } as never,
        { findings: () => [] } as never
    );
    return { railBadges, deposit: { rows: () => ({ value: rows, error: '', loading: false }) } };
}

const VIEWS = [
    inboxView,
    linkedinView,
    venuesView,
    repositoriesView,
    depositsView,
    sessionsView,
    calendarView
];
const registry = { viewFor: (id: string) => VIEWS.find((one) => one.id === id) };

/** What Needs attention draws from the views' hooks, folds open or closed. */
function drawn(world: World, rows: DepositRow[], snapshot: Snapshot, open: boolean) {
    const client = clientOf(world, rows) as never;
    const scope = { snapshot, now: NOW };
    const before = attentionRun(BEFORE, registry, client, scope, () => open);
    const after = attentionRun(AFTER, registry, client, scope, () => open);
    const row = (one: { id: string; label: string; tail?: string; fold?: boolean; under?: boolean }) =>
        [one.id, one.label, one.tail ?? '', one.fold ?? null, one.under === true];
    return {
        before: before.rows.map(row),
        after: after.rows.map(row),
        presses: [...before.presses, ...after.presses]
    };
}

const session = (id: string, title: string, over: Record<string, unknown>) => ({
    id,
    title,
    live: true,
    hook: { event: 'notification' },
    hidden: false,
    ...over
});

const event = (id: string, title: string, start: string, end: string, allDay = false): CalendarEvent => ({
    id,
    account: 'a',
    calendar: 'c',
    title,
    start,
    end,
    allDay
});

const ROW: DepositRow = {
    id: 'linfoot-estimator',
    hub: '',
    title: '',
    short: 'linfoot-estimator',
    repo: '',
    status: '',
    mirror: '/m/linfoot',
    made: true,
    remote: true,
    github: true,
    code: ''
};

const local = (hours: number): string => new Date(NOW + hours * 3_600_000).toISOString();

it('C11 the hooks over a busy page', () => {
    const world: World = {
        git: {
            '/w/oculus': git({
                top: '/w/oculus',
                ahead: 2,
                staged: [entry('a.ts')],
                unstaged: [entry('a.ts'), entry('b.ts')],
                untracked: [entry('c.ts', '?')]
            }),
            '/w/hub': git({ top: '/w/hub', ahead: 1 }),
            '/m/linfoot': git({ top: '/m/linfoot', ahead: 5 })
        },
        mirrors: { '/m/linfoot': git({ top: '/m/linfoot', ahead: 1 }) },
        sessions: [
            session('s1', 'Fix deposits', {}),
            session('s2', 'Hidden one', { hidden: true })
        ],
        events: [
            event('e1', 'Group meeting', local(2), local(3)),
            event('e2', 'Ended call', local(-3), local(-2)),
            event('e3', 'Conference', new Date(NOW).toISOString().slice(0, 10), '', true)
        ],
        threads: []
    };
    const out = drawn(world, [ROW], snapshotOf([]), false);
    show('C11 before rows', out.before);
    show('C11 after rows, folds closed', out.after);
    show('C11 after rows, folds open', drawn(world, [ROW], snapshotOf([]), true).after);
    show('C11 presses', out.presses);
});

it('C12 a quiet page', () => {
    const world: World = {
        git: { '/w/oculus': git({ top: '/w/oculus' }) },
        mirrors: { '/m/linfoot': git({ top: '/m/linfoot' }) },
        sessions: [session('s1', 'Idle', { hook: { event: 'stop' } })],
        events: [],
        threads: []
    };
    show('C12 rows', drawn(world, [ROW], snapshotOf([]), true));
});

it('C13 the inbox, LinkedIn and venue lines', () => {
    const projects = ['a', 'b', 'c', 'd', 's'].map((id) =>
        lead(id, { stage: 'in-prep', venueId: 'bspc', tier: id === 's' ? 'software' : 'research' })
    );
    const base = withVenues(snapshotOf(projects), [{ id: 'bspc', name: 'BSPC' } as Venue]);
    const snap: Snapshot = {
        ...base,
        entities: {
            ...base.entities,
            feeds: { ...base.entities.feeds, linkedin: { lastPost: iso(-40) } as never }
        }
    };
    const threads = [
        { id: 't1', sender: 'Ann <ann@x.org>', subject: 'Review', received: local(-5) },
        { id: 't2', sender: 'bob@x.org', subject: 'Grant', received: local(-30) },
        { id: 't3', sender: '', subject: 'Plain', received: local(-1) }
    ];
    const world: World = { git: {}, mirrors: {}, sessions: [], events: [], threads };
    show('C13 whole, folds closed', drawn(world, [], snap, false));
    show('C13 whole, folds open', drawn(world, [], snap, true).before);
    const kept = focusPage(snap, CONFIG, NOW, { ...EVERY, excluded: { tier: ['software'] } }, scope).snapshot;
    show('C13 over the kept records', drawn(world, [], kept, false).before);
});

it('C14 the order of Needs attention', () => {
    show('C14 BEFORE then the two rows then AFTER', [BEFORE, 'behind, unplaced', AFTER]);
});

it('C15 usage buttons', () => {
    const window = (name: string, usedPercent: number, extra: Record<string, unknown> = {}) => ({
        name,
        usedPercent,
        resetsAt: 1,
        windowMinutes: 300,
        observedAt: 'x',
        ...extra
    });
    const university = {
        tool: 'claude',
        label: 'University',
        windows: [
            window('weekly_model', 50, { model: 'opus' }),
            window('seven_day', 82.4),
            window('five_hour', 33.6)
        ]
    };
    const personal = {
        tool: 'claude',
        label: 'Personal',
        windows: [window('five_hour', 10), window('seven_day', 40)]
    };
    const codex = {
        tool: 'codex',
        label: 'Codex',
        windows: [window('primary', 12), window('secondary', 3)]
    };
    const none = {
        tool: 'claude',
        label: 'Empty',
        windows: [window('five_hour', 0, { observedAt: '', resetsAt: 0 })]
    };
    show('C15 one account', usageButtons([university] as never));
    show('C15 two accounts', usageButtons([university, personal] as never));
    show('C15 codex', usageButtons([codex] as never));
    show('C15 no window read', usageButtons([none] as never));
});

it('C16 a branch with no upstream', () => {
    const world: World = {
        git: { '/w/new': git({ top: '/w/new', branch: 'feature', ahead: 2, upstream: false }) },
        mirrors: {},
        sessions: [],
        events: [],
        threads: []
    };
    show('C16 rows', drawn(world, [], snapshotOf([]), false).after);
});
```

The first-run program, `.agents/scratch/first.cases.ts`:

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

The config, `.agents/scratch/cases.config.ts`, both runs:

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
| 1. The filter line (FilterBar under the header, picks rule, FocusFilter.svelte and its keys removed, awaiting board carries the picks, older tab read as new) | DONE | C1, C2, C7, C9 built run; `ls src/lib/views/boards/focus` prints no `FocusFilter.svelte` |
| 2. The five windows (single-choice buttons, START_WINDOWS, kept apart from the picks, ticker and tasks read them, counted only off start, Clear all) | DONE | C1, C3 to C8 built run |
| 3. The settings removed, sentences made true | DONE | C10 built run |
| 4. The attention hook, seven registrations, fixed order as ruled, `attention()` removed | DONE | C11 to C14 built run; `grep -n "export function attention" src/lib/state/feeds/feeds.ts` prints nothing |
| 5. The usage buttons | DONE | C15 built run |
| 6. Head comments, catalog sentences, option help made true; HELP.md sentences named | DONE | the sections below |
| 7. No file over its limit, folder limits kept | DONE | `wc -l`: `focus.ts` 823, `filter.ts` 785, `ticker.ts` 751, `rail-badges.svelte.ts` 746, `model-sessions.ts` 868 (limit 880); `Deposits.svelte` 514, `SessionList.svelte` 512 (limit 520); `ls src/lib/views/boards/focus | wc -l` 10, `ls src/lib/state/boards/focus | wc -l` 3 |
| `npm run diagrams` | DONE, exit 0 | changes 8 files, listed under Files |
| `npx prettier --check` over the changed files | DONE | `All matched files use Prettier code style!` |
| `npx eslint` over the changed code files | DONE | prints nothing, `eslint exit 0` |
| ASCII gate of spec.md over the changed files | DONE | prints nothing, `ascii exit 0` |
| `npm run check` | DONE | `COMPLETED 4809 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS` |
| `sh utils/unused-exports.sh` against the base's list | DONE, no new line | `diff` prints one change only, `< src/lib/state/boards/board/filter-menu.ts: facetHeading, valueLabel` / `> src/lib/state/boards/board/filter-menu.ts: valueLabel` (`facetHeading` is now used by the Focus line) |
| The brief's test files and the existing tests importing a changed file | DONE | see "The test runs" below |
| Runs of the last round | 2 | see "The test runs" below |
| Whole-suite commands | 0 | no `npm run test:quick`, `npm test` or `npx vitest run` with no file named was run |

### The test runs

The test files of the round: the brief's list, plus the existing tests that import a changed file, found by `grep -rlE` of each changed module's path under `tests/`: `tests/checks/source/html-sites.test.ts`, `tests/server/desktop/app-theme-start.test.ts`, `tests/server/git/deposit/compare/checks.test.ts`, `tests/state/workbench/layout/saved/layout-unread.test.ts` (`data/helpers/guards`), `tests/data/sources/collections.test.ts` (`config/sections/focus`, `ticker`), `tests/state/boards/board/board-rules.test.ts`, `tests/data/shapes/catalog-files/vocab.test.ts` (`state/boards/focus.ts`), `tests/state/boards/board/board-new-project.test.ts` (`focus.ts`, `focus/filter`), `tests/views/boards/focus/rows.test.ts` (`ticker`), `tests/state/system/deposit-route.test.ts` (`deposit.svelte`), `tests/state/workbench/navigation/registry-glyphs.test.ts`, `tests/views/system/workbench/app-badges.test.ts` (`registry`), `tests/state/workbench/count-row.test.ts` (`rail-badges.svelte`). `tests/shell/rail/rail-fixture.ts` also imports `registry.ts`; no test file imports it (`grep -rl "rail-fixture" tests` prints nothing).

Run 1, all 28 files, `nice -n 10 npx vitest run <the files> --maxWorkers 4`:

```
 Test Files  10 failed | 18 passed (28)
      Tests  18 failed | 509 passed | 9 skipped (536)
```

One failure was an assertion, in a file the step changed: `comment-width.test.ts` found `src/lib/state/boards/focus/tab.ts:97`, a comment of 102 columns, now rewritten to fit. The other 17 were `Error: Test timed out in 5000ms.` in `glyph-config`, `augments`, `cycles`, `order` (7), `catalog-file-keys`, `keys`, `boundaries` (2), `size` (2) and `deposit/compare/checks`, with the machine's load average at 15.49 (`uptime` printed `load averages: 10.11 15.49 17.75`).

Run 2, the 10 files with a failure, at 2 workers and with the per-test timeout raised for the load, `nice -n 10 npx vitest run tests/checks/config/glyph-config.test.ts tests/checks/imports/ tests/checks/source/catalog-file-keys.test.ts tests/checks/source/comment-width.test.ts tests/checks/source/keys.test.ts tests/checks/tree/boundaries.test.ts tests/checks/tree/size.test.ts tests/server/git/deposit/compare/checks.test.ts --maxWorkers 2 --testTimeout 180000`:

```
 Test Files  10 passed (10)
      Tests  80 passed (80)
```

`--testTimeout 180000` is a command-line flag for that run only; no config or test file was changed. The 18 files that passed in run 1 were not run again; the change between the runs is the one comment line of `tab.ts:97`. After it, prettier, eslint, the ASCII gate, `npm run check` and the unused-exports comparison were run again over every changed file, with the outputs quoted in the table. The landing's `npm run test:quick` runs these files at the default timeout.

## Files

`diff -rq ../O231-base .` (src, tests, config; `docs` from `git diff --numstat`), with base and built line counts from `wc -l`:

| File | Base | Built |
| --- | --- | --- |
| config/defaults/behavior.yml | 1049 | 1044 |
| config/options/behavior.yml | 2205 | 2190 |
| config/text/views/boards/deposits.yml | 94 | 98 |
| config/text/views/boards/focus.yml | 149 | 146 |
| config/text/views/feeds/inbox.yml | 58 | 60 |
| config/text/views/feeds/linkedin.yml | 38 | 41 |
| config/text/views/personal/calendar.yml | 48 | 54 |
| config/text/views/sessions/session-list.yml | 76 | 81 |
| config/text/views/sources/repositories.yml | 369 | 381 |
| config/text/views/sources/venues.yml | 87 | 90 |
| config/text/views/system/machine/usage.yml | 54 | 60 |
| config/text/views/system/workbench.yml | 322 | 322 |
| src/lib/data/helpers/guards.ts | 107 | 107 |
| src/lib/data/sources/config/sections/focus.ts | 158 | 158 |
| src/lib/state/boards/focus.ts | 875 | 823 |
| src/lib/state/boards/focus/filter.ts | 729 | 785 |
| src/lib/state/boards/focus/tab.ts (new) | 0 | 292 |
| src/lib/state/boards/ticker.ts | 738 | 751 |
| src/lib/state/feeds/feeds.ts | 150 | 96 |
| src/lib/state/life/calendar.svelte.ts | 91 | 96 |
| src/lib/state/life/calendar.ts | 255 | 266 |
| src/lib/state/shared/lists/lists.ts | 9 | 9 |
| src/lib/state/system/deposit.svelte.ts | 536 | 556 |
| src/lib/state/workbench/navigation/registry.ts | 331 | 382 |
| src/lib/state/workbench/rail-badges/rail-badges.svelte.ts | 440 | 746 |
| src/lib/views/boards/deposits/Deposits.svelte | 511 | 514 |
| src/lib/views/boards/focus/CommandCenter.svelte | 338 | 282 |
| src/lib/views/boards/focus/CommandCenterView.svelte | 288 | 322 |
| src/lib/views/boards/focus/Focus.svelte | 475 | 473 |
| src/lib/views/boards/focus/FocusBar.svelte (new) | 0 | 73 |
| src/lib/views/boards/focus/FocusFilter.svelte (deleted) | 322 | 0 |
| src/lib/views/boards/focus/Tasks.svelte | 230 | 232 |
| src/lib/views/boards/focus/command-lines.ts (new) | 0 | 133 |
| src/lib/views/feeds/inbox/Inbox.svelte | 316 | 318 |
| src/lib/views/feeds/linkedin/Linkedin.svelte | 359 | 361 |
| src/lib/views/personal/calendar/Calendar.svelte | 425 | 426 |
| src/lib/views/sessions/session-list/SessionList.svelte | 511 | 512 |
| src/lib/views/shared/forms/bar/FilterBar.svelte | 238 | 278 |
| src/lib/data/model/model-sessions.ts | 861 | 868 |
| src/lib/server/core/git/state.ts | 493 | 507 |
| src/lib/state/boards/board/state.ts | 426 | 446 |
| src/lib/state/boards/collection/bar.ts | 625 | 620 |
| tests/fixtures/sessions-fixture.ts | 171 | 172 |
| src/lib/views/shared/forms/bar/PickMenu.svelte | 452 | 467 |
| src/lib/views/sources/repositories/Repositories.svelte | 451 | 453 |
| src/lib/views/sources/venues/Venues.svelte | 193 | 196 |
| tests/checks/tree/layer-rows.ts | 380 | 380 |
| tests/state/boards/board/board-new-project.test.ts | 349 | 349 |
| docs/diagrams/channels.dot, .svg; layer-state.dot, .svg; layer-views.dot, .svg; layers.dot, .svg | | `npm run diagrams` (+313/-311, +712/-700, +11/-11 each, +3/-3 each) |

Not changed, though on the write list: `src/lib/views/boards/projects/Projects.svelte` (it reads the awaiting tab through `awaitingTabOf` and `awaitingTake`, whose type follows `FocusFilter`; nothing in it names a field), `src/lib/state/boards/board/filter-menu.ts` (its `groupWords`, `facetHeading` and shapes serve the line as they are), and `tests/checks/source/keys.test.ts` (the three pinned lookups stand where they stood: `grep -n` prints `CommandCenter.svelte:95` `t(key)`, `:145` `t(one.category.label ??` and `ticker.ts:107` `lookup(glyphWord)`; the keys test passed in run 2).

Outside the write list: `src/lib/state/shared/lists/lists.ts`, a head comment of 9 lines that named "the Focus filter's checklists", which no longer exist; it now names the Focus filter line. `board-new-project.test.ts` changes only `EVERY` to `{ mine: false, filters: {}, excluded: {} }` and the two literals at `:313` and `:335` to `{ ...EVERY, excluded: { tier: ['software'] } }`; its assertions are unchanged.

## Judgment calls the brief left open

- Each group keeps a record by the boards' rule (`facetKeeps` of `state/boards/board/state.ts`) and keeps every record that does not carry its fact: Tier reads a project's tier only, so a collection entry is never hidden by Tier; Role, Pillar and Hub read the facts the old checklists read (`filter.ts:6-23`). The counts beside each value of a group's list are counted over the page's projects (`filter.ts:181`).
- Clear all is drawn while Mine only is off (only while Mine only is drawn, that is, while a person is marked as the user), while any drawn group holds a pick, or while any window is off its start (`tab.ts` `tabSet`). A pick in a group the line does not draw (a Hub pick once the workspace has one hub) does not draw Clear all; Clear all sets it back with the rest.
- "Mine only hides something" (the dot beside Mine only, `mineHides`) is read over the page with the windows applied, so it says what the reader sees.
- The fold of a line of Needs attention is kept in the tab's `opened` list under `attention:<view>:<line key>`, starting closed. The old fold key `emails` is not read (no code reads an older stored form), so a tab that had the emails fold open shows it closed once after the change.
- The section of the Settings page "Thresholds and horizons" keeps its name; it now holds the venue and LinkedIn thresholds only.
- A repository's changed files are counted from its `held` counts (each path counted once across staged, changes, untracked and merge, from the lists where present); a branch is "not published" by the Repositories view's own `canPublish` rule while it holds a commit no remote-tracking branch holds (`localCommits`, Repair round 1 item 3), and its line uses that view's words "Publish Branch" (C16).
- A repository press sets the Repositories tab's `root`, as `openCommit` does (`repositories.svelte.ts:857-870`). A repository the landing tab has closed, or that lies outside that tab's folder limit, is not shown there; the tab shows its first repository.
- The deposit line's words are the Repositories catalog's change words (`repositories.attention_changed`, `attention_unpushed`), so one phrase serves both views; the deposit name is `depositName` of `Deposits.svelte`'s own naming file. A press opens the Deposits view with `chosen` set to the deposit's id, which the view shows whatever its Show and bar keep (`Deposits.svelte:145-153`).
- The usage button carries the Usage view's glyph (`views.usage_glyph`) and the HPC button's `ToolButton` style; a Codex account's windows read "primary" and "secondary" (`usage.button_primary`, `button_secondary`). An account whose only window is the placeholder five-hour window the server writes before a read (`observedAt` empty, `resetsAt` 0) gives no button.
- The single-choice lists of the windows have no search box and draw no count or dot beside a choice; the picked choice is shown on the button.
- The items a gathered line folds open to are drawn without a glyph, under their line, as the threads under the emails line were.
- `remainingToday` of `calendar.ts` had no other reader (`grep -rn remainingToday src tests` printed nothing after the change) and is replaced by `leftToday`, which lists the events; the store's `remaining()` counts `left()`, so the Calendar badge is unchanged.

## Visible changes, before and after

Focus, under the header:
- Before: a Filter glyph in the header opening one list (Mine only, Role, Tier, Pillar, Hub as tick lists). After: the glyph and its list are gone; under the header the filter line, drawn by the boards' `FilterBar`: Mine only, then Role, Tier, Pillar and Hub with the boards' words and lists (Role while a person is marked as the user, Pillar while a pillar exists, Hub while the workspace has more than one hub). As built; the drawing is left to the look.
- After them, five window buttons, "Deadlines: 90 days", "Leads: 21 days", "Calls: 1 month", "Overdue tasks: any", "Tasks ahead: any", each with the brief's choices, one pick closing the list (C1). As built.
- At the line's end, Clear all, the boards' icon button "Clear all" (`board.filter_clear`), drawn while any pick differs from a new tab's start (C1, C8). As built.
- A section heading reads "N hidden" for what the line hides (C3, C5, C6, C9). As built.

Focus, Needs attention:
- Before: unread emails (folding open to the threads); LinkedIn; venue load; manifests behind their docs; projects no lane shows. After: the same lines, words, fold and order, then the new lines (C13, C14), as ruled.
- New: "oculus: 3 changed files, 2 commits not pushed"; with several, "2 repositories with work not pushed" folding open (C11). A press opens the Repositories view showing the repository.
- New: "linfoot-estimator: 1 commit not pushed"; with several, "2 deposits with work not pushed" folding open (C11). A press opens the Deposits view at that deposit.
- New: `Session "Fix deposits" waits for your answer`; with several, "3 sessions wait for your answer" folding open (C11). A press opens that session.
- New: "14:00 Group meeting", "All day: Conference"; with several, "3 events left today" folding open (C11). A press opens the Calendar.
- A view with nothing to hand draws no line (C12).

Focus, the heading row:
- Before: "[3 running, 2 pending]". After: one button per account with a window read, "University: 5h 34%, week 82%", then the HPC button (C15). The usage buttons carry the Usage view's glyph; whether that glyph matches the brief's "in the HPC button's style" is for the look.

Settings:
- Before: Deadline horizon, Leads horizon and Conference horizon under "Thresholds and horizons". After: not listed (C10).
- Before: the Behavior settings page's description read "the `focus:` settings (the Focus horizons, the Command Center's categories and sources, ...)". After: "the `focus:` settings (the Command Center's categories and sources, ...)" (`config/text/views/system/workbench.yml:15`). This is a visible change not among the brief's lines, made under item 3 (the sentence named the horizons); it is a finding by the brief's rule.

## Sentences of docs/HELP.md the change makes false

- `docs/HELP.md:104`: "The command center, at the top, lists the dates of the records while they lie within `deadline_horizon_days` of `focus:`, ...". The key is gone; the window is the Deadlines button of the filter line.
- `docs/HELP.md:105`: "Mine only, in the Filter list, keeps what names you ... A feed line stays whatever the filter." There is no Filter list; Mine only is the first button of the filter line. The venue-load line follows the filter, as it did before the step.
- `docs/HELP.md:112`: "It holds the projects the name counts under the Focus filter in force at the press." Still true (the awaiting board carries the picks).
- No sentence of `docs/HELP.md` names Needs attention's lines, the email fold or the HPC button (`grep -n "Needs attention\|emails\|HPC pill" docs/HELP.md` prints no Focus line), so the new lines and the usage buttons are not described there.

## What in the brief was wrong or impossible, with the evidence

- The order of Needs attention (item 4, C14, the decision "The views' lines follow the view catalogue's order"): wrong, ruled in O231-cases.md, carried above.
- `src/lib/views/shared/forms/bar/filter-menu.ts` does not exist; the file is `src/lib/state/boards/board/filter-menu.ts` (ruled).
- The Calendar line needs the events listed, not counted (`remainingToday`), and the Deposits line needs the deposit rows: `src/lib/state/life/calendar.ts`, `calendar.svelte.ts` and `src/lib/state/system/deposit.svelte.ts` were added to the paths by the ruling. `deposit.svelte.ts` holds the rows the Deposits hook on Focus reads through `BadgeClient.deposit`, and asks for them again when the mirror folders change (Repair round 1 item 4).
- `config/text/views/system/workbench.yml:15` is on the write list, and the sentence it holds is drawn on the Settings page, which "What changes on screen" does not list (above).

## Repair round 1

Every item of `.scratch/migration/agents/briefs/O231-round-1.md` is built. Nothing of the round is left undone.

The runs below come from a case-run program, `.agents/scratch/round1.cases.ts`, run with the same `.agents/scratch/cases.config.ts` as the cases above, on the tree as handed back but for the calendar's use of format.ts's `clock` (item 7), which none of these cases reads and which has its own case run below. It asserts nothing. Its git cases write only into the scratch folders the test fixtures make and sweep. The folder is removed (`ls .agents` prints `plan.yaml`). Command: `nice -n 10 npx vitest run --config .agents/scratch/cases.config.ts --maxWorkers 1 --silent=false --reporter=verbose`. Output as printed (the test-name and timing lines left out):

```
item 1 two cleared tabs share their windows: false
item 1 two cleared tabs share their picks: false
item 1 two startWindows() share an object: false
item 1 after writing into one cleared tab, a new tab reads: [{"mine":true,"filters":{},"excluded":{}},{"deadlines":90,"leads":21,"calls":1,"overdue":null,"ahead":null}]
item 1 and Clear all is drawn for a new tab: false
item 1 and a later cleared tab: {"picks":{"mine":true,"filters":{},"excluded":{}},"windows":{"deadlines":90,"leads":21,"calls":1,"overdue":null,"ahead":null}}
item 2 Tasks ahead null, tasks: []
item 2 Tasks ahead null, mineHides: true
item 2 Tasks ahead 14, tasks: []
item 2 Tasks ahead 14, mineHides: false
item 3 just made from main: upstream, remotes, localCommits: [false,["origin"],0]
item 3 just made from main: lines: []
item 3 two commits later: upstream, localCommits, ahead: [false,2,0]
item 3 two commits later: lines: ["oculus-round1-rLWZJg: Publish Branch"]
item 3 back on main: upstream, remotes, localCommits: [true,[],0]
item 3 back on main: lines: []
item 3 fixture state with no upstream and localCommits 0: lines: []
item 6 an awaiting tab saved before the step reads as: {"id":"review:BSPC","row":"review","name":"BSPC","label":"x","picks":{"mine":true,"filters":{},"excluded":{}}}
item 6 an old Focus tab after Clear all: {"closed":["tasks"],"filter":{"mine":false},"picks":{"mine":true,"filters":{},"excluded":{}},"windows":{"deadlines":90,"leads":21,"calls":1,"overdue":null,"ahead":null}}
item 6 exclude A of a record of [A, B] keeps: false
item 6 include A of a record of [A, B] keeps: true
item 6 include A of a record of none keeps: false
item 6 exclude A of a record of none keeps: true
item 6 Pillar excluding A keeps: ["t"]
item 6 Tier including research keeps: ["r"]
 Test Files  1 passed (1)
      Tests  4 passed (4)
```

### Item 1, no shared object in a saved state: done

- `tab.ts:91-94`: the start picks are built per call (`startFilter()`); no picks object is kept at file scope.
- `tab.ts:148-163`: `START_WINDOWS` is `Object.freeze`d and no longer exported. It is read only to compare with (`focusWindows`, `countedWindows`, `tabSet`). `startWindows()` hands every writer a copy.
- `clearedTab` (`tab.ts:291`) writes `startFilter()` and `startWindows()`. `focusPage`'s default parameter is `windows: FocusWindows = startWindows()` (`filter.ts`).
- Run: two cleared tabs share neither their `windows` nor their `picks` object. After a write into one cleared tab's `windows.deadlines` and `picks.mine`, a new tab still reads 90 days and Mine only on, Clear all is not drawn, and a later cleared tab is at the start.

### Item 2, Mine only over the windows in force: done

`focusPage` (`filter.ts:713-716`) now builds the page the windows in force draw (`shown`): the whole page when every window is at its start, and otherwise the whole page with its ticker read under the windows in force. `mineWouldHide` reads `shown`. The page with no pick that hides anything returns `shown` and counts its hidden rows against `whole`. The comments that name the rule are rewritten: the head comment `filter.ts:17-19`, the `mineHides` field, the `mineWouldHide` doc comment (whole paragraph rewrapped) and `focusPage`'s doc comment.

Run: a project of the user's carries a subtask naming someone else, dated 20 days ahead. With Tasks ahead at "any", Mine only hides that line, so `mineHides` is true and the tasks section is empty under Mine only. With Tasks ahead at 14 days, the window already hides it, so `mineHides` is false: Mine only is drawn disabled and applies nothing. The report's judgment call ("read over the page with the windows applied") now matches the code as built, and is unchanged.

### Item 3, Publish Branch only for a commit no remote holds: done

- `src/lib/data/model/model-sessions.ts`: `GitState` gains `localCommits: number`, documented on the field. It counts the commits of a branch that tracks nothing which no remote-tracking branch holds.
- `src/lib/server/core/git/state.ts`: the state read fills it in the same pass as the rest of the state:
  ```ts
  found.remotes = found.upstream || found.detached ? [] : await remotes(git);
  found.localCommits = found.remotes.length > 0 ? await localCommits(git) : 0;
  ...
  async function localCommits(git: Git): Promise<number> {
      const done = await git(['rev-list', '--count', 'HEAD', '--not', '--remotes']);
      return done.ok ? whole(done.text.trim()) : 0;
  }
  ```
  So it is one git process per state read, only for a checked-out branch with no upstream in a repository with a remote, which is exactly where Publish Branch is offered. A render reads the field and starts no git process. `empty()` sets it to 0. The head comment and the comment over the remotes read are rewritten to name it.
- `rail-badges.svelte.ts:126`: `unpublished: canPublish(state) && state.localCommits > 0`. The `GitWork` doc comment names the rule.
- `tests/fixtures/sessions-fixture.ts:156`: the fixture's full `GitState` literal gains `localCommits: 0`, a type follow.
- Run, on a real clone of a bare remote:
  - A branch just made with `git switch -c` from the pushed `main` reads `upstream false, remotes ["origin"], localCommits 0` and gives no line.
  - After two commits it reads `localCommits 2` and gives "<folder>: Publish Branch".
  - Back on the tracking `main`, it reads `localCommits 0` and gives no line.
- C16 holds on the built tree through the "two commits later" run. The C16 line of the built run above came from a stub state with no `localCommits` field, and that stub predates this item.

### Item 4, the deposit read of the command center: done

The rows are asked of `GET /api/deposit?list=1` once, on the first read by any reader. After that they are asked only on a write of the Deposits view or when the mirror folders change. A render of the command center never asks. The code:

- `src/lib/state/system/deposit.svelte.ts:353-356`: the hook's read goes through the query client, which fetches a key only when it holds no answer or the answer is marked:
  ```ts
  function rows(): Asked<DepositRow[] | null> {
      const enabled = inBrowser();
      return queries.read(LIST, listFetch, { enabled }).data ?? pending(null);
  }
  ```
- `src/lib/state/client/queries/queries.svelte.ts:9-10` sets `staleTime: Infinity`: "a store asks again only by its own rules, never drops a held answer". `:205-214`: `read` schedules a fetch only when `wants(state)`, which is a key never asked or marked.
- `deposit.svelte.ts:315-331` is the one new rule that asks again. A `mirrors` message whose mirror folders differ from the last message's (a mirror made or removed) marks the list. A message that only moves a mirror's git state does not:
  ```ts
  function followMirrors(named: string[]): void {
      const folders = [...named].sort().join('\n');
      if (mirrorFolders !== null && folders !== mirrorFolders) queries.mark(LIST, 'again');
      mirrorFolders = folders;
  }
  ```
  The counts on a deposit line come from `entities.mirrors()` directly (`depositLines`), so they follow every `mirrors` message with no new request.
- `Deposits.svelte:20`, the hook, reads `client.deposit.rows().value`.
- The head comment of `deposit.svelte.ts:7-18` names the rule and is rewrapped whole.

### Item 5, the two comments: done

- `FilterBar.svelte`: "their line is drawn as it was" is replaced by "The project boards, the collection views and the Map give no single choices and no end: their line is the search, the toggles, Mine only, the group buttons and More." The first paragraph also names the Focus view among the callers and is rewrapped whole.
- `deposit.svelte.ts`: the edited paragraph (`:7-18`) is rewrapped whole at 100 columns. `awk 'length($0)>100'` over the round's files prints nothing, and `comment-width.test.ts` passes (below).

### Item 6, the report entries, each with its before and after: done

**The saved keys.**

| Saved record | Before | After |
| --- | --- | --- |
| Focus tab state | `filter: { mine, roles, tiers, pillars, hubs }`; the emails fold as `emails` in `opened` | `picks: { mine, filters, excluded }`; `windows: { deadlines, leads, calls, overdue, ahead }`; a Needs attention fold as `attention:<view>:<line>` in `opened` |
| Awaiting board tab state | `{ row, name, label, filter }` | `{ row, name, label, picks }` |

- An awaiting tab saved before the step reads with a new tab's picks, `{"mine":true,"filters":{},"excluded":{}}` (run above). A "BSPC" tab opened under Tier excluding software shows the software projects after a reload until it is opened again from Focus.
- A Focus tab saved before the step reads with a new tab's picks and windows. Its `filter` key stays in the saved state beside `picks`, and nothing reads it (run: an old tab after Clear all keeps `"filter":{"mine":false}`).
- The orchestrator's round brief rules that such saved states under `~/.oculus` are changed once at landing and the code carries no older form. So the dead `filter` key is the landing's to remove.

**The pillar and tier rule.** Each group now keeps a record by `facetKeeps`:

| Pick | Before | After |
| --- | --- | --- |
| Excluding pillar A, a record of pillars A and B | kept (base `pillarsKeep`: kept while one of its pillars is not unticked) | hidden (`facetKeeps(['A','B'], [], ['A'])` is false) |
| Including pillar A, a record of pillars A and B | no include existed | kept |
| Including pillar A, a record of no pillar | no include existed | hidden (`facetKeeps([], ['A'], [])` is false) |
| Excluding pillar A, a record of no pillar | kept | kept |
| Tier including research, a project with no tier | no include existed | hidden (run: `["r"]` of `r` research and `t` with no tier) |
| Tier excluding software | hidden only software | hidden only software |

A collection entry carries no tier, and Tier never hides one (`filter.ts` head comment).

**The glyph of each new kind of line, and of the usage buttons** (catalog key, then glyph name):

| Line | Key | Glyph |
| --- | --- | --- |
| Repositories line | `repositories.attention_glyph` | `repositories` |
| Deposits line | `deposits.attention_glyph` | `published` |
| Sessions line | `sessions.attention_glyph` | `waiting` |
| Calendar line | `calendar.attention_glyph` | `calendar` |
| The items a gathered line folds open to | none | none |
| Usage button | `views.usage_glyph` | `coin` |

Before, none of these lines or buttons existed. The inbox, LinkedIn and venue lines keep the glyphs they drew before (`inbox`, `linkedin`, `warn`), now under each view's catalog.

**`board-new-project.test.ts`.** The change is a type follow of `FocusFilter`, and its assertions are unchanged. `diff ../O231-base/tests/state/boards/board/board-new-project.test.ts tests/state/boards/board/board-new-project.test.ts`:

```
228c228
<     const EVERY: FocusFilter = { mine: false, roles: [], tiers: [], pillars: [], hubs: [] };
---
>     const EVERY: FocusFilter = { mine: false, filters: {}, excluded: {} };
313c313
<             filter: { ...EVERY, tiers: ['software'] },
---
>             filter: { ...EVERY, excluded: { tier: ['software'] } },
335c335
<         const filter = { ...EVERY, tiers: ['software'] };
---
>         const filter = { ...EVERY, excluded: { tier: ['software'] } };
```

There is no failing line on the unchanged tree to quote: the new literals do not type-check against the base's `FocusFilter`. The two venue cases exercise the new `excluded` field, which drives `keeps(rule, 'tier', ...)`. The passing run, `nice -n 10 npx vitest run tests/state/boards/board/board-new-project.test.ts --reporter=verbose`, prints 31 cases, all ok, among them:

```
 ok |unit| tests/state/boards/board/board-new-project.test.ts > the Awaiting box's board > the board of the name for 'the venue BSPC' takes exactly the projects it counts, each once 15ms
 ok |unit| tests/state/boards/board/board-new-project.test.ts > the Awaiting box's board > a venue name counts and holds only the projects the Focus filter keeps 4ms
 Test Files  1 passed (1)
      Tests  31 passed (31)
```

### Item 7, the parts the rules file asks for: done

**The history-word grep** over the comment lines and test titles the step added or changed (`git diff -U0` of every changed file, the three new files whole, lines starting with a comment mark or a test call), for `before|used to|no longer|still|always has been|always had|as before|previously|the step adds|after this package lands`, case ignored (`grep -iE`), 17 lines:

```
config/defaults/behavior.yml: +# oculus's shipped thresholds, horizons and behaviours: ... how long before a manifest counts as stale, ...
src/lib/state/boards/focus/filter.ts: +// of the page the windows in force draw, read before the rest of the picks, as a project board
src/lib/state/boards/focus/filter.ts: + * Whether Mine only would hide a row of the page the windows in force draw (`whole`), read before
src/lib/state/boards/focus/filter.ts: + * any other choice of the filter, as a project board reads its own before any filter: whether a
src/lib/state/life/calendar.ts: +// options the library is handed, and today's events still to come, which the view's badge counts
src/lib/state/system/deposit.svelte.ts: +    /** The mirror folders the last `mirrors` message named, sorted and joined; null before one. */
src/lib/state/workbench/rail-badges/rail-badges.svelte.ts: +     * in red; a press opens LinkedIn. Before the page holds the settings there is no cadence and no
src/lib/state/workbench/rail-badges/rail-badges.svelte.ts: +     * registry venue has its id. Before the page holds the settings there is no count and no line.
src/lib/views/boards/focus/CommandCenter.svelte: +    // and Venues' before the two rows, the Repositories', Deposits', Sessions' and Calendar's after
src/lib/views/boards/focus/CommandCenter.svelte: +     * before the board's own two rows and the run after them, each with what its rows open and
src/lib/views/boards/focus/CommandCenterView.svelte: +    // draws the views' lines handed before those two lines (`attentionRows`), then the two, then
src/lib/views/boards/focus/CommandCenterView.svelte: +        /** The views' lines of Needs attention before its two own lines, and those after them. */
src/lib/views/boards/focus/command-lines.ts: +// before the board's own rows of manifests behind their docs and of projects no lane shows
src/lib/views/boards/focus/command-lines.ts: +// (`BEFORE`), and the Repositories', Deposits', Sessions' and Calendar's lines after them
src/lib/views/boards/focus/command-lines.ts: +/** The views whose lines come before the board's own two rows, in their order. */
src/lib/views/shared/forms/bar/FilterBar.svelte: +    // do not fit beside the controls before them and after them go into More, last in, first out,
src/lib/views/shared/forms/bar/FilterBar.svelte: +     * end where they are drawn, each with a gap before the next; More is the opener only while it
```

(The first hit is shortened here with "..."; its full line is `config/defaults/behavior.yml:3`.) Each hit is judged as not history:
- "before a manifest counts as stale" is a threshold.
- The `filter.ts` hits are the order in which Mine only is read.
- "events still to come" is the time of day.
- "null before one", and "Before the page holds the settings", are the order at run time.
- The `CommandCenter`, `CommandCenterView` and `command-lines.ts` hits are places in the list.
- The `FilterBar` hits are places on the line.

None compares the code with an earlier state.

**The grep of each changed name**, `grep -rnE --exclude=local.yml "<name>" src tests config docs README.md` (diagrams left out):

- `FocusFilter\.svelte`: prints nothing.
- `FocusFilter`: the type, kept under its name in `tab.ts`, re-exported by `filter.ts`, and read by `Focus.svelte`, `FocusBar.svelte` and `board-new-project.test.ts:40,228`. Each reads the new shape.
- `emailsOpen`, `onemails` and `remainingToday`: print nothing.
- `deadline_horizon_days|leads_horizon_days|conf_horizon_months`: only `docs/HELP.md:104`, named under the HELP.md sentences above and not rewritten (spec.md's rule on the three pages).
- `AttentionItem|[^a-zA-Z.]attention\(`: prints nothing. `CommandCenter.svelte:44` imports `refresh` alone from `feeds.ts`.
- `filter` to `picks` (`tab\.filter|awaiting.*\.filter|focusFilter\(state\)\.filter`): one hit, `board-new-project.test.ts:326`, `row.filter ?? EVERY`. That is the test's own row field, handed to `awaitingTab` as its picks argument. The saved field is `picks` (`filter.ts` `AwaitingTab`).
- `START_FILTER|START_WINDOWS`: only `tab.ts`, where `START_WINDOWS` is frozen and read to compare with.
- `localCommits` (new): `state.ts:88,289,504`, `rail-badges.svelte.ts:107,126`, `model-sessions.ts:638` and `sessions-fixture.ts:156`.

**The grep before each new helper or type.** `grep -rn "function <name>\b\|const <name>\b" ../O231-base/src ../O231-base/tests` printed 0 lines for `gitWork`, `gathered`, `leftToday`, `startTime`, `usageButtons`, `startWindows`, `startFilter`, `followMirrors`, `localCommits` and `valueCounts`. For `countsOf` it printed 3 lines, and one of them, `collection/bar.ts:239` `countsOf<T>(records, rule)`, did what the Focus line's counts do. The step's own `countsOf` in `filter.ts` was a second copy of it. The rule now lives once, as `valueCounts` in `src/lib/state/boards/board/state.ts` beside `facetKeeps`. `collection/bar.ts` `countsOf` calls it with its rule's `values`, and `filter.ts` calls it directly. The key calls were grepped too:
- The hour and minute of `startTime`: the same grep for `clock` printed 30 lines, among them `src/lib/state/shared/words/format.ts:107` `export function clock(iso)`, the local hour and minute of a stamp and the empty text when it cannot be read, and a local `clock` inside `calendar.ts` `timeRange`. `startTime` and `timeRange` both read format.ts's `clock` now (`calendar.ts:20`, `:189`, `:265`), and `calendar.ts` holds no clock formatting of its own. A case run on the final tree (`.agents/scratch/clock.cases.ts`, removed, source below) prints:
  ```
  timed, same day: startTime "14:05", tooltip "T | 14:05 to 15:30 | C"
  timed, two days: startTime "23:00", tooltip "T | 2026-12-17 23:00 to 2026-12-18 01:15 | C"
  all day: startTime "", tooltip "T | All day | C"
  unreadable start: startTime "", tooltip "T | nonsense to 2026-12-17T15:30:00 | C"
  ```
- The changed-file count of `gitWork` (`held.staged +`): it found `repositoriesCount`, whose rule differs (it sums the held counts, so a file in two groups counts twice). The brief's rule counts each path once, so `gitWork` keeps its own count.
- The percentages of `usageButtons` (`usedPercent`): they are read nowhere else in `src/lib/state` or `src/lib/views` but `Usage.svelte`'s tone, so nothing was reused.

**The head and doc comments the step touched**, each re-read:
- Rewritten: `feeds.ts`, `registry.ts`, `rail-badges.svelte.ts` (head, `GitWork`, each new method), `CommandCenter.svelte`, `CommandCenterView.svelte`, `Focus.svelte`, `Tasks.svelte`, `FilterBar.svelte`, `PickMenu.svelte`, `lists.ts`, `calendar.ts`, `calendar.svelte.ts`, `deposit.svelte.ts`, `filter.ts` (head, `mineHides`, `mineWouldHide`, `focusPage`), `tab.ts` (new), `command-lines.ts` (new), `FocusBar.svelte` (new), `board/state.ts` (head, `valueCounts`), `server/core/git/state.ts` (head, the remotes read, `localCommits`), `model-sessions.ts` (`localCommits`), the seven registrations, `guards.ts:75-77`, `sections/focus.ts:1-11`, `layer-rows.ts:136-139` and `config/defaults/behavior.yml:3,105`.
- Still true: `ticker.ts` (head; the `ticker` doc comment names the windows), `focus.ts` (head), `collection/bar.ts` (head; `countsOf`'s doc comment now names `valueCounts`), `Deposits.svelte` (head), `Repositories.svelte`, `SessionList.svelte`, `Calendar.svelte`, `Inbox.svelte`, `Linkedin.svelte` and `Venues.svelte` (heads, each with its one sentence on the hook), and `sessions-fixture.ts` (`git`).
- The catalog sentences of `config/options/behavior.yml` and `config/text/views/system/workbench.yml:15` are rewritten. The `docs/HELP.md` sentences are named above.

**Each new or changed comment and catalog sentence read against spec.md** (plain, ASCII, no history, wrapped at 100, actual names): no departure was found on reading the files listed above. The checks that compute part of it pass: the ASCII gate, `comment-width.test.ts` and `catalog-file-keys.test.ts`.

### The checks of the round

The round's files are those listed under "Paths changed in the round" below. Every check here ran on the final tree, after the round's last change (`calendar.ts` reading format.ts's `clock`). `npm run diagrams` exited 0 and changed the same eight diagram files (`git diff --stat -- docs`: `8 files changed, 1068 insertions(+), 1047 deletions(-)`).

| Check | Output |
| --- | --- |
| `nice -n 10 npx prettier --check <the round's files>` | `All matched files use Prettier code style!` |
| `nice -n 10 npx eslint <the round's files>` | prints nothing, `eslint exit 0` |
| ASCII gate of spec.md over the round's files and this report | prints nothing, `ascii exit 0` |
| `awk 'length($0)>100'` over the round's files | prints nothing |
| `nice -n 10 npm run check` | `COMPLETED 4809 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS` |
| `sh utils/unused-exports.sh`, compared by `diff` with the base's list | the one change, `facetHeading` off the list (`< ...: facetHeading, valueLabel` / `> ...: valueLabel`); no line added |

**The test run** covered the brief's check files, `tests/checks/diagrams/diagrams.test.ts`, and the 27 existing test files, not tagged slow, that import a file the round changed. They were found by `grep -rlE` of each changed module's path under `tests/`, plus the importers of `context-fixture.ts`, `sessions-fixture.ts` and `terminal-fixture.ts`. No test file imports `calendar.ts` or `format.ts` (`grep -rlE "life/calendar|words/format" tests` prints only `tests/checks/tree/layer-rows.ts`, a list of paths). Command: `nice -n 10 npx vitest run <those files> --maxWorkers 4 --reporter=dot`, with `uptime` printing `load averages: 13.49 17.71 19.15`:

```
 Test Files  6 failed | 37 passed (43)
      Tests  15 failed | 569 passed | 9 skipped (593)
```

Every failure is a timeout: the output holds 10 `Error: Test timed out in 5000ms.` blocks, vitest printing one block for consecutive failures with the same error, and no other error (`grep -c "AssertionError\|expected \|TypeError\|ReferenceError"` prints `0`). The files were `diagrams`, `augments`, `cycles`, `order`, `catalog-file-keys` and `boundaries`.

**Each of those 6 files rerun alone**, `nice -n 10 npx vitest run <file> --testTimeout 60000 --reporter=dot`:

```
tests/checks/diagrams/diagrams.test.ts         Tests  47 passed (47)
tests/checks/imports/augments.test.ts          Tests  9 passed (9)
tests/checks/imports/cycles.test.ts            Tests  7 passed (7)
tests/checks/imports/order.test.ts             Tests  13 passed (13)
tests/checks/source/catalog-file-keys.test.ts  Tests  1 passed (1)
tests/checks/tree/boundaries.test.ts           Tests  11 passed (11)
```

Each printed `Test Files  1 passed (1)`.

**The 13 slow-tagged importers**, `nice -n 10 npx vitest run <them> --testTimeout 20000 --maxWorkers 2 --reporter=dot`, were `routes/git/credentials`, `routes/git/deposit`, `routes/hubs/hub-writes`, `routes/sessions/latex-approvals`, `terminal-actions`, `terminal-chat`, `website`, `server/git/folder`, `server/git/refs/cherry-pick`, `server/machine/runs/schedules/approval`, `watch`, `server/root/process/config-cache` and `server/root/watch/deck-folders`:

```
 Test Files  13 passed (13)
      Tests  202 passed (202)
```

No whole-suite command was run, and `npm run test:quick` was not run.

### Paths changed in the round

- `src/lib/state/boards/focus/tab.ts` (item 1)
- `src/lib/state/boards/focus/filter.ts` (items 1 and 2; `valueCounts`)
- `src/lib/data/model/model-sessions.ts`, `src/lib/server/core/git/state.ts`, `src/lib/state/workbench/rail-badges/rail-badges.svelte.ts` and `tests/fixtures/sessions-fixture.ts` (item 3)
- `src/lib/state/system/deposit.svelte.ts` (items 4 and 5)
- `src/lib/views/shared/forms/bar/FilterBar.svelte` (item 5)
- `src/lib/state/boards/board/state.ts`, `src/lib/state/boards/collection/bar.ts` and `src/lib/state/life/calendar.ts` (item 7: the shared `valueCounts`, and the calendar reading format.ts's `clock`)
- `docs/diagrams/*` (`npm run diagrams`)
- `.scratch/migration/agents/reviews/O231-report.md`

The paths outside the brief's write list, each needed by an item:
- `model-sessions.ts`, `server/core/git/state.ts` and `sessions-fixture.ts`: item 3, where the count is read with the state.
- `board/state.ts` and `collection/bar.ts`: one counting rule in place of two.

The round's case-run program, `.agents/scratch/round1.cases.ts` (removed):

```ts
// Case-run program of repair round 1, run on the built tree: prints what each item reads there. It
// asserts nothing; the git cases write only into the scratch folders the test fixtures make and
// sweep.
import type { GitState, Project, Snapshot } from '../../src/lib/data/model/index.ts';
import { hubVocabs } from '../../src/lib/data/index.ts';
import { readState } from '../../src/lib/server/core/git/state.ts';
import {
    awaitingTabOf,
    focusPage
} from '../../src/lib/state/boards/focus/filter.ts';
import {
    clearedTab,
    focusFilter,
    focusWindows,
    startWindows,
    tabSet,
    type FocusFilter
} from '../../src/lib/state/boards/focus/tab.ts';
import { facetKeeps } from '../../src/lib/state/boards/board/state.ts';
import { setCatalog } from '../../src/lib/state/shared/words/text.ts';
import { createRailBadges } from '../../src/lib/state/workbench/rail-badges/rail-badges.svelte.ts';
import { noCredentials } from '../../tests/fixtures/doubles.ts';
import { it } from '../../tests/fixtures/scratch.ts';
import { commitFile, git, isolateGit, remote } from '../../tests/server/git/refs/repo.ts';
import { scratchDir } from '../../tests/fixtures/scratch.ts';
import { TEXT } from '../../tests/server/text.ts';
import {
    CATALOG,
    CONFIG,
    MINE,
    SELF,
    project,
    snapshotOf
} from '../../tests/state/boards/board/board-fixture.ts';
import { git as gitState } from '../../tests/fixtures/sessions-fixture.ts';

setCatalog(CATALOG);
isolateGit();

const NOW = Date.parse('2026-10-27T12:00:00Z');
const DAY = 86_400_000;
const iso = (days: number): string => new Date(NOW + days * DAY).toISOString().slice(0, 10);
const LISTS = hubVocabs({ primary: null, folders: [], own: CONFIG }, null, []);
const scope = { self: MINE, hubs: [], wordsOf: () => CONFIG, lists: LISTS };
const EVERY: FocusFilter = { mine: false, filters: {}, excluded: {} };
const show = (name: string, value: unknown): void =>
    console.log(`${name}: ${JSON.stringify(value)}`);
const lead = (id: string, over: Partial<Project>): Project =>
    project(id, { tier: 'research', lead: [SELF], stage: 'exploring', ...over });

it('item 1: no shared object in a saved state', () => {
    const one = clearedTab({});
    const two = clearedTab({});
    show('item 1 two cleared tabs share their windows', one.windows === two.windows);
    show('item 1 two cleared tabs share their picks', one.picks === two.picks);
    show('item 1 two startWindows() share an object', startWindows() === startWindows());
    (one.windows as Record<string, unknown>).deadlines = 30;
    (one.picks as Record<string, unknown>).mine = false;
    show('item 1 after writing into one cleared tab, a new tab reads', [
        focusFilter({}),
        focusWindows({})
    ]);
    show('item 1 and Clear all is drawn for a new tab', tabSet(focusFilter({}), focusWindows({}), true, []));
    show('item 1 and a later cleared tab', clearedTab({}));
});

it('item 2: Mine only over the windows in force', () => {
    const snap: Snapshot = snapshotOf([
        lead('mine', {
            subtasks: [{ key: '1', do: 'theirs', deadline: iso(20), done: false, lead: ['other'] }]
        })
    ]);
    for (const ahead of [null, 14]) {
        const page = focusPage(snap, CONFIG, NOW, { ...EVERY, mine: true }, scope, {
            ...startWindows(),
            ahead
        });
        show(`item 2 Tasks ahead ${String(ahead)}, tasks`, page.sections.week.tasks.map((l) => l.label));
        show(`item 2 Tasks ahead ${String(ahead)}, mineHides`, page.mineHides);
    }
});

/** The Repositories lines over one repository's state. */
function lines(state: GitState): unknown {
    const selectors = {
        configMap: () => CONFIG,
        catalog: () => undefined,
        repositories: () => [{ shown: '/w/new', top: '/w/new' }],
        gitFor: () => state
    };
    const badges = createRailBadges(
        { mirrors: () => ({}) } as never,
        {} as never,
        {} as never,
        {} as never,
        {} as never,
        {} as never,
        { total: () => 0 } as never,
        selectors as never,
        { refused: () => [] } as never,
        { findings: () => [] } as never
    );
    return badges.repositoryLines().map((line) => line.label);
}

it('item 3: Publish Branch only for a commit no remote holds', async () => {
    const bare = remote({ 'a.txt': 'a\n' });
    const root = scratchDir('oculus-round1-');
    git(root, 'clone', '-q', bare, '.');
    git(root, 'config', 'user.email', 'nobody@example.invalid');
    git(root, 'config', 'user.name', 'Nobody');
    git(root, 'config', 'commit.gpgsign', 'false');
    git(root, 'switch', '-q', '-c', 'feature');
    const fresh = (await readState(noCredentials(), root, TEXT, 'trees')).state;
    show('item 3 just made from main: upstream, remotes, localCommits', [
        fresh.upstream,
        fresh.remotes,
        fresh.localCommits
    ]);
    show('item 3 just made from main: lines', lines(fresh));
    commitFile(root, 'b.txt', 'b\n', 'One');
    commitFile(root, 'c.txt', 'c\n', 'Two');
    const two = (await readState(noCredentials(), root, TEXT, 'trees')).state;
    show('item 3 two commits later: upstream, localCommits, ahead', [
        two.upstream,
        two.localCommits,
        two.ahead
    ]);
    show('item 3 two commits later: lines', lines(two));
    git(root, 'switch', '-q', 'main');
    const tracking = (await readState(noCredentials(), root, TEXT, 'trees')).state;
    show('item 3 back on main: upstream, remotes, localCommits', [
        tracking.upstream,
        tracking.remotes,
        tracking.localCommits
    ]);
    show('item 3 back on main: lines', lines(tracking));
    show('item 3 fixture state with no upstream and localCommits 0: lines', lines(
        gitState({ remotes: ['origin'], upstream: false, branch: 'feature' })
    ));
});

it('item 6: the saved keys and the pillar and tier rule', () => {
    const before = { row: 'review', name: 'BSPC', label: 'x', filter: { mine: false, roles: [], tiers: ['software'], pillars: [], hubs: [] } };
    show('item 6 an awaiting tab saved before the step reads as', awaitingTabOf(before));
    show('item 6 an old Focus tab after Clear all', clearedTab({ closed: ['tasks'], filter: { mine: false } }));
    show('item 6 exclude A of a record of [A, B] keeps', facetKeeps(['A', 'B'], [], ['A']));
    show('item 6 include A of a record of [A, B] keeps', facetKeeps(['A', 'B'], ['A'], []));
    show('item 6 include A of a record of none keeps', facetKeeps([], ['A'], []));
    show('item 6 exclude A of a record of none keeps', facetKeeps([], [], ['A']));
    const snap = snapshotOf([
        lead('r', { tier: 'research', pillarIds: ['A', 'B'] }),
        lead('t', { tier: undefined, pillarIds: [] })
    ]);
    const kept = (filter: FocusFilter): string[] =>
        Object.keys(focusPage(snap, CONFIG, NOW, filter, scope).snapshot.entities.projects);
    show('item 6 Pillar excluding A keeps', kept({ ...EVERY, excluded: { pillar: ['A'] } }));
    show('item 6 Tier including research keeps', kept({ ...EVERY, filters: { tier: ['research'] } }));
});
```

The calendar case-run program, `.agents/scratch/clock.cases.ts` (removed), run with the same config:

```ts
// Case-run program: the calendar's start time and tooltip time range as read from format.ts's clock.
// It asserts nothing.
import { it } from 'vitest';
import { eventTooltip, startTime } from '../../src/lib/state/life/calendar.ts';
import type { CalendarEvent } from '../../src/lib/data/model/index.ts';

const words = { allDay: 'All day', timeRange: '{0} to {1}', tentative: 'tentative' } as never;
const event = (start: string, end: string, allDay = false): CalendarEvent =>
    ({ title: 'T', start, end, allDay, calendar: 'C', status: 'confirmed' }) as CalendarEvent;

it('clock', () => {
    const cases: [string, CalendarEvent][] = [
        ['timed, same day', event('2026-12-17T14:05:00', '2026-12-17T15:30:00')],
        ['timed, two days', event('2026-12-17T23:00:00', '2026-12-18T01:15:00')],
        ['all day', event('2026-12-17', '2026-12-18', true)],
        ['unreadable start', event('nonsense', '2026-12-17T15:30:00')]
    ];
    for (const [name, one] of cases) {
        console.log(`${name}: startTime ${JSON.stringify(startTime(one))}, tooltip ${JSON.stringify(eventTooltip(one, words))}`);
    }
});
```
