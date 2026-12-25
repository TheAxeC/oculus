// Layer 2, server test. Whether Publish Branch says the configuration forces the push
// (server/core/git/remotes/pushes.ts `publishForced`): a forced publish overwrites what the remote
// has, so a question that leaves it out loses someone's commits. Each row is the push refspecs of
// the remote and what git does with `push <remote> main`.

import { describe, expect, it } from 'vitest';
import { noPushes, publishForced } from '../../../../src/lib/server/core/git/remotes/pushes.ts';

describe('a publish the configuration forces', () => {
    it.each([
        { refspecs: [], forced: false },
        { refspecs: ['+refs/heads/*'], forced: false },
        { refspecs: ['refs/heads/*:refs/for/*'], forced: false },
        { refspecs: ['+refs/heads/*:refs/for/*'], forced: true },
        { refspecs: ['^refs/heads/other', '+refs/heads/*:refs/heads/*'], forced: true },
        { refspecs: ['^refs/heads/main', '+refs/heads/*:refs/heads/*'], forced: false },
        { refspecs: ['^refs/heads/main', '+refs/heads/*:refs/for/*'], forced: true },
        { refspecs: ['^refs/heads/main', '+refs/heads/main:refs/for/main'], forced: false },
        { refspecs: ['^refs/heads/main', '+:', '+refs/heads/*:refs/for/*'], forced: false }
    ])('is $forced for $refspecs', ({ refspecs, forced }) => {
        const config = { ...noPushes(), refspecs: new Map([['origin', refspecs]]) };
        expect(publishForced(config, 'origin', 'main')).toBe(forced);
    });
});
