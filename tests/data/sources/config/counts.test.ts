// Layer 1, data tests. The `counts` map of config/defaults/layout.yml as the config check reads it:
// the shipped map gives no finding, and each row the brief names as wrong gives one finding naming
// the row or the field. Findings are compared whole, in order.

import { describe, expect, it } from 'vitest';
import { engineDir, loadConfig, textCatalog } from '../../../../src/lib/data/sources/config.ts';
import { countsFindings } from '../../../../src/lib/data/sources/config/sections/counts.ts';

const SHIPPED = loadConfig(engineDir()).config;
const CATALOG = textCatalog(SHIPPED);

/** The findings over the shipped config with `counts` replaced, each as its key and sentence. */
function said(counts: unknown): string[] {
    return countsFindings({ ...SHIPPED, counts }, 'layout.yml', CATALOG).map(
        (one) => `${one.key}: ${one.message}`
    );
}

describe('countsFindings', () => {
    it('reads the shipped counts with no finding', () => {
        expect(countsFindings(SHIPPED, 'layout.yml', CATALOG)).toEqual([]);
    });

    it.each([
        [
            { linkedin: { tab: true, rail: true } },
            ['counts.linkedin: counts.linkedin: no view draws a count']
        ],
        [{ zzz: { tab: true, rail: true } }, ['counts.zzz: counts.zzz: no view draws a count']],
        [{ data: { tab: true, rail: true } }, ['counts.data: counts.data: no view draws a count']],
        [
            { findings: { tab: true, rail: true } },
            ['counts.findings: counts.findings: no view draws a count']
        ],
        [
            { funding: { match: ['submitted'], days: 3, tab: true, rail: true } },
            ['counts.funding.days: unknown field counts.funding.days']
        ],
        [
            { inbox: { tab: 'yes', rail: true } },
            ['counts.inbox.tab: counts.inbox.tab must be true or false']
        ],
        [
            { inbox: { match: ['open'], tab: true, rail: true } },
            ['counts.inbox.match: unknown field counts.inbox.match']
        ],
        [
            { leads: { days: 'soon', tab: true, rail: false } },
            ['counts.leads.days: counts.leads.days must be a number']
        ],
        [3, ['counts: counts not a map']]
    ])('words the counts %j', (counts, expected) => {
        expect(said(counts)).toEqual(expected);
    });
});
