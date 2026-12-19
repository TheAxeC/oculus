// Layer 3, shared view support. What a press on a finding's file does, wherever the finding is
// drawn: a file opens in a source tab at the finding's line, and a folder, a file that ends in
// `/`, is shown as a Files tab of its own. A row with no place to open does nothing.

import type { ClientState } from '$lib/state/client/context';
import type { FindingRow } from '$lib/state/system/findings/findings.svelte';
import { openSourceFile } from '../../../links/source-file';

/** Open the file or the folder a finding's row is about, at the finding's line. */
export function openFinding(client: ClientState, row: Pick<FindingRow, 'file' | 'opens'>): void {
    const place = row.opens;
    if (place === null) return;
    if (row.file.endsWith('/')) {
        client.layout.showFolderInFiles(place.path, place.root);
        return;
    }
    openSourceFile(client, place);
}
