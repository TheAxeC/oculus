// Layer 2, server tests. Which image the wallpaper endpoint serves for a value of `wallpaper.image`
// across the hubs of a workspace, and the finding each wrong value gets; and the wallpaper folder a
// hub's `wallpaper_dir` names, a place under the workspace folder its root names. Every folder is
// planted under the system temporary directory; no hub of the checkout is read.

import { join } from 'node:path';
import { describe, expect } from 'vitest';
import { findingText } from '../../../src/lib/data/helpers/findings/finding-text.ts';
import { portfolioConfigFrom, sourcesFindings } from '../../../src/lib/data/index.ts';
import { engineDir, loadConfig, textCatalog } from '../../../src/lib/data/sources/config.ts';
import { picturesOf, type HubPictures } from '../../../src/lib/server/content/images.ts';
import type { HubTarget } from '../../../src/lib/server/files/roots.ts';
import {
    choose,
    serve,
    serveImage,
    wallpaperFindings,
    wallpaperMemory
} from '../../../src/lib/server/content/wallpaper.ts';
import { it, plantScratch } from '../../fixtures/scratch.ts';

const { config } = loadConfig(engineDir());
const CATALOG = textCatalog(config);

/** The wallpaper folder Oculus ships, `wallpaper_dir` of config/defaults/sources.yml. */
const WALLPAPER_DIR = String(config.wallpaper_dir);

/** Two hubs, each with a wallpaper folder holding the named images. */
function hubs(): HubPictures[] {
    const primary = plantScratch('oculus-wall-main-', {
        '.oculus/wallpaper/m.jpg': 'main'
    });
    const lab = plantScratch('oculus-wall-lab-', {
        '.oculus/wallpaper/x.jpg': 'x',
        '.oculus/wallpaper/y.png': 'y'
    });
    return [
        {
            hub: 'main',
            wallpaper: join(primary, '.oculus/wallpaper'),
            memories: join(primary, '.oculus/memories')
        },
        {
            hub: 'lab',
            wallpaper: join(lab, '.oculus/wallpaper'),
            memories: join(lab, '.oculus/memories')
        }
    ];
}

/** The findings a value is wrong by, in the words of the catalog. */
function findingsOf(value: string, pictures: HubPictures[]): string[] {
    return wallpaperFindings(
        { wallpaper: { image: value } },
        pictures,
        'appearance.yml',
        CATALOG
    ).map((one) => one.message);
}

describe('wallpaper.image across the hubs of a workspace', () => {
    it('serves the file of the hub that the value names', async () => {
        const pictures = hubs();
        const response = serve('lab/x.jpg', pictures, wallpaperMemory());
        expect(response.status).toBe(200);
        expect(await response.text()).toBe('x');
        expect(findingsOf('lab/x.jpg', pictures)).toEqual([]);
    });

    it.each([
        ['a file the hub folder does not hold', 'lab/gone.jpg', 'gone'],
        ['a hub the workspace does not list', 'nohub/x.jpg', 'hub'],
        ['a file part that leaves the wallpaper folder', 'lab/../../secrets/x.jpg', 'name'],
        ['a value that is neither random nor hub and file', 'x', 'form']
    ])('serves no image and gives a finding for %s', (_title, value, fault) => {
        const pictures = hubs();
        expect(serve(value, pictures, wallpaperMemory()).status).toBe(404);
        expect(findingsOf(value, pictures)).toEqual([
            findingText(CATALOG, `findings.wallpaper.${fault}`, value)
        ]);
    });

    it('serves, for random, one image of any hub and the same one for the life of the process', () => {
        const pictures = hubs();
        const memory = wallpaperMemory();
        const first = choose('random', pictures, memory);
        const names = ['main/m.jpg', 'lab/x.jpg', 'lab/y.png'];
        expect(names).toContain(`${first?.hub}/${first?.file}`);
        for (let at = 0; at < 20; at += 1)
            expect(choose('random', pictures, memory)).toEqual(first);
        expect(findingsOf('random', pictures)).toEqual([]);
    });

    it('serves an image asked for by hub and file for the picker, and none that names a path', async () => {
        const pictures = hubs();
        expect(await serveImage('main/m.jpg', pictures).text()).toBe('main');
        expect(serveImage('lab/../../secrets/x.jpg', pictures).status).toBe(404);
    });
});

describe("a hub's wallpaper_dir", () => {
    const HUB = '/tmp/oculus-wall-hub';
    const SHARED = '/tmp/oculus-wall-shared';

    /** The hub `main` at HUB whose merged config holds `value` as its wallpaper_dir. */
    function target(value: unknown): HubTarget {
        return {
            key: 'main',
            hub: HUB,
            config: {
                ...portfolioConfigFrom({ ...config, wallpaper_dir: value }),
                workspaceFolders: [
                    { key: 'main', dir: HUB },
                    { key: 'shared', dir: SHARED }
                ]
            }
        };
    }

    it('is the folder its place names, under the workspace folder of its root', () => {
        const [pictures] = picturesOf([target({ root: 'shared', path: 'walls' })]);
        expect(pictures.wallpaper).toBe(join(SHARED, 'walls'));
    });

    it.each([
        [
            'a root no folder of the workspace holds, where the root the workspace holds is read',
            { root: 'nosuch', path: 'walls' },
            { root: 'shared', path: 'walls' }
        ],
        [
            'a path that leaves its folder, where the path inside it is read',
            { root: 'shared', path: '../outside' },
            { root: 'shared', path: 'outside' }
        ],
        [
            'a text other than the default, where the place of that path in the hub is read',
            'walls',
            { root: 'main', path: 'walls' }
        ]
    ])('is the standard folder in the hub for %s', (_title, wrong, right) => {
        const [refused] = picturesOf([target(wrong)]);
        expect(refused.wallpaper).toBe(join(HUB, WALLPAPER_DIR));
        const [read] = picturesOf([target(right)]);
        const base = right.root === 'main' ? HUB : SHARED;
        expect(read.wallpaper).toBe(join(base, right.path));
    });

    it('gives the finding of a root no folder of the workspace holds on its file', () => {
        const findings = sourcesFindings(
            target({ root: 'nosuch', path: 'walls' }).config,
            { newEntryFolders: 'sources.yml', of: () => 'sources.yml' },
            HUB
        );
        expect(findings.filter((one) => one.key === 'wallpaper_dir')).toEqual([
            {
                file: 'sources.yml',
                key: 'wallpaper_dir',
                message: findingText(
                    CATALOG,
                    'findings.config.place_root',
                    'wallpaper_dir',
                    'nosuch'
                )
            }
        ]);
    });
});
