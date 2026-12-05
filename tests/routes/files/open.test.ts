// Layer 2, route tests. The authenticated open endpoint's gates, against directories under system
// temporary storage. The opener is a stub, so no application is launched and no path outside the
// fixture is touched.

import { writeFileSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { describe, expect, vi } from 'vitest';
import { handleOpen } from '../../../src/lib/server/files/open.ts';
import { TOKEN, checkedIn, fixture, request, scratch } from './open-fixture.ts';
import { it } from '../../fixtures/scratch.ts';
import { TEXT } from '../../server/text.ts';

describe('the open endpoint', () => {
    it('requires the write token', async () => {
        const { folder, roots } = fixture();
        const response = await handleOpen(
            request({ path: folder }, ''),
            TOKEN,
            () => TEXT,
            roots,
            checkedIn,
            vi.fn()
        );
        expect(response.status).toBe(403);
    });

    it('refuses a directory outside every folder of the workspace', async () => {
        const { roots } = fixture();
        const outside = scratch('oculus-open-outside-');
        expect(roots.some((root) => resolve(outside).startsWith(resolve(root.dir) + sep))).toBe(
            false
        );
        const response = await handleOpen(
            request({ path: outside }),
            TOKEN,
            () => TEXT,
            roots,
            checkedIn,
            vi.fn()
        );
        expect(response.status).toBe(403);
        expect(await response.json()).toEqual({
            error: 'the path is outside the folders of the workspace',
            refused: [{ field: 'path', reason: 'the path is outside the folders of the workspace' }]
        });
    });

    it('refuses the file of a :local tab, which the route is not given as a root (G2)', async () => {
        const { roots } = fixture();
        const outside = join(scratch('oculus-open-local-'), 'notes.md');
        writeFileSync(outside, 'note\n');
        const opener = vi.fn();
        const response = await handleOpen(
            request({ path: outside }),
            TOKEN,
            () => TEXT,
            roots,
            checkedIn,
            opener
        );
        expect(response.status).toBe(403);
        expect(opener).not.toHaveBeenCalled();
    });
});
