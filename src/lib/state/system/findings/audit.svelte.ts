// Layer 2, client state. What the audit scan last said: its findings, muted ones included, and the
// signatures the merged config's `audit_ignore:` parks, which the findings store
// (findings.svelte.ts) splits every finding by, the audit's and the others alike.

import type { AuditFinding, AuditKind } from '../../../data/model/index.ts';
import type { EntitiesStore } from '../../shared/stores/shapes.ts';

// The wire shape of an audit finding's kind, re-exported so a view names it without importing
// `data/`.
export type { AuditKind };

/** One client's reader of the audit scan. */
export type AuditStore = {
    /** Every finding the scan reported, muted ones included, in the order it reported them. */
    findings: () => AuditFinding[];
    /** The signatures the merged config's `audit_ignore:` parks. */
    muted: () => string[];
};

export function createAudit(entities: EntitiesStore): AuditStore {
    return {
        findings: () => entities.audit()?.findings ?? [],
        muted: () => entities.audit()?.muted ?? []
    };
}
