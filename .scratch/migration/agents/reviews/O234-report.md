# O234 report

Everything in the brief is done. The first runs of item 14 ran in a copy of the base copy under the session's scratch folder, not in the base copy itself, since the permission system refused writing into the base copy; the copy's `src` and `config` are byte-equal to the base's (`diff -rq` printed nothing) and the base copy's checksum listing is unchanged. One unchanged test file, `tests/server/git/deposit/deposit-rows.test.ts`, times out at 5000 ms under load in the related run; its first error line and its base timing are in "The last round".

## Open items of the state file, verbatim

"An entry leaves this list for the closed log the moment Axel rules on it. What a review or a look found and no brief covered is not an open item: it is folded into an existing step in `plan.md` (Z468), never booked as a step of its own.

None."

## A correction to the first build

The first build's Files store (`src/lib/state/sources/fs-parts/cluster-files.svelte.ts`) read each held folder's root and path back from its key by `key.split('\0')`, but the key is `treeKey(root, path)`, `${root}:${path}` (`state/sources/explorer/view/place.ts:207`). So Refresh relisted no folder, and a deleted folder's listing was never dropped. This round's case for item 3 showed it (`refresh: requests, ssh runs` printed `[0,0]`). Each held folder now carries its `root` and `path` (`type Held`), `refresh` relists from them and `dropListed` filters on them. The G169 test "lists every folder of both roots again in one request and one run on Refresh, and lists a deleted folder no more" covers both.

## The items, one by one

1. S1. `command_center` is a workspace key. It is out of the hub list (`src/lib/data/shapes/hub-keys.ts` is unchanged against main). The workspace file sets it whole: its options entry in `config/options/layout.yml` is now a record of the three groups (`holds: record`, fields `needs_attention`, `to_fix`, `at_a_glance`, each a `multi` of its group's words), the shape `workbench` has, which `familyKind` (`merge/workspace-layer.ts:61-66`) lays over oculus's value whole. A group the file leaves out draws no line. The Settings row edits it as one card with the three fields (`state/system/config/editors/draft.ts:159-162`, `holds === 'record'`) and writes the workspace file. Changed: the option's help, the comment above `command_center:` in `config/defaults/layout.yml`, the head comment and `wordsOf` of `command-center.ts`. `docs/templates.md` is unchanged against main: the first build's `command_center` line in the hub template is gone, and the workspace template's settings paragraph already covers every option. `tests/checks/config/config-folder.test.ts:170` lists `command_center` as a key of `config/defaults/layout.yml`, not as a hub key; no test names it as a hub key (`grep -rn command_center tests` lists only that line and `layer-rows.ts`). Cases: the case program's `workspace {to_fix: [cv_left_out]}` and `hub config.yml` lines.
2. S4. In the wide tables of Pending, Running, Finished and Login node (`Jobs.svelte`, `Finished.svelte`, `Login.svelte`, all drawn by `Shown.svelte`) no column holds the buttons. Each row's buttons sit in a `.row-tools` span inside the name cell's `.row-name` (the dataset's cell for Login node), placed absolutely over the right end of the name on the row's fill (`Shown.svelte` style), at opacity 0 until the pointer is over the row or the focus is inside it, and always drawn where nothing hovers. The Table primitive draws no selected row, so there is no selection to draw them on. The Actions column and its catalog word `hpc.col_actions` are gone. The buttons stay in the tab order while clear: a table row takes no focus that could draw them first, and `display: none` would take them out of reach of the keyboard.
3. S5. A refresh lists every held folder of every root of the cluster in one request and one ssh run: `send` groups the pending folders by cluster, each request carries `folders: [{ root, path }]`, and the route's `list` op takes folders of any root of the same cluster (`foldersOf` in `route.ts`) and answers a folder of another cluster with 400 and no run. The head comment of `cluster-files.svelte.ts` says "listed in one request and one ssh run, those of the home tree and of every folder opened by Go to folder together". Cases: the three last lines of the case program.
4. B1. The hash is read from the file's input stream: `now=$(sha256sum < "$real" 2>/dev/null)`.
5. B2. The save resolves the name with `readlink -f` (a mark `x` keeps a trailing newline of the name), runs the hash check, copies the real file to `<real>.oculus-save` with `cp -p`, writes the text into the copy with `tee`, and moves it over the real file with `mv -f`. A new file is written by `tee` with no copy, so it takes the default mode.
6. B3. A failed `cp`, `tee` or `mv` removes `<real>.oculus-save` and exits 1; the route answers `{ ok: false, error: <the remote's stderr> }`.
7. B5. Each listed folder runs `find` inside `{ said=$( (cd -- X && find ...) 2>&1 1>&3 3>&-); } 3>&1`, so the entries pass through and `find`'s stderr is caught; a failed `find` prints `<US><its words>`, read as the folder's error, the same path a failed `cd` takes.
8. B4. The No funding card stands above the status strips in both modes (`Collection.svelte`, the `{#if filtered.card}` grid before `<StatusStrips>`). With no status field it is where main has it: above the table in List mode and at the end of the card grid in Cards mode.
9. T3. A To fix line for a finding about the website itself says `focus.command.fix_website`, "Website" (`config/text/views/boards/focus.yml`). The Career view has no word for the website itself; its only one is the button "Write the website".
10. T4 and P2. `byteSink` is a module-private function of `src/lib/server/machine/hpc/ssh.ts`; `src/lib/data/helpers/run/byte-sink.ts` is deleted (it was never named in `layer-rows.ts`). The G169 test "decodes a character its child splits across two chunks whole" drives `run` with `spawn` stood in by a child whose stdout emits "caf\u00e9\n" split at byte 4.
11. P3 and B1. `tests/routes/machine/hpc-files-shell.test.ts` runs `writeCommand` in a local `sh` over a temporary folder: the unchanged file saves and keeps mode 755; a save through a symlink writes the target and leaves the link; a changed file exits 73 and keeps its text; the names `a\b.txt` and `a<newline>b.txt` save; a new file takes the mode a touched file takes, and a new file over an existing one exits 73; under `ulimit -f 1` an 8192-byte write fails and leaves `a.txt` as it was and no `.oculus-save`. Its head comment states where macOS differs from GNU: `sha256sum` escaping, `find -printf`, and `readlink -f` on a symlink whose target is missing (macOS prints the target and exits 1; GNU's documented rule, all but the last component must exist, gives 0, not run here).
12. P4. The G7 test reads back every command the route builds (list, read, write, make, rename, copy, delete, upload, terminal line) for each of `a b`, `it's`, `-rf`, `$(x)`, `` `x` ``, `*` and `a<newline>b`, by splitting the received command with a local `sh` and taking the single-quoted words after each `-- `. The cluster refusal test builds the connection lookup with `connectionFor` over a config whose `slurm.resource` is `['fixture']` and asks for another cluster.
13. T1, T2, T5. The paragraphs at `tests/checks/tree/layer-rows.ts:51-56` and `CommandCenterView.svelte:10-14` are rewrapped; `commandLists` is gone, and `CommandCenter.svelte` reads `commandCenter(configMap()).groups` through the re-export in `state/boards/focus/fix.ts` (the views row may not import `data/sources/config`).
14. P1. Below, "First runs on the unchanged tree".
15. This report.

## Case program, source

`.agents/scratch/cases/run.mjs`, the loader:

```js
// Loads cases.ts through Vite's module runner with the worktree's config, so $lib and .svelte.ts
// resolve as in the app, then closes the server.
import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const server = await createServer({
    root,
    logLevel: 'error',
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: 'custom',
    optimizeDeps: { noDiscovery: true, include: [] }
});
try {
    await server.ssrLoadModule(fileURLToPath(new URL('./cases.ts', import.meta.url)));
} catch (error) {
    console.error(error);
    process.exitCode = 1;
} finally {
    await server.close();
}
```

`.agents/scratch/cases/cases.ts`, the cases of the first build and of this round:

```ts
// Case-run program of O234: prints the result of each case for its input. Nothing is written.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync, chmodSync, symlinkSync, mkdirSync, lstatSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { engineDir, loadConfig, textCatalog } from '$lib/data/sources/config';
import { setCatalog } from '$lib/state/shared/words/text';
import { parseSacct } from '$lib/server/machine/hpc/poll/parse';
import { slurmSeconds } from '$lib/data/helpers/run/slurm-time';
import { outcomeTone, outcomeWords, parseHpcState, sectionOpen, startLabel, walltimeFraction } from '$lib/state/system/machine/hpc/hpc';
import { needsInput } from '$lib/state/sessions/folds';
import { clusterOfRoot, clusterRoot } from '$lib/data/helpers/files/address';
import { commandCenter, commandCenterFindings } from '$lib/data/sources/config/sections/command-center';
import { statusStrips } from '$lib/state/boards/collection/status-strips';
import { listCommand, parseList, writeCommand } from '$lib/server/machine/hpc/files/remote';
import { handleHpcFiles } from '$lib/server/machine/hpc/files/route';
import { createClusterFiles } from '$lib/state/sources/fs-parts/cluster-files.svelte';
import { fixRun } from '$lib/views/boards/focus/command-lines';
import { hubKeys } from '$lib/data/shapes/hub-keys';

const engine = engineDir();
const plain = loadConfig(engine);
setCatalog(textCatalog(plain.config));
const show = (name: string, value: unknown) => console.log(`${name}: ${JSON.stringify(value)}`);

// First build: Finished holds every job of the window, newest first.
const sacct = (n: number) =>
    Array.from({ length: n }, (_, i) => {
        const end = `2026-12-${String(1 + (i % 28)).padStart(2, '0')}T10:${String(i % 60).padStart(2, '0')}:00`;
        return `${1000 + i}|job${i}|COMPLETED|0:0|00:10:00|${end}|4G|1G|00:05:00|1|1|600`;
    }).join('\n');
const parsed = parseSacct(sacct(57));
show('parse 57 count', parsed.length);
show('parse 57 newest first', parsed.every((one, i) => i === 0 || parsed[i - 1].end >= one.end));
show('parse 0 count', parseSacct(sacct(0)).length);

// First build: the outcome words and tones.
for (const [state, exit] of [['COMPLETED', '0:0'], ['CANCELLED', '0:15'], ['FAILED', '1:9'], ['OUT_OF_MEMORY', '0:9'], ['TIMEOUT', '0:0'], ['NODE_FAIL', '0:0'], ['WEIRD', '0:0']]) {
    show(`outcome ${state} ${exit}`, [outcomeWords(state, exit), outcomeTone(state)]);
}

// First build: a running job's used fraction, inputs as given.
const job = (time: string, limit: string) => ({ state: 'RUNNING', time, limit }) as Parameters<typeof walltimeFraction>[0];
for (const [time, limit] of [['1:28', '10:00'], ['1:28', '2-00:00:00'], ['1:28:00', '2-00:00:00'], ['11:00', '10:00'], ['1:28', 'UNLIMITED'], ['1:28', 'NOT_SET']]) {
    show(`time ${time} of ${limit}`, walltimeFraction(job(time, limit)));
}
show('slurmSeconds 2-00:00:00', slurmSeconds('2-00:00:00'));

// First build: a session waits on its reader only on a permission prompt.
const session = (event: string, kind: string, live: boolean) =>
    ({ live, hook: { event, kind } }) as unknown as Parameters<typeof needsInput>[0];
show('needsInput idle_prompt live', needsInput(session('notification', 'idle_prompt', true)));
show('needsInput permission_prompt live', needsInput(session('notification', 'permission_prompt', true)));
show('needsInput permission_prompt ended', needsInput(session('notification', 'permission_prompt', false)));

// First build: a cluster root.
const away = clusterRoot('utwente', '/scratch/a b');
show('clusterRoot', [away, clusterOfRoot(away)]);
show('clusterRoot bad escape', clusterOfRoot(':hpc:utwente:%E0%A4%A'));

// First build: a pending job with no start estimate, the held state of the older shape, and a
// job cancelled by a user.
show('start unknown (squeue N/A, read as the empty text by parse.ts)', startLabel(''));
const old = parseHpcState({ capacity: false, sinfo: true, recent: true, login: false });
show('older held state', [old, sectionOpen(old, 'utwente', 'finished'), sectionOpen(old, 'utwente', 'files')]);
show('sacct CANCELLED by 123 state', parseSacct('9|j|CANCELLED by 123|0:15|00:01:00|2026-12-01T10:00:00|4G|1G|00:00:10|1|1|60')[0]?.state);
show('list command for ., it\'s', listCommand(['.', "it's"]).replace(/\x1e/g, '<RS>').replace(/\x1f/g, '<US>'));
show('parse list', parseList('\x1e0\0ff 5 1700000000 a b\0dd 64 1700000000.5 sub\0\x1e1\0\x1fno such folder\0', ['.', 'gone']));

// First build: statusStrips.
const entries = [{ s: 'funded' }, { s: 'open' }, { s: 'zzz' }, { s: '' }, { s: 'open' }].map((one, i) => ({ id: String(i), fields: { status: one.s } }));
const schema = [{ field: 'status', type: 'choice', options: ['open', 'submitted', 'funded'] }];
show('statusStrips', statusStrips(entries as never[], (one: never) => one, [schema as never])?.map((one) => [one.status, one.items.length]));

// Round 1, item 1: command_center is a workspace key.
const at = (text: string) => ({ file: join(tmpdir(), 'cases-workspace.yml'), text });
show('command_center a hub key', hubKeys().includes('command_center'));
const workspace = loadConfig(engine, { workspace: at('settings:\n  command_center:\n    to_fix: [cv_left_out]\n') });
show('workspace {to_fix: [cv_left_out]} groups', commandCenter(workspace.config).groups);
show('workspace findings on command_center', workspace.findings.filter((one) => one.key.includes('command_center')).map((one) => one.message));
const odd = loadConfig(engine, { workspace: at('settings:\n  command_center:\n    needs_attention: []\n    at_a_glance: [nope, calendar]\n') });
show('workspace needs_attention [], at_a_glance [nope, calendar] groups', commandCenter(odd.config).groups);
show('its merge findings', odd.findings.filter((one) => one.key.includes('command_center')).map((one) => one.message));
show('its config-check findings', commandCenterFindings(odd.config, 'workspace.yml', textCatalog(odd.config)).map((one) => one.message));
const hub = mkdtempSync(join(tmpdir(), 'cases-hub-'));
const hubbed = loadConfig(engine, { hub, instead: { name: 'config.yml', text: 'command_center:\n  to_fix: [cv_left_out]\n', layer: 'hub' } });
show('hub config.yml command_center findings', hubbed.findings.filter((one) => one.key.includes('command_center')).map((one) => one.message));
show('hub config.yml command_center groups', commandCenter(hubbed.config).groups);
show('first build: at_a_glance [nope, calendar]', commandCenterFindings({ ...plain.config, command_center: { at_a_glance: ['nope', 'calendar'] } }, 'layout.yml', textCatalog(plain.config)).map((one) => one.message));
rmSync(hub, { recursive: true, force: true });

// Round 1, item 9: To fix's label for a finding about the website itself.
const finding = { key: 'audit.msg_cv_left_out', scope: 'website', hub: 'h', message: 'An entry is left out.', signature: 's' };
show('fixRun website label', fixRun([{ kind: 'cv_left_out', finding: finding as never, project: null }], () => 'named').rows.map((one) => one.label));

// Round 1, items 4 to 7: the save and the listing commands in a local sh.
const sh = (dir: string, command: string, input = '', env = process.env) => spawnSync('sh', ['-c', command], { cwd: dir, input, encoding: 'utf8', env });
const hashOf = (text: string) => createHash('sha256').update(text).digest('hex');
const dir = mkdtempSync(join(tmpdir(), 'cases-files-'));
writeFileSync(join(dir, 'run.sh'), 'old\n');
chmodSync(join(dir, 'run.sh'), 0o755);
const saved = sh(dir, writeCommand('run.sh', hashOf('old\n'), false), 'new\n');
show('save run.sh 755', [saved.status, readFileSync(join(dir, 'run.sh'), 'utf8'), (statSync(join(dir, 'run.sh')).mode & 0o777).toString(8)]);
mkdirSync(join(dir, 'real'));
writeFileSync(join(dir, 'real', 'n.txt'), 'old\n');
symlinkSync(join('real', 'n.txt'), join(dir, 'link.txt'));
const linked = sh(dir, writeCommand('link.txt', hashOf('old\n'), false), 'new\n');
show('save through a symlink', [linked.status, lstatSync(join(dir, 'link.txt')).isSymbolicLink(), readFileSync(join(dir, 'real', 'n.txt'), 'utf8')]);
for (const name of ['a\\b.txt', 'a\nb.txt']) {
    writeFileSync(join(dir, name), 'old\n');
    const ran = sh(dir, writeCommand(name, hashOf('old\n'), false), 'new\n');
    show(`save ${JSON.stringify(name)}`, [ran.status, readFileSync(join(dir, name), 'utf8')]);
}
writeFileSync(join(dir, 'c.txt'), 'changed there\n');
const changed = sh(dir, writeCommand('c.txt', hashOf('old\n'), false), 'new\n');
show('save a changed file', [changed.status, readFileSync(join(dir, 'c.txt'), 'utf8')]);
writeFileSync(join(dir, 'q.txt'), 'old\n');
const full = sh(dir, `ulimit -f 1; ${writeCommand('q.txt', hashOf('old\n'), false)}`, 'x'.repeat(8192));
show('save that fails part way', [full.status, readFileSync(join(dir, 'q.txt'), 'utf8'), readdirSync(dir).filter((one) => one.includes('oculus-save'))]);
mkdirSync(join(dir, 'locked'));
chmodSync(join(dir, 'locked'), 0o100);
const bin = join(dir, 'bin');
mkdirSync(bin);
writeFileSync(join(bin, 'find'), '#!/bin/sh\nfor a; do shift; if [ "$skip" = 1 ]; then skip=0; continue; fi; if [ "$a" = -printf ]; then skip=1; continue; fi; set -- "$@" "$a"; done; exec /usr/bin/find "$@"\n');
chmodSync(join(bin, 'find'), 0o755);
const listed = sh(dir, listCommand(['locked']), '', { ...process.env, PATH: `${bin}:${process.env.PATH ?? ''}` });
show('list a folder entered and not read (stand-in find: this Mac has no -printf)', parseList(listed.stdout, ['locked']));
chmodSync(join(dir, 'locked'), 0o700);
rmSync(dir, { recursive: true, force: true });

// Round 1, item 3: one request and one ssh run for the folders of two roots, and on Refresh.
const home = clusterRoot('fixture', '');
const goTo = clusterRoot('fixture', '/scratch/x');
const runs: string[] = [];
const requests: unknown[] = [];
const routed = {
    token: 't',
    connection: (resource: string) => ({ connection: { resource, name: 'F', host: 'f' } }),
    ssh: (_c: unknown, remote: string) => {
        runs.push(remote);
        return Promise.resolve({ stdout: '', stderr: '', code: 0 });
    }
};
globalThis.fetch = (async (_url: string, init: RequestInit) => {
    requests.push(JSON.parse(String(init.body)));
    const request = new Request('http://127.0.0.1:8791/api/hpc/files', { method: 'POST', headers: { origin: 'http://127.0.0.1:8791', host: '127.0.0.1:8791', 'x-oculus-token': 't' }, body: init.body });
    return handleHpcFiles(request, routed as never);
}) as typeof fetch;
const store = createClusterFiles({
    cluster: () => 'fixture',
    roots: () => [{ key: home, dir: '~', label: 'home' }, { key: goTo, dir: '/scratch/x', label: 'x' }] as never,
    fs: {} as never,
    explorer: {} as never,
    tokens: { writeToken: () => 't', renewToken: () => Promise.resolve() }
});
store.fs.listing(home, '');
store.fs.listing(home, 'jobs');
store.fs.listing(goTo, '');
for (let i = 0; i < 20; i += 1) await new Promise((done) => setTimeout(done, 5));
show('first listing: requests, ssh runs', [requests.length, runs.length]);
requests.length = 0;
runs.length = 0;
store.refresh();
for (let i = 0; i < 20; i += 1) await new Promise((done) => setTimeout(done, 5));
show('refresh: requests, ssh runs, folders', [requests.length, runs.length, (requests[0] as { folders?: unknown[] } | undefined)?.folders]);
requests.length = 0;
await store.explorer.trash([{ root: home, path: 'jobs' }]);
for (let i = 0; i < 20; i += 1) await new Promise((done) => setTimeout(done, 5));
requests.length = 0;
runs.length = 0;
store.refresh();
for (let i = 0; i < 20; i += 1) await new Promise((done) => setTimeout(done, 5));
show('refresh after deleting jobs: requests, ssh runs, folders', [requests.length, runs.length, (requests[0] as { folders?: unknown[] } | undefined)?.folders]);
```

## Case program, output

`env -u TMPDIR nice -n 10 node .agents/scratch/cases/run.mjs`, run twice after the last change, exit 0 both times, the two outputs identical (`diff` printed "identical"). The time case's input is as given: "1:28" is min:sec, 88 s, and 88 s of 2-00:00:00 (172800 s) is 0.0005092592592592592; "1:28:00" is the h:min:sec reading the first build's report used. Output as printed:

```
The following Vite config options will be overridden by SvelteKit:
  - root
parse 57 count: 57
parse 57 newest first: true
parse 0 count: 0
outcome COMPLETED 0:0: ["Completed","green"]
outcome CANCELLED 0:15: ["Cancelled, signal 15","slate"]
outcome FAILED 1:9: ["Failed, exit code 1, signal 9","red"]
outcome OUT_OF_MEMORY 0:9: ["Out of memory, signal 9","red"]
outcome TIMEOUT 0:0: ["Timeout","red"]
outcome NODE_FAIL 0:0: ["Node failure","red"]
outcome WEIRD 0:0: ["WEIRD","red"]
time 1:28 of 10:00: 0.14666666666666667
time 1:28 of 2-00:00:00: 0.0005092592592592592
time 1:28:00 of 2-00:00:00: 0.030555555555555555
time 11:00 of 10:00: 1.1
time 1:28 of UNLIMITED: null
time 1:28 of NOT_SET: null
slurmSeconds 2-00:00:00: 172800
needsInput idle_prompt live: false
needsInput permission_prompt live: true
needsInput permission_prompt ended: false
clusterRoot: [":hpc:utwente:%2Fscratch%2Fa%20b",{"cluster":"utwente","folder":"/scratch/a b"}]
clusterRoot bad escape: null
start unknown (squeue N/A, read as the empty text by parse.ts): ""
older held state: [{"sinfo":true,"folds":{},"places":{}},true,false]
sacct CANCELLED by 123 state: "CANCELLED"
list command for ., it's: "printf '<RS>%s\\0' 0; if said=$(cd -- '.' 2>&1); then { said=$( (cd -- '.' && find . -mindepth 1 -maxdepth 1 -printf '%y%Y %s %T@ %P\\0') 2>&1 1>&3 3>&-); } 3>&1 || printf '<US>%s\\0' \"$said\"; else printf '<US>%s\\0' \"$said\"; fi; printf '<RS>%s\\0' 1; if said=$(cd -- 'it'\\''s' 2>&1); then { said=$( (cd -- 'it'\\''s' && find . -mindepth 1 -maxdepth 1 -printf '%y%Y %s %T@ %P\\0') 2>&1 1>&3 3>&-); } 3>&1 || printf '<US>%s\\0' \"$said\"; else printf '<US>%s\\0' \"$said\"; fi"
parse list: [{"entries":[{"name":"a b","kind":"file","size":5,"mtime":1700000000000},{"name":"sub","kind":"dir","size":64,"mtime":1700000000500}]},{"error":"no such folder"}]
statusStrips: [["open",2],["funded",1],["zzz",1],["",1]]
command_center a hub key: false
workspace {to_fix: [cv_left_out]} groups: {"needs_attention":[],"to_fix":["cv_left_out"],"at_a_glance":[]}
workspace findings on command_center: []
workspace needs_attention [], at_a_glance [nope, calendar] groups: {"needs_attention":[],"to_fix":[],"at_a_glance":["calendar"]}
its merge findings: []
its config-check findings: ["command_center.at_a_glance names nope, which names no line of that group; it is not drawn"]
hub config.yml command_center findings: ["key command_center is not one the hub's settings file takes; it is not applied"]
hub config.yml command_center groups: {"needs_attention":["inbox","linkedin","session-list"],"to_fix":["deposit_behind","reproduction_behind","cv_left_out"],"at_a_glance":["calendar","repositories","deposits","venues"]}
first build: at_a_glance [nope, calendar]: ["command_center.at_a_glance names nope, which names no line of that group; it is not drawn"]
fixRun website label: ["Website"]
save run.sh 755: [0,"new\n","755"]
save through a symlink: [0,true,"new\n"]
save "a\\b.txt": [0,"new\n"]
save "a\nb.txt": [0,"new\n"]
save a changed file: [73,"changed there\n"]
save that fails part way: [1,"old\n",[]]
list a folder entered and not read (stand-in find: this Mac has no -printf): [{"error":"find: .: Permission denied"}]
first listing: requests, ssh runs: [1,1]
refresh: requests, ssh runs, folders: [1,1,[{"root":":hpc:fixture:","path":""},{"root":":hpc:fixture:","path":"jobs"},{"root":":hpc:fixture:%2Fscratch%2Fx","path":""}]]
refresh after deleting jobs: requests, ssh runs, folders: [1,1,[{"root":":hpc:fixture:","path":""},{"root":":hpc:fixture:%2Fscratch%2Fx","path":""}]]
```

Reading the output against the cases: a workspace file's `{to_fix: [cv_left_out]}` draws only CV entries left out, under To fix, and no Needs attention or At a glance; a hub's `.oculus/config.yml` setting `command_center` gets `hub_key_unknown` and oculus's three lists are drawn. The listing case uses a stand-in `find` because macOS's has no `-printf`; on the cluster GNU `find` prints its own words, for this folder "find: '.': Permission denied" (GNU's quoting, not run here).

## First runs on the unchanged tree (item 14)

Where: a copy of `migration-O234-base`'s `config`, `src`, `tests` and `utils` under the session scratch folder, with main's `package.json`, `vite.config.ts` and `tsconfig.json` (`git show HEAD:`), a `node_modules` link to the worktree's, and the worktree's versions of the added and changed test files laid over it: `tests/routes/machine/hpc-files.test.ts`, `tests/routes/machine/hpc-files-shell.test.ts`, `tests/state/sessions/source/source-cluster.test.ts` with its helper `source-server.ts`, `tests/server/git/deposit/compare/check-runs.test.ts`, `tests/state/boards/board/board-rules.test.ts`, `tests/server/machine/hpc/prewarm.test.ts`, `tests/server/machine/runs/recover/runs.test.ts`, `tests/state/system/settings/port-row.test.ts`, `tests/checks/config/config-folder.test.ts`, `tests/checks/source/keys.test.ts`, and the changed check data `tests/checks/tree/layer-rows.ts` and `allow-duplication.txt` with the two tests that read them (`duplication.test.ts`, `boundaries.test.ts`). Before the run `diff -rq` of the copy's `src` and `config` against the base copy printed nothing. The copy was removed after the run. The base copy itself: `find . -type f | shasum -a 256` before and after, `diff` printed nothing ("base-unchanged"), and `find ../migration-O234-base -type l | wc -l` printed 0.

Command: `env -u TMPDIR nice -n 10 npx vitest run <the twelve files> --maxWorkers 2 --testTimeout 0 --hookTimeout 0 --reporter verbose`. Result: "Test Files 11 failed | 1 passed (12)", "Tests 8 failed | 58 passed | 2 skipped (68)". Each file's failing line:

- `hpc-files.test.ts`: cannot load, "Error: Cannot find module '/src/lib/server/machine/hpc/files/route.ts' imported from .../tests/routes/machine/hpc-files.test.ts".
- `hpc-files-shell.test.ts`: cannot load, "Error: Cannot find module '../../../src/lib/server/machine/hpc/files/remote.ts' imported from .../tests/routes/machine/hpc-files-shell.test.ts".
- `source-cluster.test.ts`: "TypeError: clusterRoot is not a function".
- `prewarm.test.ts`: cannot load, "Error: Cannot find module '../../../../src/lib/server/machine/hpc/poll/prewarm.ts'".
- `runs.test.ts`: cannot load, "Error: Cannot find module '../../../../../src/lib/server/machine/hpc/poll/parse.ts'".
- `board-rules.test.ts`: cannot load, "Error: Cannot find module '../../../../src/lib/data/shapes/boards/lanes.ts'".
- `port-row.test.ts`: cannot load, "Error: Cannot find module '../../../../src/lib/views/shared/writes/said.ts'".
- `check-runs.test.ts`, "checks a made deposit again with no fetch once the writes the files channel names in its code folder pause, one row per stream of messages": `-       "ahead": 0,` (expected, not received), twice.
- `config-folder.test.ts`, "holds exactly the expected top-level keys, and no more": `-   "command_center",`; "reads each file on its own and finds its own keys there and nowhere else": `-   "command_center",`; "matches the hub's own files of a scratch hub to a schema each, read with no finding" and "reads a key of .oculus/config.yml outside the hub list as not declared": cannot run there, "Error: ENOENT: no such file or directory, open '.../docs/templates.md'" (the base copy holds no `docs/`).
- `keys.test.ts`, "uses literals except at the documented computed prefixes": `+   "lib/views/system/workbench/settings/said.ts: t(message.key, ...message.args));",`; "finds the place each documented prefix names in its file": "Error: ENOENT: no such file or directory, open '.../src/lib/views/shared/writes/said.ts'".
- `duplication.test.ts` with the worktree's `allow-duplication.txt`, "is not held anywhere under src/lib": `+   "src/lib/server/machine/hpc/parse.ts:41 and src/lib/state/system/machine/hpc/hpc.ts:105 hold the same 7 lines (8ead1c0cdafe)",`.
- `boundaries.test.ts` with the worktree's `layer-rows.ts`: passed; the base has neither `slurm-time` nor `command-center`, so the two allow entries name modules no file imports there.

After this run two test files changed: `hpc-files.test.ts` (the store test's `trash` call gained its confirm argument, a type fix) and `hpc-files-shell.test.ts` (its head comment). Both still cannot load on the base, by the same lines.

## The check files, line by line (P6)

`tests/checks/tree/layer-rows.ts` (`git diff HEAD -U0`):

- Lines 51-52 before: `// server to a host's, so the two count by one rule; `data/helpers/editor`, the order that` / `// resolves a tab's editor options (`resolveEditor`) and their types, which the source tab and`. After, lines 51-54: `// server to a host's, so the two count by one rule; `data/helpers/run/slurm-time`, the seconds a` / `// Slurm time says, which the server reads a finished job's CPU time by and Live HPC a running job's` / `// used fraction of its limit by, so the two read a time one way; `data/helpers/editor`, the order` / `// that resolves a tab's editor options (`resolveEditor`) and their types, which the source tab and`.
- Lines 142-144, added after line 141 (`// the page as on the server.`, unchanged): `// `data/sources/config/sections/command-center` holds the reading of the layout's` / `// `command_center:`, the lines of the Focus command center's groups: the Focus board draws its` / `// groups by it and the config check words its findings from it, so the two read the map one way.`
- Line 351, added in `ALLOWED` of the state row after `'data/helpers/run/limiter',`: `'data/helpers/run/slurm-time',`.
- Line 375, added in the same row after `'data/sources/config/sections/focus',`: `'data/sources/config/sections/command-center',`.

`tests/checks/config/config-folder.test.ts:170`: added `'command_center',` after `'counts',` in the list of `config/defaults/layout.yml`'s top-level keys.

`tests/checks/source/keys.test.ts:409`: before `file: 'lib/views/system/workbench/settings/said.ts',`, after `file: 'lib/views/shared/writes/said.ts',` (the file moved).

`tests/checks/tree/allow-duplication.txt:15`: removed `src/lib/server/machine/hpc/parse.ts src/lib/state/system/machine/hpc/hpc.ts 8ead1c0cdafe the same 7 lines at 40 and 21, to fold into one place` (the two readers are one function, `slurm-time.ts`).

None widens a check: two allow entries name new modules the state row reads, one entry follows a moved file, one allowed duplication is removed because the duplication is gone.

## The last round

From the worktree, under `nice -n 10`, after the last change:

| Check | Output |
| --- | --- |
| `npm run diagrams` | exit 0; `docs/diagrams/layers.*`, `layer-data.*`, `layer-server.*`, `layer-state.*`, `layer-views.*` rewritten |
| `npx prettier --check` over the 108 changed files less the `.dot`, `.svg` and `.txt` | "All matched files use Prettier code style!" |
| `npx eslint` over the changed `.ts` and `.svelte` files | no output, exit 0 |
| ASCII gate of `spec.md` over the 108 changed files (`config/local.yml` excluded) | printed nothing |
| `npm run check` | "COMPLETED 4844 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS" |
| `sh utils/unused-exports.sh` against `../migration-O234-base/unused-exports.txt` | no new name: the diff shows `hpc/parse.ts` and `hpc/prewarm.ts` at their new paths under `poll/` with the same names (`durationSeconds` gone), and `Clipboard` and `Listing` gone |
| `npx vitest run tests/checks/ --testTimeout 0 --hookTimeout 0 --maxWorkers 2` | "Test Files 23 passed (23)", "Tests 345 passed / 9 skipped (354)" |
| the related test files, `npx vitest run <163 files> --maxWorkers 2` | "Test Files 3 failed / 160 passed (163)", "Tests 9 failed / 2528 passed (2537)"; all 9 "Error: Test timed out in 5000ms." (`grep -c` gives 9) |
| the three files with a timeout, run alone, `--maxWorkers 2` | "Test Files 1 failed / 2 passed (3)", "Tests 1 failed / 36 passed (37)": `hub-portfolio.test.ts` and `deck-folders.test.ts` pass; `deposit-rows.test.ts` "the tag of each row (G160) > reads the first tag that applies, for every row whatever the checks cover" 5005ms |

The one red line is in `tests/server/git/deposit/deposit-rows.test.ts`, a file the step does not change. First error line: "Error: Test timed out in 5000ms." On the unchanged tree (the same scratch copy of the base, that file unchanged) the same test took 5991 ms and "what Fetch All fetches (G156)" 5001 ms, both timing out; in the worktree alone they took 4516 ms and 3919 ms on a quieter machine. Other worktrees' vitest runs were on the machine during the related runs (`pgrep -fl vitest` listed processes of `/Users/axelfaes/workspace/oculus/node_modules/vitest`).

Runs of the last round: 6. The first three ended at a red line in a file the step changes, each fixed before the next: `npm run check` ("tests/routes/machine/hpc-files.test.ts" 316:30 "Expected 2 arguments, but got 1."), the unused-exports compare (`command-center.ts: CommandGroup`), and `tests/checks/` (`comment-width.test.ts`, `cluster-files.svelte.ts:119`; `boundaries.test.ts`, `Shown.svelte styles .reveal of ui/display/ticker/Ticker.svelte`). The fourth and fifth were green but followed by changes that build items 1 and 2 as written (the whole override of `command_center`, the Login node table). The sixth is the table above. Whole-suite commands: none (`npm run test:quick`, `npm test`, `npm run test:checks`, `npm run test:landing` and an unnamed `npx vitest run` were not run). The case program ran twice after the last change.

## Related test files (P7)

167 files, by this command over `.agents/scratch/changed.txt` (the step's changed and new files, `git diff HEAD --name-only --diff-filter=AM` and `git ls-files --others --exclude-standard`, the ledger left out):

```bash
for f in $(grep -E '^src/lib/.*\.(ts|svelte)$' .agents/scratch/changed.txt); do
    m=${f#src/lib/}; m=${m%.ts}; m=${m%.svelte}
    grep -rlE "${m}(\.ts|\.svelte|\.js)?['\"]" tests --include='*.ts'
done | grep -E '\.test\.ts$' | sort -u
```

`wc -l` gives 167. Of them 4 are under `tests/checks/`, run by the checks command; the other 163 are the related run above. Every changed or added test file outside `tests/checks/` is among the 163 (a loop over them printed nothing).

## History words

`grep -iE "\bbefore\b|used to|no longer|\bstill\b|always has been|always had|as before|previously|the step adds|after this package lands|\bO2[0-9]{2}\b|\b[A-Z][0-9]{3}\b|20[0-9]{2}-[0-9]{2}-[0-9]{2}|revert|repair|round 1"` over every added line of the changed files and every line of the new files under `src`, `tests` and `config`, lines with a G entry left out: 29 hits, each an order in time inside the code's own working ("before any ssh runs", "before it is ended", "null before the first reading", a variable named `before`, "a job still finishing", "named before; it is drawn once"). No history, no package id, no date.

`grep -rn "byteSink\|byte-sink\|commandLists\|paths: \[''\]" src tests config docs` outside `ssh.ts` printed nothing.

## Visible changes, before and after

Of the first build, the lines B4 names (before is main):

- Views catalogue: before, each group heading with its glyph before its words; after, the heading's words alone.
- Live HPC, Pending with no job: before, "No jobs in the queue for you right now."; after, "No job of yours waits in the queue."
- Live HPC, Running with no job: before, the same sentence under the one queue; after, "No job of yours runs."
- Live HPC, Finished with no job: before, no section; after, "No job of yours finished in the window."
- Live HPC, Log: before, drawn only once Log was pressed; after, always drawn, with "Press Log on a running or finished job to read its log here." until one is.
- Settings, a titled section: before, a sub-heading; after, a folding strip with the count of its rows the search leaves at its right.
- Live HPC, the days box on Finished's heading: Enter writes the typed number at once into the open workspace file's `settings:`, where a Settings row holds its change until Save. What the two share is the option's rules (the value is checked by `slurm.days`'s own options entry, and a refusal is worded as the Settings view words it) and the file the value in force comes from (the workspace file's `settings:`, since `slurm.days` is no hub key). The first build's report said "as Settings does"; that is the correction.

Of this round (before is the first build, which was never on main):

- Settings, the `command_center` row: before, written into the primary hub's `.oculus/config.yml`, edited as pairs of a group and its lines; after, written into the open workspace file's `settings:`, edited as one card with the fields needs_attention, to_fix and at_a_glance, each a choice of several of its group's words. Not looked at: no page was opened.
- Focus's command center, a workspace file setting `command_center: {to_fix: [cv_left_out]}`: before, a hub key in a workspace file, refused with a finding; after, To fix with the CV entries left out and no Needs attention or At a glance.
- Live HPC, the wide tables of Pending, Running, Finished and Login node: before, a last column headed "Actions" holding Cancel Job and log (Pending, Running), log (Finished) or Stop (Login node), the buttons drawn on hover in Pending, Running and Finished and always in Login node, the column keeping its width while they were clear; after, no Actions column, the buttons standing over the right end of the job's name (the dataset's for Login node) on the row under the pointer or holding the focus, drawn on every row where nothing hovers.
- Live HPC, Files, Refresh with the home tree and a Go to folder tree open: before, nothing listed again; after, every open folder of both trees listed again in one ssh run, each keeping its rows on screen until the answer lands.
- Live HPC, Files, Delete of a folder: before, its listing kept; after, its listing and those of the folders under it dropped.
- Live HPC, Files, Save over a symlink or an executable file: before, the link replaced by a plain file and the mode reset to the default; after, the file the link points to written, the link left, the mode kept.
- Live HPC, Files, a save that fails part way (a full quota): before, a `<name>.oculus-save` left beside the file; after, nothing left, and the note line says the cluster's words, such as "tee: a.txt.oculus-save: Disk quota exceeded".
- Live HPC, Files, a folder that can be entered and not read: before, an empty folder; after, its row says `find`'s words, as a folder that cannot be entered says `cd`'s.
- A collection with a status field and the No funding card: before, the card after the last strip in its own grid; after, above the first strip, in Cards and List mode alike.
- Focus, To fix, a CV finding about the website itself: before, "website"; after, "Website".

Every one of these is checked by reading and by the runs above; none was looked at on a page, which the look at landing does.

## Doc text

`docs/HELP.md` and `docs/data-map.md` are not written. Each line the change makes false, with the line it should read:

- `docs/HELP.md:562` now "The queue and quota of each cluster `slurm.resource` names, one section each." should read: "The jobs, capacity, disk, Login node sessions, log and files of each cluster `slurm.resource` names, under one heading per cluster: Pending, Running, Finished, Cluster capacity, disk, Login node, Log and Files, each folding, its fold kept in the tab."
- `docs/HELP.md:566` now "In a narrow pane each job takes two lines; its other fields show on hover and in its fold." should read: "In a narrow pane each job, partition, disk and Login node session is a block: its name and id, then its fields on lines of a label and its value. A row's buttons show on hover or focus: in a block after its name, in a wide table over the right end of its name, with no column of their own."
- `docs/HELP.md`, new line after 565: "Finished holds every job of the last `slurm.days` days, newest first. The box on its heading shows the window, and Enter writes it at once into the open workspace file's `settings:`, checked by the option's own rules as the Settings row of `slurm.days` is; a value the option refuses is said under the heading."
- `docs/HELP.md`, new line after it: "Files lists the cluster account's home over ssh. Go to folder opens another folder of the cluster as a second tree, kept until its x. Refresh lists every open folder of both trees again in one ssh run; a read, a save and each file operation is one run. A file opened from it saves over ssh into the file its name resolves to, keeping that file's mode, and is refused when it changed on the cluster since it was read. A folder that can be entered but not read says why. Delete deletes for good after asking; there is no Trash, undo or Reveal in Finder."
- `docs/HELP.md:104` now "The command center, at the top, lists the dates of the records ... and the nudges to refresh a stale feed." should read: "The command center, at the top, draws Overdue, Needs attention, To fix, At a glance, Deadlines & dates, Refresh live data and Snoozed, each only when it has a line. Needs attention, To fix and At a glance hold the lines `command_center` of `config/defaults/layout.yml` names, in its order: Needs attention the inbox, LinkedIn and the sessions waiting on a permission prompt, To fix the audit's findings of a deposit behind, a reproduction behind and a CV entry left out, At a glance today's events, the repositories and deposits with work not pushed and an overloaded venue. A workspace file's `settings:` sets `command_center` whole, and a group it leaves out draws no line. Deadlines & dates lists the dates of the records while they lie within the Deadlines window of the filter line, and a project's deadline until its stage carries `deadline_met`."
- `docs/HELP.md:102` (the lanes line): add at its end: "A project at a stage no lane takes is a finding of the Audit, not a row of Focus."
- `docs/HELP.md`, Collection views, new line after 385: "A collection whose schema has a status field draws one folding strip per status, in the order of the field's options, each with its count, a status no option names after them and "No status" last; the No funding card stands above the strips."
- `docs/HELP.md`, Sessions, new line after 235: "A live session waits on you only while it shows a permission prompt; one that finished its turn does not."
- `docs/HELP.md`, Settings, new line after 518: "Each section folds under its group with the count of its rows the search leaves, and each file a group draws from is a box with its description folded under its title; the search matches the description too."
- `docs/HELP.md:530` "The views and documents by group, each with its key." stays true.
- `docs/data-map.md:64` ("may set these 153 keys") and `:203` ("ninety keys from the primary hub's file alone") stay true: `command_center` is no hub key. A workspace key is listed where `docs/data-map.md:257` says it is: "`settings:` holds each option of oculus's defaults files and catalogs, keyed as the merged config keys it", which covers `command_center` with every other option; no line is added.

Guarded entries whose tests the step writes or changes, with the titles:

- G169, `tests/routes/machine/hpc-files.test.ts`. Describe 'the Live HPC Files route': 'refuses a request without the token and runs no ssh (G1, G169)'; 'refuses a cluster slurm.resource does not name and runs no ssh (G169)'; 'passes the name %j to every command as one quoted word after -- (G7, G169)', for each of `a b`, `it's`, `-rf`, `$(x)`, `` `x` ``, `*` and `a<newline>b`; 'lists the folders of the home tree and of a folder opened by Go to folder in one run, their NUL-separated names as they are (G169)'; 'refuses a list naming a folder of another cluster and runs no ssh (G169)'; 'reads a file in one run as its bytes (G169)'; 'writes in one run with the text on the input stream, refuses a changed file, and says the remote words of a failed write (G169)'; 'makes, renames, copies, deletes and uploads in one run each (G169)'. Describe "the Files section's store": 'lists every folder of both roots again in one request and one run on Refresh, and lists a deleted folder no more (G169)'. Describe 'the ssh runner': 'decodes a character its child splits across two chunks whole (G169)'. Describe "a cluster row's menu": 'holds no Trash, undo or Reveal in Finder, and deletes for good (G169)'; 'asks first, naming the file and saying it cannot be undone (G169)'.
- G169, `tests/routes/machine/hpc-files-shell.test.ts`. Describe 'the save command of a cluster file': 'saves a file unchanged since it was read and keeps its mode (G169)'; 'writes through a symlink to its target and leaves the link (G169)'; 'exits with the changed code and leaves a file changed since it was read as it was (G169)'; 'saves the file named %j (G169)' for `a\b.txt` and `a<newline>b.txt`; 'makes a new file with the default mode, and refuses a new file over one there (G169)'; 'leaves no .oculus-save file when the write fails part way (G169)'. Describe 'the listing command of a cluster folder': 'says the words of find for a folder that can be entered and not read (G169)', skipped when run as root.
- G1: add "the Live HPC Files route: `tests/routes/machine/hpc-files.test.ts`, 'refuses a request without the token and runs no ssh (G1, G169)'".
- G7: add "the Live HPC Files section: `tests/routes/machine/hpc-files.test.ts`, 'passes the name %j to every command as one quoted word after -- (G7, G169)', every row".
- G28: add "a cluster file: `tests/state/sessions/source/source-cluster.test.ts`, 'keeps the unsaved text of a cluster file whose save the cluster refuses as changed (G28)' and 'says why a restored cluster tab cannot reach its cluster, and keeps its unsaved text (G28)'".
- G2: no test changed; the Files view's own refusal tests pass unchanged in the related run.

## Files with line counts

By `git status --short --untracked-files=all` (the ledger and `.agents/` left out), with `wc -l`. `src/lib/data/shapes/hub-keys.ts` and `docs/templates.md` are unchanged against main.

| Status | File | Lines |
| --- | --- | --- |
| changed | config/defaults/layout.yml | 355 |
| changed | config/options/layout.yml | 372 |
| changed | config/text/findings.yml | 532 |
| changed | config/text/views/boards/collection.yml | 80 |
| changed | config/text/views/boards/focus.yml | 145 |
| changed | config/text/views/sources/files.yml | 361 |
| changed | config/text/views/sources/source.yml | 245 |
| changed | config/text/views/system/audit.yml | 91 |
| changed | config/text/views/system/machine/hpc.yml | 181 |
| changed | docs/diagrams/layer-data.dot / .svg | 97 / 482 |
| changed | docs/diagrams/layer-server.dot / .svg | 165 / 815 |
| changed | docs/diagrams/layer-state.dot / .svg | 173 / 855 |
| changed | docs/diagrams/layer-views.dot / .svg | 179 / 809 |
| changed | docs/diagrams/layers.dot / .svg | 101 / 556 |
| changed | src/lib/data/helpers/files/address.ts | 152 |
| changed | src/lib/data/model/index.ts | 863 |
| changed | src/lib/data/model/machine/model-deposits.ts | 172 |
| changed | src/lib/data/sources/config/sections/findings.ts | 55 |
| changed | src/lib/server/content/audit/projects.ts | 602 |
| changed | src/lib/server/content/audit/rules.ts | 418 |
| changed | src/lib/server/git/deposit/compare/checks.ts | 628 |
| changed | src/lib/server/machine/hpc/poll.ts | 687 |
| changed | src/lib/server/machine/hpc/ssh.ts | 178 |
| changed | src/lib/state/boards/collection/bar.ts | 610 |
| changed | src/lib/state/boards/collection/index.ts | 777 |
| changed | src/lib/state/boards/focus.ts | 782 |
| changed | src/lib/state/boards/focus/filter.ts | 781 |
| changed | src/lib/state/boards/focus/focus-lanes.ts | 252 |
| changed | src/lib/state/boards/ticker.ts | 729 |
| changed | src/lib/state/sessions/folds.ts | 490 |
| changed | src/lib/state/sessions/source/draft.ts | 525 |
| changed | src/lib/state/sessions/source/source.svelte.ts | 877 |
| changed | src/lib/state/sources/explorer/view/card-tree.ts | 53 |
| changed | src/lib/state/sources/fs.ts | 73 |
| changed | src/lib/state/system/config/editors/fields.ts | 819 |
| changed | src/lib/state/system/config/groups.ts | 368 |
| changed | src/lib/state/system/config/messages.ts | 88 |
| changed | src/lib/state/system/config/search.ts | 109 |
| changed | src/lib/state/system/config/view/fold.ts | 174 |
| changed | src/lib/state/system/machine/hpc/hpc.ts | 340 |
| changed | src/lib/state/workbench/rail-badges/rail-badges.svelte.ts | 754 |
| changed | src/lib/ui/controls/heads/SubHead.svelte | 31 |
| changed | src/lib/ui/tree/TreeSection.svelte | 148 |
| changed | src/lib/views/boards/collection/Collection.svelte | 513 |
| changed | src/lib/views/boards/focus/CommandCenter.svelte | 304 |
| changed | src/lib/views/boards/focus/CommandCenterView.svelte | 240 |
| changed | src/lib/views/boards/focus/command-lines.ts | 173 |
| changed | src/lib/views/shared/explorer/rooted-tree.svelte.ts | 290 |
| changed | src/lib/views/shared/explorer/tree/FileRow.svelte | 278 |
| changed | src/lib/views/shared/explorer/tree/menu/row-menu.ts | 762 |
| changed | src/lib/views/shared/explorer/tree/menu/row-ops.ts | 576 |
| changed | src/lib/views/sources/data/recover/RecoverLog.svelte | 40 |
| changed | src/lib/views/system/machine/debug/sections/Breakpoints.svelte | 437 |
| changed | src/lib/views/system/machine/debug/sections/Watch.svelte | 158 |
| changed | src/lib/views/system/machine/hpc/Capacity.svelte | 186 |
| changed | src/lib/views/system/machine/hpc/Cluster.svelte | 449 |
| changed | src/lib/views/system/machine/hpc/Hpc.svelte | 124 |
| changed | src/lib/views/system/machine/hpc/Log.svelte | 108 |
| changed | src/lib/views/system/machine/hpc/Login.svelte | 199 |
| changed | src/lib/views/system/machine/hpc/Quota.svelte | 46 |
| changed | src/lib/views/system/machine/hpc/jobs/Jobs.svelte | 213 |
| changed | src/lib/views/system/workbench/Catalogue.svelte | 518 |
| changed | src/lib/views/system/workbench/editors/Editor.svelte | 304 |
| changed | src/lib/views/system/workbench/editors/FieldControl.svelte | 519 |
| changed | src/lib/views/system/workbench/settings/Control.svelte | 165 |
| changed | src/lib/views/system/workbench/settings/Item.svelte | 375 |
| changed | src/lib/views/system/workbench/settings/List.svelte | 272 |
| changed | src/lib/views/system/workbench/settings/scopes/ScopeBar.svelte | 226 |
| changed | tests/checks/config/config-folder.test.ts | 755 |
| changed | tests/checks/source/keys.test.ts | 868 |
| changed | tests/checks/tree/allow-duplication.txt | 20 |
| changed | tests/checks/tree/layer-rows.ts | 387 |
| changed | tests/server/git/deposit/compare/check-runs.test.ts | 442 |
| changed | tests/server/machine/hpc/prewarm.test.ts | 38 |
| changed | tests/server/machine/runs/recover/runs.test.ts | 582 |
| changed | tests/state/boards/board/board-rules.test.ts | 820 |
| changed | tests/state/sessions/source/source-server.ts | 266 |
| changed | tests/state/system/settings/port-row.test.ts | 87 |
| new | src/lib/data/helpers/run/slurm-time.ts | 23 |
| new | src/lib/data/shapes/boards/lanes.ts | 78 |
| new | src/lib/data/sources/config/sections/command-center.ts | 164 |
| new | src/lib/server/machine/hpc/files/remote.ts | 184 |
| new | src/lib/server/machine/hpc/files/route.ts | 197 |
| new (moved from hpc/parse.ts) | src/lib/server/machine/hpc/poll/parse.ts | 267 |
| new (moved from hpc/prewarm.ts) | src/lib/server/machine/hpc/poll/prewarm.ts | 238 |
| new | src/lib/state/boards/collection/status-strips.ts | 61 |
| new | src/lib/state/boards/focus/fix.ts | 59 |
| new | src/lib/state/sources/fs-parts/cluster-files.svelte.ts | 408 |
| new | src/lib/state/system/config/editors/one-option.ts | 41 |
| new | src/lib/views/boards/collection/StatusStrips.svelte | 60 |
| new (moved from settings/said.ts) | src/lib/views/shared/writes/said.ts | 35 |
| new | src/lib/views/system/machine/hpc/files/ClusterTree.svelte | 63 |
| new | src/lib/views/system/machine/hpc/files/Files.svelte | 114 |
| new | src/lib/views/system/machine/hpc/files/GoTo.svelte | 82 |
| new | src/lib/views/system/machine/hpc/jobs/Block.svelte | 71 |
| new | src/lib/views/system/machine/hpc/jobs/Days.svelte | 86 |
| new (replaces Recent.svelte) | src/lib/views/system/machine/hpc/jobs/Finished.svelte | 166 |
| new | src/lib/views/system/machine/hpc/jobs/Shown.svelte | 104 |
| new | src/lib/views/system/workbench/settings/other-rows/FileBox.svelte | 106 |
| new | src/routes/api/(machine)/hpc/files/+server.ts | 25 |
| new | tests/routes/machine/hpc-files-shell.test.ts | 190 |
| new | tests/routes/machine/hpc-files.test.ts | 428 |
| new | tests/state/sessions/source/source-cluster.test.ts | 61 |
| deleted | src/lib/server/machine/hpc/parse.ts, src/lib/server/machine/hpc/prewarm.ts, src/lib/views/system/machine/hpc/NarrowRow.svelte, jobs/JobRow.svelte, jobs/Recent.svelte, jobs/folds.svelte.ts, src/lib/views/system/workbench/settings/said.ts | |

The largest against the limits: `source.svelte.ts` 877 of 880, `data/model/index.ts` 863 of 880, `FieldControl.svelte` 519 of 520, `Catalogue.svelte` 518 of 520, `Collection.svelte` 513 of 520. The folder-count check passed in the checks run.

Files this round writes outside its path list, each with why: `src/lib/views/system/machine/hpc/Login.svelte` and `config/text/views/system/machine/hpc.yml` (`col_actions` removed), since Login node's table is one of `Shown.svelte`'s tables that item 2 names; `config/defaults/layout.yml` (the comment above `command_center:`), which item 1's help change makes false otherwise; `tests/routes/machine/hpc-files-shell.test.ts`, the new test file item 11 allows beside `hpc-files.test.ts`.

## Judgment calls the brief left open

1. The table buttons are hidden by opacity over the name, not by `display: none`, so the keyboard reaches them; the Table primitive has no row focus to reveal them first (item 2).
2. The class names are `.row-name` and `.row-tools`, since `.reveal` is a class of the ui primitive `Ticker.svelte` (the boundaries check).
3. The store sends one request per cluster; a section shows one cluster, so a refresh is one request.
4. The listing test runs a stand-in `find` on this machine only when the machine's `find` has no `-printf`, and is skipped when run as root (root reads any folder).
5. The first build's judgment call 9 ("`command_center` is a key of the primary hub's settings, as `counts` is") no longer holds; ruling 970 (a) made it a workspace key, and it is built so.

## Not verified

- GNU `readlink -f` on a symlink whose target is missing exits 0 (the coreutils rule, all but the last component must exist); not run here, no GNU coreutils on this machine.
- GNU `find`'s words for a folder it cannot read ("find: '.': Permission denied"); macOS's are "find: .: Permission denied".
- Every visible change above on a page; the look at landing.

## Processes and scratch

`.agents/scratch` is removed before this report is handed back; no process of this worktree is running (`pgrep -fl migration-O234` printed nothing).
