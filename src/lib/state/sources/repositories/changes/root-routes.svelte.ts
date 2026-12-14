// Layer 2, client state. The roots whose writes go another way than the git route's, in one scope
// of the Source Control store (repositories.svelte.ts `routed`): a deposit's mirror, which the
// Deposits view routes through the deposit route (state/system/deposit.svelte.ts `depositRoute`) in
// the scope it hands its own subtree. Each scope keeps its own routes, so a route is in force only
// where the scope that holds it is read; the client's own scope holds none.
//
// A route says how each write is sent, which writes say their own answer in place of Done., whether
// Discard is Take into Code Folder, how the write in flight is ended, the folder the change rows'
// paths are files of, and the diff a change row or a group head opens.

import { untrack } from 'svelte';
import type { DiffSubject } from '../diff/subject.ts';
import type { SendOptions, WriteAnswer } from '../../../shared/stores/shapes.ts';

/**
 * A root whose writes go another way than the git route's: how each write the git route names is
 * sent, which of them say their own answer in place of Done., whether Discard is Take into Code
 * Folder there, how the write in flight is ended, the folder the change rows' paths are files of,
 * and the diff pane a change row or a group head opens.
 */
export type RootRoute = {
    write: (
        action: string,
        fields: Record<string, unknown>,
        options: SendOptions
    ) => Promise<WriteAnswer>;
    /** Whether the line says what the write answered rather than Done. after it went through. */
    own: (action: string) => boolean;
    /** Whether the change groups offer Take into Code Folder where they offer Discard. */
    takes: boolean;
    cancel: () => Promise<void>;
    /** The folder whose files the change rows name, which Open File and Reveal act in. */
    files: string;
    /** The diff of one path of a group, or for the empty path of the group's `paths`. */
    subject: (group: 'staged' | 'changed', path: string, paths?: readonly string[]) => DiffSubject;
};

/** The routes of one scope of the Source Control store. */
export type RootRoutes = {
    /**
     * Send the writes of `root` the way `route` says from now on, until the answered function is
     * called; a root routed twice keeps its route until both callers ended theirs.
     */
    route: (root: string, route: RootRoute) => () => void;
    /** The route of `root`, or undefined for a root whose writes go to the git route. */
    of: (root: string) => RootRoute | undefined;
    /** Whether `root` is routed and its change groups offer Take where they offer Discard. */
    takes: (root: string) => boolean;
};

/** The routes of a new scope, none at first. */
export function createRootRoutes(): RootRoutes {
    /**
     * The routed roots, each with how many callers routed it. A plain map: a write reads it when
     * it is sent; what a view draws from a route is `state.taking`.
     */
    const routes = new Map<string, { route: RootRoute; held: number }>();
    /** The routed roots whose change groups offer Take where they offer Discard. */
    const state: { taking: string[] } = $state({ taking: [] });

    /** Keep `state.taking` to the routed roots that take, read untracked so an effect may route. */
    function marked(): void {
        const taking = [...routes].filter(([, one]) => one.route.takes).map(([root]) => root);
        const held = untrack(() => state.taking);
        if (taking.length !== held.length || taking.some((root) => !held.includes(root))) {
            state.taking = taking;
        }
    }

    function route(root: string, given: RootRoute): () => void {
        const held = routes.get(root);
        routes.set(root, { route: given, held: (held?.held ?? 0) + 1 });
        marked();
        let ended = false;
        return () => {
            if (ended) return;
            ended = true;
            const now = routes.get(root);
            if (now === undefined) return;
            if (now.held <= 1) routes.delete(root);
            else routes.set(root, { ...now, held: now.held - 1 });
            marked();
        };
    }

    return {
        route,
        of: (root) => routes.get(root)?.route,
        takes: (root) => state.taking.includes(root)
    };
}
