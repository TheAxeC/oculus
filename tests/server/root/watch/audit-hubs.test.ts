// Layer 2, server test. The settings the audit holds a hub other than the primary to
// (portfolio.ts): the workspace's own, with the keys each hub's own file is read for as that hub
// sets them. A project of the second hub, of a tier both hubs' settings add, is on the board the
// workspace file adds for the tier, so the audit raises no finding for it; one of a tier no board
// takes keeps its finding, and the second hub's `research_audit` is the one its projects are held
// to. A board may name a tier that hub alone sets, which is no finding of the settings. What a
// finding of each rule says is read in tests/state/boards/board/board-rules.test.ts.
// @module-tag slow: the watcher builds the portfolio of two hubs over the real folders.
//
// The hubs and the workspace file are planted under the system temporary directory, and the watcher
// is closed after its first build.

import { join } from 'node:path';
import { describe, expect } from 'vitest';
import type { AuditPayload, ConfigPayload } from '../../../../src/lib/data/model/index.ts';
import { writeState } from '../../../../src/lib/server/files/workspace/state.ts';
import { plantHub, workspaceOf } from '../../../fixtures/hubs/workspace.ts';
import { it, plantFile, scratchDir } from '../../../fixtures/scratch.ts';
import { watchedOnce } from '../../../data/hubs/hubs-fixture.ts';

/** The settings both hubs hold: two tiers beside Oculus's, one of them with a board. */
const TIERS = 'tiers:\n  games: { label: Games }\n  puzzles: { label: Puzzles }\n';

/** A project of the tier `tier` in flight, which names no results. */
const manifest = (id: string, tier: string): string =>
    `id: ${id}\ntitle: ${id}\ntier: ${tier}\nstage: exploring\nlead: [someone]\n`;

describe('the audit of a hub other than the primary', () => {
    it("holds its projects to the workspace's boards and to its own words", () => {
        const base = scratchDir('oculus-audit-hubs-');
        const hub = plantHub(join(base, 'hub'), TIERS);
        const lab = plantHub(
            join(base, 'lab'),
            `${TIERS}research_audit: { skip_tiers: [personal, games] }\n`
        );
        for (const dir of [hub, lab]) {
            plantFile(dir, 'projects/active/chess/project.yml', manifest('chess', 'games'));
            plantFile(dir, 'projects/active/maze/project.yml', manifest('maze', 'puzzles'));
        }
        const file = plantFile(
            hub,
            '.oculus/workspaces/main.yml',
            [
                'folders:',
                `  - { name: hub, path: ${hub} }`,
                `  - { name: lab, path: ${lab} }`,
                'primary: hub',
                'settings:',
                '  boards:',
                '    games: { label: Games, glyph: book, tier: games }',
                ''
            ].join('\n')
        );
        const state = scratchDir('oculus-workspace-state-');
        writeState(state, { open: file, recent: [file], unsaved: { folders: [] } });

        const channels = watchedOnce(workspaceOf(state));
        const { findings } = channels.latest('audit')?.payload as AuditPayload;
        const about = (id: string, where: string): string[] =>
            findings
                .filter((one) => one.record?.id === id && one.where === where)
                .map((one) => one.hub)
                .sort();

        expect(about('chess', 'tier')).toEqual([]);
        expect(about('maze', 'tier')).toEqual(['hub', 'lab']);
        expect(about('chess', 'project.yml')).toEqual(['hub']);
    });

    it("takes a board's tier from the one hub that sets it, and refuses a tier no hub sets", () => {
        const base = scratchDir('oculus-audit-hubs-');
        const hub = plantHub(join(base, 'hub'), '{}\n');
        const lab = plantHub(join(base, 'lab'), 'tiers:\n  games: { label: Games }\n');
        plantFile(lab, 'projects/active/chess/project.yml', manifest('chess', 'games'));
        const file = plantFile(
            hub,
            '.oculus/workspaces/main.yml',
            [
                'folders:',
                `  - { name: hub, path: ${hub} }`,
                `  - { name: lab, path: ${lab} }`,
                'primary: hub',
                'settings:',
                '  boards:',
                '    games: { label: Games, glyph: book, tier: games }',
                '    mazes: { label: Mazes, glyph: book, tier: mazes }',
                ''
            ].join('\n')
        );
        const state = scratchDir('oculus-workspace-state-');
        writeState(state, { open: file, recent: [file], unsaved: { folders: [] } });

        const channels = watchedOnce(workspaceOf(state));
        const config = channels.latest('config')?.payload as ConfigPayload;
        const audit = channels.latest('audit')?.payload as AuditPayload;
        const said = config.findings.filter((one) => one.key.startsWith('boards.'));
        expect(said.map((one) => one.message)).toEqual([
            'boards.mazes.tier must be an item of tiers'
        ]);
        expect(audit.findings.filter((one) => one.where === 'tier')).toEqual([]);
    });
});
