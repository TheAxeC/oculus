// Layer 2, server. Which records of the workspace's hubs the website and the CV take: those that
// name the user in a field of a row of `roles:`, by the rule the boards and the collection views
// read a role with (data/shapes/boards/roles.ts). A workspace may hold the hub of someone else, a
// student's among them, whose own records are no part of the user's website.
//
// A record that does not name the user is left out of both. In a hub of the user's own it is
// a problem too, since the record is likely to have forgotten the user; in a hub of someone else
// it is none. A hub is the user's own when it is the primary hub or holds a record the user leads.

import { rootOf } from '../../../../data/helpers/hub-names.ts';
import type { Collection, Id, Project } from '../../../../data/model/index.ts';
import {
    entryPeople,
    isLead,
    isSelfByKey,
    roleFields,
    type PeopleOf,
    type Role
} from '../../../../data/shapes/boards/roles.ts';
import { projectPeople } from '../../../../data/shapes/boards/takes.ts';

/** What the rule is read from. */
export type YoursInput = {
    /** The key of the primary hub, which is the user's own. */
    primary: string;
    projects: readonly Project[];
    collections: readonly Collection[];
    self: ReadonlySet<Id>;
    /** The rows of `roles:`, highest first, whose fields name people. */
    roles: readonly Role[];
};

/** A collection entry as the rule reads it: its fields. */
type Entry = { fields: Record<string, unknown> };

/** The rule over one workspace. */
export type Yours = {
    /** Whether a manifest names the user. */
    project: (project: Project) => boolean;
    /** Whether a collection entry names the user. */
    entry: (entry: Entry) => boolean;
    /** Whether the hub named is one of the user's own. */
    hub: (hub: string) => boolean;
};

/** The rule for the records of the workspace's hubs. */
export function yours({ primary, projects, collections, self, roles }: YoursInput): Yours {
    const fields = roleFields(roles);
    const byId = (person: string): boolean => self.has(person);
    const byKey = isSelfByKey(self);
    const names = (people: PeopleOf, isSelf: (person: string) => boolean): boolean =>
        fields.some((field) => people(field).some(isSelf));
    const led = [
        ...projects.filter((one) => isLead(projectPeople(one), roles, byId)),
        ...collections.filter((one) =>
            one.entries.some((entry) => isLead(entryPeople(entry.fields), roles, byKey))
        )
    ];
    const own = new Set([primary, ...led.map(rootOf)]);
    return {
        project: (project) => names(projectPeople(project), byId),
        entry: (entry) => names(entryPeople(entry.fields), byKey),
        hub: (hub) => own.has(hub)
    };
}
