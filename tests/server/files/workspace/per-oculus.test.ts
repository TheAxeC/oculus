// Layer 4, server test. The files oculus keeps one of for a workspace (`bookmarks`, `schedules`,
// `apps_dir`) are named by the primary hub's `.oculus/config.yml`, read through the merged config:
// a place names a workspace folder and a path inside it, and a hub that sets none of them has them
// in its own `.oculus/` folder, oculus's defaults. A value written with no root, the home and
// absolute forms included, is a finding of the merge and oculus's default is read in its place. A
// hub's `local.yml` that names one is a key `local.yml` does not take
// (tests/data/sources/config/local/).
//
// Each case merges the whole config folder and takes over 100 ms, so the cases are tagged slow.

import { join } from 'node:path';
import { describe, expect } from 'vitest';
import { engineDir, loadConfig } from '../../../../src/lib/data/sources/config.ts';
import { perOculus } from '../../../../src/lib/server/files/workspace/paths.ts';
import { plantHub } from '../../../fixtures/hubs/workspace.ts';
import { it, scratchDir } from '../../../fixtures/scratch.ts';

/**
 * The per-oculus paths of a scratch hub whose settings file holds `settings`, in a workspace whose
 * folders are the hub, `hub`, and a second folder, `shared`; the findings of the merge beside them.
 */
function placesOf(settings: string): {
    hub: string;
    shared: string;
    places: ReturnType<typeof perOculus>;
    findings: string[];
} {
    const hub = plantHub(scratchDir('oculus-hub-'), settings);
    const shared = scratchDir('oculus-shared-');
    const roots = [
        { key: 'hub', dir: hub },
        { key: 'shared', dir: shared }
    ];
    const read = loadConfig(engineDir(), { hub });
    return {
        hub,
        shared,
        places: perOculus({ primaryDir: hub, roots }, read.config),
        findings: read.findings.map((one) => one.key)
    };
}

describe("the per-oculus paths from the primary hub's config.yml", { tags: ['slow'] }, () => {
    it('takes each of the three keys the hub names, each a workspace folder and a path inside it', () => {
        const { hub, shared, places } = placesOf(
            [
                'bookmarks: { root: hub, path: marks.yml }',
                'schedules: { root: shared, path: oculus/schedules.yml }',
                'apps_dir: { root: shared, path: apps }',
                ''
            ].join('\n')
        );
        expect(places).toEqual({
            bookmarks: join(hub, 'marks.yml'),
            schedules: join(shared, 'oculus', 'schedules.yml'),
            appsDir: join(shared, 'apps')
        });
    });

    it("puts each in the hub's own .oculus folder when the hub names none", () => {
        const { hub, places } = placesOf('{}\n');
        expect(places).toEqual({
            bookmarks: join(hub, '.oculus', 'bookmarks.yml'),
            schedules: join(hub, '.oculus', 'schedules.yml'),
            appsDir: join(hub, '.oculus', 'apps')
        });
    });

    it("reads oculus's default, with a finding, for a value with no root, under home or absolute", () => {
        const { hub, places, findings } = placesOf(
            'bookmarks: marks.yml\nschedules: ~/oculus-schedules.yml\napps_dir: /opt/oculus-apps\n'
        );
        expect(findings).toEqual(['bookmarks', 'schedules', 'apps_dir']);
        expect(places).toEqual({
            bookmarks: join(hub, '.oculus', 'bookmarks.yml'),
            schedules: join(hub, '.oculus', 'schedules.yml'),
            appsDir: join(hub, '.oculus', 'apps')
        });
    });

    it('has no place for a root no folder of the workspace holds', () => {
        const { places } = placesOf('bookmarks: { root: elsewhere, path: marks.yml }\n');
        expect(places.bookmarks).toBeNull();
    });

    it("has no place for oculus's defaults with no primary hub", () => {
        expect(perOculus({ primaryDir: null, roots: [] }, loadConfig(engineDir()).config)).toEqual({
            bookmarks: null,
            schedules: null,
            appsDir: null
        });
    });
});
