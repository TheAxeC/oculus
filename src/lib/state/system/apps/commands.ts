// Layer 2, client state. How an app runs a command of its root: the command is looked up in the
// root's `.oculus/commands.yml` (the hub's for a machine app) and run as a press of it runs, so the
// reader is asked to approve a chain that is not approved yet and sees the terminal it runs in.
//
// A command found in a build file is not named here: only the commands file's own commands are
// reachable, so an app can ask for nothing the reader has not written into that file, by hand or
// through the command form. The call settles when the press ends: `ok` once the terminal is made,
// `declined` when the reader answered no, `failed` when the run was refused, `missing` when the
// root is not shown or the file holds no command of the name.

import { joinPath } from '../../../data/helpers/files/paths.ts';
import type { CommandOutcome } from './frame/methods.ts';

/**
 * What running an app's command needs of the commands store and the served roots. The store sits
 * above this folder in the import order, so its three members are described by the parts of them
 * this module reads, and the composition root passes the store itself.
 */
export type AppCommandsDeps = {
    commands: {
        load: (repo: string) => Promise<{ commands: { name: string; source: string }[] }>;
        press: (repo: string, name: string, source: 'file') => Promise<boolean>;
        afterPress: (
            listener: (end: { repo: string; name: string; outcome: { kind: string } }) => void
        ) => () => void;
    };
    served: () => { key: string; dir: string }[];
    /**
     * The place of the open workspace's primary hub, whose folder runs the commands of the machine
     * apps, which have no root of their own: the workspace folder holding it by name and its path
     * inside that folder.
     */
    primary: () => { root: string; path: string } | null;
};

/** The folder whose commands file an app's command is looked up in, or undefined for none. */
function repoOf(deps: AppCommandsDeps, root: string): string | undefined {
    if (root !== '') return deps.served().find((one) => one.key === root)?.dir;
    const hub = deps.primary();
    const dir = hub === null ? undefined : deps.served().find((one) => one.key === hub.root)?.dir;
    return dir === undefined || hub === null ? undefined : joinPath(dir, hub.path);
}

/** The runner of an app's commands, called with the app's root key (empty for a machine app). */
export function appCommands(deps: AppCommandsDeps): {
    run: (root: string, name: string) => Promise<CommandOutcome>;
} {
    return {
        async run(root, name) {
            const repo = repoOf(deps, root);
            if (repo === undefined) return 'missing';
            const listed = await deps.commands.load(repo);
            if (!listed.commands.some((one) => one.name === name && one.source === 'file')) {
                return 'missing';
            }
            return new Promise<CommandOutcome>((settle) => {
                const off = deps.commands.afterPress((end) => {
                    if (end.repo !== repo || end.name !== name) return;
                    off();
                    if (end.outcome.kind === 'started') settle('ok');
                    else settle(end.outcome.kind === 'dropped' ? 'declined' : 'failed');
                });
                void deps.commands.press(repo, name, 'file');
            });
        }
    };
}
