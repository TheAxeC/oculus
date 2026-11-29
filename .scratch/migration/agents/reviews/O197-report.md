# O197 builder report: stopped at the first run of the cases

NOT done: no part of What to build 1 to 6 is built, and no file under `src`, `config`, `docs` or `tests` is changed. The first run of the cases on the unchanged tree found two cases the brief's own rules get wrong (case 22 and case 16, below), and the brief says to stop there before changing any code and hand back the first run with those cases. The step resumes on the orchestrator's ruling on both.

## Open items of the state file, verbatim

The section `## Open items (only what Axel must rule on; every report tells him these in plain words, decisions first, until he has ruled)` of `.scratch/migration/orchestrator-state.md` (lines 175-190 in the worktree, read with `sed -n 175,190p`) holds no item: its lines 176-186 are empty, and line 188 reads "An entry leaves this list for the closed log the moment Axel rules on it. What a review or a look found and no brief covered is not an open item: it is folded into an existing step in `plan.md` (Z468), never booked as a step of its own."

## The cases the brief's rules get wrong

### Case 22: a hub cannot reorder a vocabulary map

- The case: "A hub whose `deposit_statuses` lists `pending` before `deposited` (a hub override of the order): the Code group lists 'pending' before 'deposited'."
- The rule it runs under: What to build 1 makes both lists `MAP` in `VOCAB_SHAPES`. A `MAP` key merges by word: "a key named replaces oculus's entry of that key in oculus's place, a new key comes after oculus's keys in the order it is written, and `<key>: null` takes oculus's entry out" (`src/lib/data/sources/config/merge/in-place.ts:6-8`, the head comment of `config/catalogs/vocab.yml:4` says the same). A hub that writes `pending` before `deposited` therefore keeps oculus's order, deposited first; no hub file can move an oculus word earlier, since one map cannot both remove a word with `null` and write it again.
- The result it gives, run on the unchanged tree over `chips`, which is a `MAP` today: oculus's order and the merged order of a hub that names `parked` before `blocked` are the same (case-run program below):
  ```
  case 22 oculus chips order: ["blocked","parked","results-in","admin-prep","numbers-to-run","ai-tells"]
  case 22 hub naming parked before blocked: merged order: ["blocked","parked","results-in","admin-prep","numbers-to-run","ai-tells"]
  ```
  So under the brief's own merge rule the Code group of case 22 lists 'deposited' before 'pending'.
- Options for the ruling:
  1. Restate case 22 to the `MAP` rule: a word a hub adds comes after oculus's words in the Code group (for example `archived` after `none`), and a hub that names `pending` keeps it in oculus's place. Pro: it keeps the one merge rule every vocabulary map has (`stages`, `chips`, `statuses`, `tiers`) and ruling 793's shape. Con: a hub cannot change the order of oculus's deposit words.
  2. Make the two lists replaced whole, as `roles` is (`WHOLE`, a list of rows told apart by `key`). Pro: a hub sets its own order. Con: it changes the shape ruled in 793 (2) from maps to lists of rows, and a hub must copy every word to change one label or flag.
  3. Change the `MAP` merge so a hub's own order of the words it names wins. Con: it changes the order of every vocabulary map for every hub, a different concern from this step.
- Recommendation: option 1, since the order rule of the vocabulary maps is an established invariant that the case contradicts, and option 1 is the one consistent with What to build 1. It is also the option that costs least to carry out; that is not the reason for it.

### Case 16: the schema finding of a vocabulary select names no closest word

- The case: "A manifest whose deposit status is a word the list lacks (`depositd`): the schema gives its finding for a vocabulary select, naming the closest word when `closestWord` finds one (here `deposited`)". The brief's premise at "What is on the tree" line 25 says the schema check gives that finding "with the closest word (`closestWord`, `vocab-keys.ts:295`), for a word the list lacks (`wordHint`, `src/lib/data/snapshot/validate.ts:217-229`)".
- The premise does not reproduce. `wordHint` has three callers, the collection entry's `status` (`validate.ts:253`), a Position Lead's status and the manifest's `stage` (`validate.ts:359`, `checkManifestStage`); a manifest select with `foreign_key: vocab.<key>` is checked by the JSON schema's enum, worded at `src/lib/data/snapshot/schema/check.ts:267-289` as `findings.schema.no_key`, '{0} is {1}, which is not a key of {2}' (`config/text/findings.yml:346`), with no closest word.
- The result it gives, run on the unchanged tree over `form`, a vocabulary select today, written `journl` (closest word `journal`, one change away), and over `code_availability.status` as it is today, a select with `options`:
  ```
  case 16 schema findings: ["form is journl, which is not a key of vocab.forms","status is depositd, which is not one of none, review-anon, deposited"]
  ```
  With `code_availability.status` made a select with `foreign_key: vocab.deposit_statuses` (What to build 2), `depositd` gets the `no_key` sentence ('... is depositd, which is not a key of vocab.deposit_statuses'), which names no closest word, so case 16's "naming the closest word ... (here `deposited`)" does not hold under the brief's own rule. The brief's implied inputs say the same rule ("the schema's rule for every vocabulary select").
- Options for the ruling:
  1. Restate case 16 to the schema's rule for every vocabulary select: the `no_key` finding naming the field, the word and `vocab.deposit_statuses`, and no closest word; the card and the filter halves of the case stand. Pro: the step's items (What to build 2 and 3, decision 4) name no change to the schema check, and `form`, `tier` and `status.chips` read the same way. Con: a reader gets no suggested word for a misspelt status.
  2. Give every vocabulary select of the manifest the closest word in its schema finding (check.ts's enum wording reading the list's words through `closestWord`). Pro: one rule, and `form`, `tier` and the two statuses all gain the hint. Con: it changes the findings of every vocabulary select of every manifest, a different concern from this step, with its own catalog sentences.
  3. Word the two status fields' findings in `validate.ts` as `checkManifestStage` words `stage`, leaving the schema's finding out through `withoutValidated`. Con: it is a special case for two fields beside the general rule, and `validate.ts` is outside the step's paths.
- Recommendation: option 1 for this step, since it matches what the step builds and keeps one rule for every vocabulary select; option 2 is the better product if Axel wants the hint, as a step of its own. Option 1 is also the cheapest; that is not the reason for it.

## The cases' first run (unchanged tree, base 5f58b51e6)

Every case was run on the unchanged tree by the case-run program quoted below, or checked by reading where only a page or Push's write shows it. Each result is the code's behaviour today; the new lists do not exist yet, so a case's input in the new words reads under today's rules.

| Case | Checked by | Result on the unchanged tree |
|---|---|---|
| 1 | program; `CardFacts.svelte:142-151` read | `case 1 groups: ["role","tier","reproduced","code","sessions"]`; `case 1 code/reproduced groups: [[["none","pending",2]],[["1","reproduced",2]]]`; `case 1 card code tag: [["none","pending","reproduced tag"],["none","pending","reproduced tag"]]`. Both groups drawn; each card draws a 'pending' tag and a 'reproduced' tag. |
| 2 | program | `case 2 code group: [["deposited","deposited",1],["__none__","no code",1]]`; `pending` is not in `CODE_VALUES` (`presets.ts:372`), so it is not listed. |
| 3 | program | `case 3 include none on code: shown: ["a"]`; `case 3 include 0 on reproduced: shown: ["a"]`; `case 3 reproduced group: [["1","reproduced",2],["0","not reproduced",1]]`. |
| 4 | program | `case 4 exclude legacy: shown: ["b"]`. |
| 5 | program | `case 5 projects board all lead: groups: ["role","tier","reproduced","sessions"]` (the Role group is drawn); `case 5 coauthor board: role group: [["lead","Lead",0],["supervisor","Supervisor",0],["collaborator","Collaborator",1],["other","Other",0]]`. The input meant for `other` did not come out at `other` on this run; the input is chosen again for the run after the change. |
| 6 | program | `case 6 all legacy, include legacy: code group: [["legacy","no code",0]]`; `case 6 all legacy, no pick: code group: "no group"` (`legacy` is not in `CODE_VALUES`). |
| 7 | program | `case 7 tier on some: tier group: [["personal","Personal",1]]`: drawn. |
| 8 | program | `case 8 sessions none: groups: ["role","tier","reproduced","sessions"]`; `case 8 sessions group: [["none","no session",2]]`: drawn today. |
| 9 | program | `case 9 map groups: ["stage","role","tier","reproduced","code","sessions"]`; `case 9 map code group: [["deposited","deposited",2]]`; `case 9 collection groups: ["project_category","project_stage","project_tier","project_role"]`. A collection page's Projects section offers Form, Tier, Role and Pillar only (`PROJECT_FACETS`, `collection/bar.ts:91`), so it draws no Code group whatever the projects hold; the case's collection half holds without the rule. |
| 10 | reading | `deposit.ts:484` `const status = deposit.visibility === 'private' ? 'review-anon' : 'deposited';`: Push writes `deposited` or `review-anon` from code, reads no vocabulary, and a hub's `archived` changes nothing. |
| 11 | program | `case 11 deposit-before-reproduction: [...,"deposited: audit.msg_deposit_before_reproduction [\"2026-01-01\",\"2026-02-01\"]",...]`: raised for `deposited`, not for `pending`, `legacy` or `none` (the other lines are `audit.msg_missing_field ["results"]`, one per project). |
| 12 | program | `case 12 reproduced no date / legacy no date: ["r: audit.msg_missing_field [\"results\"]","l: audit.msg_missing_field [\"results\"]"]`: no no-date finding exists. |
| 13 | reading | `CardDetails.svelte:122-127` draws REPRODUCED for any `reproduced` map as its date and note (`reproducedWords`), so `legacy` with a note draws the note alone, and no label. |
| 14 | program | `case 14 card tag words: [["pending","no code"],["legacy","no code"],["none","pending"]]`; `case 14 reproduced tag: [true]`. |
| 15 | program | `case 15 facts review-anon: [{"field":"code","words":["anon"]}]`; `case 15 facts dated run: [{"field":"reproduced","words":["2026-03-01"]}]`; `case 15 facts legacy: [{"field":"reproduced","words":["reproduced"]}]`; `case 15 facts no status: []`. |
| 16 | program | `case 16 schema findings: ["form is journl, which is not a key of vocab.forms","status is depositd, which is not one of none, review-anon, deposited"]`; `case 16 card word: "no code"`; `case 16 filter order: "no group"`. The brief's rule gets the schema half wrong (above). |
| 17 | program | `case 17 merged has deposit_statuses: false`; `case 17 findings: ["key deposit_statuses is not one the hub's settings file takes; it is not applied"]`. |
| 18 | program | `case 18 form fields: [["code_availability.status","select",null,["none","review-anon","deposited"]],["reproduced.date","date",null,null],["reproduced.note","textarea",null,null]]`; `case 18 vocab choices: [[],[]]`. |
| 19 | program; reading | `case 19 facts date no status: [{"field":"reproduced","words":["2026-03-01"]}]`; `case 19 item reproduced, date no status: [true]`; the details draw the date (`CardDetails.svelte:122`). |
| 20 | program | `case 20 empty statuses: [["",true]]`: an empty deposit status is no status; an empty reproduced status still counts as reproduced. |
| 21 | program | `case 21 search: [["deposited","deposited",1]]`; `case 21 another group pick: [["deposited","deposited",1]]`; `case 21 map stage pick: [["deposited","deposited",1]]`: the group is drawn each time, with `pending` unlisted (not in `CODE_VALUES`). Mine only is the same path as the search (`boardFilter` counts under `quick`), and is run after the change. |
| 22 | program | `case 22 oculus chips order: [...]` and `case 22 hub naming parked before blocked: merged order: [...]`, the same order. The brief's rule gets the case wrong (above). |
| 23 | program | Under case 11's run: `shipped` and `dated` do not exist; only `deposited` and `review-anon` count (`audit/projects.ts:250`). |
| 24 | program | `case 14 card tag words`: `pending` draws 'no code', `none` draws 'pending'; no flag is read. |
| 25 | program | `case 25 one hub: hub group: [["one","one",2],["two","two",0]]`; `case 25 both hubs: hub group: [["one","one",1],["two","two",1]]`: drawn in both. The Present view's bar is `boardFilter` (`present/acts/filter.svelte.ts:107`, read). |
| 26 | reading | `codeLabel` (`tones.ts:350-352`) takes no hub: one label for every hub. |
| 27 | program | `case 27 groups: ["status","role","tier","reproduced","code","sessions"]`: the Code group of one value is drawn. |
| 28 | program; reading | `case 28 vocab findings now: []`; Push writes from code (`deposit.ts:484`). |
| 29 | program | `case 29 reproduced date soon: ["s: audit.msg_missing_field [\"results\"]"]`: no no-date finding. |
| 30 | program | `case 30 map stage group: [["exploring","exploring",2]]`; `case 30 collection category group: [["in-flight","in flight",2]]`: both drawn with one value. |
| implied | program | `case implied card words: [[" pending","no code"],["constructor","no code"],["__none__","no code"]]`; `case implied __none__ facet: [["deposited","deposited",1],["__none__","no code",1]]`: a status `__none__` is counted with the projects of no status. Push with no public word: reading of `deposit.ts:484`, it writes `deposited`. |

### The case-run program

Run from the worktree root: `env -u TMPDIR nice -n 10 npx vitest run --config .agents/scratch/O197/vitest.cases.config.ts --maxWorkers 1`, which printed `Test Files  1 passed (1)` after the `case` lines. Both files lived in `.agents/scratch/O197/` and are removed; their source is below so the run can be made again.

`.agents/scratch/O197/vitest.cases.config.ts`:

```ts
// The case-run program's vitest config: the repository's config with one project over the case
// file beside this one, which only prints each case's result.
import base from '../../../vite.config.ts';

export default (env: { mode: string; command: string }) => {
    const config = (base as (env: unknown) => Record<string, any>)(env);
    return {
        ...config,
        test: {
            ...config.test,
            expect: { requireAssertions: false },
            projects: [
                {
                    extends: true,
                    test: {
                        name: 'cases',
                        environment: 'node',
                        include: ['.agents/scratch/O197/*.case.ts']
                    }
                }
            ]
        }
    };
};
```

`.agents/scratch/O197/first.case.ts`:

```ts
// Case-run program, first run on the unchanged tree: prints what the code gives for each case's
// input of brief O197. It asserts nothing and writes nothing.
import { it } from 'vitest';
import { engineDir, loadConfig, textCatalog } from '../../../src/lib/data/sources/config.ts';
import { HUB_FILE } from '../../../src/lib/data/helpers/hub-names.ts';
import { setCatalog } from '../../../src/lib/state/shared/words/text.ts';
import { codeLabel, setVocab } from '../../../src/lib/state/shared/words/tones.ts';
import { boardItems } from '../../../src/lib/state/boards/board/items.ts';
import {
    NONE,
    mapPreset,
    presetFor,
    type BoardItem
} from '../../../src/lib/state/boards/board/presets.ts';
import { boardFilter } from '../../../src/lib/state/boards/board/filter-menu.ts';
import { mapBar } from '../../../src/lib/state/boards/structure/map-bar.ts';
import { collectionBar } from '../../../src/lib/state/boards/collection/bar.ts';
import { projectFacts } from '../../../src/lib/data/shapes/project-facts.ts';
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
setVocab({ primary: null, lists: {}, order: [], own: CONFIG, ownCollections: [] });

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
const items = (view: string, projects: Project[]): BoardItem[] =>
    boardItems(snapshotOf(projects), presetFor(view, CONFIG));
const bar = (view: string, projects: Project[], saved: unknown = {}, hubs: string[] = []) => {
    const preset = presetFor(view, CONFIG);
    return boardFilter(items(view, projects), preset, true, hubs, saved, null);
};
const groupIds = (b: { groups: { id: string }[] }): string[] => b.groups.map((g) => g.id);
const group = (b: { groups: { id: string; items: { id: string; label: string; count: number }[] }[] }, id: string) =>
    b.groups.find((g) => g.id === id)?.items.map((one) => [one.id, one.label, one.count]) ?? 'no group';
const code = (status: string): Over => ({ codeAvailability: { status } });
const repro = (map: Record<string, string>): Over => ({ reproduced: map } as Over);
const shown = (b: { shown: BoardItem[] }): string[] => b.shown.map((one) => one.id).sort();

function audit(projects: Project[], config: Record<string, unknown> = CONFIG): string[] {
    const found: string[] = [];
    const input = { hub: '/h', root: '', primary: true, projects, rules: auditRules(config), layout: { provisionalMark: '' } };
    gaps(input as never, (f) => found.push(`${f.scope}: ${f.key} ${JSON.stringify(f.args)}`));
    return found;
}

function facts(p: Project, config: Record<string, unknown> = CONFIG) {
    return projectFacts(p, { record: () => undefined, vocab: config, catalog: CATALOG })
        .filter((f) => f.field === 'code' || f.field === 'reproduced');
}

it('first run', () => {
    // 1
    const personal = [1, 2].map((n) =>
        project(`p${n}`, { tier: 'personal', lead: [SELF], stage: 'exploring', ...code('none'), ...repro({ status: 'none' }) } as Partial<Project>)
    );
    const b1 = bar('personal', personal);
    log('1 groups', groupIds(b1));
    log('1 code/reproduced groups', [group(b1, 'code'), group(b1, 'reproduced')]);
    log('1 card code tag', items('personal', personal).map((one) => [one.code, one.code === '' ? 'no tag' : codeLabel(one.code), one.reproduced ? 'reproduced tag' : 'no tag']));
    // 2
    const b2 = bar('projects', [research('a', code('deposited')), research('b', code('pending')), research('c')]);
    log('2 code group', group(b2, 'code'));
    // 3
    const three = [research('a'), research('b', code('legacy')), research('c', code('none'))];
    log('3 include none on code: shown', shown(bar('projects', three, { filters: { code: [NONE] } })));
    const threeR = [research('a'), research('b', repro({ status: 'legacy' })), research('c', repro({ status: 'none' }))];
    log('3 include 0 on reproduced: shown', shown(bar('projects', threeR, { filters: { reproduced: ['0'] } })));
    log('3 reproduced group', group(bar('projects', threeR), 'reproduced'));
    // 4
    log('4 exclude legacy: shown', shown(bar('projects', [research('a', code('legacy')), research('b')], { excluded: { code: ['legacy'] } })));
    // 5
    log('5 projects board all lead: groups', groupIds(bar('projects', [research('a'), research('b')])));
    const co = [
        research('x', { lead: ['pirmani'], collaborators: [SELF] }),
        research('y', { lead: ['pirmani'], collaborators: ['peeters'] })
    ];
    log('5 coauthor board: role group', group(bar('coauthor', co), 'role'));
    // 6
    log('6 all legacy, include legacy: code group', group(bar('projects', [research('a', code('legacy')), research('b', code('legacy'))], { filters: { code: ['legacy'] } }), 'code'));
    log('6 all legacy, no pick: code group', group(bar('projects', [research('a', code('legacy')), research('b', code('legacy'))]), 'code'));
    // 7
    const mp = mapPreset(CONFIG);
    const seven = boardItems(snapshotOf([research('a', { tier: 'personal' }), research('b', { tier: undefined })]), mp);
    log('7 tier on some: tier group', group(boardFilter(seven, mp, true, [], {}, null), 'tier'));
    // 8
    log('8 sessions none: groups', groupIds(bar('projects', [research('a'), research('b')])));
    log('8 sessions group', group(bar('projects', [research('a'), research('b')]), 'sessions'));
    // 9
    const nine = boardItems(snapshotOf([research('a', code('deposited')), research('b', code('deposited'))]), mp);
    const m9 = mapBar({ items: nine, preset: mp, filters: {}, excluded: {}, search: '', mine: false, named: true, hubs: [], config: CONFIG });
    log('9 map groups', groupIds(m9));
    log('9 map code group', group(m9, 'code'));
    const c9 = collectionBar({
        entries: [{ id: 'e1', title: 'e1', fields: { title: 'e1' }, file: '/c.yml', index: 0 }],
        schemas: [[{ field: 'title', type: 'text', primary_key: true }]],
        filters: {}, excluded: {}, search: '', mine: false, config: CONFIG, self: new Set([SELF]), hubs: [], noFunding: 0,
        strips: { of: () => nine, unfunded: [], preset: mp }
    } as never);
    log('9 collection groups', groupIds(c9));
    // 11, 12, 23, 29
    const dated = (status: string) => research(status, { ...code(status), codeAvailability: { status, date: '2026-01-01' }, ...repro({ status: 'reproduced', date: '2026-02-01' }) });
    log('11 deposit-before-reproduction', audit(['deposited', 'pending', 'legacy', 'none'].map(dated)));
    log('12 reproduced no date / legacy no date', audit([research('r', repro({ status: 'reproduced' })), research('l', repro({ status: 'legacy' }))]));
    log('29 reproduced date soon', audit([research('s', repro({ status: 'reproduced', date: 'soon' }))]));
    // 14, 24
    log('14 card tag words', ['pending', 'legacy', 'none'].map((s) => [s, codeLabel(s)]));
    log('14 reproduced tag', items('projects', [research('r', repro({ status: 'reproduced' }))]).map((one) => one.reproduced));
    // 15, 19
    log('15 facts review-anon', facts(research('a', code('review-anon'))));
    log('15 facts dated run', facts(research('a', repro({ status: 'reproduced', date: '2026-03-01' }))));
    log('15 facts legacy', facts(research('a', repro({ status: 'legacy' }))));
    log('15 facts no status', facts(research('a')));
    log('19 facts date no status', facts(research('a', repro({ date: '2026-03-01' }))));
    log('19 item reproduced, date no status', items('projects', [research('a', repro({ date: '2026-03-01' }))]).map((one) => one.reproduced));
    // 16
    const ctx = { lists: listsOf({}, vocabLists(CONFIG, VOCAB_FILE_KEYS)), problems: [], at: '' };
    const schema = recordSchema(
        [
            { field: 'form', type: 'select', foreign_key: ['vocab.forms'] },
            { field: 'status', type: 'select', options: ['none', 'review-anon', 'deposited'] }
        ] as never,
        ctx as never
    );
    const doc = { name: 'm', file: '/x/project.yml', text: 'form: journl\nstatus: depositd\n' };
    log('16 schema findings', checkDocument(doc, { m: schemaText(schema) }, createChecker(), CATALOG).map((f) => f.message));
    log('16 card word', codeLabel('depositd'));
    log('16 filter order', group(bar('projects', [research('a', code('depositd')), research('b')]), 'code'));
    // 17
    const h17 = hubConfig('deposit_statuses: { legacy: null }\n');
    log('17 merged has deposit_statuses', Object.hasOwn(h17.config, 'deposit_statuses'));
    log('17 findings', h17.findings.map((f) => f.message));
    // 18
    log('18 form fields', formFields(CONFIG).filter((f) => f.field.startsWith('code_availability.status') || f.field.startsWith('reproduced.')).map((f) => [f.field, f.type, f.foreign_key, f.options]));
    log('18 vocab choices', [vocabChoices(CONFIG, 'vocab.deposit_statuses'), vocabChoices(CONFIG, 'vocab.reproduced_statuses')]);
    // 20
    log('20 empty statuses', items('projects', [research('a', { ...code(''), ...repro({ status: '' }) })]).map((one) => [one.code, one.reproduced]));
    // 21
    const t21 = [research('alpha', code('deposited')), research('beta', code('pending'))];
    log('21 search', group(bar('projects', t21, { search: 'alpha' }), 'code'));
    log('21 another group pick', group(bar('projects', [research('alpha', { ...code('deposited'), form: 'journal' }), research('beta', code('pending'))], { filters: { form: ['journal'] } }), 'code'));
    const i21 = boardItems(snapshotOf([research('alpha', { ...code('deposited'), stage: 'in-prep' }), research('beta', code('pending'))]), mp);
    log('21 map stage pick', group(mapBar({ items: i21, preset: mp, filters: { stage: ['in-prep'] }, excluded: {}, search: '', mine: false, named: true, hubs: [], config: CONFIG }), 'code'));
    // 22
    const h22 = hubConfig('chips:\n  parked: { label: x, icon: black }\n  blocked: { label: y, icon: purple, blocked: true }\n');
    log('22 oculus chips order', Object.keys(CONFIG.chips as object));
    log('22 hub naming parked before blocked: merged order', Object.keys(h22.config.chips as object));
    // 25
    const two = [research('a', { root: 'one' }), research('b', { root: 'one' })];
    log('25 one hub: hub group', group(bar('projects', two, {}, ['one', 'two']), 'hub'));
    log('25 both hubs: hub group', group(bar('projects', [research('a', { root: 'one' }), research('b', { root: 'two' })], {}, ['one', 'two']), 'hub'));
    // 27
    const b27 = bar('projects', [research('a', { chips: ['parked', 'blocked'], ...code('deposited') })]);
    log('27 groups', groupIds(b27));
    // 28 and 10: vocabulary findings of the current config
    log('28 vocab findings now', vocabFindings(CONFIG, () => 'vocab.yml', CATALOG).map((f) => f.message));
    // 30
    const i30 = boardItems(snapshotOf([research('a'), research('b')]), mp);
    const m30 = mapBar({ items: i30, preset: mp, filters: {}, excluded: {}, search: '', mine: false, named: true, hubs: [], config: CONFIG });
    log('30 map stage group', group(m30, 'stage'));
    const c30 = collectionBar({
        entries: [{ id: 'e1', title: 'e1', fields: { title: 'e1' }, file: '/c.yml', index: 0 }],
        schemas: [[{ field: 'title', type: 'text', primary_key: true }]],
        filters: {}, excluded: {}, search: '', mine: false, config: CONFIG, self: new Set([SELF]), hubs: [], noFunding: 0,
        strips: { of: () => i30, unfunded: [], preset: mp }
    } as never);
    log('30 collection category group', group(c30, 'project_category'));
    // implied
    log('implied card words', [' pending', 'constructor', NONE].map((s) => [s, codeLabel(s)]));
    log('implied __none__ facet', group(bar('projects', [research('a', code(NONE)), research('b', code('deposited'))]), 'code'));
});
```

The output, every `case` line as printed (50 lines):

```
case 1 groups: ["role","tier","reproduced","code","sessions"]
case 1 code/reproduced groups: [[["none","pending",2]],[["1","reproduced",2]]]
case 1 card code tag: [["none","pending","reproduced tag"],["none","pending","reproduced tag"]]
case 2 code group: [["deposited","deposited",1],["__none__","no code",1]]
case 3 include none on code: shown: ["a"]
case 3 include 0 on reproduced: shown: ["a"]
case 3 reproduced group: [["1","reproduced",2],["0","not reproduced",1]]
case 4 exclude legacy: shown: ["b"]
case 5 projects board all lead: groups: ["role","tier","reproduced","sessions"]
case 5 coauthor board: role group: [["lead","Lead",0],["supervisor","Supervisor",0],["collaborator","Collaborator",1],["other","Other",0]]
case 6 all legacy, include legacy: code group: [["legacy","no code",0]]
case 6 all legacy, no pick: code group: "no group"
case 7 tier on some: tier group: [["personal","Personal",1]]
case 8 sessions none: groups: ["role","tier","reproduced","sessions"]
case 8 sessions group: [["none","no session",2]]
case 9 map groups: ["stage","role","tier","reproduced","code","sessions"]
case 9 map code group: [["deposited","deposited",2]]
case 9 collection groups: ["project_category","project_stage","project_tier","project_role"]
case 11 deposit-before-reproduction: ["deposited: audit.msg_missing_field [\"results\"]","deposited: audit.msg_deposit_before_reproduction [\"2026-01-01\",\"2026-02-01\"]","pending: audit.msg_missing_field [\"results\"]","legacy: audit.msg_missing_field [\"results\"]","none: audit.msg_missing_field [\"results\"]"]
case 12 reproduced no date / legacy no date: ["r: audit.msg_missing_field [\"results\"]","l: audit.msg_missing_field [\"results\"]"]
case 29 reproduced date soon: ["s: audit.msg_missing_field [\"results\"]"]
case 14 card tag words: [["pending","no code"],["legacy","no code"],["none","pending"]]
case 14 reproduced tag: [true]
case 15 facts review-anon: [{"field":"code","words":["anon"]}]
case 15 facts dated run: [{"field":"reproduced","words":["2026-03-01"]}]
case 15 facts legacy: [{"field":"reproduced","words":["reproduced"]}]
case 15 facts no status: []
case 19 facts date no status: [{"field":"reproduced","words":["2026-03-01"]}]
case 19 item reproduced, date no status: [true]
case 16 schema findings: ["form is journl, which is not a key of vocab.forms","status is depositd, which is not one of none, review-anon, deposited"]
case 16 card word: "no code"
case 16 filter order: "no group"
case 17 merged has deposit_statuses: false
case 17 findings: ["key deposit_statuses is not one the hub's settings file takes; it is not applied"]
case 18 form fields: [["code_availability.status","select",null,["none","review-anon","deposited"]],["reproduced.date","date",null,null],["reproduced.note","textarea",null,null]]
case 18 vocab choices: [[],[]]
case 20 empty statuses: [["",true]]
case 21 search: [["deposited","deposited",1]]
case 21 another group pick: [["deposited","deposited",1]]
case 21 map stage pick: [["deposited","deposited",1]]
case 22 oculus chips order: ["blocked","parked","results-in","admin-prep","numbers-to-run","ai-tells"]
case 22 hub naming parked before blocked: merged order: ["blocked","parked","results-in","admin-prep","numbers-to-run","ai-tells"]
case 25 one hub: hub group: [["one","one",2],["two","two",0]]
case 25 both hubs: hub group: [["one","one",1],["two","two",1]]
case 27 groups: ["status","role","tier","reproduced","code","sessions"]
case 28 vocab findings now: []
case 30 map stage group: [["exploring","exploring",2]]
case 30 collection category group: [["in-flight","in flight",2]]
case implied card words: [[" pending","no code"],["constructor","no code"],["__none__","no code"]]
case implied __none__ facet: [["deposited","deposited",1],["__none__","no code",1]]
```

## DONE / NOT DONE

| Item | State | Proof |
|---|---|---|
| First run of every case on the unchanged tree | DONE | the program above, `Test Files  1 passed (1)`, 50 `case` lines |
| What to build 1 to 6 | NOT DONE | stopped by the brief at cases 22 and 16; `git status --short` in the worktree prints only this report |
| Verify list 1 to 9 | NOT DONE | not run, since nothing is changed |

## Files

No file of the tree is changed: `git status --short` in the worktree prints only `?? .scratch/migration/agents/reviews/O197-report.md`, this report. `.agents/scratch/` is removed (`ls .agents` prints `plan.yaml`).

## Edits to assertions, allow lists or predicates

None; no test is changed.

## Commands run

- The case-run program ran four times over its one file; the run quoted is the last. No whole-suite command was run, and no test file of the repository was run.

## What the step will need beyond its path list, found while reading (no change made)

These are named now so the ruling can cover them; each is a file under `src` the brief says to change and name rather than book.

- `src/lib/data/shapes/catalog-files/vocab.ts`: `VOCAB_FILE_KEYS` (`:613`) is `Object.keys(vocabFileShape.shape)`, which `vocabLists` reads (`schema/run.ts:482`) for the `vocab.<key>` lists of the manifest schema, so the two new keys need rows in that shape for `foreign_key: vocab.deposit_statuses` to name a list, and the hub layer checks a hub's merged map against the same shape.
- `src/lib/server/content/audit/rules.ts`: the audit reads the config only through `AuditRules` (`auditRules`, `:163-199`), so the `shipped` and `dated` words are read there, beside `waitingStatus` and `liveStages`.

## Anything in the brief that was wrong or impossible

- Case 22 contradicts the `MAP` merge rule What to build 1 sets (above, with the run).
- The premise at "What is on the tree" line 25, that the schema check names the closest word for a vocabulary select through `wordHint`, does not reproduce (above, with the run and `validate.ts:253`, `:359`, `check.ts:267-289`); case 16 rests on it.
- Case 9's collection half holds without the rule, since a collection page's Projects section draws no Code group (`PROJECT_FACETS = ['form', 'tier', 'role', 'pillar']`, `collection/bar.ts:91`). This is no wrong result, and the rule still applies to the section's Tier, Role and Form groups.
