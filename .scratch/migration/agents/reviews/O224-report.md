NOT done: the brief's test list is not all green. In the last round, 81 of 83 test files passed and two tests timed out at vitest's 5000 ms limit before reaching their assertion: `tests/checks/source/catalog-file-keys.test.ts` 'has a reader for every top-level key of every catalog file' and `tests/checks/source/history.test.ts` 'names no package id, date or session in any comment'. Run alone once more, they timed out again (6174 ms and 6968 ms) at a load average of 7.74. Their verdict is not verified; `npm run test:quick` at landing runs them. Everything else in the brief is built and checked as the table below says.

# O224 report: a project strip's marks on the project's own button

## Open items of the state file, verbatim

The section "## Open items (only what Axel must rule on; every report tells him these in plain words, decisions first, until he has ruled)" of `.scratch/migration/orchestrator-state.md` (line 189) holds no entry. Its closing sentence is: "An entry leaves this list for the closed log the moment Axel rules on it. What a review or a look found and no brief covered is not an open item: it is folded into an existing step in `plan.md` (Z468), never booked as a step of its own."

## The cases' first run (unchanged tree)

The first run used a case-run program, `.agents/scratch/o224-cases.case.ts`, run under its own vitest config `.agents/scratch/vitest.config.ts`. The config was `sveltekit()` plus `test: { include: ['.agents/scratch/o224-cases.case.ts'], environment: 'node', maxWorkers: 1 }`, because `cross-links.ts` imports a `.svelte.ts` module that plain node cannot run. The command was `O224_MODE=base nice -n 10 npx vitest run --config .agents/scratch/vitest.config.ts --reporter=dot`. Each case and its output, as printed:

- C1: `[{"type":"category","count":1,"members":[{"id":"home:hccnet-fl-sweden","label":"HCCNet FL Sweden","stage":"nascent"}],"warn":true,"category":{"key":"idea","label":"ideas","labels":{"one":"idea","other":"ideas"},"color":"#7c5cff"}}]`. The group is flagged; the member has no mark and no states.
- C2: `[{"type":"category","count":1,"members":[{"id":"home:waits","label":"waits","stage":"nascent"}],"warn":false,...}]`. `waiting-on:` gives no flag.
- C3: `[... {"id":"home:rests","label":"rests","stage":"nascent"}],"warn":false ...]`. There is no parked mark.
- C4: `[{"type":"category","count":2,"members":[{"id":"home:a-stuck",...},{"id":"home:b-rests",...}],"warn":true,...}]`. There are no lines.
- C5: `[{"type":"category","count":2,"members":[{"id":"home:plain-one",...},{"id":"home:plain-two",...}],"warn":false,...}]`
- C6: `[... {"id":"home:names","label":"names","stage":"nascent"}],"warn":false ...]`. There are no names.
- C7: `[... {"id":"old:rests","label":"rests","stage":"nascent"}],"warn":false ...]`
- C8: `[{"type":"stage","count":2,"members":[{"id":"home:stopped-stuck","label":"stopped-stuck","stage":"stopped"},{"id":"home:stopped-rests","label":"stopped-rests","stage":"stopped"}],"warn":false,"stage":{"word":"stopped","label":"stopped","glyph":"archived"}}]`. A stage group is never flagged.
- C9: `{"warn":"/!\\","waiting":"(w)","parked":null}`. There is no `parked` glyph.
- C10 person: `[{"key":"lead","label":"Lead","groups":[{"type":"category","count":1,"members":[{"id":"home:led","label":"led","stage":"nascent"}],"warn":false,...}]}]`
- C10 funding: `[{"type":"category","count":1,"members":[{"id":"home:funded","label":"funded","stage":"nascent"}],"warn":false,...}]`
- C11: `[... {"id":"home:all-three","label":"all-three","stage":"nascent"}],"warn":true ...]`
- C12: `[... {"id":"home:blank","label":"blank","stage":"nascent"}],"warn":false ...]`
- C13: `[... {"id":"home:self-wait","label":"Self","stage":"nascent"}],"warn":false ...]`
- C14: `[{"type":"category","count":2,"members":[{"id":"home:x","label":"x",...},{"id":"lab:x","label":"x",...}],"warn":true,...}]`. There are no hub words.
- C15: `[... {"id":"lab:holds","label":"holds","stage":"nascent"}],"warn":false ...]`
- C16: `[... {"id":"home:lone","label":"lone","stage":"nascent"}],"warn":true ...]`
- C17: `C17 shipped parked row: {"label":"parked (not being worked)","icon":"black"}`, `C17 shape with parked: true: ["chips.parked: Unrecognized key: \"parked\""]`, `C17 config findings: []`. The shape refuses the new flag.
- C18: `C18 chips.fields: ["key","label","icon","blocked"]`. There is no `parked` field. This line comes from a second base run of the same program after its options path was corrected to `options.options.chips.fields`.

Lines shortened above with `...` repeat the category object `{"key":"idea","label":"ideas","labels":{"one":"idea","other":"ideas"},"color":"#7c5cff"}` of C1. The brief's rules get no case wrong: each rule, applied to the input, gives the result the case states (see the final run below). C6's "two values naming one person" was run as two equal ids, which is how the snapshot hands them over: `src/lib/data/snapshot/hubs/merge.ts:157-163` resolves a bare key and its hub-qualified id to one id and removes duplicates.

The final run uses the same program with `O224_MODE=new` and was run after the last change. Each line as printed:

```
C1: [{"type":"category","count":1,"members":[{"id":"home:hccnet-fl-sweden","label":"HCCNet FL Sweden","stage":"nascent","mark":"blocked","states":["blocked (external)","waiting on Mattias Ekstedt"]}],"mark":"blocked","lines":["HCCNet FL Sweden: blocked (external), waiting on Mattias Ekstedt"],"category":{"key":"idea","label":"ideas","labels":{"one":"idea","other":"ideas"},"color":"#7c5cff"}}]
C2: [{"type":"category","count":1,"members":[{"id":"home:waits","label":"waits","stage":"nascent","mark":"waiting","states":["waiting on Amir"]}],"mark":"blocked","lines":["waits: waiting on Amir"],"category":{"key":"idea","label":"ideas","labels":{"one":"idea","other":"ideas"},"color":"#7c5cff"}}]
C3: [{"type":"category","count":1,"members":[{"id":"home:rests","label":"rests","stage":"nascent","mark":"parked","states":["parked (not being worked)"]}],"mark":"parked","lines":["rests: parked (not being worked)"],"category":{"key":"idea","label":"ideas","labels":{"one":"idea","other":"ideas"},"color":"#7c5cff"}}]
C4: [{"type":"category","count":2,"members":[{"id":"home:a-stuck","label":"a-stuck","stage":"nascent","mark":"blocked","states":["blocked (external)"]},{"id":"home:b-rests","label":"b-rests","stage":"nascent","mark":"parked","states":["parked (not being worked)"]}],"mark":"blocked","lines":["a-stuck: blocked (external)","b-rests: parked (not being worked)"],"category":{"key":"idea","label":"ideas","labels":{"one":"idea","other":"ideas"},"color":"#7c5cff"}}]
C5: [{"type":"category","count":2,"members":[{"id":"home:plain-one","label":"plain-one","stage":"nascent","mark":null,"states":[]},{"id":"home:plain-two","label":"plain-two","stage":"nascent","mark":null,"states":[]}],"mark":null,"lines":[],"category":{"key":"idea","label":"ideas","labels":{"one":"idea","other":"ideas"},"color":"#7c5cff"}}]
C6: [{"type":"category","count":1,"members":[{"id":"home:names","label":"names","stage":"nascent","mark":"waiting","states":["waiting on a reviewer, Mattias Ekstedt"]}],"mark":"blocked","lines":["names: waiting on a reviewer, Mattias Ekstedt"],"category":{"key":"idea","label":"ideas","labels":{"one":"idea","other":"ideas"},"color":"#7c5cff"}}]
C7: [{"type":"category","count":1,"members":[{"id":"old:rests","label":"rests","stage":"nascent","mark":null,"states":[]}],"mark":null,"lines":[],"category":{"key":"idea","label":"ideas","labels":{"one":"idea","other":"ideas"},"color":"#7c5cff"}}]
C8: [{"type":"stage","count":2,"members":[{"id":"home:stopped-stuck","label":"stopped-stuck","stage":"stopped","mark":"blocked","states":["blocked (external)"]},{"id":"home:stopped-rests","label":"stopped-rests","stage":"stopped","mark":"parked","states":["parked (not being worked)"]}],"mark":"blocked","lines":["stopped-stuck: blocked (external)","stopped-rests: parked (not being worked)"],"stage":{"word":"stopped","label":"stopped","glyph":"archived"}}]
C9: {"warn":"/!\\","waiting":"(w)","parked":"||"}
C10 person: [{"key":"lead","label":"Lead","groups":[{"type":"category","count":1,"members":[{"id":"home:led","label":"led","stage":"nascent","mark":"waiting","states":["waiting on Mattias Ekstedt"]}],"mark":"blocked","lines":["led: waiting on Mattias Ekstedt"],"category":{"key":"idea","label":"ideas","labels":{"one":"idea","other":"ideas"},"color":"#7c5cff"}}]}]
C10 funding: [{"type":"category","count":1,"members":[{"id":"home:funded","label":"funded","stage":"nascent","mark":"waiting","states":["waiting on Mattias Ekstedt"]}],"mark":"blocked","lines":["funded: waiting on Mattias Ekstedt"],"category":{"key":"idea","label":"ideas","labels":{"one":"idea","other":"ideas"},"color":"#7c5cff"}}]
C11: [{"type":"category","count":1,"members":[{"id":"home:all-three","label":"all-three","stage":"nascent","mark":"blocked","states":["blocked (external)","waiting on Mattias Ekstedt","parked (not being worked)"]}],"mark":"blocked","lines":["all-three: blocked (external), waiting on Mattias Ekstedt, parked (not being worked)"],"category":{"key":"idea","label":"ideas","labels":{"one":"idea","other":"ideas"},"color":"#7c5cff"}}]
C12: [{"type":"category","count":1,"members":[{"id":"home:blank","label":"blank","stage":"nascent","mark":null,"states":[]}],"mark":null,"lines":[],"category":{"key":"idea","label":"ideas","labels":{"one":"idea","other":"ideas"},"color":"#7c5cff"}}]
C13: [{"type":"category","count":1,"members":[{"id":"home:self-wait","label":"Self","stage":"nascent","mark":"waiting","states":["waiting on Self"]}],"mark":"blocked","lines":["Self: waiting on Self"],"category":{"key":"idea","label":"ideas","labels":{"one":"idea","other":"ideas"},"color":"#7c5cff"}}]
C14: [{"type":"category","count":2,"members":[{"id":"home:x","label":"x","stage":"nascent","mark":"blocked","states":["blocked (external)"]},{"id":"lab:x","label":"x","stage":"nascent","mark":"blocked","states":["held up (lab)"]}],"mark":"blocked","lines":["x: blocked (external)","x: held up (lab)"],"category":{"key":"idea","label":"ideas","labels":{"one":"idea","other":"ideas"},"color":"#7c5cff"}}]
C15: [{"type":"category","count":1,"members":[{"id":"lab:holds","label":"holds","stage":"nascent","mark":"parked","states":["on hold"]}],"mark":"parked","lines":["holds: on hold"],"category":{"key":"idea","label":"ideas","labels":{"one":"idea","other":"ideas"},"color":"#7c5cff"}}]
C16: [{"type":"category","count":1,"members":[{"id":"home:lone","label":"lone","stage":"nascent","mark":"blocked","states":["blocked (external)"]}],"mark":"blocked","lines":["lone: blocked (external)"],"category":{"key":"idea","label":"ideas","labels":{"one":"idea","other":"ideas"},"color":"#7c5cff"}}]
C17 shipped parked row: {"label":"parked (not being worked)","icon":"black","parked":true}
C17 shape with parked: true: "read"
C17 config findings: []
C18 chips.fields: ["key","label","icon","blocked","parked"]
```

How to read these lines against the brief: a group's `mark` of `blocked` is drawn as the red warning icon and `parked` as the muted pause icon. A member's `mark` picks its glyph. The member's tooltip is its `label` followed by its `states`, one per line. The folded head's tooltip is the group's `lines`, one per line. The drawing itself is checked at the look on landing: C9's glyphs on screen, C10's strip drawn through `EntryCard.svelte`, C18's toggle, and C8's `oneOpen` behaviour (every folded group shows its head mark and the open one shows none, from `CrossLinks.svelte`, which draws the head mark under `{#if !isOpen(groupKey(group))}`).

The program's source, as run (its `it` call only lets vitest load the file):

```ts
// Case-run program of O224: prints what the strip's model gives for each case of the brief.
// O224_MODE=base calls the signatures of the unchanged tree, O224_MODE=new those of the step.
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { it } from 'vitest';
import { loadConfig } from '../../src/lib/data/sources/config/merge/merge.ts';
import { textCatalog } from '../../src/lib/data/sources/config/merge/text.ts';
import { setCatalog } from '../../src/lib/state/shared/words/text.ts';
import * as links from '../../src/lib/state/boards/structure/cross-links.ts';
import { vocabFileShape } from '../../src/lib/data/shapes/catalog-files/vocab.ts';

const MODE = process.env.O224_MODE ?? 'base';
const engine = process.cwd();
const { config, findings } = loadConfig(engine);
setCatalog(textCatalog(config));

type P = Record<string, unknown>;
const project = (id: string, over: P = {}): P => ({
    id,
    root: id.split(':')[0],
    title: id.split(':')[1],
    stage: 'nascent',
    chips: [],
    waitingOn: [],
    lead: [],
    supervisors: [],
    collaborators: [],
    fundingIds: [],
    resourceIds: [],
    relatedIds: [],
    ...over
});
const clone = (one: P): P => structuredClone(one);
const names = {
    people: { 'home:ekstedt': 'Mattias Ekstedt', 'home:amir': 'Amir' } as Record<string, string>,
    projects: {} as Record<string, unknown>
};

// The words of the hub 'lab': its own blocked chip label, and a chip of its own carrying parked.
const lab = clone(config);
const labChips = lab.chips as P;
labChips.blocked = { label: 'held up (lab)', icon: 'purple', blocked: true };
labChips['on-hold'] = { label: 'on hold', icon: 'black', parked: true };
// The words of the hub 'old': the chips of the unchanged tree, no parked flag on any chip.
const old = clone(config);
(old.chips as P).parked = { label: 'parked (not being worked)', icon: 'black' };
const wordsOf = (hub?: string): Record<string, unknown> =>
    hub === 'lab' ? lab : hub === 'old' ? old : config;

function groups(projects: P[], archival = false): unknown {
    names.projects = Object.fromEntries(projects.map((one) => [one.id, one]));
    const run = links.groupProjects as (...args: unknown[]) => unknown;
    return MODE === 'base'
        ? run(projects, config, wordsOf, archival)
        : run(projects, config, names, wordsOf, archival);
}

function stage(word: string, projects: P[]): unknown {
    names.projects = Object.fromEntries(projects.map((one) => [one.id, one]));
    const run = links.stageGroup as (...args: unknown[]) => unknown;
    const head = { word, label: word, glyph: 'archived' };
    return MODE === 'base' ? run(head, projects) : run(head, projects, config, names, wordsOf);
}

function show(name: string, value: unknown): void {
    console.log(`${name}: ${JSON.stringify(value)}`);
}

const sweden = project('home:hccnet-fl-sweden', {
    title: 'HCCNet FL Network (Sweden)',
    short: 'HCCNet FL Sweden',
    chips: ['blocked'],
    waitingOn: ['home:ekstedt']
});
show('C1', groups([sweden]));
show('C2', groups([project('home:waits', { waitingOn: ['home:amir'] })]));
show('C3', groups([project('home:rests', { chips: ['parked'] })]));
show(
    'C4',
    groups([project('home:a-stuck', { chips: ['blocked'] }), project('home:b-rests', { chips: ['parked'] })])
);
show('C5', groups([project('home:plain-one'), project('home:plain-two')]));
show(
    'C6',
    groups([project('home:names', { waitingOn: ['a reviewer', 'home:ekstedt', 'home:ekstedt'] })])
);
show('C7', groups([project('old:rests', { chips: ['parked'] })]));
show('C8', [
    stage('stopped', [
        project('home:stopped-stuck', { stage: 'stopped', chips: ['blocked'] }),
        project('home:stopped-rests', { stage: 'stopped', chips: ['parked'] })
    ])
]);
const glyphs = parse(readFileSync('config/catalogs/glyphs.yml', 'utf8')).glyphs as P;
show('C9', { warn: glyphs.warn, waiting: glyphs.waiting, parked: glyphs.parked ?? null });
const leadProject = project('home:led', { lead: ['home:axel'], waitingOn: ['home:ekstedt'] });
const fundedProject = project('home:funded', { fundingIds: ['home:zonmw'], waitingOn: ['home:ekstedt'] });
const person = { id: 'home:axel', root: 'home', fields: {} };
const scheme = { id: 'home:zonmw', root: 'home', fields: {} };
names.projects = { [leadProject.id as string]: leadProject, [fundedProject.id as string]: fundedProject };
const role = links.roleLinks as (...args: unknown[]) => unknown;
const cross = links.crossLinks as (...args: unknown[]) => unknown;
show(
    'C10 person',
    MODE === 'base'
        ? role(person, { registry: 'people' }, [leadProject], config, wordsOf)
        : role(person, { registry: 'people' }, [leadProject], config, names, wordsOf)
);
show(
    'C10 funding',
    MODE === 'base'
        ? cross(scheme, { registry: 'funding' }, [fundedProject], [], config, wordsOf)
        : cross(scheme, { registry: 'funding' }, [fundedProject], [], config, names, wordsOf)
);
show(
    'C11',
    groups([project('home:all-three', { chips: ['blocked', 'parked'], waitingOn: ['home:ekstedt'] })])
);
show('C12', groups([project('home:blank', { waitingOn: [' '] })]));
show(
    'C13',
    groups([project('home:self-wait', { short: 'Self', waitingOn: ['home:self-wait'] })])
);
show(
    'C14',
    groups([project('home:x', { chips: ['blocked'] }), project('lab:x', { chips: ['blocked'] })])
);
show('C15', groups([project('lab:holds', { chips: ['on-hold'] })]));
show('C16', groups([project('home:lone', { chips: ['blocked'] })]));
const shipped = parse(readFileSync('config/catalogs/vocab.yml', 'utf8'));
const withFlag = clone(shipped);
withFlag.chips.parked.parked = true;
const read = vocabFileShape.safeParse(withFlag);
show('C17 shipped parked row', shipped.chips.parked);
show('C17 shape with parked: true', read.success ? 'read' : read.error.issues.map((one) => `${one.path.join('.')}: ${one.message}`));
show('C17 config findings', findings.map((one) => one.message ?? one));
const options = parse(readFileSync('config/options/catalogs/vocab.yml', 'utf8'));
show('C18 chips.fields', Object.keys(options.options.chips.fields));
it('prints the cases', () => undefined);
```

The program and its config lived in `.agents/scratch/`, which is removed before this report. The config file was first written by a shell heredoc and then overwritten with the Write tool. That heredoc is the only script that wrote a file, and that file is not in the step's diff.

## DONE / NOT DONE

| Item | State | Command | Output |
| --- | --- | --- | --- |
| Vocabulary: `parked: true` on the `parked` chip row, comment lines 91-93 | DONE | case program C17 | `C17 shipped parked row: {"label":"parked (not being worked)","icon":"black","parked":true}` |
| Shape: `chipWord` takes `parked`, sentences at 195, 201, 447 | DONE | case program C17 | `C17 shape with parked: true: "read"` |
| Settings field row `parked`, section help "its flags" | DONE (the drawn toggle is checked at the look) | case program C18 | `C18 chips.fields: ["key","label","icon","blocked","parked"]` |
| Glyph `parked` "\|\|" with icon `pause`, after `waiting` in both catalogs | DONE | `npx vitest run ... glyph-config.test.ts` (in the last round) and case program C9 | in the 81 passed files; `C9: {"warn":"/!\\","waiting":"(w)","parked":"||"}` |
| Model: member mark and states, group mark and lines, `stageGroup` marks | DONE | case program C1 to C16 | quoted above |
| Names of `waiting-on:` a required argument through every caller | DONE (`recordRow`'s signature kept, see the judgment calls) | `npm run check` | `COMPLETED 4801 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS` |
| Drawing in `CrossLinks.svelte` | DONE in code; proof is the look on landing | reading and `npm run check` | as above |
| Catalog keys `waiting_head_line`, `waiting_join`, `waiting_names` | DONE | `tests/checks/source/keys.test.ts` (orphan check, in the last round) | passed |
| prettier over the changed files | DONE | `npx prettier --check <16 files>` | `All matched files use Prettier code style!`, exit 0 |
| eslint over the changed code files | DONE | `npx eslint <10 src files> tests/checks/config/config-folder.test.ts` | no output, exit 0 |
| ASCII gate of spec.md | DONE | `LC_ALL=C perl -ne '...' $(find src tests bin config -type f ! -name local.yml)` | perl printed nothing, exit 0; `find` printed `bfs: error: bin: No such file or directory.` because the worktree has no `bin/` |
| `npm run check` | DONE | `nice -n 10 npm run check` | `1797379153614 COMPLETED 4801 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS` |
| Tests of G12, G13, G126, glyph-config, boundaries and every test importing a changed name (83 files) | NOT DONE: two timeouts | `nice -n 10 npx vitest run $(cat final-tests.txt) --maxWorkers=4 --reporter=dot` | `Test Files  2 failed \| 81 passed (83)`, `Tests  2 failed \| 1600 passed \| 9 skipped (1611)`; both failures are `Error: Test timed out in 5000ms.` |
| The two timed-out files run alone | NOT DONE | `npx vitest run tests/checks/source/catalog-file-keys.test.ts tests/checks/source/history.test.ts --maxWorkers=4 --reporter=verbose` | `x ... has a reader for every top-level key of every catalog file 6174ms`, `x ... names no package id, date or session in any comment 6968ms`, `Tests  2 failed \| 5 passed (7)` |
| Brief check 2 | DONE | `grep -rn "\.warn\b\|warn:" src/lib/state/boards/structure src/lib/views/shared/links` | prints nothing, exit 1 |
| Brief check 3, the new sentences against the standards page | DONE | reading | `spec.md` sets no sentence-length rule; the new comments and YAML lines are one line per paragraph, ASCII, with no "not X but Y" construction |
| Unused exports | DONE | `sh utils/unused-exports.sh` compared with `diff ../O224-base/unused-exports.txt` | the diff is empty, exit 0; the step adds no line |
| History words in added comments | DONE | `git diff -U0 -- src tests config \| grep '^+' \| grep -i -E "\bbefore\b\|used to\|no longer\|\bstill\b\|..."` | 4 hits, each "before" in a positional sense ("drawn before its name", "before its groups") or for runtime state ("none before the first snapshot"); none refers to history |
| Package ids and dates in added lines | DONE | `git diff -U0 ... \| grep -E "\b[A-Z][0-9]{1,4}[a-z]?\b\|20[0-9]{2}-[0-9]{2}"` | no output, exit 1 |

The timed-out tests check facts this step bears on. `history.test.ts` scans every comment, and the grep above finds no package id or date in the step's added lines. `catalog-file-keys.test.ts` checks the top-level keys of catalog files, and the step adds none (it adds `chips.parked.parked`, `glyphs.parked` and `icons.parked`, all below the top level). Both are judgments from reading, and the runs themselves are red by timeout.

Rounds: the last round ran twice. The first run stopped at eslint, which was red in `CrossLinks.svelte`: two `@typescript-eslint/no-confusing-void-expression` errors on the `{@render markOf(...)}` lines. They were fixed with the tree's own disable comment, as in `ClusterSteps.svelte:179`. The second run was complete: prettier, eslint, ASCII gate, check and the 83 test files. The two timed-out files were then run alone once. No whole-suite command was run (`npm run test:quick`, `npm test`, `npm run test:checks`, `npm run test:landing` or a bare `npx vitest run`). While building, `tests/checks/config/glyph-config.test.ts`, `config-folder.test.ts` and `tests/checks/source/keys.test.ts` ran once: `Test Files  3 passed (3)`. `npm run diagrams` ran once, right before the last round.

The coordinator's resume message asked for the final round to be run once. That round had already run complete after the step's last change: `CrossLinks.svelte`, the last file changed, is timestamped 00:58:26, and the round's output file 01:00:47. `git status --short` on resume shows the same 24 changed paths. Under spec.md ("That last round runs once"), it was not run a third time.

The changed test assertion, from `git diff tests/checks/config/config-folder.test.ts`:

- before: `// 12 stage flags, no form flag, 1 chip flag, 8 status flags, ...` and `expect(keys).toHaveLength(36);`
- after: `// 12 stage flags, no form flag, 2 chip flags (`blocked`, `parked`), 8 status flags, ...` and `expect(keys).toHaveLength(37);`

The count is tightened for the new flag described in the schema, never loosened. The changed line was not run on the unchanged tree, because the base copy has no installed dependencies to run it with. By reading, the base's 36 described flag keys would make `toHaveLength(37)` fail there with 36 found. This is not verified by a run. It is the only test the step changes; it adds none.

## Files with line counts

From `diff -rq` against the base copy and `git status --short`:

| File | Lines now | +/- (git diff --numstat) |
| --- | --- | --- |
| config/catalogs/glyphs.yml | 287 | +1 |
| config/catalogs/icons.yml | 286 | +1 |
| config/catalogs/vocab.yml | 368 | +4 -3 |
| config/options/catalogs/vocab.yml | 519 | +4 -1 |
| config/text/views/boards/project.yml | 215 | +3 |
| src/lib/data/shapes/catalog-files/vocab.ts | 661 | +6 -3 |
| src/lib/state/boards/record-board.ts | 286 | +9 -3 |
| src/lib/state/boards/structure/cross-links.ts | 521 | +171 -45 |
| src/lib/views/boards/collection/Collection.svelte | 482 | +12 -2 |
| src/lib/views/shared/card/feed/RadarCard.svelte | 429 | +9 -2 |
| src/lib/views/shared/card/project/ProjectCard.svelte | 511 (cap 520) | +2 -1 |
| src/lib/views/shared/card/record/RecordCard.svelte | 414 | +4 -2 |
| src/lib/views/shared/card/record/sets/ArchivalCard.svelte | 112 | +25 -11 |
| src/lib/views/shared/forms/entry/card/EntryCard.svelte | 361 | +12 -3 |
| src/lib/views/shared/links/CrossLinks.svelte | 254 | +63 -16 |
| tests/checks/config/config-folder.test.ts | 741 | +4 -4 |
| docs/diagrams/layer-state.dot, .svg; layer-views.dot, .svg; layers.dot, .svg; writes.dot, .svg | generated | outside the write list |

The paths outside the write list are the eight `docs/diagrams/` files. `npm run diagrams` regenerated them as spec.md requires before the last round, so the committed diagrams match the source. They changed because the import counts moved (`state to data` 606 to 608, `views to state` 1693 to 1694) and `writes.dot` lists `vocab.ts` lines that shifted down by three. No new module was needed for `ProjectCard.svelte`, which is at 511 lines. `Person.svelte`, `Entry.svelte` and `Project.svelte` are on the write list and are unchanged (judgment call 1).

## Docs of "What is on the tree"

- Head comment of `CrossLinks.svelte` (lines 2-21): rewritten. It says what each mark draws, the member tooltip, and that the head mark shows only while the group is folded.
- `cross-links.ts`: the comment of `HeldGroup` (was 245) is rewritten ("each with its mark and its states"). The `groupProjects` doc comment (was 296) is rewritten (members marked by `memberOf`, head by `headOf`). The file's head comment gains the marks and `StripNames`. The doc comments of `stageGroup`, `crossLinks` and `roleLinks` are rewritten for the names argument. Those of `stripProjects`, `drawnProjects` and `namedProjects` are still true.
- `config/catalogs/vocab.yml` lines 91-93: rewritten ("The two flags, and a chip without one carries neither:", the `blocked` line "marks the project in a card's project strip with the warning icon in red", and a new `parked` line).
- `vocab.ts`: line 195 rewritten ("the two flags the code reads"), the `blocked` help rewritten, the `parked` help new, and the `chips` description rewritten ("its flags").
- `config/options/catalogs/vocab.yml` section help (line 79): rewritten ("its flags").
- Head comment of `ArchivalCard.svelte`: rewritten to say each project and each folded group is marked.
- Doc comment of `recordButtons` in `record-board.ts`: still true.
- `grep -n -i "strip\|blocked" docs/HELP.md README.md`: no hit is made false. `docs/HELP.md:102` is about the Focus lanes, which use the `parked` chip by its word and not by the new flag, and is still true. `docs/templates.md:651` ("the flags that say what it does") is still true.

## Judgment calls the brief left open (each reversible)

1. `recordRow` keeps its signature. It already takes the snapshot, so `record-board.ts` hands `groupProjects` the names from `stripNames(snapshot)` inside `recordRow`, as `items.ts` builds them from its snapshot. As a result `Person.svelte`, `Entry.svelte` and `Project.svelte` need no change. The brief's "where its signature changes" reads as conditional, and changing them would hand in twice what `recordRow` already holds.
2. A helper `stripNames(snapshot, reads?)` in `cross-links.ts` builds the names (`personNames(snapshot)` and `snapshot.entities.projects`), kept once per snapshot in the client's memo under the name `'strip names'`. With no snapshot it builds `{ people: {}, projects: {} }` per call. Every Svelte caller uses it, so the rule is written once.
3. Argument order: `groupProjects(projects, config, names, wordsOf?, archival, reads?)`, `stageGroup(stage, projects, config, names, wordsOf?)`, `crossLinks(..., config, names, wordsOf?, keeps)`, `roleLinks(..., config, names, wordsOf?, keeps)`, `stripProjects(..., config, names, wordsOf?)` and `drawnProjects(projects, config, names, wordsOf?)`. Each required argument comes before the optional ones.
4. Catalog keys: `project.card.waiting_names: waiting on {0}`, `project.card.waiting_head_line: '{0}: {1}'`, and a third key `project.card.waiting_join: ', '` for joining both the names and the states, so the separator a reader sees also comes from the catalog. All three sit beside `waiting_glyph` in alphabetical order.
5. A project with two chips carrying one flag gets a state line for each chip, in the project's chip order. The states list has duplicates removed, so a hub chip carrying both `blocked` and `parked` gives its words once, in the blocked position.
6. The member's mark is drawn as its own span before the `ToolButton`, inside the member's line. It is coloured by the strip's own `.mark` rule (`var(--c-red-txt)`, which is the colour `Tag.svelte:69` gives a tag of tone `red`) or `.mark.muted` (`var(--muted-txt, var(--muted))`), so no `:global(...)` rule reaches into a primitive. `.member` gains `flex-wrap: nowrap`, so the mark stays on the line of its button when a long name is cut.
7. The head mark's glyph: `warn` for a red head and `parked` for a muted one. The waiting member's glyph is read through `t('project.card.waiting_glyph')`, the key the project card's waiting-on tags use.
8. The two `{@render markOf(...)}` lines carry `<!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->`, the tree's own wording (`ClusterSteps.svelte:179`).
9. `CrossGroup.mark` has type `'blocked' | 'parked' | null`; a group never carries `waiting`.

## Host- or user-visible changes, before and after

- **Each project button in a strip.** Before: the name, with a tooltip of the name alone. After: a glyph before the name. A blocked chip gets the warning icon in red. A non-empty `waiting-on:` gets the waiting icon (a clock) in red. A parked chip gets the pause icon, muted. The tooltip is the name, then "blocked (external)", "waiting on <names>" and "parked (not being worked)" as they apply, each on its own line. To look: a pillar line, a person or a funding scheme whose strip holds HCCNet FL Sweden; open its "1 idea" group.
- **A group's head.** Before: an amber warning glyph after the count whenever a member carried the blocked chip, whether the group was open or folded, with no tooltip. After: while folded, a red warning icon when a member is blocked or waiting on someone, else a muted pause icon when one is parked. The disclosure's hover words are one line per marked member ("HCCNet FL Sweden: blocked (external), waiting on Mattias Ekstedt"). While open, the head has no mark and no hover words. A group whose only marked member waits on someone was not marked before and is marked red now.
- **Archival card (Pillars view).** Before: no marks. After: the same marks per stage group, and with one group open at a time, every folded group shows its head mark.
- **Settings, Vocabulary, chips.** Each row gains a `parked` toggle after `blocked`, with the help "a chip that marks a project in a card's project strip with the pause icon". The section help reads "its flags".
- **A hub's `vocab` chips.** `parked: true` on any chip row is read without a finding; before, the shape refused it (`chips.parked: Unrecognized key: "parked"`).
- **Glyph name `parked`.** It is new, drawn `||` in the ASCII mode and as the `pause` icon otherwise, and a workspace's `settings: glyphs` can override it (G126).

## Limitations and sharp edges

- The head's hover words are the disclosure's native `title` attribute, as the brief says (`Disclosure.svelte` has a `title` prop and sets `{title}` on its button). A native title shows on mouse hover and is exposed to assistive technology, but a sighted keyboard user sees nothing on focus. To look: focus the folded group's head with Tab.
- The member's glyph sits outside its button, so hovering the glyph alone does not open the button's tooltip. The glyph is `aria-hidden`, and the button's accessible name stays the project's name. Whether the states reach a screen reader depends on how `ToolButton`'s `title` reaches the Tooltip; not verified.
- `stripNames` reads the names against the whole snapshot. A strip drawn before the first snapshot arrives has empty names, so a `waiting-on:` value is drawn as written until the snapshot arrives.
- The two timed-out tests are not verified (see the first line).

## Anything in the brief that was wrong or impossible

- "the test G13 names for the vocabulary shape, for C17's row": G13's Test line names `tests/data/shapes/catalog-files/vocab.test.ts` for the words past the shape, and that file lists no keys of a chip row. The test that counts the described flags of a chip row is `tests/checks/config/config-folder.test.ts` 'describes every flag of stages, forms, chips, statuses, lead_statuses and tiers and every key of a roles and categories row in the schema of vocab.yml'. G13 names that file whole ("the other readers: `tests/checks/config/config.test.ts` and `config-folder.test.ts`", `guarded.md:275`), and `guarded.md:456` holds it under G12 and G13. C17's row is its count, changed from 36 to 37.
- `record-board.ts` "where its signature changes": `recordRow` did not need a new signature (judgment call 1).

## Repair round 1

NOT done: three whole-tree tests of the brief's list still time out at vitest's 5000 ms limit under this machine's load (load average 6.7 to 14.7 during the run): `tests/checks/tree/boundaries.test.ts` 'holds across src/lib', `tests/checks/source/catalog-file-keys.test.ts` 'has a reader for every top-level key of every catalog file' and `tests/checks/source/history.test.ts` 'names no package id, date or session in any comment'. Run with `--testTimeout=120000` all three pass their assertions (lines below). No test timeout was changed in the tree. Every ruling of the round brief is built.

Open items of the state file, verbatim: the section "## Open items (only what Axel must rule on; ...)" of `.scratch/migration/orchestrator-state.md` (line 189) holds no entry; its first non-empty line after the heading is line 201, "An entry leaves this list for the closed log the moment Axel rules on it. ...".

### Ruling 1 (S1): the member's mark inside its button

`src/lib/views/shared/links/CrossLinks.svelte`. Before, the mark was a sibling span outside the button:

```svelte
<span class="member">
    <!-- eslint-disable-next-line ... -->
    {@render markOf(member.mark)}
    <ToolButton small label={member.label} title={memberTip(member)} onclick={...} />
</span>
```

After, the mark and the name are the button's children; `label` stays the accessible name (`ToolButton.svelte`: `named` is true when `children` is given, and `aria-label` is then `spoken`, which is `label` when no `mark` prop is passed, as here):

```svelte
<span class="member">
    <ToolButton small label={member.label} title={memberTip(member)} onclick={...}>
        <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
        {@render markOf(member.mark)}{member.label}
    </ToolButton>
</span>
```

`ToolFace.svelte:65` draws the children inside `<span class="label">`, which the strip's existing `.member :global(.label)` rule cuts with `overflow: hidden; white-space: nowrap; text-overflow: ellipsis`. The mark is the first inline box of that span and the name the text after it, so a long name is cut at its end and the mark stays whole. The CSS:

- `.member` lost `flex-wrap: nowrap` (it holds one child again, the button's tooltip wrapper).
- `.mark` lost `flex: none` and gained `vertical-align: top`, so the 16 px glyph box sits on the button's 16 px line without a baseline gap.
- New `.member .mark { margin-inline-end: 4px; }`, the 4 px a button's glyph has from its words (the `.tool` gap).
- The colour stays on the scoped `.mark` (`var(--c-red-txt)`) and `.mark.muted` (`var(--muted-txt, var(--muted))`) rules. No `:global` rule was added; the snippet is this component's, so its span carries this component's scope class inside the button.

The sentence at `cross-links.ts:12-17` (the head paragraph) now reads "the strip draws a project's mark inside the project's button, before its name, and the group's mark on its head while it is folded (views/shared/links/CrossLinks.svelte)".

### Ruling 2 (B1): the head's tooltip

Before:

```svelte
<Disclosure ... title={headTip(group)} onclick={...} />
{#if !isOpen(groupKey(group))}{@render markOf(group.mark)}{/if}
```

with `headTip` answering `string | undefined`. After:

```svelte
<Tooltip text={headTip(group)}>
    <Disclosure count={group.count} label={label(group)} expanded={isOpen(groupKey(group))} tone={tone(group)} onclick={() => toggle(groupKey(group))} />
    {#if !isOpen(groupKey(group))}
        <!-- eslint-disable-next-line ... -->
        {@render markOf(group.mark)}
    {/if}
</Tooltip>
```

```ts
function headTip(group: CrossGroup): string {
    return group.mark === null || isOpen(groupKey(group)) ? '' : group.lines.join('\n');
}
```

`Tooltip` is imported from `$lib/ui/menu/Tooltip.svelte`; the Disclosure's `title` prop is no longer passed. The empty string draws no bubble (`Tooltip.svelte` Props: "The empty string draws no bubble at all"). The mark now sits inside the Tooltip's wrapper, so the row's 6 px gap no longer reaches it; `.group-head .mark { margin-inline-start: 6px; }` gives it the same room. The bubble draws `white-space: pre-line` (`Tooltip.svelte:394`), so each line of `lines` is a line of its own. The head comment of `CrossLinks.svelte` (lines 2-23) is rewritten: "the disclosure and that glyph sit in one tooltip (ui/menu/Tooltip.svelte) naming each marked member with its states, one per line, shown on a pointer's rest over either and on keyboard focus. An open group draws no mark and no tooltip on its head, since its members show theirs."

### Ruling 3 (St2): one rule for a chip's words

`src/lib/data/shapes/project-facts.ts:103-112`: `listedWords` is exported, unchanged in body; its doc gains "A project strip's states read a chip's words through it (state/boards/structure/cross-links.ts)." `cross-links.ts` drops its local `chipWords` and the imports of `byKey`, `isMap` and `vocabWords`, imports `listedWords`, and calls `listedWords(words, 'chips', chip)` for the blocked and parked states.

Reuse grep for each added helper, `grep -rnw "<name>" src tests config docs README.md` without `docs/diagrams`:

- `stripNames`: defined at `cross-links.ts:65`; called at `record-board.ts:263`, `RecordCard.svelte:200`, `ArchivalCard.svelte:46`, `ProjectCard.svelte:159`, `RadarCard.svelte:142`, `EntryCard.svelte:212`, `Collection.svelte:198`. No other function reads a snapshot's person names together with its projects; the closest shapes are `peopleOf` in `state/boards/board/items.ts:191` (`{ names, self }`, no projects) and the `known` prop of `views/boards/focus/lanes/Lanes.svelte:82` (an inline prop type with `self`, `venues`, `names`, `projects`), neither exported as a type.
- `StripNames`: `cross-links.ts:17, 58, 65, 67, 139, 195, 275, 313, 342, 360, 431` and `record-board.ts:44, 214`. No other type of the same shape is exported.
- `StripMark`: `cross-links.ts:45, 51, 94, 150` and `CrossLinks.svelte:13, 34, 91, 111`.
- `flaggedChips`: `cross-links.ts:120, 141, 143` only. `grep -rn "anyWord(.*'chips'" src` gives `state/boards/focus.ts:230` and `state/boards/board/stats.ts:49`, both a yes or no over all chips (`anyWord(..., project.chips)`), not the list of chips that carry the flag.
- `memberOf`: `cross-links.ts:13, 135, 187, 199, 423, 448` only.
- `headOf`: `cross-links.ts:14, 173, 201, 424, 465`. Other files hold their own private or exported `headOf` of an unrelated meaning: `server/content/latex/root.ts:73` (the head of a LaTeX file), `server/git/git-diffs.ts:151` (an untracked file's diff head), `state/sessions/source/draft.ts:318` (a draft's head stage, with readers in `pages.ts`, `tab-state.ts` and `open-version.test.ts`), `views/shared/changes/groups/GroupList.svelte:227` and `tests/server/git/deposit/reproduced.test.ts:57`. None computes a strip group's mark.
- `listedWords`: `project-facts.ts:109, 120, 129, 149` and `cross-links.ts:22, 146, 148`. `chipWords` gives no hit.

Signature grep for each changed signature, the same command:

- `groupProjects`: called at `record-board.ts:219`, `cross-links.ts:280, 325, 363`, `RecordCard.svelte:201`, `RadarCard.svelte:139`, `ProjectCard.svelte:153`, each with `names` third. Doc mentions at `record-board.ts:205`, `cross-links.ts:265, 300, 355`, `RecordCard.svelte:26`, `CrossLinks.svelte:5` stay true.
- `stageGroup`: called at `ArchivalCard.svelte:48` with `configMap(), names, vocabOf`. `state/boards/structure/map-bar.ts:168` is a different exported `stageGroup` (the Map's Stage group), called at `collection/bar.ts:366` and `map-bar.ts:216`; untouched.
- `crossLinks`: called at `cross-links.ts:348` and `EntryCard.svelte:218`, each with `names` after the config.
- `roleLinks`: called at `cross-links.ts:345` and `EntryCard.svelte:214`, each with `names`.
- `stripProjects`: called at `Collection.svelte:206` with `names`.
- `drawnProjects`: called at `Collection.svelte:221` with `names`.
- `recordButtons`: called at `record-board.ts:263` with `stripNames(snapshot)`.
- No test, config file, doc or README calls any of them.

### Ruling 4 (St3): the catalog keys

`config/text/views/boards/project.yml`: `project.card.waiting_head_line` is renamed `strip_head_line` and `project.card.waiting_join` is renamed `strip_join`; both moved to their alphabetical place after `stage_tip`. Their values are unchanged (`'{0}: {1}'` and `', '`). The readers are `cross-links.ts:144` (`strip_join`, joining the waited-on names), `cross-links.ts:175` (`strip_join`, joining a member's states) and `cross-links.ts:180` (`strip_head_line`). `grep -rn "waiting_head_line\|waiting_join" src tests config docs README.md` prints nothing.

### Ruling 5 (St1): comments rewrapped

Rewrapped as whole paragraphs at 100 columns: the head paragraph of `cross-links.ts` (lines 1-17), the `roleLinks` doc (297-306), the `groupProjects` doc (413-426), the head comment of `CrossLinks.svelte` (2-23), the `headTip` doc, and the `.mark` CSS comment. A check that no comment line of `cross-links.ts`, `CrossLinks.svelte` and `project-facts.ts` could take the next line's first word within 100 columns flags only lines the step did not edit: `cross-links.ts` 379-380 (`rowsOf` doc) and 472 (the unfunded projects' doc), `project-facts.ts` 6 and 144. The `lines` doc of `CrossGroup` in `cross-links.ts` (95-97), a one-line doc the step added at 101 columns, is now a three-line doc within 100; this edit came after the checks table below, so `npx prettier --check`, `npx eslint` and the perl ASCII line were run again on `cross-links.ts` alone after it: `All matched files use Prettier code style!`, eslint exit 0, perl exit 0. The line numbers of `cross-links.ts` in this section are those of the file after that edit. `awk 'length($0)>100'` over the three files prints only the three eslint disable comments of `CrossLinks.svelte` (63, 138, 162), one directive each; 63 is the tree's own.

### Rulings 6 and 7

P1 asks no run. S2: every file of this round was written with the Edit and Write tools. One command, `sed -i ''`, changed two `{@render markOf(...)}` lines of `CrossLinks.svelte` while building (spec.md:68 counts it as a script); both lines were then rewritten with the Edit tool to their final form (`{@render markOf(group.mark)}` and `{@render markOf(member.mark)}{member.label}`), so the file's final content is the Edit tool's. The case-run program and its config were written with Write into `.agents/scratch/` and removed (`ls .agents` prints `plan.yaml`).

### Checks, run once after the last change

| Check | Command | Output as printed |
| --- | --- | --- |
| diagrams | `nice -n 10 npm run diagrams` | regenerated; `git status --short docs` lists the same eight `docs/diagrams/` files as before |
| prettier, 17 files of src, tests and config | `npx prettier --check "${F[@]}"` | `All matched files use Prettier code style!`, exit 0 |
| eslint, the 12 `.ts` and `.svelte` files | `npx eslint "${E[@]}"` | no output, exit 0 |
| ASCII gate of spec.md | `LC_ALL=C perl -ne '...' $(find src tests bin config -type f ! -name local.yml)` | perl printed nothing, exit 0; `bfs: error: bin: No such file or directory.` (no `bin/` in the worktree) |
| ASCII of this report | the same perl line over the report | nothing, exit 0 |
| svelte-check | `npm run check` | `COMPLETED 4801 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS` |
| the brief's 83 test files (G12, G13, G126 tests of guarded.md lines 201-203 and 270-276, glyph-config, boundaries, every `*.test.ts` matching `cross-links\|CrossLinks\|glyphs.yml\|icons.yml\|vocab`) | `nice -n 10 npx vitest run "${A[@]}" --maxWorkers=4 --reporter=dot` | `Test Files  5 failed \| 78 passed (83)`, `Tests  5 failed \| 1597 passed \| 9 skipped (1611)`; all five failures `Error: Test timed out in 5000ms.`: catalog-file-keys, history, keys ('has a reader for every catalog key'), boundaries ('holds across src/lib'), `tests/server/edit/config-value.test.ts` ('adds the list under settings, then rewrites it in place, and leaves the defaults file'); load average 14.65 at the end |
| the five timed-out files alone | `nice -n 10 npx vitest run <5 files> --maxWorkers=4 --reporter=verbose` | `Test Files  3 failed \| 2 passed (5)`, `Tests  3 failed \| 50 passed (53)`; keys.test.ts and config-value.test.ts pass; `x ... holds across src/lib 8274ms`, `x ... has a reader for every top-level key of every catalog file 13185ms`, `x ... names no package id, date or session in any comment 15082ms` |
| the three still timed out, with a longer limit on the command line | `nice -n 10 npx vitest run <3 files> --maxWorkers=4 --testTimeout=120000 --reporter=verbose` | `holds across src/lib 6320ms`, `has a reader for every top-level key of every catalog file 10177ms`, `names no package id, date or session in any comment 11282ms`, all passed; `Test Files  3 passed (3)`, `Tests  18 passed (18)` |
| warn grep | `grep -rn "\.warn\b\|warn:" src/lib/state/boards/structure src/lib/views/shared/links` | nothing, exit 1 |
| unused exports | `diff <(sh utils/unused-exports.sh 2>&1) ../O224-base/unused-exports.txt` | nothing, exit 0 (exporting `listedWords` adds no unused export, since cross-links.ts reads it) |
| history words in added lines | `git diff -U0 -- src config tests \| grep "^+" \| grep -inE "\b(O[0-9]{3}\|20[0-9]{2}-[0-9]{2}\|no longer\|used to\|anymore)\b"` | nothing, exit 1 |
| the cases, rerun with the model of this round | the case-run program quoted above, recreated from its quoted source, `O224_MODE=new nice -n 10 npx vitest run --config .agents/scratch/vitest.config.ts --reporter=dot`, its `C` lines compared with `diff` to this report's final-run lines (37-60) | `diff exit 0`: all 22 lines identical, so the renamed keys and `listedWords` give the same states and head lines (C1: `"lines":["HCCNet FL Sweden: blocked (external), waiting on Mattias Ekstedt"]`) |

While building, `tests/checks/source/keys.test.ts` and `tests/checks/config/integrity.test.ts` ran with boundaries: keys and integrity passed, and boundaries timed out at 5000 ms twice and passed with `--testTimeout=60000` (`Tests  11 passed (11)`).

### Files of this round, with line counts (`wc -l`)

- `src/lib/views/shared/links/CrossLinks.svelte`: 273 (cap 520).
- `src/lib/state/boards/structure/cross-links.ts`: 517 (cap 880).
- `src/lib/data/shapes/project-facts.ts`: 218.
- `config/text/views/boards/project.yml`: 215.
- `docs/diagrams/*` (eight files), regenerated.

### Sentence length and list items (check 3)

The rewritten head comment of `CrossLinks.svelte` holds two long sentences: the one on a member's mark (which glyph, which colour, in which order) and the one on the folded head (the glyph, its colour, and the tooltip). Each names one drawn part with its cases; splitting them would repeat the subject for each case. The `listedWords` doc gains one short sentence.

### Visible changes of this round, before and after

- A project's mark: before, a red or muted glyph 6 px left of the project's button, outside its border, answering neither hover nor a click; after, the glyph inside the button, before the name, 4 px from it, in the same colours; hovering or pressing it is hovering or pressing the button.
- A long project name: before, the name was cut and the mark stood outside; after, the name is cut at its end inside the button and the mark stays whole at its start.
- A folded marked group's head: before, the browser's own `title` on the disclosure pill only, after about a second, not on keyboard focus, and none over the mark; after, the strip's styled tooltip bubble over both the pill and the mark, after 150 ms, and on keyboard focus, one line per marked project. A screen reader gets the lines through the tooltip's `aria-describedby` copy.
- An open group's head and an unmarked folded group's head: no tooltip, as before.
- The drawn result (glyph alignment inside a small button, the head's spacing, the bubble) is not verified on screen: no page or server was run, as the brief forbids. It is for the look at landing.
