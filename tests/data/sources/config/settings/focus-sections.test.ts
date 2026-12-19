// Layer 1, data tests. The `focus.sections` list of config/defaults/behavior.yml as the Focus board
// draws it and the config check words it, over the shipped options catalog: a list that names the
// findings section draws it with no finding, and a section listed twice is drawn once with one
// finding naming the key.

import { describe, expect, it } from 'vitest';
import { focusSections } from '../../../../../src/lib/data/shapes/boards/focus-sections.ts';
import { catalogOf } from '../../../../../src/lib/data/sources/config/catalog/options.ts';
import { engineDir, loadConfig, textCatalog } from '../../../../../src/lib/data/sources/config.ts';
import { focusFindings } from '../../../../../src/lib/data/sources/config/sections/focus.ts';

const SHIPPED = loadConfig(engineDir()).config;
const CATALOG = textCatalog(SHIPPED);
const ENTRY = catalogOf(SHIPPED)['behavior.yml']['focus.sections'];

/** The shipped config with `focus.sections` replaced. */
function withSections(sections: unknown): Record<string, unknown> {
    return { ...SHIPPED, focus: { ...(SHIPPED.focus as object), sections } };
}

/** The config check's findings over `focus.sections`, each as its key and sentence. */
function said(sections: unknown): string[] {
    return focusFindings(withSections(sections), () => 'behavior.yml', CATALOG).map(
        (one) => `${one.key}: ${one.message}`
    );
}

describe('focus.sections', () => {
    it('ships the findings section after the tasks, with no finding', () => {
        expect(focusSections(SHIPPED, ENTRY).sections).toEqual([
            'command_center',
            'tasks',
            'findings',
            'quick_add',
            'awaiting',
            'band',
            'lanes'
        ]);
        expect(focusFindings(SHIPPED, () => 'behavior.yml', CATALOG)).toEqual([]);
    });

    it('draws [command_center, findings] as listed, with no finding', () => {
        const sections = ['command_center', 'findings'];
        expect(focusSections(withSections(sections), ENTRY).sections).toEqual(sections);
        expect(said(sections)).toEqual([]);
    });

    it('draws [findings, findings] once, with one finding naming the key', () => {
        const sections = ['findings', 'findings'];
        expect(focusSections(withSections(sections), ENTRY).sections).toEqual(['findings']);
        expect(said(sections)).toEqual(['focus.sections: focus.sections: findings twice']);
    });
});
