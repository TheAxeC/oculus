// Layer 2, server tests. Each platform branch names the program its platform has (G85): the shell
// a plain terminal starts when `SHELL` names none (data/places/platform.ts), and the programs the
// packager runs for the app (src/desktop/release-steps.ts), read as data with the platform passed
// in, so both branches are held on any machine and no step is run.

import { describe, expect, it } from 'vitest';
import { fallbackShell } from '../../../src/lib/data/places/platform.ts';
import {
    appNames,
    archiveStep,
    bundleSteps,
    iconSteps,
    type AppPlatform
} from '../../../src/desktop/release-steps.ts';

/**
 * Every program the packager runs for one platform: the icon's, macOS's naming and signing of the
 * bundle, the archive's.
 */
function programs(platform: AppPlatform): string[] {
    const icon = iconSteps(platform, '/co/assets/app-icon.png', '/work');
    const bundle = bundleSteps(platform, '/work/out/oculus.app');
    const archive = archiveStep(platform, '/work/out/made', '/r/archive');
    return [...icon.steps, ...bundle, archive].map((step) => step.program);
}

describe('each platform branch runs the program its platform has', () => {
    it('starts the environment shell, and with SHELL unset or empty zsh on macOS and bash on Linux', () => {
        expect(fallbackShell('darwin', { SHELL: '/opt/fish' })).toBe('/opt/fish');
        expect(fallbackShell('linux', { SHELL: '/opt/fish' })).toBe('/opt/fish');
        expect(fallbackShell('darwin', {})).toBe('/bin/zsh');
        expect(fallbackShell('darwin', { SHELL: '' })).toBe('/bin/zsh');
        expect(fallbackShell('linux', {})).toBe('/bin/bash');
        expect(fallbackShell('linux', { SHELL: '' })).toBe('/bin/bash');
    });

    it('packages macOS with sips, iconutil, plutil, ditto and codesign, and Linux with the PNG and tar alone', () => {
        const mac = programs('darwin');
        expect(new Set(mac)).toEqual(new Set(['sips', 'iconutil', 'plutil', 'ditto', 'codesign']));
        expect(mac.filter((one) => one === 'sips')).toHaveLength(10);
        expect(iconSteps('darwin', '/co/assets/app-icon.png', '/work').icon).toBe(
            '/work/oculus.icns'
        );

        const plist = '/apps/oculus.app/Contents/Info.plist';
        expect(bundleSteps('darwin', '/apps/oculus.app')).toEqual([
            {
                program: 'plutil',
                args: ['-replace', 'CFBundleDisplayName', '-string', 'Oculus', plist]
            },
            { program: 'codesign', args: ['--force', '--deep', '--sign', '-', '/apps/oculus.app'] },
            { program: 'codesign', args: ['--verify', '--deep', '--strict', '/apps/oculus.app'] }
        ]);
        expect(bundleSteps('linux', '/apps/oculus-linux-arm64')).toEqual([]);
        expect(appNames('darwin')).toEqual({ name: 'Oculus', executableName: 'oculus' });
        expect(appNames('linux')).toEqual({ name: 'oculus', executableName: 'oculus' });

        expect(programs('linux')).toEqual(['tar']);
        expect(iconSteps('linux', '/co/assets/app-icon.png', '/work').icon).toBe(
            '/co/assets/app-icon.png'
        );
        expect(
            archiveStep('linux', '/apps/oculus-linux-arm64', '/apps/oculus-linux-arm64.tar.gz')
        ).toEqual({
            program: 'tar',
            args: ['-czf', '/apps/oculus-linux-arm64.tar.gz', '-C', '/apps', 'oculus-linux-arm64']
        });
        expect(archiveStep('darwin', '/r/oculus-0.1.0-darwin-arm64', '/r/a.zip')).toEqual({
            program: 'ditto',
            args: ['-c', '-k', '--keepParent', '/r/oculus-0.1.0-darwin-arm64', '/r/a.zip']
        });
    });
});
