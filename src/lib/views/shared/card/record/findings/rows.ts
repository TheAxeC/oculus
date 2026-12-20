// Layer 3, view helper of FindingsMark.svelte and the record page's findings section. The rows a
// record's mark and section draw: the open findings about the record, then the rows a card or a
// page hands beside them (a hub's own findings by their files), each row once.

import type { FindingRow } from '$lib/state/system/findings/findings.svelte';

/** The rows about a record followed by `also`, a row both hold drawn once, where it first is. */
export function withRows(about: readonly FindingRow[], also: readonly FindingRow[]): FindingRow[] {
    const ids = new Set(about.map((row) => row.id));
    return [...about, ...also.filter((row) => !ids.has(row.id))];
}
