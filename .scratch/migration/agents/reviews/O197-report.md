# O197 builder report

Not done: verify 1 has one red file in the round's run over the final tree. `env -u TMPDIR nice -n 10 npx vitest run --maxWorkers 4 --reporter=dot` over 57 files gave `Test Files  1 failed | 56 passed (57)`, `Tests  1 failed | 1097 passed | 9 skipped (1107)`. The red file is `tests/checks/source/history.test.ts`, 'no history in code > names no package id, date or session in any comment', first error line `Error: Test timed out in 5000ms.`. The step does not change that file, so by verify 8 it was not rerun. Its pattern (`FAMILIES`, `DATE`, `SESSIONS` of the test, copied into `grep -E`) over every line the step adds under `docs` and `config` and every comment line it adds under `src` and `tests` prints nothing (Round 1, ruling 4). Every other item of the brief and of the round is done.

One ruling of the round rests on a premise that is wrong, and the report says so in Round 1, ruling 6: the Mine only paragraph of `docs/HELP.md` (line 105) is in the Focus section and describes the Focus Filter list, which `src/lib/state/boards/focus/filter.ts` builds without `filterGroups` or `oneValueHeld`, so the rule of item 4 does not hold there. The rule is written into the Project boards section instead (`docs/HELP.md:127`), and line 105 is unchanged.

## Open items of the state file, verbatim

The section `## Open items (only what Axel must rule on; every report tells him these in plain words, decisions first, until he has ruled)` of `.scratch/migration/orchestrator-state.md` (line 175 in the worktree, read with `sed`) holds no item: the lines after the heading are empty up to "An entry leaves this list for the closed log the moment Axel rules on it. What a review or a look found and no brief covered is not an open item: it is folded into an existing step in `plan.md` (Z468), never booked as a step of its own."

## The rulings this build carries (`.scratch/migration/agents/briefs/O197-cases.md`)

1. Case 22: both lists stay `MAP`. Restated case: a hub that adds `archived: { label: archived }` to `deposit_statuses`, with projects at `archived`, at `deposited` and with no status: the Code group lists 'deposited', then 'archived', then 'missing code', each with its count, the order read from the merged list. Built so; run below (`case 22`).
2. Case 16: the schema's `no_key` finding, 'status is depositd, which is not a key of vocab.deposit_statuses'; the card draws the word as its tag; the filter lists it by its key before 'missing code'. `validate.ts` and the schema check are not changed. Run below (`case 16`).
3. Case 9: the Map half stands; the collection half is a collection page whose projects all hold one `tier` drawing no Tier group in its Projects section. Run below (`case 9`).
4. The paths gain `src/lib/data/shapes/catalog-files/vocab.ts` (rows in `vocabFileShape`, so `VOCAB_FILE_KEYS` holds the new keys) and `src/lib/server/content/audit/rules.ts` (`auditRules` reads the words flagged `shipped` and `dated`). Both changed.
5. Case 5's Coauthor input has two roles, collaborator and other: project `x` with `collaborators: [SELF]` and project `y` with `lead: ['pirmani'], collaborators: ['peeters']`; `case 5 coauthor board: roles held: [["x","collaborator"],["y","other"]]`.

## The cases' first run (unchanged tree, base 5f58b51e6)

The first run, with its program and its 50 `case` lines, was handed back before the rulings; its table is kept here.

| Case | Checked by | Result on the unchanged tree |
|---|---|---|
| 1 | program; `CardFacts.svelte:142-151` read | `case 1 groups: ["role","tier","reproduced","code","sessions"]`; `case 1 code/reproduced groups: [[["none","pending",2]],[["1","reproduced",2]]]`; `case 1 card code tag: [["none","pending","reproduced tag"],["none","pending","reproduced tag"]]`. |
| 2 | program | `case 2 code group: [["deposited","deposited",1],["__none__","no code",1]]`; `pending` was not in `CODE_VALUES`. |
| 3 | program | `case 3 include none on code: shown: ["a"]`; `case 3 include 0 on reproduced: shown: ["a"]`; `case 3 reproduced group: [["1","reproduced",2],["0","not reproduced",1]]`. |
| 4 | program | `case 4 exclude legacy: shown: ["b"]`. |
| 5 | program | `case 5 projects board all lead: groups: ["role","tier","reproduced","sessions"]`; `case 5 coauthor board: role group: [["lead","Lead",0],["supervisor","Supervisor",0],["collaborator","Collaborator",1],["other","Other",0]]`. |
| 6 | program | `case 6 all legacy, include legacy: code group: [["legacy","no code",0]]`; `case 6 all legacy, no pick: code group: "no group"`. |
| 7 | program | `case 7 tier on some: tier group: [["personal","Personal",1]]`. |
| 8 | program | `case 8 sessions none: groups: ["role","tier","reproduced","sessions"]`; `case 8 sessions group: [["none","no session",2]]`. |
| 9 | program | `case 9 map groups: ["stage","role","tier","reproduced","code","sessions"]`; `case 9 map code group: [["deposited","deposited",2]]`; `case 9 collection groups: ["project_category","project_stage","project_tier","project_role"]`. |
| 10 | reading | `deposit.ts:484` `const status = deposit.visibility === 'private' ? 'review-anon' : 'deposited';`. |
| 11 | program | `case 11 deposit-before-reproduction`: raised for `deposited` only. |
| 12 | program | no no-date finding existed. |
| 13 | reading | `CardDetails.svelte:122-127` drew any `reproduced` map as its date and note. |
| 14 | program | `case 14 card tag words: [["pending","no code"],["legacy","no code"],["none","pending"]]`; `case 14 reproduced tag: [true]`. |
| 15 | program | `case 15 facts review-anon: [{"field":"code","words":["anon"]}]`; `case 15 facts dated run: [{"field":"reproduced","words":["2026-03-01"]}]`; `case 15 facts legacy: [{"field":"reproduced","words":["reproduced"]}]`; `case 15 facts no status: []`. |
| 16 | program | `case 16 schema findings: ["form is journl, which is not a key of vocab.forms","status is depositd, which is not one of none, review-anon, deposited"]`; the brief's rule got the schema half wrong; ruling 2. |
| 17 | program | `case 17 findings: ["key deposit_statuses is not one the hub's settings file takes; it is not applied"]`. |
| 18 | program | `case 18 form fields: [["code_availability.status","select",null,["none","review-anon","deposited"]],["reproduced.date","date",null,null],["reproduced.note","textarea",null,null]]`. |
| 19 | program; reading | `case 19 facts date no status: [{"field":"reproduced","words":["2026-03-01"]}]`; `case 19 item reproduced, date no status: [true]`. |
| 20 | program | `case 20 empty statuses: [["",true]]`. |
| 21 | program | the group drawn each time, `pending` unlisted. |
| 22 | program | `MAP` keeps oculus's order; the brief's rule got the case wrong; ruling 1. |
| 23 | program | `shipped` and `dated` did not exist. |
| 24 | program | no flag was read. |
| 25 | program | `case 25 one hub: hub group: [["one","one",2],["two","two",0]]`: drawn. |
| 26 | reading | `codeLabel` took no hub. |
| 27 | program | `case 27 groups: ["status","role","tier","reproduced","code","sessions"]`. |
| 28 | program; reading | `case 28 vocab findings now: []`; Push wrote from code. |
| 29 | program | no no-date finding. |
| 30 | program | `case 30 map stage group: [["exploring","exploring",2]]`; `case 30 collection category group: [["in-flight","in flight",2]]`. |
| implied | program | `case implied card words: [[" pending","no code"],["constructor","no code"],["__none__","no code"]]`. |

## DONE / NOT DONE

| Item | State | Proof |
|---|---|---|
| 1. The vocabulary | DONE | `case 18 vocab choices` (the five and the three words with the brief's labels); `case 10`, `case 28` findings |
| 2. The manifest | DONE | `case 18 form fields`; `tests/data/snapshot/normalise.test.ts` green in the last round |
| 3. The readers | DONE | cases 1 to 4, 13 to 16, 19, 20, 24, 26 below |
| 4. The filter-group rule | DONE | cases 1, 5 to 9, 21, 25, 27, 30 below |
| 5. The docs lines | DONE | `git diff -- docs/decks.md docs/data-map.md docs/templates.md docs/HELP.md` |
| 6. Tests and fixtures moved | DONE | diffs below; no test added |
| Verify 1, tests | NOT DONE: 56 of 57 files green | `env -u TMPDIR nice -n 10 npx vitest run --maxWorkers 4 --reporter=dot` over the 57 files listed below, run once over the round's final tree: `Test Files  1 failed | 56 passed (57)`, `Tests  1 failed | 1097 passed | 9 skipped (1107)`; the red file is `tests/checks/source/history.test.ts`, `Error: Test timed out in 5000ms.` (first line above) |
| Verify 2, prettier | DONE | `npx prettier --check` over the 47 changed files: `All matched files use Prettier code style!` |
| Verify 2, eslint | DONE | `npx eslint` over the 35 changed `.ts` and `.svelte` files: no output, `eslint exit 0` |
| Verify 3, ASCII gate | DONE | the `ASCII_GATE` perl command of `tests/tiers/run.mjs`: no output, `ascii exit 0`; `LC_ALL=C grep -c '[^ -~]'` over `docs/decks.md docs/data-map.md docs/templates.md docs/HELP.md` and this report: `0` each |
| Verify 4, YAML | DONE | `python3 -c "import yaml,sys; [yaml.safe_load(open(f)) for f in sys.argv[1:]]"` over the 8 changed YAML files: `yaml exit 0` |
| Verify 5, `npm run check` | DONE | `COMPLETED 4690 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS` |
| Verify 6, unused exports | DONE | `sh utils/unused-exports.sh` (`script exit 0`) compared with `diff ../migration-O197-base/unused-exports.txt`: `diff exit 0` |
| Verify 7, status-word grep | DONE | output and judgment below |
| Verify 9, changed tests before and after | DONE for the 14 files; no failing run for `config-folder.test.ts` | before: the 14 files of the summary below, `Test Files  14 passed (14)`, `Tests  303 passed (303)`. The run of `config-folder.test.ts` and `integrity.test.ts` on the base copy, `Test Files  2 passed (2)`, ran the unchanged test files, so it is no failing run of the changed `config-folder.test.ts`; its edit (two keys added to the expected keys of `catalogs/vocab.yml`) is judged by reading (Round 1, ruling 3). After: the round's run |
| `npm run diagrams` | DONE | run right before the last round; it rewrote `docs/diagrams/{layer-data,layer-server,layer-state,layer-views,layers,writes}.{dot,svg}` (the import counts: `"server to data" [label="680"`, was 677) |
| `.agents/scratch` removed | DONE | `ls -a .agents` prints `plan.yaml` |

### Test commands run, with file counts

- The changed tests on the unchanged tree, before any change: once, 14 files (`tests/state/boards/board/hub-facets.test.ts`, `tests/state/boards/board/exclude.test.ts`, `tests/server/git/deposit.test.ts`, `tests/state/workbench/layout/folder-opener.test.ts`, `tests/data/snapshot/normalise.test.ts`, `tests/data/hubs/decks.test.ts`, `tests/routes/git/zenodo.test.ts`, `tests/data/hubs/website-files.test.ts`, `tests/data/website/cv-fields.test.ts`, `tests/data/website/paper-fields.test.ts`, `tests/routes/docs/audit.test.ts`, `tests/routes/sessions/website.test.ts`, `tests/server/root/watch/website-watch.test.ts`, `tests/state/sessions/source/website-store.test.ts`): `Test Files  14 passed (14)`, `Tests  303 passed (303)`.
- `tests/checks/config/config-folder.test.ts` and `tests/checks/config/integrity.test.ts`, which the change also moves, on the base tree (a `git archive 5f58b51e6` copy in `.agents/scratch/O197/base`, node_modules linked, now removed): once, 2 files, `Test Files  2 passed (2)`.
- The case-run program: 4 runs on the unchanged tree (the first run), 2 runs after the change; 1 file each.
- The brief's test list mid-work: once, 43 files (`Test Files  5 failed | 38 passed (43)`). Its red files were `config-folder.test.ts`, `templates.test.ts`, `keys.test.ts` (fixed: two keys missing from the expected list and the template, two finding keys not literal) and two timeouts, `decks.test.ts` and `website.test.ts`. The spec says the brief's list is not run as a whole before the last round; it was, once.
- The red files rerun: once, 5 files (the three fixed ones and the two timeouts): `Test Files  5 passed (5)`. Two of the five (`decks.test.ts`, `website.test.ts`) are files the step does not change, which verify 8 says are not rerun.
- The first build's last round: once, 53 files (`Test Files  1 failed | 52 passed (53)`, the red file `tests/server/root/watch/deck-folders.test.ts`, a timeout; the refuter's run of the same 53 files gave `Test Files  53 passed (53)`).
- Round 1's run over its final tree: once, 57 files: the 53 below and four more, `tests/checks/source/history.test.ts`, `tests/routes/docs/docs.test.ts` and `tests/views/shared/prose/doc-link.test.ts` (each reads `docs/HELP.md` or the docs folder the round changes, `git grep -l -E "data-map\.md|HELP\.md" -- tests`) and `tests/routes/git/deposit.test.ts` (it imports `deposit-routes.ts`, the caller of the changed `deposit.ts`). `Test Files  1 failed | 56 passed (57)`.
- No whole-suite command (`npm run test:quick`, `npm test`, `npm run test:checks`, `npm run test:landing`, `npm run test:slow`, `npx vitest run` with no file) was run, and round 1 made no base copy and no mid-work run of the list (ruling 7).
- No test file was run between the first build's last round and round 1's run.

The 53 files of both runs: every test file under `tests` that imports a changed module or changed fixture (`git grep -lE "from '[^']*(<changed module paths>)" -- tests`), every test file naming `reproduced`, `code_availability`, `codeAvailability`, `mapBar`, `collectionBar`, `boardFilter`, `vocabFindings`, `deposit_statuses`, the manifest schema, the options catalog or the card components, every changed test, and the six the brief names: `tests/checks/config/arrangements.test.ts tests/checks/config/config-folder.test.ts tests/checks/config/config.test.ts tests/checks/config/integrity.test.ts tests/checks/config/templates.test.ts tests/checks/source/keys.test.ts tests/checks/tree/boundaries.test.ts tests/checks/tree/size.test.ts tests/data/hubs/decks.test.ts tests/data/hubs/website-files.test.ts tests/data/hubs/workspace-projects.test.ts tests/data/shapes/catalog-files/vocab.test.ts tests/data/snapshot/normalise.test.ts tests/data/sources/career.test.ts tests/data/sources/config/catalog/options.test.ts tests/data/sources/config/layers/hub-vocab.test.ts tests/data/sources/config/layers/manifest-fields.test.ts tests/data/sources/present.test.ts tests/data/website/cv-fields.test.ts tests/data/website/paper-fields.test.ts tests/routes/docs/audit.test.ts tests/routes/docs/deck.test.ts tests/routes/git/credentials.test.ts tests/routes/git/zenodo.test.ts tests/routes/hubs/hub-routing.test.ts tests/routes/sessions/website.test.ts tests/server/edit/config-value.test.ts tests/server/edit/deck/deck-globs.test.ts tests/server/edit/writes.test.ts tests/server/git/deposit-compare.test.ts tests/server/git/deposit.test.ts tests/server/root/watch/deck-folders.test.ts tests/server/root/watch/website-watch.test.ts tests/state/boards/board/board-new-project.test.ts tests/state/boards/board/board-rules.test.ts tests/state/boards/board/board-views.test.ts tests/state/boards/board/exclude.test.ts tests/state/boards/board/hub-facets.test.ts tests/state/boards/board/items.test.ts tests/state/forms/choices.test.ts tests/state/forms/entry-save.test.ts tests/state/forms/form-draft.test.ts tests/state/forms/record-values.test.ts tests/state/sessions/source/website-store.test.ts tests/state/shared/hub-words.test.ts tests/state/sources/registries/venue-words.test.ts tests/state/system/config/sparse-card.test.ts tests/state/system/settings/hub-scope.test.ts tests/state/system/settings/row-writer.test.ts tests/state/workbench/layout/folder-opener.test.ts tests/state/workbench/navigation/registry-glyphs.test.ts tests/state/workbench/options-pages.test.ts tests/views/boards/focus/rows.test.ts`.

### Verify 7, the status-word grep

`git grep -n -E "['\"](deposited|review-anon|pending|legacy|none|reproduced|0|1)['\"]|code_pending|code_anon|code_deposited|repro_yes|REPRODUCED_VALUES|CODE_VALUES" -- <the 25 changed src files>`:

```
src/lib/data/shapes/project-facts.ts:63:    | 'reproduced'
src/lib/state/boards/board/facets.ts:170:    if (facet === 'code' || facet === 'reproduced') {
src/lib/state/boards/board/filter-menu.ts:101:    if (facet === 'reproduced') return t('board.facet_reproduced');
src/lib/state/boards/board/filter-menu.ts:154:    if (facet === 'reproduced') return t('board.repro_no');
src/lib/state/boards/board/filter-menu.ts:167:    if (facet === 'reproduced') return reproducedLabel(value.value);
src/lib/state/boards/board/presets.ts:323:    'reproduced',
src/lib/state/boards/board/presets.ts:370:export const SESSIONS_NONE = 'none';
src/lib/state/boards/board/state.ts:79:        case 'reproduced':
```

Every hit is judged: `project-facts.ts:63` is the `Project` field name in `FactProject`; the facets.ts, filter-menu.ts, presets.ts:323 and state.ts hits are the facet key `reproduced`; `presets.ts:370` is the Sessions facet's value. None compares, lists or writes a deposit or reproduced status word. The Zenodo status words in `src/lib/server/git/deposit/zenodo.ts` and `website.code_statuses` are another field and a hub setting (decision 6), not changed.

## The case runs after the change

Run from the worktree root: `env -u TMPDIR nice -n 10 npx vitest run --config .agents/scratch/O197/vitest.cases.config.ts --maxWorkers 1`, which printed `Test Files  1 passed (1)` after 68 `case` lines. The config file is the one of the first run (`extends: true`, one project `cases` over `.agents/scratch/O197/*.case.ts`, `requireAssertions: false`). Both files are removed; the program's source:

`.agents/scratch/O197/after.case.ts`:

```ts
// Case-run program, run after the change: prints what the code gives for each case's input of
// brief O197 and ruling O197-cases. It asserts nothing and writes nothing.
import { it } from 'vitest';
import { engineDir, loadConfig, textCatalog } from '../../../src/lib/data/sources/config.ts';
import { HUB_FILE } from '../../../src/lib/data/helpers/hub-names.ts';
import { setCatalog } from '../../../src/lib/state/shared/words/text.ts';
import {
    codeLabel,
    codeTag,
    datedRun,
    reproducedLabel,
    reproducedTag,
    setVocab
} from '../../../src/lib/state/shared/words/tones.ts';
import { boardItems } from '../../../src/lib/state/boards/board/items.ts';
import {
    NONE,
    mapPreset,
    presetFor,
    type BoardItem
} from '../../../src/lib/state/boards/board/presets.ts';
import { boardFilter } from '../../../src/lib/state/boards/board/filter-menu.ts';
import { facetValues } from '../../../src/lib/state/boards/board/state.ts';
import { mapBar } from '../../../src/lib/state/boards/structure/map-bar.ts';
import { collectionBar } from '../../../src/lib/state/boards/collection/bar.ts';
import { projectFacts } from '../../../src/lib/data/shapes/project-facts.ts';
import { oneWordValued, wordsWith } from '../../../src/lib/data/shapes/vocab-keys.ts';
import { auditRules } from '../../../src/lib/server/content/audit/rules.ts';
import { gaps } from '../../../src/lib/server/content/audit/projects.ts';
import { recordSchema } from '../../../src/lib/data/snapshot/schema/record.ts';
import { vocabLists, listsOf } from '../../../src/lib/data/snapshot/schema/lists.ts';
import { VOCAB_FILE_KEYS } from '../../../src/lib/data/shapes/catalog-files/vocab.ts';
import { schemaText } from '../../../src/lib/data/snapshot/schema/json.ts';
import { checkDocument, createChecker } from '../../../src/lib/data/snapshot/schema/check.ts';
import { formFields, vocabChoices } from '../../../src/lib/state/forms/schema.ts';
import { vocabFindings } from '../../../src/lib/data/sources/config/sections/vocab.ts';
import type { Project } from '../../../src/lib/data/model/index.ts';
import { SELF, project, snapshotOf } from '../../../tests/state/boards/board/board-fixture.ts';

const { config: CONFIG } = loadConfig(engineDir());
const CATALOG = textCatalog(CONFIG);
setCatalog(CATALOG);
const install = (own: Record<string, unknown>, lists: Record<string, Record<string, unknown>> = {}) =>
    setVocab({
        primary: Object.keys(lists)[0] ?? null,
        lists: Object.fromEntries(Object.entries(lists).map(([k, words]) => [k, { words, domains: {} }])) as never,
        order: Object.keys(lists),
        own,
        ownCollections: []
    });
install(CONFIG);

const hubConfig = (text: string) =>
    loadConfig(engineDir(), {
        hub: '/nonexistent/o197-hub',
        instead: { name: HUB_FILE, text, layer: 'hub' }
    } as never);

const log = (n: string, value: unknown): void => {
    process.stdout.write(`case ${n}: ${JSON.stringify(value)}\n`);
};

type Over = Partial<Project> & Record<string, unknown>;
const research = (id: string, over: Over = {}): Project =>
    project(id, { tier: 'research', lead: [SELF], stage: 'exploring', ...over } as Partial<Project>);
const items = (view: string, projects: Project[], config = CONFIG): BoardItem[] =>
    boardItems(snapshotOf(projects), presetFor(view, config));
const bar = (view: string, projects: Project[], saved: unknown = {}, hubs: string[] = [], config = CONFIG) => {
    const preset = presetFor(view, config);
    return boardFilter(items(view, projects, config), preset, true, hubs, saved, null);
};
const groupIds = (b: { groups: { id: string }[] }): string[] => b.groups.map((g) => g.id);
const group = (b: { groups: { id: string; items: { id: string; label: string; count: number }[] }[] }, id: string) =>
    b.groups.find((g) => g.id === id)?.items.map((one) => [one.id, one.label, one.count]) ?? 'no group';
const code = (status: string): Over => ({ codeAvailability: { status } });
const repro = (map: Record<string, string>): Over => ({ reproduced: map } as Over);
const shown = (b: { shown: BoardItem[] }): string[] => b.shown.map((one) => one.id).sort();
const tags = (list: BoardItem[]) =>
    list.map((one) => [one.id, codeTag(one.code, ''), reproducedTag(one.reproduced, '')]);

function audit(projects: Project[], config: Record<string, unknown> = CONFIG): string[] {
    const found: string[] = [];
    const input = { hub: '/h', root: '', primary: true, projects, rules: auditRules(config), layout: { provisionalMark: '' } };
    gaps(input as never, (f) => {
        if (f.key !== 'audit.msg_missing_field') found.push(`${f.scope}: ${f.key} ${JSON.stringify(f.args)}`);
    });
    return found;
}

function facts(p: Project, config: Record<string, unknown> = CONFIG) {
    return projectFacts(p, { record: () => undefined, vocab: config })
        .filter((f) => f.field === 'code' || f.field === 'reproduced');
}

const mp = mapPreset(CONFIG);
const map = (list: BoardItem[], filters: Record<string, string[]> = {}) =>
    mapBar({ items: list, preset: mp, filters, excluded: {}, search: '', mine: false, named: true, hubs: [], config: CONFIG });
const collection = (strip: BoardItem[]) =>
    collectionBar({
        entries: [{ id: 'e1', title: 'e1', fields: { title: 'e1' }, file: '/c.yml', index: 0 }],
        schemas: [[{ field: 'title', type: 'text', primary_key: true }]],
        filters: {}, excluded: {}, search: '', mine: false, config: CONFIG, self: new Set([SELF]), hubs: [], noFunding: 0,
        strips: { of: () => strip, unfunded: [], preset: mp }
    } as never);

it('run after the change', () => {
    // 1
    const personal = [1, 2].map((n) =>
        project(`p${n}`, { tier: 'personal', lead: [SELF], stage: 'exploring', ...code('none'), ...repro({ status: 'none' }) } as Partial<Project>)
    );
    const b1 = bar('personal', personal);
    log('1 groups', groupIds(b1));
    log('1 card tags [id, code tag, reproduced tag]', tags(items('personal', personal)));
    // 2
    log('2 code group', group(bar('projects', [research('a', code('deposited')), research('b', code('pending')), research('c')]), 'code'));
    // 3
    const three = [research('a'), research('b', code('legacy')), research('c', code('none'))];
    log('3 include missing code: shown', shown(bar('projects', three, { filters: { code: [NONE] } })));
    const threeR = [research('a'), research('b', repro({ status: 'legacy' })), research('c', repro({ status: 'none' }))];
    log('3 include not reproduced: shown', shown(bar('projects', threeR, { filters: { reproduced: [NONE] } })));
    log('3 reproduced group', group(bar('projects', threeR), 'reproduced'));
    // 4
    log('4 exclude legacy: shown', shown(bar('projects', [research('a', code('legacy')), research('b')], { excluded: { code: ['legacy'] } })));
    // 5
    log('5 projects board all lead: groups', groupIds(bar('projects', [research('a'), research('b')])));
    const co = [
        research('x', { lead: ['pirmani'], collaborators: [SELF] }),
        research('y', { lead: ['pirmani'], collaborators: ['peeters'] })
    ];
    log('5 coauthor board: roles held', items('coauthor', co).map((one) => [one.id, one.role]));
    log('5 coauthor board: groups', groupIds(bar('coauthor', co)));
    log('5 coauthor board: role group', group(bar('coauthor', co), 'role'));
    // 6
    const legacy2 = [research('a', code('legacy')), research('b', code('legacy'))];
    log('6 all legacy, include legacy: code group', group(bar('projects', legacy2, { filters: { code: ['legacy'] } }), 'code'));
    log('6 all legacy, no pick: code group', group(bar('projects', legacy2), 'code'));
    // 7
    const seven = boardItems(snapshotOf([research('a', { tier: 'personal' }), research('b', { tier: undefined })]), mp);
    log('7 tier on some: tier group', group(boardFilter(seven, mp, true, [], {}, null), 'tier'));
    // 8
    log('8 sessions none: groups', groupIds(bar('projects', [research('a', code('pending')), research('b')])));
    // 9 (ruling 3: the collection half is its Tier group)
    const nine = boardItems(snapshotOf([research('a', code('deposited')), research('b', { ...code('deposited'), stage: 'in-prep' })]), mp);
    log('9 map groups', groupIds(map(nine)));
    log('9 collection groups, every project tier research', groupIds(collection(nine)));
    const nineMixed = boardItems(snapshotOf([research('a'), research('b', { tier: 'personal' })]), mp);
    log('9 collection groups, tiers research and personal', groupIds(collection(nineMixed)));
    // 10, 28
    const h10 = hubConfig('deposit_statuses:\n  archived: { label: archived, push: public }\n');
    log('10 push public / private, oculus words', [oneWordValued(CONFIG, 'deposit_statuses', 'push', 'public'), oneWordValued(CONFIG, 'deposit_statuses', 'push', 'private')]);
    log('10 hub adds archived push public: push public', oneWordValued(h10.config, 'deposit_statuses', 'push', 'public') ?? 'no status written');
    log('10 hub adds archived push public: vocabulary findings', vocabFindings(h10.config, () => 'hub.yml', CATALOG).map((f) => `${f.key}: ${f.message}`));
    const h28a = hubConfig('deposit_statuses:\n  review-anon: { label: anon, shipped: true }\n');
    log('28 no word for private: findings', vocabFindings(h28a.config, () => 'hub.yml', CATALOG).map((f) => `${f.key}: ${f.message}`));
    log('28 no word for private: push private', oneWordValued(h28a.config, 'deposit_statuses', 'push', 'private') ?? 'no status written');
    const h28b = hubConfig('deposit_statuses:\n  deposited: { label: deposited, push: publc, shipped: true }\n');
    log('28 push publc: findings', vocabFindings(h28b.config, () => 'hub.yml', CATALOG).map((f) => `${f.key}: ${f.message}`));
    log('28 push publc: push public', oneWordValued(h28b.config, 'deposit_statuses', 'push', 'public') ?? 'no status written');
    log('10 oculus vocabulary findings', vocabFindings(CONFIG, () => 'vocab.yml', CATALOG).map((f) => f.message));
    // 11, 12, 23, 29
    const dated = (status: string) => research(status, { codeAvailability: { status, date: '2026-01-01' }, ...repro({ status: 'reproduced', date: '2026-02-01' }) });
    log('11 deposit-before-reproduction', audit(['deposited', 'review-anon', 'pending', 'legacy', 'none'].map(dated)));
    log('12 reproduced no date / legacy no date', audit([research('r', repro({ status: 'reproduced' })), research('l', repro({ status: 'legacy' }))]));
    const h23 = hubConfig('deposit_statuses:\n  pending: { label: pending, shipped: true }\n  deposited: { label: deposited, push: public }\nreproduced_statuses:\n  legacy: { label: legacy, dated: true }\n');
    log('23 shipped moved to pending', audit(['deposited', 'pending'].map(dated), h23.config));
    log('23 dated on legacy, legacy with no date', audit([research('l', repro({ status: 'legacy' }))], h23.config));
    log('29 reproduced date soon', audit([research('s', repro({ status: 'reproduced', date: 'soon' }))]));
    // 13
    log('13 details words: dated? and label', [['legacy', datedRun('legacy', ''), reproducedLabel('legacy', '')], ['reproduced', datedRun('reproduced', ''), reproducedLabel('reproduced', '')]]);
    // 14
    log('14 card tags', tags(items('projects', [
        research('pending', code('pending')), research('legacy', code('legacy')), research('none', code('none')),
        research('run', repro({ status: 'reproduced', date: '2026-02-01' }))
    ])));
    // 15, 19, 20
    log('15 facts review-anon', facts(research('a', code('review-anon'))));
    log('15 facts dated run', facts(research('a', repro({ status: 'reproduced', date: '2026-03-01' }))));
    log('15 facts dated run with no date', facts(research('a', repro({ status: 'reproduced' }))));
    log('15 facts legacy', facts(research('a', repro({ status: 'legacy' }))));
    log('15 facts no status', facts(research('a')));
    log('19 facts date no status', facts(research('a', repro({ date: '2026-03-01' }))));
    const i19 = items('projects', [research('a', repro({ date: '2026-03-01' }))]);
    log('19 item reproduced, facet, tag', i19.map((one) => [one.reproduced, facetValues(one, 'reproduced'), reproducedTag(one.reproduced, '') ?? 'no tag']));
    log('20 empty statuses: item code, reproduced, facets', items('projects', [research('a', { ...code(''), ...repro({ status: '' }) })]).map((one) => [one.code, one.reproduced, facetValues(one, 'code'), facetValues(one, 'reproduced')]));
    // 16
    const ctx = { lists: listsOf({}, vocabLists(CONFIG, VOCAB_FILE_KEYS)), problems: [], at: '' };
    const schema = recordSchema([{ field: 'status', type: 'select', foreign_key: ['vocab.deposit_statuses'] }] as never, ctx as never);
    const doc = { name: 'm', file: '/x/project.yml', text: 'status: depositd\n' };
    log('16 schema findings', checkDocument(doc, { m: schemaText(schema) }, createChecker(), CATALOG).map((f) => f.message));
    log('16 card tag', codeTag('depositd', ''));
    log('16 code group', group(bar('projects', [research('a', code('depositd')), research('b', code('deposited')), research('c')]), 'code'));
    // 17
    const h17 = hubConfig('deposit_statuses: { legacy: null }\n');
    log('17 findings', h17.findings.map((f) => f.message));
    log('17 merged words', Object.keys(h17.config.deposit_statuses as object));
    log('17 form choices', vocabChoices(h17.config, 'deposit_statuses'));
    log('17 unmarked words', wordsWith(h17.config, 'deposit_statuses', 'unmarked'));
    install(h17.config);
    log('17 a manifest at legacy: card tag, code group', [codeTag('legacy', ''), group(bar('projects', [research('a', code('legacy')), research('b', code('deposited'))], {}, [], h17.config), 'code')]);
    install(CONFIG);
    // 18
    log('18 form fields', formFields(CONFIG).filter((f) => f.field === 'code_availability.status' || f.field.startsWith('reproduced.')).map((f) => [f.field, f.type, f.foreign_key, f.options]));
    log('18 vocab choices', [vocabChoices(CONFIG, 'deposit_statuses'), vocabChoices(CONFIG, 'reproduced_statuses')]);
    // 21
    const t21 = [research('alpha', code('deposited')), research('beta', code('pending'))];
    log('21 search alpha', group(bar('projects', t21, { search: 'alpha' }), 'code'));
    const bm = bar('coauthor', [research('alpha', { ...code('deposited'), lead: ['pirmani'], collaborators: [SELF] }), research('beta', { ...code('pending'), lead: ['pirmani'], collaborators: ['peeters'] })], { mine: true });
    log('21 mine only: shown and code group', [shown(bm), group(bm, 'code')]);
    log('21 another group pick', group(bar('projects', [research('alpha', { ...code('deposited'), form: 'journal' }), research('beta', code('pending'))], { filters: { form: ['journal'] } }), 'code'));
    const i21 = boardItems(snapshotOf([research('alpha', { ...code('deposited'), stage: 'in-prep' }), research('beta', code('pending'))]), mp);
    log('21 map stage pick', group(map(i21, { stage: ['in-prep'] }), 'code'));
    // 22 (ruling 1)
    const h22 = hubConfig('deposit_statuses:\n  archived: { label: archived }\n');
    install(h22.config);
    log('22 merged order', Object.keys(h22.config.deposit_statuses as object));
    log('22 code group', group(bar('projects', [research('a', code('archived')), research('b', code('deposited')), research('c')], {}, [], h22.config), 'code'));
    install(CONFIG);
    // 24
    const h24 = hubConfig('deposit_statuses:\n  pending: { label: pending, unmarked: true }\n  none: { label: "no deposit (not applicable)", unmarked: false }\n');
    install(h24.config);
    log('24 card tags', tags(items('projects', [research('pending', code('pending')), research('none', code('none'))], h24.config)));
    install(CONFIG);
    // 25
    log('25 one hub of two: groups', groupIds(bar('projects', [research('a', { root: 'one' }), research('b', { root: 'one' })], {}, ['one', 'two'])));
    log('25 both hubs: hub group', group(bar('projects', [research('a', { root: 'one' }), research('b', { root: 'two' })], {}, ['one', 'two']), 'hub'));
    // 26
    const hA = hubConfig('deposit_statuses:\n  pending: { label: pending in A }\n');
    const hB = hubConfig('deposit_statuses:\n  pending: { label: pending in B }\n');
    install(CONFIG, { one: hA.config, two: hB.config });
    log('26 card tags by hub', [codeTag('pending', 'one'), codeTag('pending', 'two')]);
    log('26 code group', group(bar('projects', [research('a', { root: 'one', ...code('pending') }), research('b', { root: 'two', ...code('pending') }), research('c', { root: 'two' })], {}, ['one', 'two']), 'code'));
    install(CONFIG);
    // 27
    log('27 groups', groupIds(bar('projects', [research('a', { chips: ['parked', 'blocked'], ...code('deposited') })])));
    // 30
    const i30 = boardItems(snapshotOf([research('a'), research('b')]), mp);
    log('30 map groups, one stage', groupIds(map(i30)));
    log('30 collection groups, one category', groupIds(collection(i30)));
    // implied
    log('implied card tags', [' pending', 'constructor', NONE].map((s) => [s, codeTag(s, '') ?? 'no tag', codeLabel(s)]));
    log('implied __none__ facet', group(bar('projects', [research('a', code(NONE)), research('b', code('deposited')), research('c')]), 'code'));
    const hNoPublic = hubConfig('deposit_statuses: { deposited: null }\n');
    log('implied no public word: push public', oneWordValued(hNoPublic.config, 'deposit_statuses', 'push', 'public') ?? 'no status written');
});
```

The output, every `case` line as printed (68 lines):

```
case 1 groups: []
case 1 card tags [id, code tag, reproduced tag]: [["p1",null,null],["p2",null,null]]
case 2 code group: [["deposited","deposited",1],["pending","pending",1],["__none__","missing code",1]]
case 3 include missing code: shown: ["a"]
case 3 include not reproduced: shown: ["a"]
case 3 reproduced group: [["legacy","legacy (will not be reproduced)",1],["none","not applicable",1],["__none__","not reproduced",1]]
case 4 exclude legacy: shown: ["b"]
case 5 projects board all lead: groups: []
case 5 coauthor board: roles held: [["x","collaborator"],["y","other"]]
case 5 coauthor board: groups: ["role"]
case 5 coauthor board: role group: [["lead","Lead",0],["supervisor","Supervisor",0],["collaborator","Collaborator",1],["other","Other",0]]
case 6 all legacy, include legacy: code group: [["legacy","legacy (will not be deposited)",2]]
case 6 all legacy, no pick: code group: "no group"
case 7 tier on some: tier group: [["personal","Personal",1]]
case 8 sessions none: groups: ["code"]
case 9 map groups: ["stage"]
case 9 collection groups, every project tier research: ["project_stage"]
case 9 collection groups, tiers research and personal: ["project_tier"]
case 10 push public / private, oculus words: ["deposited","review-anon"]
case 10 hub adds archived push public: push public: "no status written"
case 10 hub adds archived push public: vocabulary findings: ["deposit_statuses.archived: deposited, archived each carry push: public, which one word carries at most; Push writes no status for a public repository"]
case 28 no word for private: findings: ["deposit_statuses: no word of deposit_statuses carries push: private; Push writes no status for a private repository"]
case 28 no word for private: push private: "no status written"
case 28 push publc: findings: ["deposit_statuses: no word of deposit_statuses carries push: public; Push writes no status for a public repository"]
case 28 push publc: push public: "no status written"
case 10 oculus vocabulary findings: []
case 11 deposit-before-reproduction: ["deposited: audit.msg_deposit_before_reproduction [\"2026-01-01\",\"2026-02-01\"]","review-anon: audit.msg_deposit_before_reproduction [\"2026-01-01\",\"2026-02-01\"]"]
case 12 reproduced no date / legacy no date: ["r: audit.msg_reproduced_undated [\"reproduced\"]"]
case 23 shipped moved to pending: ["pending: audit.msg_deposit_before_reproduction [\"2026-01-01\",\"2026-02-01\"]"]
case 23 dated on legacy, legacy with no date: ["l: audit.msg_reproduced_undated [\"legacy\"]"]
case 29 reproduced date soon: ["s: audit.msg_reproduced_undated [\"reproduced\"]"]
case 13 details words: dated? and label: [["legacy",false,"legacy (will not be reproduced)"],["reproduced",true,"reproduced"]]
case 14 card tags: [["legacy",null,null],["none",null,null],["pending","pending",null],["run",null,"reproduced"]]
case 15 facts review-anon: [{"field":"code","words":["anon"]}]
case 15 facts dated run: [{"field":"reproduced","words":["2026-03-01"]}]
case 15 facts dated run with no date: [{"field":"reproduced","words":["reproduced"]}]
case 15 facts legacy: [{"field":"reproduced","words":["legacy (will not be reproduced)"]}]
case 15 facts no status: []
case 19 facts date no status: []
case 19 item reproduced, facet, tag: [["",["__none__"],"no tag"]]
case 20 empty statuses: item code, reproduced, facets: [["","",["__none__"],["__none__"]]]
case 16 schema findings: ["status is depositd, which is not a key of vocab.deposit_statuses"]
case 16 card tag: "depositd"
case 16 code group: [["deposited","deposited",1],["depositd","depositd",1],["__none__","missing code",1]]
case 17 findings: []
case 17 merged words: ["deposited","review-anon","pending","none"]
case 17 form choices: [{"id":"deposited","label":"deposited"},{"id":"review-anon","label":"anon"},{"id":"pending","label":"pending"},{"id":"none","label":"no deposit (not applicable)"}]
case 17 unmarked words: ["none"]
case 17 a manifest at legacy: card tag, code group: ["legacy",[["deposited","deposited",1],["legacy","legacy",1]]]
case 18 form fields: [["code_availability.status","select","vocab.deposit_statuses",null],["reproduced.status","select","vocab.reproduced_statuses",null],["reproduced.date","date",null,null],["reproduced.note","textarea",null,null]]
case 18 vocab choices: [[{"id":"deposited","label":"deposited"},{"id":"review-anon","label":"anon"},{"id":"pending","label":"pending"},{"id":"legacy","label":"legacy (will not be deposited)"},{"id":"none","label":"no deposit (not applicable)"}],[{"id":"reproduced","label":"reproduced"},{"id":"legacy","label":"legacy (will not be reproduced)"},{"id":"none","label":"not applicable"}]]
case 21 search alpha: [["deposited","deposited",1],["pending","pending",0]]
case 21 mine only: shown and code group: [["alpha"],[["deposited","deposited",1],["pending","pending",0]]]
case 21 another group pick: [["deposited","deposited",1],["pending","pending",0]]
case 21 map stage pick: [["deposited","deposited",1]]
case 22 merged order: ["deposited","review-anon","pending","legacy","none","archived"]
case 22 code group: [["deposited","deposited",1],["archived","archived",1],["__none__","missing code",1]]
case 24 card tags: [["none","no deposit (not applicable)",null],["pending",null,null]]
case 25 one hub of two: groups: []
case 25 both hubs: hub group: [["one","one",1],["two","two",1]]
case 26 card tags by hub: ["pending in A","pending in B"]
case 26 code group: [["pending","pending in A",2],["__none__","missing code",1]]
case 27 groups: ["status"]
case 30 map groups, one stage: []
case 30 collection groups, one category: []
case implied card tags: [[" pending"," pending"," pending"],["constructor","constructor","constructor"],["__none__","__none__","__none__"]]
case implied __none__ facet: [["deposited","deposited",1],["__none__","missing code",2]]
case implied no public word: push public: "no status written"
```

Per case (a `null` tag in JSON is `undefined`, no tag drawn):

- 1: holds; no group on the Personal board (Code, Reproduced, Role and Tier all hold one value there), no tag on either card.
- 2: holds; 'deposited', 'pending', 'missing code', one each.
- 3: holds for both groups.
- 4: holds.
- 5: holds; the Projects board draws no Role group; the Coauthor board, roles collaborator and other, draws it. Its 'Other' row counts 0 because Mine only (on by default) keeps only `x`; the rule reads the projects before Mine only.
- 6: holds; the saved include draws the group with its row.
- 7: holds.
- 8: holds; no Sessions group.
- 9: holds; the Map draws no Code group; the collection draws no Tier group when every project is `research`, and draws it with two tiers (ruling 3).
- 10: holds, with reading: Push writes `oneWordValued(at.config.merged, DEPOSIT_STATUSES, 'push', deposit.visibility)` (`src/lib/server/git/deposit/deposit.ts:493`) and spreads `code_availability.status` into the write only when it is defined (`:495`), with `url` and `date` always.
- 11: holds; raised for `deposited` and `review-anon` (both `shipped`), not for `pending`, `legacy`, `none`.
- 12: holds.
- 13: by the helpers and reading: `CardDetails.svelte` `reproducedWords` draws the date for a `dated` word with a date, else the label, then the note after ' | ' (or a blank line for a note with a line break); `legacy` is not dated and reads 'legacy (will not be reproduced)'. The look shows it.
- 14: holds.
- 15: holds; a `dated` word with no date reads as its label.
- 16: holds as ruled (ruling 2).
- 17: holds; `legacy` is gone from the merged list, the form and the flags; a manifest at `legacy` is drawn as itself and listed by its key.
- 18: holds.
- 19: holds.
- 20: holds.
- 21: holds for search, Mine only, another group's pick and the Map's Stage pick. On the Map the Code group lists only the values the stage-picked projects hold (`case 21 map stage pick`), since the Map lists its other groups from the projects the stage rule keeps; the group stays drawn.
- 22: holds as ruled (ruling 1).
- 23: holds.
- 24: holds.
- 25: holds; the Present view's bar calls `boardFilter` (`src/lib/views/academic/present/acts/filter.svelte.ts:107`, read), the same function.
- 26: holds; each card its own hub's label; the group lists `pending` once with the primary hub's label.
- 27: holds.
- 28: holds.
- 29: holds.
- 30: holds.
- Implied: ` pending` and `constructor` are words the lists lack and draw as themselves. A status `__none__` draws the tag '__none__' on a card and, in the Code group, is counted with the projects of no status under 'missing code' (`case implied __none__ facet`, 2), since the facet's value for none is that string; its schema finding names it. A hub with no `push: public` word makes Push write no status.

## Files

`wc -l` of every changed file (the twelve `docs/diagrams/*` files are written by `npm run diagrams`):

```
     367 config/catalogs/vocab.yml
     516 config/options/catalogs/vocab.yml
     138 config/schemas/manifest-schema.yml
     522 config/text/findings.yml
      95 config/text/views/boards/deposit.yml
     204 config/text/views/boards/project.yml
     127 config/text/views/boards/projects.yml
      81 config/text/views/system/audit.yml
     498 docs/data-map.md
     644 docs/HELP.md
     392 docs/decks.md
    2251 docs/templates.md
     859 src/lib/data/model/model-entities.ts
     656 src/lib/data/shapes/catalog-files/vocab.ts
     265 src/lib/data/shapes/hub-keys.ts
     206 src/lib/data/shapes/project-facts.ts
     371 src/lib/data/shapes/vocab-keys.ts
     125 src/lib/data/snapshot/hubs/deck-facts.ts
     718 src/lib/data/snapshot/normalise.ts
     429 src/lib/data/sources/config/merge/in-place.ts
     253 src/lib/data/sources/config/sections/vocab.ts
     627 src/lib/server/content/audit/projects.ts
     413 src/lib/server/content/audit/rules.ts
     115 src/lib/server/content/deck/read.ts
     831 src/lib/server/git/deposit/deposit.ts
     394 src/lib/state/boards/board/facets.ts
     488 src/lib/state/boards/board/filter-menu.ts
      92 src/lib/state/boards/board/index.ts
     255 src/lib/state/boards/board/items.ts
     732 src/lib/state/boards/board/presets.ts
     426 src/lib/state/boards/board/state.ts
     625 src/lib/state/boards/collection/bar.ts
     286 src/lib/state/boards/structure/map-bar.ts
     640 src/lib/state/forms/schema.ts
     468 src/lib/state/shared/words/tones.ts
     194 src/lib/views/shared/card/project/CardDetails.svelte
     185 src/lib/views/shared/card/project/CardFacts.svelte
     741 tests/checks/config/config-folder.test.ts
     354 tests/checks/config/integrity.test.ts
     400 tests/data/snapshot/normalise.test.ts
     434 tests/fixtures/hubs/deck-hub.ts
     632 tests/fixtures/hubs/website-hub.ts
     309 tests/fixtures/hubs/zenodo-world.ts
     207 tests/server/git/deposit.test.ts
     605 tests/state/boards/board/exclude.test.ts
      91 tests/state/boards/board/hub-facets.test.ts
     121 tests/state/workbench/layout/folder-opener.test.ts
```

Every source file is under 880 lines and each component under 520. No folder gained an item.

### Files outside the brief's path list, each changed and why

- `src/lib/data/shapes/catalog-files/vocab.ts`, `src/lib/server/content/audit/rules.ts`: ruling 4.
- `src/lib/data/shapes/hub-keys.ts`: `HUB_LIST` and `OWN_HUB_KEYS` gain both keys; without them a hub's settings that set `deposit_statuses` get "key deposit_statuses is not one the hub's settings file takes; it is not applied" (first run, case 17), so case 17, 22, 23, 24, 26 and 28 could not hold.
- `src/lib/state/boards/board/index.ts`: the board facade exports `oneValueFacets` and `oneValueHeld`, which the Map's bar imports through it.
- `src/lib/data/snapshot/hubs/deck-facts.ts`, `src/lib/server/content/deck/read.ts`, `tests/checks/config/integrity.test.ts`: `FactWords` loses `catalog` (the facts no longer read a catalog word), so its three builders drop the field.
- `config/text/views/boards/project.yml`: `project.card.repro_tip` becomes `'Reproduced: {0}'`, the tag's words, as `code_tip` is `'Code: {0}'`; with `Reproduced` alone, a card at a hub word that is not a run (`none` with `unmarked: false`) would have the tip 'Reproduced'.
- `docs/templates.md` beyond lines 1250 and 1270-1272: the hub settings template gains a `deposit_statuses` and a `reproduced_statuses` block; `tests/checks/config/templates.test.ts` ('shows every key of a hub settings file in the config.yml template') requires every hub settings key there.
- `tests/checks/config/config-folder.test.ts`: its expected keys of `catalogs/vocab.yml` gain the two keys.
- `docs/diagrams/*.dot`, `*.svg` (12 files): rewritten by `npm run diagrams`, as the spec says.
- `docs/HELP.md` and `docs/data-map.md` lines 80-105: added to the paths by round 1.

## Edits to existing assertions, allow lists or predicates

`git diff -U0 -- tests` (each file against base 5f58b51e6):

```
tests/checks/config/config-folder.test.ts @@ -204,0 +205,2 @@
+            'deposit_statuses',
+            'reproduced_statuses',
tests/checks/config/integrity.test.ts @@ -92 +92 @@
-    return { record: () => undefined, vocab: merged, catalog: textCatalog(merged) };
+    return { record: () => undefined, vocab: merged };
tests/data/snapshot/normalise.test.ts @@ -124 +124 @@
-                    reproduced: { date: '2026-08-02', note: 'needs a GPU' }
+                    reproduced: { status: 'reproduced', date: '2026-08-02', note: 'needs a GPU' }
tests/data/snapshot/normalise.test.ts @@ -367 +367 @@
-            reproduced: { date: '2026-08-02', note: 'needs a GPU' },
+            reproduced: { status: 'reproduced', date: '2026-08-02', note: 'needs a GPU' },
tests/fixtures/hubs/deck-hub.ts @@ -112 +112 @@
-            'reproduced: { note: rerun }'
+            'reproduced: { status: reproduced, note: rerun }'
tests/fixtures/hubs/website-hub.ts @@ -407 +407 @@
-        '...code_availability:\n  status: none\n  doi: 10.5281/zenodo.300\n  zenodo_status: deposited\n'
+        '...code_availability:\n  status: pending\n  doi: 10.5281/zenodo.300\n  zenodo_status: deposited\n'
tests/fixtures/hubs/zenodo-world.ts @@ -92 +92 @@
-        status: 'none',
+        status: 'pending',
tests/server/git/deposit.test.ts @@ -70 +70 @@
-        `  status: ${url === '' ? 'none' : 'deposited'}`,
+        `  status: ${url === '' ? 'pending' : 'deposited'}`,
tests/state/boards/board/exclude.test.ts @@ -62 +62 @@
-        reproduced: false,
+        reproduced: '',
tests/state/boards/board/hub-facets.test.ts @@ -36 +36 @@
-        reproduced: false,
+        reproduced: '',
tests/state/workbench/layout/folder-opener.test.ts @@ -82 +82 @@
-    ['a code_availability naming neither repo nor url', { codeAvailability: { status: 'none' } }]
+    ['a code_availability naming neither repo nor url', { codeAvailability: { status: 'pending' } }]
```

The `website-hub.ts` lines are shown with their unchanged head `'publication:\n  authors: A. Rivera\n` cut to `'...`. The only assertion edited is the expected-keys list of `config-folder.test.ts` (two keys added); the rest are inputs. `tests/data/hubs/decks.test.ts:88` (`{ field: 'code', words: ['deposited'] }`) and `:222` (`{ field: 'reproduced', words: ['reproduced'] }`) are unchanged and pass. No test was deleted and none added.

## Judgment calls the brief left open

1. The filter-group rule is computed from the bar's projects before any filter (`oneValueFacets(items)`, `state.ts`), by `facetValues` per project: a facet is left out when one value is held by every project and no project holds another. It reads the same values as unfiltered facets counted with the hubs, and it is exact where a project lists one value twice, which a count compared with the project total is not. `filterGroups` takes the set as a required argument, so each caller (`boardFilter`, `mapBar`, the collection's `projectGroups`) names it.
2. `stageGroup` and the collection's `categoryGroup` return a list, empty when the rule leaves the group out, through the same `oneValueHeld`.
3. A word flagged `dated` with no date: the details and the facts draw its label, the audit raises `audit.msg_reproduced_undated` ('reproduced `{0}` but `reproduced.date` is no date: a run at that status is dated; add the day it was reproduced as YYYY-MM-DD'); same kind (`data`) and scope as the deposit-before-reproduction finding, and like it not raised for a project the research rules skip (`isPersonal`).
4. The push findings have their own sentences, `findings.config.push_twice` ('{1} each carry push: {0}, which one word carries at most; Push writes no status for a {0} repository'), filed at the second word, and `findings.config.push_none` ('no word of deposit_statuses carries push: {0}; Push writes no status for a {0} repository'), filed under the map. A `push` value other than `public` and `private` gets no finding of its own; its word is a word for neither (case 28, `publc`, gives the `push_none` finding for `public`).
5. `push` is validated as text in `vocabFileShape`, and the options catalog offers it as a `choice` of `public` and `private` with `empty: true`.
6. A status `__none__` is counted with the projects of no status in the filter (implied case), and drawn as '__none__' on its card.
7. The card's tags read the words of the project's own hub (`codeTag`, `reproducedTag` in `tones.ts`); the filter reads the union (`codeLabel`, `reproducedLabel` with no hub).

## Host- and user-visible changes, for the look

Views to open on the demo hub and on a scratch hub copied from the research hub with the manifests rewritten (part (5)) and `~/.oculus/views.json` rewritten (a Reproduced pick `'0'` to `__none__`, `'1'` to `reproduced`), on a page named TEST:

- Case 1, Personal board, no filter: before, the bar drew Code and Reproduced groups and every card a 'pending' and a 'reproduced' tag; after, no Code, Reproduced, Role or Tier group (each holds one value there), and no code or reproduced tag on a card whose words are `none`.
- Case 5, Projects board: before, a Role group; after, none while every project is lead. Coauthor board: the Role group is drawn.
- Case 6, Projects board with a saved include of one deposit word that every project holds: the Code group is drawn with that row, so it can be taken out; with the include removed the group goes.
- Case 9, the Map with every project at one deposit word: no Code group; a collection page's Projects section in More with every project of one tier: no Tier group.
- Case 13, a project page's card details: REPRODUCED for a `legacy` project with a note reads 'legacy (will not be reproduced) | <note>'; for a `reproduced` project, '<date> | <note>'; nothing for a project with no status.
- Case 14, project cards: `pending` draws the tag 'pending' (tip 'Code: pending'); `legacy` and `none` draw no code tag; `reproduced` draws 'reproduced' (tip 'Reproduced: reproduced').
- Case 21, Projects board narrowed by a search to deposited projects: the Code group stays, 'pending' at 0.
- Case 24, a scratch hub with `pending: { label: pending, unmarked: true }` and `none: { ..., unmarked: false }` in its `.oculus/config.yml`: a `pending` card draws no code tag, a `none` card draws 'no deposit (not applicable)'.
- Case 25, a workspace of two hubs: a board whose projects are of one hub draws no Hub group, one with both draws it; the Present view's bar the same.
- Case 30, the Map with every project at one stage: no Stage group; a collection page whose strip projects are all in one category: no Category group.
- Across every board: a group whose projects all hold its one value is gone (for example Sessions while no session runs, Tier on a one-tier board, Role on the Projects board); the Code group's none row reads 'missing code' (was 'no code'), its words come from `deposit_statuses` ('anon' for `review-anon`), and the Reproduced group lists the reproduced words, then 'not reproduced'.
- The project form: Code deposit offers the five words by label; a new field Reproduced (status) offers the three.
- The Deposit view's Push confirm detail reads "The manifest's code_availability gets the status deposit_statuses names for the repository's visibility, the URL and today's date."
- The audit: a manifest at `reproduced` without a usable date gets the new finding; the deposit-before-reproduction finding needs `reproduced.status: reproduced`.
- The reproduced tag's tooltip (`project.card.repro_tip`, `config/text/views/boards/project.yml:124`): before, `Reproduced` on every card with a reproduced tag; after, `'Reproduced: {0}'` with the tag's words, so a card at `reproduced` reads 'Reproduced: reproduced' and a card at a hub word such as `partial: { label: partly reproduced }` reads 'Reproduced: partly reproduced', as the code tag's tooltip `'Code: {0}'` reads 'Code: pending'.
- The card details (`CardDetails.svelte:135-145`, `{#if item.reproduced !== ''}`): before, a REPRODUCED field on every project whose manifest held a `reproduced` map, drawn as its date and note; after, a REPRODUCED field on every project with a reproduced status, drawn as the date for a word that carries `dated` and has one, else the word's label, then the note. After the hub rewrite that is 'not applicable' on the projects at `none` and 'legacy (will not be reproduced)' on the projects at `legacy`, which drew no such field before.
- Settings, Vocabulary (`config/options/catalogs/vocab.yml:299-328`, heading `boards`, section `Vocabulary`): before, no editor for either list; after, an editor for `deposit_statuses` (per word a label, a `push` choice of `public` or `private` that may be left empty, and the `shipped` and `unmarked` toggles) and one for `reproduced_statuses` (per word a label and the `dated` and `unmarked` toggles).
- A deck's placeholders (`project-facts.ts:187-191`): `{{project.reproduced}}` over a `reproduced` map with a date and no status gives no value, where before it gave the date, so the deck's placeholder finding ('holds no value for the project ...') is raised for it until the map gains `status:`; `{{project.code}}` for `none` reads 'no deposit (not applicable)', where it read 'pending'.

What the landing's data rewrite needs: every research-hub manifest's `code_availability.status: none` meant not deposited yet and becomes `pending`, or `legacy` / `none` where the orchestrator's part (5) says; every `reproduced:` map that records a run gains `status: reproduced`, since a map with no status now reads as not reproduced, whatever its date (case 19); `views.json` as above.

## The grep of renamed and removed names

`git grep -n -E "code_pending|code_anon|code_deposited|repro_yes|REPRODUCED_VALUES|CODE_VALUES|board\.code_|board\.repro_" -- src tests config docs README.md`:

```
src/lib/state/boards/board/filter-menu.ts:153:    if (facet === 'code') return t('board.code_none');
src/lib/state/boards/board/filter-menu.ts:154:    if (facet === 'reproduced') return t('board.repro_no');
```

Both are the kept keys (`board.code_none` 'missing code', `board.repro_no` 'not reproduced'). `git grep -n -E "catalog: (config\.text|textCatalog|CATALOG)" -- src tests | grep -i fact` prints nothing: no `FactWords` builder carries `catalog`. `codeLabel`'s callers are `filter-menu.ts` (`valueLabel`) and `tones.ts` (`codeTag`); `codeWords` takes the words instead of a catalog reader, and `npm run check` passes with every caller.

## Anything in the brief that was wrong or impossible

- Case 22 and case 16 as first written, ruled by rulings 1 and 2 (the first run above).
- The path list lacked `hub-keys.ts` (needed for a hub to set either key), the board facade `index.ts`, the three `FactWords` builders, `project.yml`'s `repro_tip`, the template block of `docs/templates.md` that `templates.test.ts` requires, and `config-folder.test.ts`; each is changed and named above.
- Round 1, ruling 6, the `docs/HELP.md` half: its premise is wrong (Round 1 below).
- `docs/data-map.md:64` says "`.oculus/config.yml` may set these 69 keys", and the block under it lists 89 lines; `HUB_LIST` of `src/lib/data/shapes/hub-keys.ts` holds 113 keys, 25 of which the block does not list (`comm -23` of the two sorted lists: `audit.markers`, `audit.provisional_mark`, `audit.skip_folders`, `code_dir`, `deck_dir`, `deposit.default_ignore`, `feed_registries`, `leads_run_word`, `linkedin_idea_prefix`, `notes_dir`, `project_docs`, `radar_relevance`, `recover.data_dir`, `recover.partitions`, `secrets_dir`, `slurm.cluster_folder`, `slurm.log_dirs`, `slurm.scratch_roots`, `slurm.unsent`, `update_tasks`, `venue_biennial`, `venue_costs`, `venue_no_jif`, `venue_ranks`, `website.schema_section`). The count and those 25 missing keys are as they were at base 5f58b51e6; the step adds its two keys to the block and leaves the count and the other keys, a different concern (the page's completeness before the step), for the orchestrator to book.

## Round 1

The rulings of `.scratch/migration/agents/briefs/O197-round-1.md`, each with its disposition and proof. Every command below ran in this round over the final tree.

1. Spec 1, the argument of `filterGroups`: accepted as built; no change (`git diff -- src/lib/state/boards/board/filter-menu.ts` shows only the head comment of this round, item 6 below).
2. Spec 2, `repro_tip`: accepted as built; its before and after are in "Host- and user-visible changes, for the look" (`project.card.repro_tip`, `Reproduced` to `'Reproduced: {0}'`).
3. Proof 1, `config-folder.test.ts`: the Verify 9 row now says the base-copy run was of the unchanged test files and is no failing run of the changed one; the edit adds the two keys the change adds to `catalogs/vocab.yml` (`git diff -U0 -- tests/checks/config/config-folder.test.ts`: `+            'deposit_statuses',`, `+            'reproduced_statuses',`).
4. Proof 2, verify 1 over the final tree: run once, 57 files, `Test Files  1 failed | 56 passed (57)`, `Tests  1 failed | 1097 passed | 9 skipped (1107)`. The red file is `tests/checks/source/history.test.ts` > 'no history in code > names no package id, date or session in any comment', `Error: Test timed out in 5000ms.` at `tests/checks/source/history.test.ts:159:5`. The step does not change it, so by verify 8 it is not rerun, and the first line and the Verify 1 row say NOT DONE. The test's own pattern was applied to what the step adds: its `FAMILIES`, `DATE` and `SESSIONS` joined into one `grep -E` over `git diff -U0 -- docs config ':!docs/diagrams'` added lines and over the added comment lines of `git diff -U0 -- src tests` print nothing, so no line the step adds is one the test would report; whether the timeout comes from load alone is not verified.
5. Standards 1, `collection/bar.ts`: the head comment's third paragraph (lines 19-37) is rewrapped as a whole at 100 columns. Check: the paragraph with its `// ` stripped, wrapped by `python3 -c "...textwrap.wrap(text, 97, break_long_words=False, break_on_hyphens=False)..."` and compared with `diff` against the file's lines 19-37: no difference. The paragraph at line 28 now reads `// another, is not drawn, as on a board's bar. A project pick, included or excluded, narrows every`.
6. Standards 2, the four report parts, each run and quoted below, and every line the second part found false fixed:
   - (a) The history-word grep of the comment lines the step adds or changes: `git diff -U0 -- src config | grep -E '^\+\s*(//|\*|/\*\*|#)'` gives 247 lines; grepped for `before|used to|no longer|still|always|previously|now|was|were|formerly|old|new|replac[a-z]*|instead|anymore|step|ruling|fix(ed)?|bug` (word-bounded, case-insensitive), the hits are, by file:
     - `config/catalogs/vocab.yml` and `config/options/catalogs/vocab.yml` head comments: 'a word the hub names replacing oculus's row', 'a new word coming after oculus's words', 'replaced whole', 'replaces oculus's', 'A word a hub's values no longer give': the merge rule at run time, a word the merged values do not hold. Descriptive.
     - `config/catalogs/vocab.yml` flag comments: 'a deposit dated before the dated reproduction', 'run again from the raw data': the audit's comparison and the meaning of the status. Descriptive.
     - `model-entities.ts`: 'its review copy replaces', 'Whether the pipeline was re-run', 'when it was and what it covered': the meaning of the fields. Descriptive.
     - `audit/projects.ts`, `audit/rules.ts`: 'dated before the reproduction', 'the deposit-before-reproduction check'. Descriptive.
     - `facets.ts`, `filter-menu.ts`, `state.ts`, `map-bar.ts`: 'before any filter', 'before the Stage picks', 'dropped before the board reads it': order of evaluation. Descriptive.
     No hit says when the code was written, which step or session wrote it, or what came before it. The history test's own pattern over the same lines prints nothing (ruling 4).
   - (b) Every head comment, doc comment and doc paragraph the change touches, read in full:
     - Rewritten in the first build: the head comments of `config/catalogs/vocab.yml`, `config/options/catalogs/vocab.yml`, `src/lib/data/sources/config/sections/vocab.ts`, `src/lib/data/shapes/project-facts.ts`, `src/lib/server/git/deposit/deposit.ts`, `src/lib/state/shared/words/tones.ts`, `src/lib/state/boards/structure/map-bar.ts`, `src/lib/state/boards/collection/bar.ts`, `CardFacts.svelte`, `CardDetails.svelte`; the doc comments of `CodeAvailability` and `Reproduced` (`model-entities.ts`), `codeWords`, `reproducedWords`, `isDatedRun`, `FactWords`, `projectFacts` field comment (`project-facts.ts`), `wordsValued`, `oneWordValued` (`vocab-keys.ts`), `pushFindings`, `vocabFindings` (`sections/vocab.ts`), `gaps` (`audit/projects.ts`), `AuditRules.shippedDeposits`, `AuditRules.datedRuns` (`audit/rules.ts`), `BoardItem.reproduced` and the Sessions comment (`presets.ts`), `facetValues`, `oneValueHeld`, `oneValueFacets` (`state.ts`), `orderValues` (`facets.ts`), `noneWords`, `valueLabel`, `filterGroups` (`filter-menu.ts`), `stageGroup` (`map-bar.ts`), `categoryGroup`, `projectGroups` (`collection/bar.ts`), `codeLabel`, `reproducedLabel`, `datedRun`, `statusTag`, `codeTag`, `reproducedTag` (`tones.ts`); the help texts of `code_availability.status`, `reproduced.status` and `groups.reproduced` (`manifest-schema.yml`); `push_detail` (`deposit.yml`); `docs/decks.md:385-386`, `docs/data-map.md:387,389`, `docs/templates.md:679-697,1270,1290-1292`.
     - Rewritten in this round, each false or incomplete before: the head comment of `src/lib/data/shapes/vocab-keys.ts` (it said a field narrows a list only to the rows that carry it as `true`; it now also names a field with a text, as `wordsValued` reads it); the head comment of `src/lib/state/boards/board/filter-menu.ts` (it said 'a group per facet'; it now says a facet whose one value every project of the bar holds is left out while none of its values is picked); the head comment of `src/lib/server/content/audit/projects.ts` (its list of the sections lacked the deposit-before-reproduction finding and the new undated finding; both are listed); `docs/data-map.md:97-98` (the two keys after `tiers:`, `(by word)`, as `VOCAB_SHAPES` in `in-place.ts:110-111` merges them as `MAP`); `docs/HELP.md:127` (a new bullet in Project boards stating the rule of item 4).
     - Still true, read in full: the head comments of `hub-keys.ts` (it names "its vocabulary (every list of vocab.yml)", which holds the two keys), `deck-facts.ts`, `normalise.ts`, `in-place.ts`, `audit/rules.ts`, `deck/read.ts`, `facets.ts`, `items.ts`, `presets.ts`, `forms/schema.ts`, `catalog-files/vocab.ts`, `board/index.ts`, `model-entities.ts`; the doc comments of `hubProjects`, `reproduced` (`normalise.ts`), `auditRules`, `readDeck`, `push` (it says `code_availability` is written back, which holds), `choicesOf`, `boardFilter` (role and hub values narrow only while their groups are drawn: a group the rule leaves out holds no pick), `itemOf`, `compareCards`, `fieldValues`, `projectRules`, `stageKeeps`, `mapBar`, `laneFindings`, `HUB_LIST`, `OWN_HUB_KEYS`; `docs/HELP.md:105` (the Focus Filter list, see below), `docs/HELP.md:125-126`, `docs/HELP.md:374` (it lists the groups of a collection's Projects section; the new bullet at line 127 says the same rule holds there), `docs/HELP.md:148-155` (Deposit: it names no status), `docs/data-map.md:178` (the keys read from the primary hub's file alone; the two keys are in `OWN_HUB_KEYS`, read from each hub's own file, so they do not belong in that list).
     - The `docs/HELP.md` half of the ruling rests on a premise found wrong. Line 105 is the Mine only bullet of the Focus section ('Mine only, in the Filter list, ... It is on at the start, and it and Role are drawn only while a person has `self: true`.'). The Focus Filter list is built by `src/lib/state/boards/focus/filter.ts` (a checklist of roles, tiers, pillars and hubs), and `git grep -n -E "boardFilter|filterGroups\(|mapBar\(|collectionBar\(" -- src` shows the rule's only callers are `filter-menu.ts:314` (`boardFilter`, used by `Projects.svelte:206` and the Present view's `filter.svelte.ts:107`), `map-bar.ts:199` and `collection/bar.ts:387`; `oneValueHeld` is called only in `state.ts`, `map-bar.ts` and `collection/bar.ts`. A sentence at line 105 saying that Role is hidden where every project holds one role would be false of Focus. The rule is written where the bars it governs are described, as a bullet after `docs/HELP.md:126` in Project boards: "A filter group whose one value every project of the bar holds, before any filter, is not drawn while none of its values is included or excluded: Role on a board where you lead every project, Tier on a board of one tier, Sessions while no session runs. The Present view, the Map and a collection page's Projects section draw their groups by the same rule." Line 105 is unchanged. If the orchestrator wants the Focus Filter list to follow the same rule, that is a change to `focus/filter.ts` and its view, outside this step's item 4 ("every filter bar over projects" built from facets).
   - (c) The reuse grep for each new helper, `git grep -n -w <name> -- src` (definition, then callers):
     - `wordsValued`: `vocab-keys.ts:125`; called by `oneWordValued` (`vocab-keys.ts:150`) and `pushFindings` (`sections/vocab.ts:101`).
     - `oneWordValued`: `vocab-keys.ts:144`; called by `push` (`deposit.ts:493`).
     - `oneValueHeld`: `state.ts:95`; called by `oneValueFacets` (`state.ts:118`), `categoryGroup` (`collection/bar.ts:322`), `stageGroup` (`map-bar.ts:158`).
     - `oneValueFacets`: `state.ts:116`; called by `boardFilter` (`filter-menu.ts:314`), `projectGroups` (`collection/bar.ts:387`), `mapBar` (`map-bar.ts:199`).
     - `listedWords`: `project-facts.ts:97`; called by `codeWords` (`:108`), `reproducedWords` (`:117`), `projectFacts`' `listed` (`:137`). It reads through the existing `vocabWords` and `byKey`.
     - `isDatedRun`: `project-facts.ts:121`; called by `projectFacts` (`:162`) and `datedRun` (`tones.ts:378`). It reads through the existing `hasWord`.
     - `statusTag`: `tones.ts:385`; called by `codeTag` (`:400`), `reproducedTag` (`:409`).
     - `codeTag`, `reproducedTag`: `tones.ts:399`, `:408`; called by `CardFacts.svelte:83-84`.
     - `datedRun`: `tones.ts:377`; called by `CardDetails.svelte:75`.
     The search for an existing helper doing the same: `git grep -n -E "size === 1|new Set\(.*\)\.size|\.length === 1 \?" -- src/lib/state src/lib/data/shapes` finds `oneWordWith` (`vocab-keys.ts:117`, the flag form `oneWordValued` mirrors) and unrelated one-element checks in `explorer/rows/compact.ts`, `repositories/change-tree.ts`, `apps/frame/methods.ts`, `lsp/edits.ts`, `ui.svelte.ts`, none over board items or facets; `git grep -n -E "row\[[a-z]+\] === " -- src/lib/data/shapes src/lib/data/sources` finds only `wordsValued` itself; the label helpers of `tones.ts` (`stageLabel`, `chipLabel`, `domainLabel`, `codeLabel`, `reproducedLabel`) give a label and none gives a tag that may be absent. No new helper repeats an existing one.
   - (d) The new keys, empty, duplicate and colliding:
     - `deposit_statuses`, `reproduced_statuses`: `grep -rn -E "^(deposit_statuses|reproduced_statuses):" config` gives `config/catalogs/vocab.yml:267` and `:278` only; in code, `hub-keys.ts:91-92` (`HUB_LIST`), `:217-218` (`OWN_HUB_KEYS`) and the constants `project-facts.ts:41,44`, once each. Loaded with `yaml.safe_load`, `deposit_statuses` holds five words and `reproduced_statuses` three, each with a non-empty `label`.
     - `findings.config.push_twice`, `findings.config.push_none`, `audit.msg_reproduced_undated`: every `config/text/**/*.yml` loaded with `yaml.safe_load` and walked to full key paths gives each path once, in `config/text/findings.yml` and `config/text/views/system/audit.yml`, each value non-empty; `grep -c` of the key lines in those files gives 2 and 1, so neither file holds a second line of the same name that a YAML load would overwrite. The other `push_none` (`config/text/views/sessions/changes.yml:72`) is under another path and does not collide.
     - The manifest fields: `grep -n -E "reproduced\.status|code_availability\.status" config/schemas/manifest-schema.yml` gives one row each (`:80`, `:100`).
7. Standards 3: no `git archive`, no base copy and no mid-work run of the list in this round; the git commands run are `git status`, `git diff`, `git show`, `git grep` and `git rev-parse --short HEAD` (reading only). The round's lists and outputs (the test list, the test output, the sorted key lists, the unused-exports list) were written to the session scratchpad `/private/tmp/claude-502/.../scratchpad`, outside the worktree, where the brief puts scratch in `.agents/scratch/O197/`; those 13 files are removed, and `ls -a .agents` prints `plan.yaml` only.
8. Behaviour 1 to 3: the card details' REPRODUCED field, the Settings, Vocabulary editors and the deck placeholders are in "Host- and user-visible changes, for the look", each with its before and after.

The round's verify list, over the 47 changed files outside `docs/diagrams`: verify 1 above; prettier `All matched files use Prettier code style!`; eslint `eslint exit 0`; the ASCII gate `ascii exit 0` with no output, and `LC_ALL=C grep -c '[^ -~]'` of the four docs `0` each; YAML `yaml exit 0`; `npm run check` `COMPLETED 4690 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`; unused exports `script exit 0`, `diff exit 0`; verify 7 the eight hits quoted above. `pgrep -fl "vitest|svelte-check"` prints nothing at hand-back.
