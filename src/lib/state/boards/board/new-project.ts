// Layer 2, client state. What a board's New project writes beyond what its Add box asks (the Add of
// every collection, `collectionAsk` of views/shared/forms/entry/entry-add.ts): the person the new
// project names, the user in the field of the first of the board's roles that has one, or of the
// first row of `roles:` that has one on a board naming no `role:`, and the tier it is written in:
// the board's one tier when the hub has it, else the default tier of `tiers` when the board names
// none or names it among several. A board offers New project only when it has that tier and the
// project that write makes is one the board's rule takes (data/shapes/boards/takes.ts), so a new
// project is on the board it was made on. The tiers, the stages and the roles read are those of the
// hub the project is written to. The user is named only where their key, written into that hub's
// manifest, resolves there to them: a hub that holds a person of the user's key of its own names
// that person by it, so it is offered no New project.

import type { Id, Project } from '../../../data/model/index.ts';
import { keyOf, resolvedId, type Holders } from '../../../data/helpers/hub-names.ts';
import { selfField, type Role } from '../../../data/shapes/boards/roles.ts';
import {
    boardTakes,
    takeWordsOf,
    type BoardRule,
    type TakeContext
} from '../../../data/shapes/boards/takes.ts';
import { oneWordWith, vocabKeys } from '../../../data/shapes/vocab-keys.ts';

/** The field a new project names the user in, and the user's key, as the write sends them. */
export type NewProjectPerson = { role_field: string; self: string };

/**
 * Where a new project is written, for whether the user's key names the user there: the hub it is
 * written to, and the hubs that hold each person key of the merged portfolio.
 */
export type NewProjectHub = { hub: string; holders: Holders };

/**
 * A board's context with the people of the workspace: the hubs that hold each person key and the
 * primary hub, which a project written with no hub named goes to.
 */
export type NewProjectContext = TakeContext & { people?: { holders: Holders; primary: string } };

/**
 * The person a new project names: the user, the first of the people marked as the user, in the
 * field of the first of `keys` (a board's `role:`, in its order) whose role has a field; `keys`
 * null, a board naming no `role:` or Lit Watch, reads every row of `roles:` in order, so the user
 * is named as lead. None with no user, none when the roles named have no field, and, given `where`,
 * none when the user's key read in that hub resolves to another person or to none.
 */
export function newProjectPerson(
    roles: readonly Role[],
    keys: readonly string[] | null,
    self: ReadonlySet<Id>,
    where?: NewProjectHub
): NewProjectPerson | null {
    const user = [...self].at(0);
    const field = selfField(roles, keys ?? roles.map((role) => role.key));
    if (user === undefined || field === undefined) return null;
    if (where !== undefined && resolvedId(where.holders, where.hub, keyOf(user)) !== user) {
        return null;
    }
    return { role_field: field, self: keyOf(user) };
}

/**
 * The tier a board's new project is written in, read by the words `config` of the hub it is written
 * to: the one tier of a board naming one, when that hub has it; the default tier, the one word of
 * `tiers` carrying `default`, for a board naming several when it is among them and for a board
 * naming none; and none otherwise, so the board offers no New project.
 */
export function newProjectTier(
    rule: BoardRule,
    config: Record<string, unknown>
): string | undefined {
    const named = rule.tiers ?? [];
    if (named.length === 1)
        return vocabKeys(config.tiers).includes(named[0]) ? named[0] : undefined;
    const tier = oneWordWith(config, 'tiers', 'default');
    return named.length === 0 || (tier !== undefined && named.includes(tier)) ? tier : undefined;
}

/**
 * The stage a new project is written at, read by the words `config` of the hub it is written to:
 * the one stage carrying `new_idea`, and none when no stage carries it or two do.
 */
function newProjectStage(config: Record<string, unknown>): string | undefined {
    return oneWordWith(config, 'stages', 'new_idea');
}

/**
 * Whether a board offers New project: whether it has a tier to write (`newProjectTier`) and its
 * rule takes the project the board's write makes, of that tier, naming the user in the field
 * `newProjectPerson` gives, at the one stage carrying `new_idea`, with no chip, no form and no
 * other field, in no hub the board names. With `hub`, the hub the project is written to, the tiers,
 * the stages and the roles are that hub's; without, the context's own. Given the people of the
 * workspace, the user is named only where their key resolves to them in that hub, the primary when
 * no hub is named.
 */
export function offersNewProject(
    rule: BoardRule,
    context: NewProjectContext,
    hub?: string
): boolean {
    const words = hub === undefined ? context : takeWordsOf(context, hub);
    const { config, roles } = words;
    const tier = newProjectTier(rule, config);
    if (tier === undefined) return false;
    const { self, people } = context;
    const where =
        people === undefined ? undefined : { hub: hub ?? people.primary, holders: people.holders };
    const person = newProjectPerson(roles, rule.roles, self, where);
    const user = [...self].at(0);
    const named = (field: string): Id[] =>
        person !== null && user !== undefined && person.role_field === field ? [user] : [];
    const project: Project = {
        id: '',
        title: '',
        tier,
        stage: newProjectStage(config),
        chips: [],
        results: [],
        ideas: [],
        waitingOn: [],
        followups: [],
        subtasks: [],
        resourceIds: [],
        relatedIds: [],
        fundingIds: [],
        datasetIds: [],
        pillarIds: [],
        domainIds: [],
        lead: named('lead'),
        collaborators: named('collaborators'),
        supervisors: named('supervisors'),
        docs: [],
        folder: '',
        file: ''
    };
    return boardTakes(rule, project, { ...words, self, wordsOf: () => words });
}
