// Layer 2, server. The `audit` channel of the portfolio watcher (portfolio.ts): the scan of every
// hub the audit holds to its settings, over its own records of the merged snapshot whose references
// are resolved across the hubs, published once per rebuild, and published again over the same
// rebuild's records when the deposit checks end a run (`again`), so the Audit view shows their
// results with no file event. The checks' results are read at each scan and never computed here.
//
// The scan reads the disk, so it runs once per rebuild, or once per run of the checks, and never
// per request. It is published inside its own guard: a scan that throws leaves the previous audit
// standing and must not take the portfolio down with it.

import type {
    AuditFinding,
    AuditPayload,
    DepositCheck,
    HubLayout,
    PortfolioConfig,
    Snapshot
} from '../../../../data/model/index.ts';
import { holdersOf, rootOf } from '../../../../data/helpers/hub-names.ts';
import { selfOf } from '../../../../data/shapes/boards/roles.ts';
import type { WebsiteSettings } from '../../../../data/sources/config/settings/files.ts';
import { unnamedCollection } from '../../../../data/sources/collections.ts';
import { textCatalog } from '../../../../data/sources/config.ts';
import {
    auditFindings,
    auditRules,
    mutedSignatures,
    type AuditSetting,
    type WebsiteCheck
} from '../../../content/audit/scan.ts';
import type { Hub } from '../../../core/channels.ts';

/**
 * A hub the audit scans: its key, its folder, where that folder is in the workspace (the workspace
 * folder holding it and the path inside it, which its findings' files are named under), its merged
 * settings (the workspace's, with the keys each hub's own file is read for as that hub sets them),
 * what its own settings do not name (`heldUnnamed`) and its own `audit:` setting.
 */
export type Audited = {
    key: string;
    dir: string;
    place: { root: string; path: string };
    merged: Record<string, unknown>;
    layout: HubLayout;
    unnamed: PortfolioConfig['unnamed'];
    setting: AuditSetting;
};

/** What one rebuild hands the audit: the hubs, the snapshot, the primary and its website. */
type AuditBuild = {
    audits: readonly Audited[];
    snapshot: Snapshot;
    primary: string | null;
    website: WebsiteSettings;
    /** The website's folder, the empty text with no primary hub. */
    siteDir: string;
    /** The merged configuration of the primary, whose `audit_ignore` holds the mutes. */
    config: Record<string, unknown>;
};

export type AuditPublisher = {
    /** Scan and publish over one rebuild's records, which are kept for `again`. */
    publish: (build: AuditBuild) => void;
    /** Scan and publish again over the last rebuild's records; nothing before the first. */
    again: () => void;
};

function reason(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
}

/** The audit of the hub `hub`'s channel, with the checks' results `deposits` read at each scan. */
export function auditPublisher(
    hub: Hub,
    deposits: () => Readonly<Record<string, DepositCheck>>
): AuditPublisher {
    let last: AuditBuild | null = null;

    function publish(build: AuditBuild): void {
        last = build;
        try {
            const { entities } = build.snapshot;
            const domains = Object.values(entities.domains);
            const holders = holdersOf(Object.values(entities.projects));
            const people = Object.values(entities.people);
            const check: WebsiteCheck = {
                setting: build.website,
                dir: build.siteDir,
                hubs: new Map(
                    build.audits.map(({ key, dir, place, merged }) => [
                        key,
                        { key, dir, place, rules: auditRules(merged, domains) }
                    ])
                ),
                projects: Object.values(entities.projects),
                collections: Object.values(entities.collections),
                people,
                career: entities.career
            };
            const results = deposits();
            const scan = ({
                key,
                dir,
                place,
                merged,
                layout,
                unnamed,
                setting
            }: Audited): AuditFinding[] =>
                auditFindings({
                    hub: dir,
                    root: key,
                    place,
                    primary: key === build.primary,
                    projects: Object.values(entities.projects).filter((one) => rootOf(one) === key),
                    collections: Object.values(entities.collections).filter(
                        (one) => rootOf(one) === key
                    ),
                    unnamed: (one) => unnamedCollection(unnamed, one),
                    held: holders,
                    self: selfOf(people),
                    rules: auditRules(merged, domains),
                    setting,
                    layout,
                    website: key === build.primary ? check : null,
                    deposits: results,
                    catalog: textCatalog(merged)
                });
            const audit: AuditPayload = {
                findings: build.audits.flatMap(scan),
                muted: mutedSignatures(build.config)
            };
            hub.publish('audit', audit);
        } catch (error) {
            console.error(`portfolio watch: the audit scan failed: ${reason(error)}`);
        }
    }

    return {
        publish,
        again: () => {
            if (last !== null) publish(last);
        }
    };
}
