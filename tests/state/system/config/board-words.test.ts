// Layer 2, client state tests. The words the Settings view offers a board's `tier`, `role` and
// blocks (state/system/config/editors/sources.ts, `listsAt`): those of every hub of the workspace,
// each once with the primary's first, where any other option is offered the primary's alone. The
// row the editor draws them in is the look's.

import { describe, expect, it } from 'vitest';
import { blockPool, poolOf } from '../../../../src/lib/state/system/config/editors/offers.ts';
import { listsAt } from '../../../../src/lib/state/system/config/editors/sources.ts';
import { bareLists, config, shipped } from '../settings/fixture.ts';

const words = Object.keys(config.tiers as object);
const lab = {
    tiers: { ...(config.tiers as object), games: { label: 'Games' } },
    stages: { playing: { label: 'playing', played: true } }
};

describe('the words a board is offered', () => {
    const lists = bareLists(config);
    const { tier } = shipped['layout.yml'].boards.fields ?? {};

    it("offers the boards every hub's words, the primary's first", () => {
        const held = listsAt('boards', lists, [config, lab]);
        expect(poolOf(tier, {}, held).items).toEqual([...words, 'games']);
        const block = { ...tier, from: ['project_stages' as const] };
        expect(blockPool(block, 'flags', held).items).toContain('played');
    });

    it("offers any other option the primary's words alone", () => {
        const held = listsAt('counts', lists, [config, lab]);
        expect(poolOf(tier, {}, held).items).toEqual(words);
    });
});
