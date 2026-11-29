# O200 report: an app's source control rooted at a workspace folder gets its root

Everything in the brief is done.

## Open items of the state file, verbatim

From `.scratch/migration/orchestrator-state.md:175-182` of the worktree (base 1f5cbaebd), printed with `sed -n '175,182p'`:

```
## Open items (only what Axel must rule on; every report tells him these in plain words, decisions first, until he has ruled)


An entry leaves this list for the closed log the moment Axel rules on it. What a review or a look found and no brief covered is not an open item: it is folded into an existing step in `plan.md` (Z468), never booked as a step of its own.
```

The list holds no entry.

## The cases' first run, on the unchanged source

No case of the brief was found wrong by its rules: every first-run result below is the brief's "today" value.

### Cases 1 to 6: the new test, before `scope.ts` and `scm.ts` changed

Command: `env -u TMPDIR nice -n 10 npx vitest run tests/server/machine/apps/tools/scm.test.ts --maxWorkers=4 -t "is placed in the root its folder lies in"`. Output as printed:

```
 FAIL  |unit| tests/server/machine/apps/tools/scm.test.ts > the source control an app creates > is placed in the root its folder lies in, a workspace folder in its own root and a nested root first, and in none outside the scope or in a closed folder
AssertionError: expected [ { folder: '', <ellipsis>(4) }, { own: '' } ] to deeply equal [ { folder: 'r', <ellipsis>(4) }, { own: 'r' } ]

- Expected
+ Received

  [
    {
      "closed": "",
      "elsewhere": "",
-     "folder": "r",
-     "nested": "s",
+     "folder": "",
+     "nested": "",
      "subfolder": "r",
    },
    {
-     "own": "r",
+     "own": "",
    },
  ]
...
      Tests  1 failed | 8 skipped (9)
```

(`<ellipsis>` is vitest's own one-character ellipsis in its message.) Per case: Case 1 (`folder`) `''`; Case 2 (`subfolder`) `'r'`; Case 3 (`elsewhere`) `''`; Case 4 (`closed`) `''`; Case 5 (`own`, the root app) `''`; Case 6 (`nested`) `''`.

### Cases 7 to 13: the case-run program, before the change

The world fixture (`tests/fixtures/scratch.ts:101` calls vitest's `test.extend`) needs vitest's runner, so the program was a vitest file of its own, `.agents/scratch/cases.test.ts`, run under a scratch config `.agents/scratch/vitest.config.ts`, both removed before this report. It asserts nothing and only prints. `asRootApp` is copied into it because `tests/server/machine/apps/world/language-app.ts` imports modules that use `$lib` paths, which only the project's SvelteKit resolver answers.

`.agents/scratch/vitest.config.ts`:

```ts
// Scratch config of O200's case-run program: runs .agents/scratch/cases.test.ts alone, in node.
import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
    root: resolve(import.meta.dirname, '../..'),
    test: { include: ['.agents/scratch/cases.test.ts'], environment: 'node', maxWorkers: 1 }
});
```

`.agents/scratch/cases.test.ts`, as of the run after the change (the first run ran the same file without the block from `const held = a.held()...` to the closing brace of `if (held !== undefined)`, which prints `place` with `folder` false and true and was added to run the sentence of `place`'s doc comment):

```ts
// Case-run program of O200, Cases 7 to 13: prints the root each control's state holds, and the
// root and path of each resource of one group. It asserts nothing.
import { symlinkSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { runDeclared } from '../../src/lib/server/machine/apps/shell/commands.ts';
import { it } from '../../tests/fixtures/scratch.ts';
import { world } from '../../tests/server/machine/apps/world/hosts-world.ts';

/** The files of a root app, as tests/server/machine/apps/world/language-app.ts `asRootApp` plants them. */
function asRootApp(name: string, spec: { keys: string; host: string }): Record<string, string> {
    const base = `.oculus/apps/${name}`;
    return {
        [`${base}/app.yml`]: `name: ${name}\ntitle: ${name}\nbridge: 1\nhost: host.mjs\n${spec.keys}`,
        [`${base}/index.html`]: '<!doctype html><title>a</title>\n',
        [`${base}/host.mjs`]: spec.host
    };
}

const LOOK = `
export function activate(oculus) {
  const folders = oculus.workspace.workspaceFolders;
  const root = folders[0].uri;
  const make = (id, uri) => oculus.scm.createSourceControl('look.' + id, id, uri);
  const none = make('7 no rootUri', undefined);
  make('8 trailing slash', oculus.Uri.file(root.fsPath + '/'));
  make('8 through a symlink', oculus.Uri.file(root.fsPath.slice(0, -'/roots/r'.length) + '/link'));
  make('9 untitled:/x', oculus.Uri.parse('untitled:/x'));
  make('10 subfolder not yet made', oculus.Uri.joinPath(root, 'newdir'));
  make('10 a file a.txt', oculus.Uri.joinPath(root, 'a.txt'));
  make('11 nested root in a closed folder', folders.find((one) => one.name === 'inner').uri);
  const group = none.createResourceGroup('g', 'G');
  group.resourceStates = [
    { resourceUri: oculus.Uri.joinPath(root, 'a.txt') },
    { resourceUri: oculus.Uri.joinPath(root, 'dir/b.txt') },
    { resourceUri: oculus.Uri.file('/elsewhere/x.txt') },
    { resourceUri: oculus.Uri.joinPath(root, 'secrets/key.txt') },
    { resourceUri: root }
  ];
}
`;

const MINE = {
    keys: 'activation: [onTab]\ncontributes:\n  commands:\n    - command: mine.add\n      title: Add\n',
    host: `
export function activate(oculus) {
  oculus.commands.registerCommand('mine.add', (path) => {
    oculus.scm.createSourceControl('mine.other', '12 root app, the other root s', oculus.Uri.file(path));
    return { value: true };
  });
}
`
};

it('prints the cases', async () => {
    const a = world(
        { look: { host: LOOK, keys: 'activation: [onTab]\n' } },
        {},
        {
            real: true,
            roots: {
                r: {
                    'a.txt': 'a\n',
                    'dir/b.txt': 'b\n',
                    'secrets/key.txt': 'k\n',
                    'secrets/inner/c.txt': 'c\n'
                }
            },
            more: (base) => [{ key: 't', dir: join(base, 'roots/r/secrets/inner') }]
        }
    );
    symlinkSync(join(a.fixture.base, 'roots/r'), join(a.fixture.base, 'link'));
    await a.hosts.tab('app:look');
    await a.until(() => (a.hosts.tools.source('app:look')?.states() ?? []).length === 7);
    await a.until(
        () =>
            (a.hosts.tools.source('app:look')?.states()[0]?.groups[0]?.resources ?? []).length ===
            5
    );
    const states = a.hosts.tools.source('app:look')?.states() ?? [];
    const out: string[] = [];
    for (const one of states) out.push(`${one.label} => root '${one.root}'`);
    const rows = states[0].groups[0].resources.map((one) => `${one.root}:${one.path}`);
    out.push(
        `13 resources (a.txt, dir/b.txt, /elsewhere/x.txt, secrets/key.txt, the folder) => ${JSON.stringify(rows)}`
    );
    const held = a.held().apps.find((one) => one.row.name === 'look');
    const r = a.fixture.roots[0].dir;
    const uris: [string, string][] = [
        ['the workspace folder', pathToFileURL(r).toString()],
        ['a trailing slash', `${pathToFileURL(r).toString()}/`],
        ['through a symlink', pathToFileURL(join(a.fixture.base, 'link')).toString()],
        ['the nested root t', pathToFileURL(join(r, 'secrets/inner')).toString()],
        ['dir', pathToFileURL(join(r, 'dir')).toString()],
        ['a.txt', pathToFileURL(join(r, 'a.txt')).toString()],
        ['newdir', pathToFileURL(join(r, 'newdir')).toString()],
        ['secrets', pathToFileURL(join(r, 'secrets')).toString()],
        ['/elsewhere', 'file:///elsewhere'],
        ['untitled:/x', 'untitled:/x']
    ];
    if (held !== undefined) {
        for (const [name, uri] of uris) {
            const show = (one: { root: string; path: string } | null) =>
                one === null ? 'null' : `${one.root}:${one.path}`;
            const scope = a.hosts.tools.scope;
            out.push(
                `place ${name}: folder false ${show(scope.place(held, uri))} | folder true ${show(scope.place(held, uri, true))}`
            );
        }
    }
    await a.hosts.close();

    const c = world(
        {},
        {},
        {
            real: true,
            approve: ['mine'],
            roots: { r: { 'a.txt': 'a\n', ...asRootApp('mine', MINE) }, s: { 'b.txt': 'b\n' } }
        }
    );
    const id = c.held().apps[0].id;
    await c.hosts.tab(id);
    await runDeclared(c.hosts.shell, id, 'mine.add', [c.fixture.roots[1].dir]);
    await c.until(() => (c.hosts.tools.source(id)?.states() ?? []).length === 1);
    for (const one of c.hosts.tools.source(id)?.states() ?? []) {
        out.push(`${one.label} => root '${one.root}'`);
    }
    await c.hosts.close();
    console.log(`CASES\n${out.join('\n')}`);
}, 60000);
```

Command: `env -u TMPDIR nice -n 10 npx vitest run --config .agents/scratch/vitest.config.ts --silent=false --reporter=verbose`. First-run output as printed:

```
CASES
7 no rootUri => root ''
8 trailing slash => root ''
8 through a symlink => root ''
9 untitled:/x => root ''
10 subfolder not yet made => root 'r'
10 a file a.txt => root 'r'
11 nested root in a closed folder => root ''
13 resources (a.txt, dir/b.txt, /elsewhere/x.txt, secrets/key.txt, the folder) => ["r:a.txt","r:dir/b.txt",":",":",":"]
12 root app, the other root s => root ''

      Tests  1 passed (1)
```

Per case: Case 7 `''`; Case 8 `''` for both (the brief's after value is `'r'`); Case 9 `''`; Case 10 `'r'` for both; Case 11 `''`; Case 12 `''`; Case 13 the folder as a resource `':'`.

### Case 13's existing row, Cases 14 and 15, before the change

- Case 13, existing row: `env -u TMPDIR nice -n 10 npx vitest run tests/server/machine/apps/tools/scm.test.ts --maxWorkers=4 -t "places a resource of the scope" --reporter=verbose` printed `<check mark> |unit| tests/server/machine/apps/tools/scm.test.ts > the source control an app creates > places a resource of the scope in its root and path, and gives one outside or in a closed folder none 115ms` and `Tests  1 passed | 8 skipped (9)`.
- Cases 14 and 15: `env -u TMPDIR nice -n 10 npx vitest run tests/server/machine/apps/tools/decorations.test.ts tests/server/machine/apps/tools/workspace.test.ts --maxWorkers=4 --reporter=dot` printed `Test Files  2 passed (2)` and `Tests  32 passed (32)`.

## DONE / NOT DONE

| Item | State | Command | Output (last line) |
| --- | --- | --- | --- |
| 1. `place` takes `folder` | DONE | case program, `place` lines (below) | `place the workspace folder: folder false null \| folder true r:` |
| 2. create passes `folder` true | DONE | `grep -rn "\.place(" src tests` | `src/lib/server/machine/apps/tools/scm.ts:159:            const placed = host.scope.place(app, rootUri, true);` |
| 3. the new `it`, Cases 1 to 6 | DONE | `npx vitest run tests/server/machine/apps/tools/scm.test.ts --reporter=verbose` | `Tests  9 passed (9)` |
| Cases 7 to 13 after | DONE | case program (below) | `12 root app, the other root s => root ''` |
| Cases 14, 15 after | DONE | `npx vitest run tests/server/machine/apps/tools` | `Tests  135 passed (135)` |
| V1 prettier | DONE | `npx prettier --check <3 files>` | `All matched files use Prettier code style!` |
| V2 eslint | DONE | `npx eslint <3 files>` | prints nothing, exit 0 |
| V3 ASCII gate | DONE | the perl gate over the 3 files | prints nothing, exit 0 |
| V4 type check | DONE | `npm run check` | `COMPLETED 4691 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS` |
| V5 tools tests | DONE | `npx vitest run tests/server/machine/apps/tools` | `Tests  135 passed (135)` |
| V6 unused exports | DONE | `sh utils/unused-exports.sh` vs base | no line added (below) |
| V7 history-word grep | DONE | grep below | no hit, exit 1 |
| V8 `.place(` grep | DONE | grep below | each hit below |
| V9 head and doc comments | DONE | read | list below |
| V10 cases again | DONE | runs below | below |

The three files are `src/lib/server/machine/apps/tools/scope.ts src/lib/server/machine/apps/tools/scm.ts tests/server/machine/apps/tools/scm.test.ts`. The checks ran from the worktree root:

```
== 1 prettier
Checking formatting...
All matched files use Prettier code style!
exit 0
== 2 eslint
exit 0
== 3 ascii
exit 0
```

V4, `nice -n 10 npm run check`:

```
> oculus@1.1.0 check
> svelte-kit sync && svelte-check --tsconfig ./tsconfig.json

1795986414828 START "/Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O200"
1795986414847 COMPLETED 4691 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
exit 0
```

V5, `env -u TMPDIR nice -n 10 npx vitest run tests/server/machine/apps/tools --maxWorkers=4 --reporter=dot`:

```
 Test Files  16 passed (16)
      Tests  135 passed (135)
exit 0
```

The scm file again, verbose, for the lines quoted (`env -u TMPDIR nice -n 10 npx vitest run tests/server/machine/apps/tools/scm.test.ts --maxWorkers=4 --reporter=verbose`):

```
 <check mark> |unit| tests/server/machine/apps/tools/scm.test.ts > the source control an app creates > is held under an id that starts with the app name and refused under another id or twice 88ms
 <check mark> |unit| tests/server/machine/apps/tools/scm.test.ts > the source control an app creates > places a resource of the scope in its root and path, and gives one outside or in a closed folder none 68ms
 <check mark> |unit| tests/server/machine/apps/tools/scm.test.ts > the source control an app creates > is placed in the root its folder lies in, a workspace folder in its own root and a nested root first, and in none outside the scope or in a closed folder 125ms
 <check mark> |unit| tests/server/machine/apps/tools/scm.test.ts > what the reader does with a source control > types into the box, runs the accept command and a row command, and opens a row with none 80ms
 <check mark> |unit| tests/server/machine/apps/tools/scm.test.ts > what the reader does with a source control > runs a menu command on the control, a group, rows and a change with the arguments VS Code gives it 68ms
 <check mark> |unit| tests/server/machine/apps/tools/scm.test.ts > what the reader does with a source control > refuses a command the app does not declare, a change with no file, a missing control and an app that does not act 69ms
 <check mark> |unit| tests/server/machine/apps/tools/scm.test.ts > what the reader does with a source control > answers the original of a file from a file of the scope, and null for one outside it 64ms
 <check mark> |unit| tests/server/machine/apps/tools/scm.test.ts > what the reader does with a source control > drops the control with its host 64ms
 <check mark> |unit| tests/server/machine/apps/tools/scm.test.ts > a source control of a root app in a workspace of two roots > sees the folder of its own root only and places a resource of the other root nowhere 63ms
 Test Files  1 passed (1)
      Tests  9 passed (9)
```

Cases 1 to 6 hold in the third line (the new `it`); Case 13's existing row holds in the second.

V6, `sh utils/unused-exports.sh > .agents/scratch/unused.txt` (exit 0), then `diff .agents/worktrees/migration-O200-base/unused-exports.txt .agents/scratch/unused.txt`:

```
1,2d0
< ERROR: Error loading vite.config.ts (File './.svelte-kit/tsconfig.json' not found.)
< ERROR: Please fix or visit https://knip.dev/reference/known-issues
338d335
< knip stopped with status 2
diff exit 1
```

No line is added (no `>` line). The three removed lines are error lines of the base list's own run (see the limitations).

V7, the history-word grep over the comment lines and test titles the step adds (`git diff -U0 -- src tests | grep -E "^\+" | grep -v "^+++" | grep -E "^\+\s*(//|\*|/\*\*)|it\('"`, then `grep -inE "before|used to|no longer|still|always has been|always had|as before|previously|the step adds|after this package lands|O[0-9]+|20[0-9][0-9]-"` over them): the added lines are

```
+            // The root is a folder, so a workspace folder places the control in its own root.
+     * outside the scope or in a closed or private place. `folder` asks for the place of a folder,
+     * so a workspace folder of the scope answers its own root with the empty path; without it the
+     * segment rule refuses the empty path and a workspace folder answers null. Every other URI
+     * answers the same either way.
+// control of one id is refused, a control is placed in the root its folder lies in, a workspace
+// folder in its own root and the deepest root first, or in none outside the scope or in a closed
+// folder, a resource is placed in a root of the app's scope or carries none, and what the reader
+// does (typing, accept, a press, a menu command, the quick diff's original) reaches the host only
+// for a command the app declares. These are the source control rows of G49 and G77.
+    it('is placed in the root its folder lies in, a workspace folder in its own root and a nested root first, and in none outside the scope or in a closed folder', async () => {
```

and the grep printed nothing (`grep exit 1`).

V8, `grep -rn "\.place(" src tests` after the change:

```
src/lib/shell/panes/floats/float-gesture.ts:84:            from = held.place();
src/lib/shell/panes/strip/strip-tab.ts:50:    const shown = shownFileOfTab(instance, facts.place(instance));
src/lib/shell/keys/Palette.svelte:191:                      appShell.commandRows(appShell.place(tab, source?.status ?? null, false))
src/lib/server/machine/apps/tools/registry.ts:171:                return held === undefined ? null : this.scope.place(held, uri);
src/lib/server/machine/apps/tools/scm.ts:159:            const placed = host.scope.place(app, rootUri, true);
src/lib/server/machine/apps/tools/scm.ts:208:                        const placed = host.scope.place(app, one.uri);
src/lib/server/machine/apps/tools/decorations.ts:164:                const placed = this.#sources.place(app, uri);
src/lib/server/machine/apps/tools/decorations.ts:247:                    if (uri !== null && this.#sources.place(app, uri) !== null) {
src/lib/views/shared/explorer/tree/control/dragging.svelte.ts:301:            if (order.takes(dragging, here)) order.place(dragging, here, at.place);
src/lib/views/sources/source/status/editor-actions.ts:26:            appShell.menu('editor/context', appShell.place(tab, { language }, true)),
```

The hits of `ToolsScope.place` are `registry.ts:171` (no `folder`, so false), `scm.ts:159` (`folder` true) and `scm.ts:208` (no `folder`); `decorations.ts:164` and `:247` call the `place` that `registry.ts:171` hands `Decorations`, which passes no `folder`. The other five hits are other objects' `place` methods (a float gesture, a strip tab, the app shell's menu place twice, the explorer's drag order), untouched.

V9, head comments and doc comments of the files the step changes, and of the comments that describe the behaviour:

- `scope.ts:1-10` head comment: still true (it names the checks of `locate` in general; `resolve` took `folder` already and `resolveForWrite` asks it).
- `scope.ts` `place` doc comment: rewritten.
- `scope.ts` `resolve` doc comment ("Resolve a URI of an existing file or folder."): still true.
- `scope.ts` `#placed`, `resolveForWrite`, `resolveForCreate`, `#nearest` doc comments: still true (code unchanged).
- `scm.ts:1-16` head comment: still true (it says nothing of the control's root).
- `scm.ts` `scmHost` doc comment: still true.
- `scm.ts:158` comment above the call: added.
- `scm.test.ts:1-11` head comment: rewritten (it says that the file covers the root a control is placed in).
- `scm.test.ts` `setup` doc comment: still true.
- `src/lib/data/model/apps/model-apps-tools.ts:263` (`AppScmState.root`, "The root key of the folder it covers; empty when the folder is outside the scope."): still true, not changed.
- `src/lib/views/sources/source/status/app-actions.ts:1-8` head comment ("adds an action per control that covers the file"): still true.
- `docs/apps.md:754`: still true; it says nothing of where a control's root lands.

V10, the case program after the change, same command:

```
CASES
7 no rootUri => root ''
8 trailing slash => root 'r'
8 through a symlink => root 'r'
9 untitled:/x => root ''
10 subfolder not yet made => root 'r'
10 a file a.txt => root 'r'
11 nested root in a closed folder => root ''
13 resources (a.txt, dir/b.txt, /elsewhere/x.txt, secrets/key.txt, the folder) => ["r:a.txt","r:dir/b.txt",":",":",":"]
place the workspace folder: folder false null | folder true r:
place a trailing slash: folder false null | folder true r:
place through a symlink: folder false null | folder true r:
place the nested root t: folder false null | folder true null
place dir: folder false r:dir | folder true r:dir
place a.txt: folder false r:a.txt | folder true r:a.txt
place newdir: folder false r:newdir | folder true r:newdir
place secrets: folder false null | folder true null
place /elsewhere: folder false null | folder true null
place untitled:/x: folder false null | folder true null
12 root app, the other root s => root ''

      Tests  1 passed (1)
```

Every case gives the brief's value: 7 `''`, 8 `'r'` twice, 9 `''`, 10 `'r'` twice, 11 `''` (the nested root `t` lies in `secrets` of `r`), 12 `''`, 13 `':'` for the folder as a resource and the existing row's four values. The `place` lines run the doc comment's sentences: the workspace folder answers its root with `folder` true and null with it false, and every other URI answers the same either way.

Runs of the last round: the final checks ran once (V1 to V6 and V10), plus one verbose run of `scm.test.ts` for the lines quoted. No whole-suite command ran (`npm run test:quick`, `npm test`, `npm run test:checks`, `npm run test:landing`, or `npx vitest run` with no file). `decorations.test.ts` and `workspace.test.ts` ran once on the unchanged tree because the brief's first run covers Cases 14 and 15.

## Edits to existing assertions

`git diff tests/` (the base copy holds only `unused-exports.txt`, so the diff is against the base commit): the removed lines are the four lines of the head comment below, and no assertion line, allow list or predicate is removed or changed.

| Line before | Line after |
| --- | --- |
| `// control of one id is refused, a resource is placed in a root of the app's scope or carries none,` | rewrapped head comment, `:3-7` |
| `// and what the reader does (typing, accept, a press, a menu command, the quick diff's original)` | same paragraph |
| `// reaches the host only for a command the app declares. These are the source control rows of G49` | same paragraph |
| `// and G77.` | same paragraph |

## Each caller of `place`

- `scm.ts:159`, `oculus/scm/create`: passes `folder` true. A workspace folder places the control in its root (Cases 1, 5, 6, 8); a subfolder, a file and a folder not yet made answer as today (Cases 2, 10); an absent, outside, closed or other-scheme `rootUri` stores `''` (Cases 3, 4, 7, 9, 11, 12).
- `scm.ts:208`, each resource of a group: unchanged, no `folder`. Case 13: `["r:a.txt","r:dir/b.txt",":",":",":"]`, the folder itself `':'`.
- `registry.ts:171`, the `place` `Decorations` gets: unchanged, no `folder`.
- `decorations.ts:164` (a host's change event) and `:247` (whether a path is in the scope before asking the provider): call `registry.ts:171`'s `place`, unchanged. Case 14 passes.

## Files

From `git status --short` and `git diff --numstat`, with `wc -l` after the change:

| File | Added | Removed | Lines | In write list |
| --- | --- | --- | --- | --- |
| `src/lib/server/machine/apps/tools/scope.ts` | 6 | 3 | 261 | yes |
| `src/lib/server/machine/apps/tools/scm.ts` | 2 | 1 | 279 | yes |
| `tests/server/machine/apps/tools/scm.test.ts` | 64 | 4 | 377 | yes |
| `.scratch/migration/agents/reviews/O200-report.md` | new | | | yes |

`.agents/scratch/` is removed (`ls .agents/` prints `plan.yaml`).

## Judgment calls the brief left open

- Cases 1 to 6 run in one world, to start fewer host processes: a machine app `look` and a root app `mine` in root `r`, with root `s` nested at `r/inner` through the world's `more`. Case 5's root app therefore sits in a world whose second root is nested in `r` rather than a sibling as at `scm.test.ts:290-298`; its control passes the root-app check of `open.ts:141`, and the refusal side of that check is Case 12, run by the program.
- The test keys each control's `root` by its label and compares the two maps whole, so each row is a label and the root its state holds.
- A one-line comment above the call at `scm.ts:158` says why `folder` is true there.
- The case program ran as a vitest file under a scratch config with `TMPDIR` unset, since the world fixture needs vitest's runner; its scratch folders went to the system temporary folder and the fixture's sweep removed them.

## Host- or user-visible change, for the look on landing

- View: the editor (Source tab) of a file of a root, for example `README.md` of a second hub, opened on a scratch server with a fixture app whose host creates `oculus.scm.createSourceControl('looksee.scm', 'Looksee changes', oculus.Uri.file(<second hub>))` with a `quickDiffProvider`, and no other quick-diff control of that root.
- Before: the editor's right-click menu holds no 'Open Changes (Looksee changes)' entry.
- After: the menu holds 'Open Changes (Looksee changes)'; it opens the file's diff against the app's original, and the diff's hunk bar draws the app's `scm/change/title` action.
- A control rooted at a subfolder (`<second hub>/docs`) shows the same entry before and after.
- This builder ran no page; the look on landing is the proof of this row.

## Anything in the brief that was wrong or impossible

- Nothing in the brief was wrong: every premise the cases rest on reproduced in the first run.
- The base list `.agents/worktrees/migration-O200-base/unused-exports.txt` holds the error lines of a failed run (`ERROR: Error loading vite.config.ts (File './.svelte-kit/tsconfig.json' not found.)` and `knip stopped with status 2`). Its other lines equal this worktree's list, so the step adds no line, but the base list was made by a run that did not finish.

## Limitations and sharp edges

- `docs/apps.md:754` does not say what `rootUri` decides (the root whose files get the control's Open Changes). The spec says a step writes what an app builder meets into `docs/apps.md`, and the brief's write list leaves that page out, so no sentence was added; the orchestrator may add one.
- A resource whose URI is a workspace folder is placed nowhere (`':'`), by the brief's decision 1; the Repositories view draws it by its URI and opens nothing.
- With `folder` true a workspace folder skips only the segment and `closed_paths` checks of the empty path; a nested root inside a closed folder of an outer root is still refused (Case 11), and a root app still reaches its own root alone (Case 12).
