// Layer 1, data tests. The statuses the Deposits view's Show ticks when a tab opens, read from the
// hub setting `deposit.shown_statuses` (data/sources/config/settings/files.ts) and turned into
// one tick per word of `deposit_statuses` and one for no status (state/system/deposit-words.ts),
// one row per setting that gives a different outcome (G160). A word the vocabulary lacks is a
// finding of the setting and ticks nothing; a value that is no list is a finding and the shipped
// default ticks; a hub other than the primary that sets the key has a finding and changes nothing.

import { describe, expect } from 'vitest';
import { HUB_FILE } from '../../../../../src/lib/data/helpers/hub-names.ts';
import { engineDir, loadConfig, textCatalog } from '../../../../../src/lib/data/sources/config.ts';
import { shownStatuses } from '../../../../../src/lib/data/sources/config/settings/files.ts';
import type { SettingProblem } from '../../../../../src/lib/data/sources/config/settings/reader.ts';
import { depositTicks } from '../../../../../src/lib/state/system/deposit-words.ts';
import { setCatalog } from '../../../../../src/lib/state/shared/words/text.ts';
import { it } from '../../../../fixtures/scratch.ts';
import { findingLines, HUB, readerFindings, withHub } from '../layers/layers-fixture.ts';

setCatalog(textCatalog(loadConfig(engineDir()).config));

/** The words ticked, the empty word for no status. */
function ticked(config: Record<string, unknown>): string[] {
    return depositTicks(config)
        .filter((one) => one.ticked)
        .map((one) => one.word);
}

describe('the ticks of Show (G160)', () => {
    it('ticks deposited, review-anon and pending with the setting unset', () => {
        const config = loadConfig(engineDir()).config;
        expect(depositTicks(config).map((one) => one.word)).toEqual([
            'deposited',
            'review-anon',
            'pending',
            'legacy',
            'none',
            ''
        ]);
        expect(ticked(config)).toEqual(['deposited', 'review-anon', 'pending']);
    });

    it.each([
        { input: '[legacy]', value: '[legacy]', ticks: ['legacy'], findings: 0 },
        { input: '[]', value: '[]', ticks: [], findings: 0 },
        {
            input: '[deposited, nonsense]',
            value: '[deposited, nonsense]',
            ticks: ['deposited'],
            findings: 1
        },
        { input: '[nonsense]', value: '[nonsense]', ticks: [], findings: 1 },
        {
            input: 'a value that is no list',
            value: 'deposited',
            ticks: ['deposited', 'review-anon', 'pending'],
            findings: 1
        }
    ])('reads $input from the primary hub', ({ value, ticks, findings }) => {
        const read = withHub(`deposit:\n  shown_statuses: ${value}\n`);
        expect(ticked(read.config)).toEqual(ticks);
        const problems: SettingProblem[] = [];
        shownStatuses(read.config, problems);
        expect(problems.filter((one) => one.key.startsWith('deposit.shown_statuses'))).toHaveLength(
            findings
        );
        const lines = findingLines(readerFindings(read, HUB)).filter((line) =>
            line.includes('deposit.shown_statuses')
        );
        expect(lines).toHaveLength(findings);
    });

    it('leaves the ticks to the primary hub when a second hub sets the key', () => {
        const read = loadConfig(engineDir(), {
            hub: HUB,
            other: 'lab',
            instead: {
                layer: 'hub',
                name: HUB_FILE,
                text: 'deposit:\n  shown_statuses: [legacy]\n'
            }
        });
        expect(ticked(read.config)).toEqual(['deposited', 'review-anon', 'pending']);
        expect(read.findings.map((one) => one.key)).toContain('deposit.shown_statuses');
    });
});
