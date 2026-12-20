// Layer 2, server. Starts a private Claude terminal focused on one project or the whole portfolio.
// The large portfolio context is an atomic state-folder file rather than a shell argument, and the
// terminal receives only its path, the catalogued instruction and the catalogued initial prompt.

import { rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { chatModel } from '../../../../data/accounts/chat.ts';
import { keyOf } from '../../../../data/helpers/hub-names.ts';
import { portfolioConfigFrom, type HubSettings } from '../../../../data/index.ts';
import { manuscriptFolder } from '../../../../data/prose/latex.ts';
import { textCatalog, type LocalConfig } from '../../../../data/sources/config.ts';
import { hubPlaces } from '../../../../data/sources/documents/places.ts';
import type { Project, ProjectPlaces } from '../../../../data/model/index.ts';
import { defaultOverridesPath } from '../../../sessions/overrides.ts';
import { writeTextAtomic } from '../../../core/json.ts';
import { words } from '../../../core/words.ts';
import { projectDirectory } from '../../../files/files.ts';
import { hubStartFolder } from '../../../files/roots.ts';
import type { OpenWorkspace } from '../../../files/workspace/open.ts';
import { TerminalRefused } from '../refusal.ts';
import { portfolioContext } from './context.ts';
import { listTerminals, newId, startTerminal, type StartOptions } from '../sessions.ts';
import { shellWord } from '../shell-word.ts';

type ChatProject = Pick<Project, 'title' | 'folder' | 'root' | 'workspaceFolder'> &
    Partial<Pick<Project, 'tier' | 'places'>>;

export type ChatOptions = StartOptions & {
    /** A project in the latest portfolio snapshot. Tests provide the snapshot source they own. */
    projectFor?: (id: string) => ChatProject | null;
    /**
     * The name of the user, the person the key `self` of the primary hub's `local.yml` names, or
     * null when it names nobody or the person has no name. The instruction names the user by it,
     * and by the catalog's words for the user when it is null.
     */
    userFor?: () => string | null;
    /**
     * The merged engine config as the request read it. Tests provide a fixture without changing the
     * checked-in catalog.
     */
    configFor: () => Record<string, unknown>;
    /** Machine-local paths carried by ServerContext. */
    localFor: () => LocalConfig;
    /** The open workspace: the primary hub the portfolio chat runs in, and the other hubs. */
    openFor: () => OpenWorkspace;
    /**
     * The settings of a hub of the workspace other than the primary, by its folder: the server's
     * kept parse of them, which a hub task reads, and the chat's index reads for every such hub.
     */
    hubSettings: HubSettings;
};

/**
 * What a project is read in, as its places `places` name it (the project's own, or the hub's for
 * the portfolio chat): its Markdown documents, then the folder of its mains (`manuscriptFolder`,
 * when it is not the project folder itself) and its code folder, each with a slash; a name given
 * twice is listed once.
 */
function readIn(places: Pick<ProjectPlaces, 'codeDir' | 'docs'>): string[] {
    const { docs } = places;
    const mains = manuscriptFolder(docs);
    const folders = [...(mains === null || mains === '' ? [] : [mains]), places.codeDir];
    const named = [
        ...docs.map((doc) => doc.name).filter((name) => name.toLowerCase().endsWith('.md')),
        ...folders.map((folder) => `${folder}/`)
    ];
    return [...new Set(named)];
}

/** The names as the instruction lists them: each after a comma, the last after the word and. */
function readList(catalog: Record<string, string>, names: readonly string[]): string {
    return names.reduce((held, name, at) => {
        if (at === 0) return name;
        if (at === names.length - 1) return words(catalog, 'server.chat.read_last', held, name);
        return words(catalog, 'server.chat.read_next', held, name);
    }, '');
}

/** The chat index path beside the configured sessions file, under its own retained folder. */
export function chatIndexPath(sessionsOverrides: string | undefined, id: string): string {
    const state = dirname(sessionsOverrides ?? defaultOverridesPath());
    return join(state, 'chat', `${id}.md`);
}

/** The next portfolio chat number among the terminals tmux currently lists. */
async function chatNumber(catalog: Record<string, string>, options: StartOptions): Promise<number> {
    const held = new Set((await listTerminals(options)).map((terminal) => terminal.name));
    let number = 1;
    while (held.has(words(catalog, 'server.chat.chat_name', number))) number += 1;
    return number;
}

/** The exact interactive Claude command tmux receives as one shell command. */
export function chatCommand(
    binary: string,
    system: string,
    model: string | null,
    seed: string
): string {
    const argv = [
        binary,
        '--append-system-prompt',
        system,
        // One comma-joined value: a space-separated list would swallow the positional prompt that
        // follows when no --model separates them.
        '--disallowedTools',
        'Bash,Edit,Write,WebFetch,WebSearch'
    ];
    if (model !== null) argv.push('--model', model);
    argv.push(seed);
    return argv.map(shellWord).join(' ');
}

/** Start one project-focused or portfolio-wide interactive chat terminal. */
export async function startChat(id: unknown, cols: unknown, rows: unknown, options: ChatOptions) {
    if (id !== null && id !== undefined && typeof id !== 'string') {
        throw new Error('id must be a project id or null');
    }
    const local = options.localFor();
    const open = options.openFor();
    const config = options.configFor();
    const catalog = textCatalog(config);
    const project = typeof id === 'string' ? (options.projectFor ?? (() => null))(id) : null;
    if (typeof id === 'string' && project === null) {
        throw new Error('id is not a project in the current portfolio');
    }

    const terminalId = newId('claude');
    const index = chatIndexPath(local.sessionsOverrides, terminalId);
    const portfolio = project === null;
    // A project lies under its own hub's folder, and a project of a workspace folder in that
    // folder's own folder. The folder is the workspace's, so no hub's settings are read for it.
    // The portfolio chat runs at the top of the repository holding the primary hub
    // (`hubStartFolder`), so a hub below that top runs it where the repository's files are.
    const home = portfolio
        ? open.primaryDir
        : (open.hubs.find((one) => one.name === project.root)?.dir ?? open.primaryDir);
    if (home === null) throw new TerminalRefused('no-primary');
    const cwd = portfolio ? hubStartFolder(home) : projectDirectory(home, project);

    const focus =
        typeof id === 'string' && project !== null
            ? words(catalog, 'server.chat.chat_focus_note', keyOf(id), project.title, cwd)
            : '';
    const note = words(catalog, 'server.chat.chat_index_note', index);
    const user = options.userFor?.() ?? words(catalog, 'server.chat.chat_user_fallback');
    const settings = options.hubSettings(home).config;
    const hub = hubPlaces(portfolioConfigFrom(settings).layout, settings);
    const read = readList(catalog, readIn(project?.places ?? hub));
    const instruction = words(catalog, 'server.chat.chat_instruction', home, cwd, user, read);
    const system = [instruction, focus, note].filter((part) => part !== '').join('\n\n');
    const name = portfolio
        ? words(catalog, 'server.chat.chat_name', await chatNumber(catalog, options))
        : words(catalog, 'server.chat.chat_name_focus', project.title);
    const seed = portfolio
        ? words(catalog, 'server.chat.seed_portfolio')
        : words(catalog, 'server.chat.seed_focus', project.title);
    writeTextAtomic(index, portfolioContext(config, open, options.hubSettings), 0o600);
    try {
        return await startTerminal(
            {
                id: terminalId,
                kind: 'claude',
                cwd,
                cols,
                rows,
                name: name.slice(0, 80)
            },
            { ...options, command: chatCommand(local.claudeBin, system, chatModel(config), seed) }
        );
    } catch (error) {
        rmSync(index, { force: true });
        throw error;
    }
}
