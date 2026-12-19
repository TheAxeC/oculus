Everything in the brief is done, except the looks: the visible changes of items 3 to 10 (card mark, record page section, Focus findings section, Settings lines, Apps rows, the Present tile line, the collection and Career lines, the status bar item) were checked by running their state functions on the built tree, not by looking at a page, since the step's rules bar any browser or server. One premise of the brief does not hold and is named under "Wrong premises": with gmail refreshing, the usage word is "refreshing", not "ok" (item 13 keeps "refreshing" as today).

# O232 report

## Open items of the state file, verbatim

`.scratch/migration/orchestrator-state.md` (read with `sed -n 198,210p`), the section "Open items":

> ## Open items (only what Axel must rule on; every report tells him these in plain words, decisions first, until he has ruled)
>
> An entry leaves this list for the closed log the moment Axel rules on it. What a review or a look found and no brief covered is not an open item: it is folded into an existing step in `plan.md` (Z468), never booked as a step of its own.

The list holds no entry.

## The cases' first run, on the unchanged tree

Run before any change with `TMPDIR= npx vitest run --config .agents/scratch/vitest.config.ts`. The case-run config, written by a shell heredoc (quoted from the command that wrote it), pointed the repository's vite config at `.agents/scratch/**/*.case.ts`:

```ts
// Case-run config: the repository's config with the include list pointed at the case files.
import base from '../../vite.config.ts';
import { defineConfig } from 'vitest/config';
export default defineConfig(async (env) => {
    const config = await (base as unknown as (e: typeof env) => Promise<Record<string, any>>)(env);
    config.test = { ...config.test, projects: undefined, include: ['.agents/scratch/**/*.case.ts'] };
    return config;
});
```

Source of `first.case.ts`:

```ts
import { it } from 'vitest';
import { hasPrompt, paneReason } from '../../src/lib/server/machine/usage/refresh.ts';
import { usageWords } from '../../src/lib/state/workbench/navigation/status.ts';
import { focusSections } from '../../src/lib/data/shapes/boards/focus-sections.ts';
import { focusFindings } from '../../src/lib/data/sources/config/sections/focus.ts';
import { countsFindings } from '../../src/lib/data/sources/config/sections/counts.ts';
import { catalogOf } from '../../src/lib/data/sources/config/catalog/options.ts';
import { engineDir, loadConfig, textCatalog } from '../../src/lib/data/sources/config.ts';
import { setCatalog } from '../../src/lib/state/shared/words/text.ts';

const BACKUP_START = [
    ' Claude Code',
    ' Haiku 5.5 \u00b7 Login expired',
    ' ~/workspace/research-hub',
    '',
    '\u2500'.repeat(40),
    '\u276f ',
    '\u2500'.repeat(40),
    '  Not logged in \u00b7 run /login'
].join('\n');
const SHEET = [' Settings  Status  Config  Usage', '', ' Session', ' Total cost: $0.00', ' Esc to cancel'].join('\n');
const PLAIN = [' Claude Code', ' Haiku 5.5', '', '\u276f ', '  ? for shortcuts'].join('\n');

it('cases', () => {
    const { config } = loadConfig(engineDir());
    setCatalog(textCatalog(config));
    const entry = catalogOf(config)['behavior.yml']?.['focus.sections'];
    const out: Record<string, unknown> = {};
    out['usage: hasPrompt(backup start screen)'] = hasPrompt(BACKUP_START);
    out['usage: paneReason(backup start screen)'] = paneReason(BACKUP_START);
    out['usage: paneReason(the sheet /usage opens, no login words)'] = paneReason(SHEET);
    out['usage: hasPrompt(prompt, no login words)'] = hasPrompt(PLAIN);
    const acct = (state: string) => ({ refresher: { state } });
    out['usage: usageWords(running, down, down)'] = usageWords({ accounts: [acct('running'), acct('down'), acct('down')] } as never);
    out['usage: usageWords(running, logged_out, logged_out)'] = usageWords({ accounts: [acct('running'), acct('logged_out'), acct('logged_out')] } as never);
    for (const sections of [['command_center', 'findings'], ['findings', 'findings'], ['command_center', 'tasks']]) {
        const c = { ...config, focus: { ...(config.focus as object), sections } };
        out[`focus.sections ${JSON.stringify(sections)}: drawn`] = focusSections(c, entry as never).sections;
        out[`focus.sections ${JSON.stringify(sections)}: findings`] = focusFindings(c, () => 'behavior.yml', textCatalog(config)).map((f) => f.message);
    }
    out['default focus.sections'] = (config.focus as Record<string, unknown>).sections;
    out['counts findings, shipped layout'] = countsFindings(config, 'layout.yml', textCatalog(config));
    out['counts has findings row'] = Object.hasOwn(config.counts as object, 'findings');
    console.log(JSON.stringify(out, null, 1));
});
```

Its output on the unchanged tree:

```
{
 "usage: hasPrompt(backup start screen)": true,
 "usage: paneReason(backup start screen)": "login_required",
 "usage: paneReason(the sheet /usage opens, no login words)": "prompt_missing",
 "usage: hasPrompt(prompt, no login words)": true,
 "usage: usageWords(running, down, down)": "down",
 "usage: usageWords(running, logged_out, logged_out)": "ok",
 "focus.sections [\"command_center\",\"findings\"]: drawn": [
  "command_center"
 ],
 "focus.sections [\"command_center\",\"findings\"]: findings": [
  "focus.sections names findings, which is no section of the Focus board; it is not drawn"
 ],
 "focus.sections [\"findings\",\"findings\"]: drawn": [],
 "focus.sections [\"findings\",\"findings\"]: findings": [
  "focus.sections names findings, which is no section of the Focus board; it is not drawn",
  "focus.sections names findings, which is no section of the Focus board; it is not drawn"
 ],
 "focus.sections [\"command_center\",\"tasks\"]: drawn": [
  "command_center",
  "tasks"
 ],
 "focus.sections [\"command_center\",\"tasks\"]: findings": [],
 "default focus.sections": [
  "command_center",
  "tasks",
  "quick_add",
  "awaiting",
  "band",
  "lanes"
 ],
 "counts findings, shipped layout": [],
 "counts has findings row": true
}
```

The greps of the unchanged tree for the places the cases name:

```
grep -ci finding src/lib/views/shared/card/record/RecordCard.svelte: 0
grep -ci finding src/lib/views/shared/card/record/RecordPage.svelte: 0
grep -ci finding src/lib/views/system/workbench/settings/Item.svelte: 0
grep -ci finding src/lib/views/system/workbench/settings/List.svelte: 0
grep -ci finding src/lib/views/apps/Apps.svelte: 0
grep -ci finding src/lib/views/academic/career/Career.svelte: 0
grep -ci finding src/lib/views/boards/collection/Collection.svelte: 0
grep -ci finding src/lib/views/boards/focus/Focus.svelte: 0
grep -n too_tall Tile.svelte:
169:                            label={t('present.too_tall')}
170:                            glyph={t('present.too_tall_glyph')}
grep -n openView('findings') StatusBar:
279:                        onclick={() => openView('findings')}
grep -n 'view: findings' layout.yml:
175:                - { view: findings, pinned: true }
331:  findings:     { tab: true, rail: true }
grep -c 'record?:' model-entities.ts: 0
```

Case by case on the unchanged tree: no record carried any owner (0 `record?:`), so no card, page, Focus group, Settings line, Apps row, collection line or Career line drew a finding (0 hits in each file); the slide too tall was the Too tall chip; the status bar's item opened the Findings view; `[command_center, findings]` drew `[command_center]` with a finding; `[findings, findings]` drew nothing with two findings; the counts row held `findings`; the backup start screen read `login_required` and the status bar with gmail running and two `logged_out` accounts said "ok" only because `logged_out` did not exist as a state (the refresher was published `down`, so the bar said "down").

## The cases on the built tree

Run with `TMPDIR= nice -n 10 npx vitest run --config .agents/scratch/vitest.config.ts .agents/scratch/built.case.ts --maxWorkers 1`. Source of `built.case.ts`:

```ts
import { it } from 'vitest';
import { paneReason } from '../../src/lib/server/machine/usage/refresh.ts';
import { findingsTip, statusWords } from '../../src/lib/state/workbench/navigation/status.ts';
import { focusSections } from '../../src/lib/data/shapes/boards/focus-sections.ts';
import { focusFindings } from '../../src/lib/data/sources/config/sections/focus.ts';
import { countsFindings } from '../../src/lib/data/sources/config/sections/counts.ts';
import { catalogOf } from '../../src/lib/data/sources/config/catalog/options.ts';
import { engineDir, loadConfig, textCatalog } from '../../src/lib/data/sources/config.ts';
import { setCatalog, t } from '../../src/lib/state/shared/words/text.ts';
import { findingSignature } from '../../src/lib/data/helpers/findings/signature.ts';
import { auditOwner, findingOwner } from '../../src/lib/state/system/findings/owner.ts';
import { findingGroups, recordShown } from '../../src/lib/state/system/findings/groups.ts';
import { appFindings } from '../../src/lib/state/system/findings/apps.ts';
import { missingCollection, websiteFindings } from '../../src/lib/state/system/findings/places.ts';
import { findingSearch } from '../../src/lib/state/system/findings/audit.ts';
import { settingsFindings } from '../../src/lib/state/system/config/view/findings.ts';
import { labelOf } from '../../src/lib/state/boards/focus.ts';

const HOME = '/Users/me';
const HUB = `${HOME}/workspace/research-hub`;
const TEACH = `${HOME}/workspace/teaching`;
const OCULUS = `${HOME}/workspace/oculus`;
const CONFIG = `${OCULUS}/config`;
const STATE = `${HOME}/.oculus`;
const ORDO = `${HOME}/workspace/ordo`;
const WS = `${HOME}/.oculus/workspaces/research-hub.yml`;
const ROOTS = [
    { key: 'research-hub', dir: HUB, hub: true as const },
    { key: 'teaching', dir: TEACH, hub: true as const },
    { key: 'oculus', dir: OCULUS },
    { key: 'oculus-state', dir: STATE },
    { key: 'ordo', dir: ORDO }
];
const PLACES = { folders: ROOTS, hubFiles: new Map<string, string>(), workspace: [WS], config: CONFIG };
const SIGNED = { roots: ROOTS, primary: 'research-hub', home: HOME, config: CONFIG };

let n = 0;
type F = { file: string; key: string; message: string; record?: { hub: string; collection: string; id: string }; worded?: { id: string; args: string[] } };
function fileRow(f: F, muted = new Set<string>(), places = PLACES) {
    const signature = findingSignature(f, SIGNED);
    return {
        id: `r${String(n++)}`, signature, muted: muted.has(signature), owner: findingOwner(f, places),
        message: f.message, place: f.file, file: f.file, key: f.key,
        opens: f.file.startsWith(HUB) ? { root: 'research-hub', path: f.file.slice(HUB.length + 1) } : null,
        chip: null
    };
}
function auditRow(a: Record<string, unknown>, muted = new Set<string>()) {
    const signature = String(a.signature);
    return {
        id: `r${String(n++)}`, signature, muted: muted.has(signature), owner: auditOwner(a as never),
        message: String(a.message), place: String(a.where), file: String(a.file ?? ''), key: '',
        opens: null, chip: String(a.hub), audit: a as never
    };
}
const P = (hub: string, collection: string, id: string) => ({ hub, collection, id });

it('cases', () => {
    const { config } = loadConfig(engineDir());
    setCatalog(textCatalog(config));
    const out: Record<string, unknown> = {};

    // Records: bttd (field finding + audit msg_no_lead), neurips (file finding + audit data).
    const bttd = P('research-hub', 'projects', 'bttd');
    const neurips = P('research-hub', 'venues', 'neurips');
    const shared = P('research-hub', 'datasets', 'neurips');
    const teach = P('teaching', 'projects', 'course');
    const gone = P('research-hub', 'projects', 'deleted');
    const hidden = P('research-hub', 'projects', 'hidden');
    const rows = [
        fileRow({ file: `${HUB}/projects/bttd/project.yml`, key: 'stage', message: 'stage is no stage word', record: bttd }),
        auditRow({ hub: 'research-hub', scope: 'bttd', where: 'BTTD source EEG', file: 'projects/bttd/project.yml', kind: 'lead', message: t('audit.msg_no_lead'), signature: 'aaaaaaaaaaaa', record: bttd }),
        fileRow({ file: `${HUB}/.oculus/data/research/venues.yml`, key: 'entries[3]', message: 'entries[3]: a bad field', record: neurips }),
        auditRow({ hub: 'research-hub', scope: 'venues', where: 'NeurIPS', file: '', kind: 'data', message: 'a data finding', signature: 'bbbbbbbbbbbb', record: neurips }),
        fileRow({ file: `${HUB}/.oculus/data/research/data.yml`, key: 'entries[0]', message: 'a dataset finding', record: shared }),
        fileRow({ file: `${TEACH}/projects/course/project.yml`, key: 'stage', message: 'teaching finding', record: teach }),
        fileRow({ file: `${HUB}/projects/deleted/project.yml`, key: 'stage', message: 'about a deleted record', record: gone }),
        fileRow({ file: `${HUB}/projects/hidden/project.yml`, key: 'stage', message: 'about a hidden record', record: hidden }),
        fileRow({ file: `${HUB}/.oculus/config.yml`, key: 'website.folder', message: 'website.folder: no folder' }),
        fileRow({ file: WS, key: 'folders[2]', message: t('findings.workspace.missing_dir', 'x') }),
        fileRow({ file: `${CONFIG}/defaults/behavior.yml`, key: 'focus.sections', message: 'oculus default finding' }),
        fileRow({ file: `${OCULUS}/package.json`, key: '', message: 'oculus package finding' }),
        fileRow({ file: `${STATE}/page-state.json`, key: '', message: 'page state unreadable' }),
        fileRow({ file: `${ORDO}/.oculus/apps/ordo/app.yml`, key: 'apps[ordo/ordo]', message: 'app.yml: a fault' })
    ];
    const projects: Record<string, { title: string; short?: string }> = {
        'research-hub:bttd': { title: 'BTTD source EEG' },
        'research-hub:hidden': { title: 'Hidden one' },
        'teaching:course': { title: 'A course', short: 'Course' }
    };
    const entries = (ids: string[]) => ids.map((id) => ({ id: `research-hub:${id}`, root: 'research-hub', title: id === 'neurips' ? 'NeurIPS' : '' }));
    const snap = (keep: boolean) => ({
        entities: {
            projects: keep ? projects : { 'research-hub:bttd': projects['research-hub:bttd'], 'teaching:course': projects['teaching:course'] },
            collections: {
                'research-hub:venues': { root: 'research-hub', id: 'research-hub:venues', entries: entries(['neurips']) },
                'research-hub:datasets': { root: 'research-hub', id: 'research-hub:datasets', entries: entries(['neurips']) }
            }
        }
    });
    const read = { whole: snap(true) as never, kept: snap(false) as never, feedTitle: () => null, projectLabel: labelOf };
    const folders = ['oculus', 'oculus-state', 'ordo'];
    const show = (groups: ReturnType<typeof findingGroups>) => groups.map((g) => `${g.kind}:${g.label || g.key} (${String(g.rows.length)})`);
    const groups = findingGroups(rows as never, (about) => recordShown(about, read), folders);
    out['groups'] = show(groups);
    out['owner of the workspace file finding'] = rows[9].owner;
    out['owner of oculus config/defaults/behavior.yml'] = rows[10].owner;
    out['owner of oculus/package.json'] = rows[11].owner;
    out['owner of ~/.oculus/page-state.json, folder listed'] = rows[12].owner;
    const noState = { ...PLACES, folders: ROOTS.filter((r) => r.key !== 'oculus-state') };
    out['owner of ~/.oculus/page-state.json, no folder for it'] = findingOwner({ file: `${STATE}/page-state.json` }, noState);
    out['drawn rows (sum of groups) vs rows minus the hidden record'] = [groups.reduce((s, g) => s + g.rows.length, 0), rows.length - 1];

    // Mute: the bttd field finding muted leaves its group and shows in Muted.
    const mutedSet = new Set([rows[0].signature]);
    const muted = [fileRow({ file: `${HUB}/projects/bttd/project.yml`, key: 'stage', message: 'stage is no stage word', record: bttd }, mutedSet), ...rows.slice(1)];
    out['groups, bttd field finding muted'] = show(findingGroups(muted as never, (about) => recordShown(about, read), folders)).filter((g) => g.startsWith('record:BTTD') || g.startsWith('muted'));
    out['open count, muted'] = muted.filter((r) => !r.muted).length;
    // The same config finding in two hubs: two signatures.
    const a = findingSignature({ file: `${HUB}/.oculus/config.yml`, key: 'website.folder', message: 'm' }, SIGNED);
    const b = findingSignature({ file: `${TEACH}/.oculus/config.yml`, key: 'website.folder', message: 'm' }, SIGNED);
    out['two hubs, one config finding: signatures differ'] = a !== b;
    // A finding worded in two languages, carried with its catalog id: one signature.
    const en = findingSignature({ file: WS, key: 'folders[2]', message: 'english', worded: { id: 'findings.workspace.missing_dir', args: ['x'] } }, SIGNED);
    const nl = findingSignature({ file: WS, key: 'folders[2]', message: 'nederlands', worded: { id: 'findings.workspace.missing_dir', args: ['x'] } }, SIGNED);
    out['two display languages, one signature'] = en === nl;
    // A finding raised twice: two rows, one signature.
    out['raised twice: one signature'] = fileRow({ file: WS, key: 'k', message: 'm' }).signature === fileRow({ file: WS, key: 'k', message: 'm' }).signature;

    // Search "venue".
    out['search "venue"'] = findingSearch(rows as never, 'VENUE').map((r: { message: string }) => r.message);

    // Settings: website.folder under its row; downloads[0].label under downloads; vocab statuses on the file line.
    const row = (id: string, file: string, key: string) => ({ kind: 'config', id, file, key });
    const groupsS = [
        { id: 'hub', lines: [], sections: [{ rows: [row('website.folder', 'config.yml', 'website.folder'), row('website', 'config.yml', 'website')] }] },
        { id: 'machine', lines: [], sections: [{ rows: [row('downloads', 'local.yml', 'downloads')] }] },
        { id: 'catalogs', lines: [{ file: 'catalogs/vocab.yml' }], sections: [{ rows: [] }] }
    ];
    const target = (r: { file: string }) => (r.file === 'config.yml' ? { root: 'research-hub', path: '.oculus/config.yml' } : r.file === 'local.yml' ? { root: 'research-hub', path: '.oculus/local.yml' } : null);
    const sRows = [
        rows[8],
        fileRow({ file: `${HUB}/.oculus/local.yml`, key: 'downloads[0].label', message: 'downloads[0].label: bad' }),
        fileRow({ file: `${CONFIG}/catalogs/vocab.yml`, key: 'statuses', message: 'statuses: bad' })
    ];
    const placed = settingsFindings(sRows as never, groupsS as never, { target: target as never, config: CONFIG });
    out['settings rows'] = [...placed.rows].map(([k, v]) => `${k}: ${v.map((r) => r.key).join(', ')}`);
    out['settings lines'] = [...placed.lines].map(([k, v]) => `${k}: ${v.map((r) => r.key).join(', ')}`);

    // Apps: ordo refused (not an app), and a known app's finding under it.
    const appRows = [rows[13], fileRow({ file: `${HOME}/.oculus/apps/clock/app.yml`, key: 'apps[clock]', message: 'clock: one finding' })];
    const found = appFindings(appRows as never, [{ root: '', name: 'clock', folder: `${HOME}/.oculus/apps/clock` }]);
    out['apps: by app'] = [...found.apps].map(([k, v]) => `${k}: ${v.map((r) => r.message).join(', ')}`);
    out['apps: not an app'] = found.folders.map((f) => `${f.folder}: ${f.findings.map((r) => r.message).join(', ')}`);

    // Collection missing and website lines.
    const miss = auditRow({ hub: 'research-hub', scope: 'funding', where: 'funding', file: '', kind: 'data', message: t('audit.msg_collection_missing'), signature: 'cccccccccccc' });
    const site = auditRow({ hub: 'research-hub', scope: 'website', where: 'site/index.md', file: '', kind: 'publink', message: 'a website file differs', signature: 'dddddddddddd', action: 'website' });
    out['funding missing, owner'] = miss.owner;
    out['funding view lines'] = missingCollection([miss, site] as never, 'funding', ['research-hub'], t('audit.msg_collection_missing')).map((r) => r.message);
    out['career lines'] = websiteFindings([miss, site, ...rows] as never).map((r) => r.message);

    // No finding at all.
    out['no finding: groups'] = findingGroups([], () => null, folders).length;

    // Focus sections and counts.
    const entry = catalogOf(config)['behavior.yml']?.['focus.sections'];
    for (const sections of [['command_center', 'findings'], ['findings', 'findings'], ['command_center', 'tasks']]) {
        const c = { ...config, focus: { ...(config.focus as object), sections } };
        out[`focus.sections ${JSON.stringify(sections)}: drawn`] = focusSections(c, entry as never).sections;
        out[`focus.sections ${JSON.stringify(sections)}: findings`] = focusFindings(c, () => 'behavior.yml', textCatalog(config)).map((f) => f.message);
    }
    out['default focus.sections'] = (config.focus as Record<string, unknown>).sections;
    out['counts findings, shipped layout'] = countsFindings(config, 'layout.yml', textCatalog(config));
    out['counts has findings row'] = Object.hasOwn(config.counts as object, 'findings');
    out['findings item tip, section on'] = findingsTip(3, true);
    out['findings item tip, section off'] = findingsTip(3, false);

    // Usage.
    const BACKUP_START = [' Claude Code', ' Haiku 5.5 \u00b7 Login expired', ' ~/workspace/research-hub', '', '\u2500'.repeat(40), '\u276f ', '\u2500'.repeat(40), '  Not logged in \u00b7 run /login'].join('\n');
    const PLAIN = [' Claude Code', ' Haiku 5.5', '', '\u276f ', '  ? for shortcuts'].join('\n');
    out['usage: paneReason(backup start screen)'] = paneReason(BACKUP_START);
    out['usage: paneReason(prompt, no login words)'] = paneReason(PLAIN);
    const acct = (label: string, state: string) => ({ label, refresher: { state } });
    const bar = (...a: ReturnType<typeof acct>[]) => {
        const w = statusWords('open', { accounts: a } as never, null, null, { host: null, findings: 0, findingsSection: true, problems: { errors: 0, warnings: 0, infos: 0 }, repo: null, choices: [] });
        return `${w.usage} | ${w.usageTip}`;
    };
    out['usage bar: gmail refreshing, backup and uhasselt logged out'] = bar(acct('gmail', 'refreshing'), acct('backup', 'logged_out'), acct('uhasselt', 'logged_out'));
    out['usage bar: gmail running, two logged out'] = bar(acct('gmail', 'running'), acct('backup', 'logged_out'), acct('uhasselt', 'logged_out'));
    out['usage bar: every refresher logged out'] = bar(acct('backup', 'logged_out'), acct('uhasselt', 'logged_out'));
    out['usage bar: one down, one logged out'] = bar(acct('gmail', 'down'), acct('backup', 'logged_out'));
    out['usage view line, backup'] = t('usage.refresher', t('usage.refresher_logged_out', '00:22'));
    console.log(JSON.stringify(out, null, 1));
});
```

Its output on the built tree:

```
{
 "groups": [
  "record:BTTD source EEG (2)",
  "record:Course (1)",
  "record:NeurIPS (2)",
  "record:NeurIPS (1)",
  "hub:research-hub (2)",
  "workspace:workspace (1)",
  "oculus:oculus (1)",
  "folder:oculus (1)",
  "folder:oculus-state (1)",
  "folder:ordo (1)"
 ],
 "owner of the workspace file finding": {
  "kind": "workspace"
 },
 "owner of oculus config/defaults/behavior.yml": {
  "kind": "oculus"
 },
 "owner of oculus/package.json": {
  "kind": "folder",
  "folder": "oculus"
 },
 "owner of ~/.oculus/page-state.json, folder listed": {
  "kind": "folder",
  "folder": "oculus-state"
 },
 "owner of ~/.oculus/page-state.json, no folder for it": {
  "kind": "workspace"
 },
 "drawn rows (sum of groups) vs rows minus the hidden record": [
  13,
  13
 ],
 "groups, bttd field finding muted": [
  "record:BTTD source EEG (1)",
  "muted:muted (1)"
 ],
 "open count, muted": 13,
 "two hubs, one config finding: signatures differ": true,
 "two display languages, one signature": true,
 "raised twice: one signature": true,
 "search \"venue\"": [
  "entries[3]: a bad field"
 ],
 "settings rows": [
  "website.folder: website.folder",
  "downloads: downloads[0].label"
 ],
 "settings lines": [
  "catalogs:catalogs/vocab.yml: statuses"
 ],
 "apps: by app": [
  "clock: clock: one finding"
 ],
 "apps: not an app": [
  "ordo/ordo: app.yml: a fault"
 ],
 "funding missing, owner": {
  "kind": "hub",
  "hub": "research-hub"
 },
 "funding view lines": [
  "collection file missing"
 ],
 "career lines": [
  "a website file differs"
 ],
 "no finding: groups": 0,
 "focus.sections [\"command_center\",\"findings\"]: drawn": [
  "command_center",
  "findings"
 ],
 "focus.sections [\"command_center\",\"findings\"]: findings": [],
 "focus.sections [\"findings\",\"findings\"]: drawn": [
  "findings"
 ],
 "focus.sections [\"findings\",\"findings\"]: findings": [
  "focus.sections names findings more than once; it is drawn once"
 ],
 "focus.sections [\"command_center\",\"tasks\"]: drawn": [
  "command_center",
  "tasks"
 ],
 "focus.sections [\"command_center\",\"tasks\"]: findings": [],
 "default focus.sections": [
  "command_center",
  "tasks",
  "findings",
  "quick_add",
  "awaiting",
  "band",
  "lanes"
 ],
 "counts findings, shipped layout": [],
 "counts has findings row": false,
 "findings item tip, section on": "3 findings: the errors in the files and the configuration, and what the audit has open. Open the findings section of Focus.",
 "findings item tip, section off": "3 findings: the errors in the files and the configuration, and what the audit has open. Focus's findings section is turned off in focus.sections.",
 "usage: paneReason(backup start screen)": "login_required",
 "usage: paneReason(prompt, no login words)": "refresh_failed",
 "usage bar: gmail refreshing, backup and uhasselt logged out": "refreshing | Usage refreshers: refreshing. Logged out: backup, uhasselt. Open Usage.",
 "usage bar: gmail running, two logged out": "ok | Usage refreshers: ok. Logged out: backup, uhasselt. Open Usage.",
 "usage bar: every refresher logged out": "logged out | Usage refreshers: logged out. Logged out: backup, uhasselt. Open Usage.",
 "usage bar: one down, one logged out": "down | Usage refreshers: down. Logged out: backup. Open Usage.",
 "usage view line, backup": "refresher: logged out since 00:22: Claude Code is not logged in"
}
```

Each case beside its first run:

| Case | First run | Built tree |
| --- | --- | --- |
| bttd: field finding and `msg_no_lead` | no owner, no group | group "BTTD source EEG (2)" |
| neurips venue entry: file and audit `data` finding | no owner | group "NeurIPS (2)"; the same id in `datasets` is its own group |
| hub `.oculus/config.yml` `website.folder` | Findings view only | hub group; Settings row `website.folder` |
| `local.yml` `downloads[0].label`; vocab `statuses` | Findings view only | under row `downloads`; on the line `catalogs/vocab.yml` of the group `catalogs` |
| workspace file `missing_dir` | Findings view | group "Workspace" |
| oculus `config/defaults/behavior.yml`; oculus `package.json` | Findings view | "Oculus"; folder group "oculus" |
| `~/.oculus` finding, with and without a folder for it | Findings view | "oculus-state"; "Workspace" |
| root app `ordo` with a fault | Findings view | folder group "ordo"; Apps folder `ordo/ordo` under "not an app" |
| app with one finding | Findings view | under the app `clock` |
| collection `funding` missing | Findings view | the line for the Funding view, owner hub research-hub |
| website file that differs | Findings view | the line for Career |
| mute from a record | Audit section's muted list | leaves the record group (2 to 1), shows in Muted, open count 14 to 13 |
| same config finding in two hubs | (not run) | two signatures |
| search "venue" | Findings view search | keeps `entries[3]` of venues.yml, case aside |
| `[command_center, findings]` | `[command_center]` and a finding | both drawn, no finding |
| `[findings, findings]` | nothing drawn, two findings | `[findings]` and one finding |
| `[command_center, tasks]`, status bar item | item opened the Findings view | the hover says the section is off (`findingsTip(3, false)`) |
| every finding drawn once | (not run) | 13 drawn = 14 rows less the one the filter hides |
| no finding at all | (not run) | 0 groups |
| usage backup screen | `login_required`, published `down` | `login_required`, published `logged_out` (test below) |
| status bar gmail running, two logged out | "down" | "ok", hover names backup and uhasselt |
| every refresher logged out; one down and one logged out | (not run) | "logged out"; "down" |

The drawn pages (card mark, record page section, the Present tile line, the status bar press scrolling Focus) are not verified by a look in this step; the state each reads is verified above and by `npm run check`.

## DONE / NOT DONE

| Item | State | Check and output |
| --- | --- | --- |
| 1 Owner on every finding | DONE | case run above; raise sites listed below |
| 2 Signature and mute everywhere | DONE | case run: muted row only in Muted; `tests/routes/edit/audit-mute.test.ts` passes |
| 3 Focus findings section | DONE | case run; G13 test `tests/data/sources/config/settings/focus-sections.test.ts` 3 passed |
| 4 Card mark | DONE, look owed | every kind file hands its record (table below); `npm run check` 0 errors |
| 5 Record page section | DONE, look owed | Project, Entry, Person, Post hand `findingsOf`; Listing has no record (wrong premise) |
| 6 Settings line | DONE, look owed | case run: rows and lines placed as the brief says |
| 7 Apps | DONE, look owed | case run: `ordo/ordo` "not an app", `clock` its line |
| 8 Present tile line | DONE, look owed | Tile.svelte draws the message line; `present.too_tall` and `_glyph` removed |
| 9 Collection missing line | DONE, look owed | case run `missingCollection` |
| 10 Website lines on Career | DONE, look owed | case run `websiteFindings` |
| 11 Findings view removed | DONE | layout.yml lines gone; palette page regenerated; case run counts row gone |
| 12 Words and docs | DONE | Doc text below; no "Findings view" or "Audit section" left: `grep -rn -i "audit section\|findings view" src config tests --exclude=local.yml` prints nothing |
| 13 Usage `logged_out` | DONE | `npx vitest run tests/server/machine/usage/logged-out.test.ts --reporter verbose`: "Tests 8 passed (8)" |
| Usage and guarded files after the last edit | DONE | `npx vitest run logged-out.test.ts tests/routes/edit/audit-mute.test.ts tests/data/sources/config/settings/focus-sections.test.ts tests/data/sources/config/boards.test.ts tests/data/sources/config/counts.test.ts tests/state/workbench/count-row.test.ts`: "Test Files 6 passed (6); Tests 69 passed (69)" |
| prettier | DONE | `npx prettier --check <196 changed files>`: "All matched files use Prettier code style!" |
| eslint | DONE | `npx eslint <changed .ts/.svelte files>`: no output, exit 0 |
| ASCII gate | DONE | the spec's perl command over `src tests config` (there is no `bin` folder in the tree) and `docs/palette.md`: no output, exit 0 |
| npm run check | DONE | "COMPLETED 4840 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS" |
| unused exports | DONE | `diff` against the base list: only `src/lib/state/system/audit.svelte.ts: AuditKind` becoming `src/lib/state/system/findings/audit.svelte.ts: AuditKind`, the moved file's line already on the base list |
| folder-check | DONE | `sh utils/tree/folder-check.sh`: no output, exit 0 |
| npm run diagrams | DONE | ran; `tests/checks/diagrams` 48 passed |
| G1 mute row | DONE | `tests/routes/edit/audit-mute.test.ts` in the run below |
| G12 | DONE | `tests/checks/config/config.test.ts`, `config-folder.test.ts` in the run below (2 skipped: OCULUS_TEST_HUB is not set) |
| G13 | DONE | `tests/data/sources/config/settings/focus-sections.test.ts` |
| G116 | DONE | `tests/data/sources/config/boards.test.ts`, `tests/data/sources/config/counts.test.ts`, `tests/state/workbench/count-row.test.ts` |
| Guarded and check tests | DONE | `npx vitest run tests/checks <the guarded files> logged-out.test.ts hub-portfolio.test.ts writes-collection.test.ts draft-entry.test.ts primary-key.test.ts --maxWorkers 2`: "Test Files 33 passed (33); Tests 469 passed, 9 skipped (478)" |
| Tests related to the changed files | DONE | 253 test files that import a changed module, run by file: "Test Files 1 failed, 252 passed (253); Tests 3791 passed, 4 skipped". The one failure was `tests/server/git/deposit/compare/check-runs.test.ts`, "Hook timed out in 10000ms" in its `beforeAll` while the machine's load average was 17; run alone it passes: "Test Files 1 passed (1); Tests 4 passed (4)" |
| Tree checks after the last edit | DONE | `tests/checks/tree tests/checks/source tests/checks/imports`: "Test Files 12 passed (12); Tests 108 passed (108)" |
| Looks of the drawn views | NOT DONE | the step's rules bar a page or browser; the orchestrator's look at landing covers them |
| No process left running | DONE | `pgrep -fl "node.*vitest"` with each process's working folder from `lsof`: every vitest running is in the O230 or O234 worktree, none in O232; no dev server or svelte-check runs from O232 |
| Scratch removed | DONE | `.agents/scratch/` deleted; `ls .agents` shows `plan.yaml` only |

The two test timeouts named above, and timeouts of `order.test.ts`, `boundaries.test.ts`, `history.test.ts` and `catalog-file-keys.test.ts` at 5000 ms seen in a four-worker run, are the machine's load (load average 12 to 17 from other programs); each passed when run with fewer workers. No timeout was raised in a committed file.

## Files and line counts

`git status --porcelain` lists 170 modified, 11 deleted and 10 new paths. The new paths:

```
   20 src/lib/data/helpers/findings/record.ts
   78 src/lib/data/helpers/findings/signature.ts
  194 src/lib/data/helpers/findings/finding-text.ts (moved from data/helpers/)
   68 src/lib/state/system/findings/apps.ts
   25 src/lib/state/system/findings/audit.svelte.ts (moved)
   63 src/lib/state/system/findings/audit.ts (moved)
  207 src/lib/state/system/findings/findings.svelte.ts
  149 src/lib/state/system/findings/groups.ts
   75 src/lib/state/system/findings/key-choice.ts (moved from state/boards/collection/)
   96 src/lib/state/system/findings/owner.ts
   37 src/lib/state/system/findings/places.ts
  108 src/lib/state/system/config/view/findings.ts
  167 src/lib/views/boards/focus/findings/FindingsGroup.svelte
  233 src/lib/views/boards/focus/findings/FocusFindings.svelte
   70 src/lib/views/boards/focus/findings/KeyChoice.svelte (moved from views/system/findings/)
  308 src/lib/views/boards/focus/lanes/Band.svelte (moved from views/boards/focus/)
   74 src/lib/views/shared/card/record/findings/FindingLine.svelte
   38 src/lib/views/shared/card/record/findings/FindingsMark.svelte
   70 src/lib/views/shared/card/record/findings/FindingsSection.svelte
   59 src/lib/views/shared/card/record/findings/MuteFinding.svelte
   18 src/lib/views/shared/card/record/findings/open-finding.ts
   50 src/lib/views/shared/card/record/page/RecordDetails.svelte (moved)
  128 src/lib/views/shared/card/record/page/RecordPage.svelte (moved)
   11 config/text/views/shared/findings.yml
   55 tests/data/sources/config/settings/focus-sections.test.ts
  184 tests/server/machine/usage/logged-out.test.ts
```

Deleted: `config/text/views/system/findings.yml`, `src/lib/views/system/findings/Findings.svelte`, `AuditSection.svelte`, and the old places of the moved files above.

Files near a limit: `src/lib/data/model/model-entities.ts` 880 (limit 880), `src/lib/state/client/context.ts` 879, `src/lib/data/index.ts` 879, `src/lib/server/root/context.ts` 879, `tests/data/sources/manifests/manifests.test.ts` 879. No component over 520 (`Collection.svelte` 500 is the largest changed). `config/defaults/behavior.yml` (1044) and `config/options/behavior.yml` (2195) were over 880 before the step; `tests/checks/tree/size.test.ts` passes.

Paths outside the brief's write list, each needed:

- `docs/palette.md`: the generated palette page lost its line `| Findings | findings |`; written by `npm run docs:palette`, since `tests/checks/diagrams/palette.test.ts` fails while the page names a view that no longer exists.
- `config/options/behavior.yml` line 975: the help of `editor.languages` named the Findings view (item 12). Line 440 of `config/defaults/behavior.yml`, the comment of the same setting, is inside the write list.
- `config/text/server.yml` lines 121 and 389, `config/text/views/academic/present.yml` line 47, `config/text/views/boards/collection.yml` line 23 are under `config/text/**`, inside the write list.

## Raise sites given an owner

File findings (`record` set at the raise site; the hub name written by `partFindings`, `src/lib/data/snapshot/hubs/merge.ts:306`, and by `src/lib/server/root/watch/build.ts:122` for a repository's project):

- `src/lib/data/snapshot/validate.ts`: `projectRecord` :50; manifest findings :115, :168, :188, :219, :238, :371, :410; collection field findings :287 (`recordOf`); a reference :466; registry rows :516, :545.
- `src/lib/data/snapshot/validate-kinds.ts`: :29 (`recordAbout`), :49, :70.
- `src/lib/data/snapshot/schema/check.ts:427`: an entry of a checked document, through the document's `owner`.
- `src/lib/data/snapshot/schema/run.ts`: :218 (an entry of a collection), :590 (a project's file).
- `src/lib/data/sources/collections.ts:367`: an entry of a collection file.
- `src/lib/data/sources/documents/places.ts:167`: a project's places.
- `src/lib/data/sources/documents/feeds.ts`: the lead findings by the feed's primary key (`identityFindings(..., 'leads')`, `leadStatusFindings(..., primaryKey)`).

Audit findings (`record` written with the hub at `src/lib/server/content/audit/rules.ts:340-344`):

- `src/lib/server/content/audit/projects.ts`: project findings :147, :198, :216, :231, :247, :259, :305, :368, :393, :430, :479, :508, :521; entry findings :161, :567, :579, :588, :599 (`entryAbout`, `rules.ts:318`).
- `src/lib/server/content/audit/freshness.ts:143`: a project's deposit and reproduction findings.

Findings left with no record, each about no one record: a file that does not parse, a schema block, a collection's own list entry, the config findings, the apps findings, the workspace file's findings, the deck findings (`present.yml`), the docs findings (`src/lib/data/sources/documents/docs.ts`), the Career source findings, the audit's hub-wide kinds (a missing collection, a website file). Each goes to the group of its hub, the workspace, Oculus or its folder (`owner.ts`).

## Kind files of the card

| Kind file | Hands its record |
| --- | --- |
| `views/shared/card/project/ProjectCard.svelte` | yes, `projectAbout(item.project)` |
| `views/shared/forms/entry/card/EntryCard.svelte` (entries of every collection, people included) | yes |
| `views/shared/card/record/registry/VenueCard.svelte` | yes |
| `views/shared/card/record/registry/DatasetCard.svelte` | yes |
| `views/shared/card/record/registry/DomainCard.svelte` | yes |
| `views/shared/card/record/registry/LineCard.svelte` (pillar line) | yes |
| `views/shared/card/feed/LeadCard.svelte` | yes, collection `leads` |
| `views/shared/card/feed/RadarCard.svelte` (Lit Watch paper) | yes, collection `radar` |
| `views/shared/card/feed/PostCard.svelte` (LinkedIn post) | yes, collection `linkedin` |
| `views/shared/card/record/sets/ArchivalCard.svelte`, `OrphansCard.svelte`, `NoFundingCard.svelte` | no: a set is no record |
| `views/feeds/literature/LiteratureCard.svelte` | no: a search result, not a record of a file |
| `views/feeds/inbox/InboxCard.svelte`, `views/academic/career/CareerCard.svelte`, `views/system/status/Gallery.svelte` | no: no record of a hub |

Pages: `Project.svelte`, `Entry.svelte`, `Person.svelte` and `Post.svelte` hand `findingsOf` to `RecordPage`; `Listing.svelte` has no record.

## Doc text

- `docs/HELP.md:45` now: "Eleven views exist once: Settings, Focus, Usage, Live HPC, Findings, History, Processes, Pages, Workbenches, Status and Apps. Opening one goes to wherever it is." Should read: "Ten views exist once: Settings, Focus, Usage, Live HPC, History, Processes, Pages, Workbenches, Status and Apps. Opening one goes to wherever it is."
- `docs/HELP.md:101` now: "Its sections, and their order, are `focus.sections` of `config/defaults/behavior.yml`: the command center, the tasks, the quick add, the Awaiting box, the band and the lanes." Should read: "Its sections, and their order, are `focus.sections` of `config/defaults/behavior.yml`: the command center, the tasks, the findings, the quick add, the Awaiting box, the band and the lanes."
- `docs/HELP.md:386` now: "The entries of a file with no primary key are read-only, and the Findings view offers Set as primary key on it." Should read: "The entries of a file with no primary key are read-only, and its finding in Focus's findings section offers Set as primary key on it."
- `docs/HELP.md:540-546` (the section "Findings") should read:

  ```
  ### Findings

  The problems found in the hubs' files and the configuration, each with its file and line, and what the audit finds a hub is missing, are drawn where they belong: a record's finding on its card ("2 findings", each message on hover) and at the top of its page; a setting's finding under its row in Settings; an app's under its row in Apps, and a folder that is no app as its own row saying "not an app"; a slide drawn taller than its frame as a line under its tile in Present; a missing collection file at the top of its view; a website file at the top of Career. Every finding is also in Focus's findings section, grouped by the record, hub, workspace, Oculus or folder it is about, with the muted ones last. The status bar counts the open ones and opens that section.

  - Each convention under `audit:` ([the hub's settings](data-map.md#the-hubs-settings)) applies once the hub sets it.
  - Mute, on any finding's row, writes the finding's signature to `audit_ignore:` in the open workspace file's `settings:`; a muted finding leaves every count and every place but the group Muted.
  - A website finding of a generated file that differs is drawn at the top of Career, whose toolbar holds Write the website while `website.cv_sections` holds a section, `website.cv_lists` a row, every key of `website.cv_fields` a word, `website.paper_fields` a row and `website.paper_list` a word.
  ```
- `docs/data-map.md:15` now: "A finding is a fault in a hub's files that oculus reports in the Findings view, with the file and the line." Should read: "A finding is a fault in a hub's files that oculus reports with the file and the line, on the record it is about and in Focus's findings section."
- `docs/decks.md:13`: "... one that lacks it is a finding: a fault oculus reports in the Findings view, with the file and the line." Should end: "... one that lacks it is a finding: a fault oculus reports with the file and the line in Focus's findings section."
- `docs/apps.md:119` now: "A fault makes the folder no app; the Findings view names it as `apps[<name>]` with a sentence. An unknown `glyph` is the one fault that still offers the app." Should read: "A fault makes the folder no app; Apps lists the folder as its own row saying "not an app", with each finding under it, and Focus's findings section names it as `apps[<name>]`. An unknown `glyph` is the one fault that offers the app all the same."
- `docs/apps.md:846`, the last cell: "look for `apps[<name>]` in Findings" should read "look for the folder's row in Apps, or `apps[<name>]` in Focus's findings section".
- `docs/apps.md:860`, the last cell: "read `apps[<name>]` in Findings" should read "read the lines under the app's row in Apps".
- `docs/templates.md:79`: "(the Findings view's Set as primary key" should read "(the Set as primary key of the file's finding in Focus's findings section".
- `README.md:51` now: "- **System**: change settings and look at oculus itself: its views, pages, processes, status, findings, audit and the history of its writes." Should read: "- **System**: change settings and look at oculus itself: its views, pages, processes, status and the history of its writes."

## Data change

Files outside the repository that name the view `findings`. None was opened: the step's rules bar reading `~/.oculus/` and any hub, so what each holds is not verified.

- `~/.oculus/layouts.json`: a saved layout made from the shipped System page holds, in that page's pane, the tab entry for the view `findings` (`{ "view": "findings", "pinned": true }` in its shipped form), and a page's view list may name `findings`. The landing removes those entries once (`grep -n '"findings"' ~/.oculus/layouts.json` shows them). Left in place, the tab opens as a tab of a view that does not exist, with no code added for it.
- A hub's `.oculus/config.yml` that overrides `counts` whole with a `findings` row: that row is now a finding of the config check ("counts.findings names no view that draws a count; the row is not read"). The landing takes the row out where one exists (`grep -n "findings:" <hub>/.oculus/config.yml`).
- A workspace file or hub setting that sets `focus.sections` to a list without `findings`: the section is not drawn there, and the status bar item shows its count with no press. Add `findings` to the list to draw it.

## Visible changes, before and after

- A record's card head: before, no finding shown; after, "2 findings" (one: "1 finding") in the error colour, the hover listing each message.
- A record's page (project, entry, person, LinkedIn post): before, nothing; after, a section "Findings" above the card, one line per open finding with its place and its mute control.
- Focus: before, no findings; after, a section "Findings" after the tasks, with the open count, a search box, one group per record, hub, "Workspace", "Oculus", folder that is no hub, then "Muted" folded.
- Focus row message: drawn in amber (`--c-amber-txt`, `FindingsGroup.svelte:160`); every other finding line (card page, Settings, Apps, collection, Career) draws the message in the error colour.
- Settings: before, nothing under a row; after, the finding's line under the row with the longest matching key, else under the file's line.
- Apps: before, a refused folder not listed; after, a row with the folder's name and "not an app" in the error colour, its findings under it; an app's findings on lines under its row.
- Present tile: before, a "Too tall" chip; after, the line "slide too tall: <title> runs past its frame by 12% of the frame's height" under the caption, cut to the tile, whole on hover.
- A collection whose file is missing: before, nothing in its view; after, the finding's line at the top.
- Career: before, nothing; after, each website finding as a line under its toolbar.
- System page: before, a pinned Findings tab and the System rail button counting findings; after, no Findings tab, no findings count on any tab or rail button.
- Status bar findings item: before, a press opened the Findings view; after, it opens Focus at its findings section, unfolded and scrolled into view; with the section off, it shows its count, takes no press, and its hover ends "Focus's findings section is turned off in focus.sections."
- Status bar usage item, gmail running and backup and uhasselt logged out: before "down", hover "Usage refreshers: down. Open Usage."; after "ok", hover "Usage refreshers: ok. Logged out: backup, uhasselt. Open Usage."
- Usage view, the backup account: before "refresher: down since 00:22: Claude Code needs a login" (the screen read `login_required`, published `down`); after "refresher: logged out since 00:22: Claude Code is not logged in".
- Status bar findings item hover, three findings: before "3 findings: the errors in the hub's files and the configuration, and what the audit has open. Open Findings."; after "3 findings: the errors in the files and the configuration, and what the audit has open. Open the findings section of Focus."
- A finding's mute control hover: before "Park this finding. It stays true and moves to the muted section."; after "Mute this finding. It stays true, leaves every count, and moves to the group Muted of Focus's findings section."
- No finding at all: before (the Findings view) "No findings: every id resolves, every status is in the vocabulary, and the audit has nothing open: no markers, no data gaps or missing sections, no missing required files, no status chip or project folder out of place, no readability warnings and no website file that differs from what the hub's files give."; after (Focus's findings section) "No findings: every id resolves, every status is in the vocabulary, and the audit has nothing open."
- Settings help of `audit_ignore`: before "The finding signatures the reader has parked, each the twelve hex characters the mute control of the Audit section of Findings writes here. A parked finding stays true and is drawn in the muted section."; after "The signatures of the findings the reader has muted, each the twelve hex characters the mute control on a finding's row writes here. A muted finding stays true, leaves every count, and is drawn only in the group Muted of Focus's findings section."
- Settings help of `focus.sections`: the list gains "findings (every open finding, grouped by what it is about, with the muted ones last)" after tasks, and the sentence "Without findings, the status bar's findings item shows its count and opens nothing."; its choices gain `findings`.
- Settings help of `editor.languages`, `latex.literate_recipes`, `latex.program_recipes`, `latex.recipes`, `latex.tools`: before "... is listed in the Findings view"; after "... is a finding, drawn under this setting's row and in Focus's findings section".
- Settings help of `counts`: the clause "Findings its file findings and the open findings of its Audit section," is gone.
- The Settings list `audit_ignore` refusal: before "This list only drops items; an item is added from the Audit section of Findings"; after "This list only drops items; an item is added by the mute control on a finding's row".
- A write to a file whose schema does not read: before "... the Audit section of Findings names the fault; correct the schema"; after "... Focus's findings section names the fault; correct the schema" (server sentence and the collection view's banner).
- Present, a deck whose `present.yml` does not parse: before "... The Audit section of Findings says where."; after "... Focus's findings section says where."
- The Career row's own "Write the website" button of an audit row is gone (the Career toolbar holds it).

## Judgment calls

- The record's hub is written at the merge (`partFindings`) and for a repository's project at the build, since a check reads one hub's files and does not know the hub's name.
- Signatures of non-audit findings are computed on the page (`signature.ts`), FNV-1a 64-bit cut to twelve hex characters, the length of an audit signature, so `audit_ignore:` holds both kinds. A finding carrying its catalog key (`worded`) is signed by the key and arguments, so a mute holds in every display language.
- Muted is the union of the audit's muted list and the merged `audit_ignore:`.
- The mute words stay in `audit.yml`; the shared finding words are in `config/text/views/shared/findings.yml`.
- Record groups are ordered by their label, as the lanes name a record (`labelOf`, short title else title). `labelOf` is handed in by the view (`RecordReader.projectLabel`), so `state/system` imports nothing from `state/boards`, which kept the layer drawing free of arrows running along each other (`tests/checks/diagrams`).
- `key-choice.ts` moved from `state/boards/collection/` to `state/system/findings/`, beside the store that reads it, for the same reason; its importers are KeyChoice.svelte and `tests/routes/docs/primary-key.test.ts`.
- The Muted group's heading draws no count.
- A finding of oculus's own defaults file is drawn under the matching row in every scope, else under the first group's line for that file. A finding of a user file that no row covers (for example `folders:`) is not drawn in Settings; it is in Focus.
- App findings are matched by the key `apps[...]` first, then by a file under an app's folder. A press on a refused folder's row opens its first finding.
- Career has no per-row Write the website; the toolbar holds it, and `write_website`, `write_website_glyph`, `write_website_tip` left `audit.yml`.
- Website lines include `publink` findings about a record, which also show on the record.
- The Present tile matches a muted row by message, and its line has no mute control, since the tile is itself a button; the finding is muted from Focus.
- `recordAbout` and `recordPart` live in `data/helpers/findings/record.ts`, out of `model-entities.ts`, which keeps that file at 880 lines.
- `addRow` (`state/system/findings/audit.ts`) is the one way the store, Settings and Apps gather rows under a key; `tests/checks/tree/duplication.test.ts` found the same ten lines in two files before it.
- The layer table of `tests/checks/tree/layer-rows.ts` names `data/helpers/findings/finding-text` and `data/helpers/findings/signature` for the state row, the two files of the folder the page reads; `record.ts` stays out of it.
- `loggedOut`, `usageTip`, `hubOfFinding`, `signedPlace` and `FINDINGS_REVEAL` are module-private, so no export is added without an importer; the usage test reaches the first two through `paneReason` and `statusWords`.

## Wrong premises

- The brief's visible-change line for the usage item says gmail refreshing with two logged out gives "ok". Item 13 keeps "refreshing" while a refresher runs, so that combination gives "refreshing" with the same hover naming backup and uhasselt; gmail running gives "ok", as the Cases section says. Built as item 13 says.
- `Listing.svelte` shows a set of projects, which is no record, so it hands no record to its page.
- The docs findings (`data/sources/documents/docs.ts`) are about config documents, not records, so they carry none.
- The tasks section draws no empty line of its own, so the findings section has its own empty line (`focus.findings.none`, `none_match`).
- No check raises a finding about a LinkedIn post today; the post card and page hand their record, ready for one.

## Limitations

- The collection-missing line matches the audit finding by its worded message `t('audit.msg_collection_missing')`, since the audit finding carries no catalog key; a change of that sentence in a hub's text layer still matches, as the page words it from the same catalog.
- A user-file config finding that no Settings row covers is drawn only in Focus.
- Pre-existing, not changed: `RecordPage.svelte`'s `.said.error` uses `--danger`, which no token defines.

## Unused-exports lines added

None. The only difference from the base list is the moved file's existing line (`AuditKind`).

## History-words grep

Over the added lines of `src tests config` and the new files: `grep -n -E "\bbefore\b|used to|no longer|\bstill\b|always has been|always had|as before|previously|the step adds|after this package lands|\b[OQDZX][0-9]+[a-z]?\b|20[0-9][0-9]-[0-9][0-9]"` on comment, help and test-title lines. Hits, each judged:

```
+// themselves, a bad id or an unknown chip; this is what is true of the files and still wants
+     * name their files under; empty before the server has answered.
+     * empty string while the slide fits, before it is laid out, and once the finding is muted.
+    // the dated lines, in place of its blocks. A kind that hands `deleting` has the question before
+// server words every finding with before the snapshot carries it, and whose signature of a finding
+ * The record of one hub's files a check names, before the merge writes the hub's name into it: the
+// holds one, and the server formats every finding before it goes on the wire as a plain `message`.
+ * forms and the key before it holding an `other` form. A display language and a workspace's
+    // a column that had cards before the filter is drawn with its count and
```

Each "before" is an order at run time (before the server answers, before the merge writes), and "still wants doing" in `scan.ts` means "remains to be done"; none compares with an earlier state of the code. The layer-rows line holding "before the snapshot carries it" was rewritten in the step and keeps the same run-time sense.

## Edits to existing assertions and test titles

- `tests/checks/config/config-folder.test.ts`: the expected file list, before `'views/system/findings.yml'`, after `'views/shared/findings.yml'`.
- `tests/checks/tree/layer-rows.ts` (`ALLOWED`, state row): before `'data/helpers/finding-text'`, after `'data/helpers/findings/finding-text'` and `'data/helpers/findings/signature'`.
- `tests/data/sources/config/counts.test.ts`: a row added, `{ findings: { tab: true, rail: true } }` giving `['counts.findings: counts.findings names no view that draws a count; the row is not read']` (G116).
- `tests/routes/docs/primary-key.test.ts`: describe title, before 'the choices the Findings view offers', after "the choices a finding's row offers"; its import of `keyChoicesOf` points at the moved file.
- `tests/server/root/workspace-follow.test.ts`: test title, before 'keeps the port in force and gives the Findings view a finding naming the key and the restart', after 'keeps the port in force and gives the config payload a finding naming the key and the restart'.
- Comment and title edits naming the removed view: `config.test.ts:197`, `workspace-follow.test.ts:5`, `hub-portfolio.test.ts:78`, `decks.test.ts:3`, `primary-key.test.ts:8-10`.
- Fixtures, no assertion: `tests/views/system/workbench/workbench-fixture.ts` hands `findings: []` to Item; `tests/state/sessions/served-roots.client.test.ts` gains `config: ''`.
- Import paths only (the moved `finding-text.ts`, `key-choice.ts` and fixtures): 22 test files, counted by `git diff -U0` per file with import lines left out.

## Last round

After the last source edit, each check ran once: prettier, eslint, the ASCII gate, unused exports, folder-check, the 33 guarded and check files, and the built-tree case run. The last edit of all, to the layer table and its comment in `tests/checks/tree/layer-rows.ts`, was followed by: `npm run check` ("COMPLETED 4840 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS"), eslint and prettier on that file (clean), the tree, source and imports checks (12 files, 108 passed), and the usage and guarded files (6 files, 69 passed). The 253 related test files ran once, before the final comment, catalog and lint edits; the files those edits touch ran again in the 33-file run.

No file of the tree (src, tests, config, docs) was changed by a script; every edit there was made with the Edit and Write tools, and the generators `npm run diagrams`, `npm run docs:palette` and `npx prettier --write` (three yml files) wrote their own outputs. Shell redirects wrote these scratch files under `.agents/scratch/`, all deleted before this report: `vitest.config.ts` and `first.case.ts` (`cat > ... <<'EOF'`), `first-run.txt`, `first-run-greps.txt` and `built-run.txt` (a command's output sent to the file), `vk.txt` (empty) and `edit-vk.md` ("plan only"). `built.case.ts` was written with Write. One `python3 - <<'EOF' >/dev/null` with an empty body and one `cat > /dev/null <<'EOF'` wrote nothing.
