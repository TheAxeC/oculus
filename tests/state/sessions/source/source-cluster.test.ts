// Layer 2, client-state tests. A source tab over a file of a cluster's folder, opened from Live
// HPC's Files section (G28, G169), over the fake server of source-server.ts: the file is read
// through the cluster route, a Save is sent to the cluster route as its write, and the unsaved text
// is kept when the cluster refuses the save because the file changed there, and when a restored
// tab cannot reach the cluster, whose words the tab says.
//
// It does not cover the route's own run (tests/routes/machine/hpc-files.test.ts) or the words
// drawn in the tab, which the look does.

import { afterEach, expect, it, vi } from 'vitest';
import { engineDir, loadConfig, textCatalog } from '../../../../src/lib/data/sources/config.ts';
import { clusterRoot } from '../../../../src/lib/data/helpers/files/address.ts';
import { setCatalog, t } from '../../../../src/lib/state/shared/words/text.ts';
import { hashOf, server } from './source-server.ts';

setCatalog(textCatalog(loadConfig(engineDir()).config));

afterEach(() => vi.unstubAllGlobals());

const ROOT = clusterRoot('fixture', '/scratch/x');
const KEY = `${ROOT}/run.sh`;

it('keeps the unsaved text of a cluster file whose save the cluster refuses as changed (G28)', async () => {
    const env = server();
    env.files.set(KEY, 'one\n');
    await env.source.loadSourceDraft('one', ROOT, 'run.sh');
    await env.settled();
    env.source.editSourceDraft('one', 'typed\n');
    env.files.set(KEY, 'changed on the cluster\n');
    const saved = await env.source.saveSourceDraft('one', ROOT, 'run.sh');
    await env.settled();
    const { text, conflict } = env.source.sourceDraft('one');
    expect({ read: env.fileReads, op: env.sent[0]?.op, saved, text, conflict }).toEqual({
        read: [KEY],
        op: 'write',
        saved: false,
        text: 'typed\n',
        conflict: true
    });
});

it('says why a restored cluster tab cannot reach its cluster, and keeps its unsaved text (G28)', async () => {
    const env = server();
    env.states.set('one', {
        file: KEY,
        text: 'typed\n',
        saved: 'one\n',
        base: hashOf('one\n'),
        loaded: true,
        readIn: 'an earlier page'
    });
    env.unreach('ssh: connect to host fixture port 22: Connection refused');
    await env.source.loadSourceDraft('one', ROOT, 'run.sh');
    await env.settled();
    const { text, error, disk } = env.source.sourceDraft('one');
    expect({ text, error, disk }).toEqual({
        text: 'typed\n',
        error: t('source.cannot_open', 'ssh: connect to host fixture port 22: Connection refused'),
        disk: 'same'
    });
});
