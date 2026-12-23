// Layer 3, shell tests. A change made in a float's own window is saved before the page closes that
// window (G184): the float window as the page mounts it, over the page state stand-in, which keeps
// each write until the case has it applied or refused. What closes the window, the app's bridge or
// the browser tab's own close, notes at its call whether the stored arrangement holds the change.
//
// It does not cover the wait of the app itself, which closes a window the reader closed after a
// time of its own whatever the page does (src/desktop/windows/windows.ts).
//
// @vitest-environment jsdom

import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, expect, vi } from 'vitest';
import {
    engineDir,
    glyphCatalog,
    loadConfig,
    textCatalog
} from '../../../../src/lib/data/sources/config.ts';
import type { ClientState } from '../../../../src/lib/state/client/context.ts';
import { STATE_KEY } from '../../../../src/lib/state/client/use.ts';
import type { DesktopBridge } from '../../../../src/lib/state/shared/stores/desktop.ts';
import { setCatalog, setGlyphs } from '../../../../src/lib/state/shared/words/text.ts';
import type { FloatPlace, Pages } from '../../../../src/lib/state/workbench/layout/index.ts';
import {
    parseLayout,
    serialiseLayout
} from '../../../../src/lib/state/workbench/layout/saved/saved.ts';
import FloatWindow from '../../../../src/lib/shell/panes/floats/FloatWindow.svelte';
import { useDesktopWindows } from '../../../../src/lib/shell/window/desktop-windows.svelte.ts';
import { createTipIds, TIP_KEY } from '../../../../src/lib/ui/menu/tip-ids.ts';
import { noop } from '../../../fixtures/doubles.ts';
import { it } from '../../../fixtures/scratch.ts';
import { stateServer, type StateServer } from '../../../fixtures/state-server.ts';
import {
    floating,
    heldPages,
    openLayout,
    pageAround,
    pane,
    UNSAVED
} from '../../../state/workbench/layout/layout-fixture.ts';
import { rooted } from '../../../ui/frame/rooted.svelte.ts';

const { config } = loadConfig(engineDir());
setCatalog(textCatalog(config));
setGlyphs(glyphCatalog(config));

/** The float the window draws, and its place in a window of its own. */
const FLOAT = 'f1';
const WINDOW: FloatPlace = { kind: 'window', x: 40, y: 40, w: 600, h: 400 };

/** The sentence the server refuses a save with. */
const REFUSED = 'layouts.json cannot be written';

/** What ends when the case does: the mounted window and the effects of the page. */
let ends: (() => unknown)[] = [];

beforeEach(() => {
    // jsdom has no fonts of a document and no observer of an element's size.
    Object.defineProperty(document, 'fonts', { value: new EventTarget(), configurable: true });
    vi.stubGlobal(
        'ResizeObserver',
        class {
            observe = noop;
            unobserve = noop;
            disconnect = noop;
        }
    );
});

afterEach(async () => {
    for (const end of ends.splice(0)) await end();
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

/** Let the promises pending run, and the effects of what they changed. */
async function settle(): Promise<void> {
    flushSync();
    await new Promise((resolve) => setTimeout(resolve, 0));
    flushSync();
}

/** The arrangement the server holds. */
function stored(server: StateServer): Pages {
    const held = server.file('layouts')[UNSAVED] as { envelope: unknown };
    const pages = parseLayout(JSON.stringify(held.envelope));
    if (pages === null) throw new Error('the stored arrangement does not read');
    return pages;
}

/** The place of the float in an arrangement, or null when it holds none. */
function placeOf(pages: Pick<Pages, 'floats'>): FloatPlace['kind'] | null {
    return pages.floats.find((one) => one.id === FLOAT)?.place.kind ?? null;
}

/** The float's window as the page draws it, and what it did. */
type Opened = {
    server: StateServer;
    client: ClientState;
    /** The place the stored arrangement gave the float at each close of the window. */
    closes: (FloatPlace['kind'] | null)[];
    /** The reader closes the app's window: the host's `restore`. */
    closedByReader: () => void;
};

/**
 * Open the float's window, in the app or as a browser tab, with every write held. A window
 * `reloaded` draws the workspace it had before, whose name it has not been told yet.
 */
async function opened(where: 'app' | 'browser', reloaded = false): Promise<Opened> {
    const server = stateServer();
    const pages = heldPages([pageAround('main', pane(['a']))], [floating(FLOAT, ['b'], WINDOW)]);
    server.seed(UNSAVED, { envelope: JSON.parse(serialiseLayout(pages)) });
    const closes: Opened['closes'] = [];
    const closed = (): void => {
        closes.push(placeOf(stored(server)));
    };
    vi.spyOn(window, 'close').mockImplementation(
        where === 'browser'
            ? closed
            : () => {
                  throw new Error('the app closes its window through the bridge');
              }
    );
    const listeners = new Map<string, (payload: null) => void>();
    const bridge = {
        closeSelf: closed,
        fullScreen: () => Promise.resolve(false),
        on: (event: string, listener: (payload: null) => void) => {
            listeners.set(event, listener);
            return () => listeners.delete(event);
        }
    } as unknown as DesktopBridge;
    const memory = reloaded ? { read: () => UNSAVED, write: () => undefined } : undefined;
    const client = server.page(memory, {
        float: FLOAT,
        ...(where === 'app' ? { desktop: { bridge, float: FLOAT, owner: 'main' } } : {})
    });
    if (reloaded) client.layout.loadLayout();
    else openLayout(client.layout);
    const effects = rooted(() => useDesktopWindows(client));
    const drawn = mount(FloatWindow, {
        target: document.body,
        props: { id: FLOAT },
        context: new Map<unknown, unknown>([
            [STATE_KEY, client],
            [TIP_KEY, createTipIds()]
        ])
    });
    ends = [() => unmount(drawn), effects.stop];
    await settle();
    expect(closes).toEqual([]);
    server.hold();
    return {
        server,
        client,
        closes,
        closedByReader: () => {
            const restore = listeners.get('restore');
            if (restore === undefined) throw new Error('nothing hears the host');
            restore(null);
        }
    };
}

/** After a change in the window: one write is held, and the window is open while it is. */
async function heldOpen({ server, closes }: Opened, writes = 1): Promise<void> {
    await settle();
    expect(server.sent()).toHaveLength(writes);
    expect(closes).toEqual([]);
}

/** Whether the page draws the float. */
function drawsFloat(): boolean {
    return document.querySelector(`[data-float-window="${FLOAT}"]`) !== null;
}

for (const where of ['app', 'browser'] as const) {
    it(`${where}: a float returned to its page closes the window once the save is stored`, async () => {
        const at = await opened(where);
        at.client.layout.returnFloat(FLOAT, 'main');
        await heldOpen(at);
        await at.server.deliver([0]);
        await settle();
        expect(at.closes).toEqual([null]);
        expect(placeOf(stored(at.server))).toBeNull();
    });
}

it('app: a float placed in a window again before the save is answered keeps the window', async () => {
    const at = await opened('app');
    at.client.layout.freeFloat(FLOAT);
    await heldOpen(at);
    at.client.layout.windowFloat(FLOAT, { x: 60, y: 60, w: 600, h: 400 });
    await heldOpen(at);
    await at.server.deliver([0]);
    await settle();
    expect(at.server.sent()).toHaveLength(2);
    expect(placeOf(stored(at.server))).toBe('window');
    expect(at.closes).toEqual([]);
});

it('app: a window the reader closes goes once its freed float is stored', async () => {
    const at = await opened('app');
    at.closedByReader();
    await heldOpen(at);
    await at.server.deliver([0]);
    await settle();
    expect(at.closes).toEqual(['free']);
});

it('app: a change made while a reloaded window waits for its workspace is stored first', async () => {
    const at = await opened('app', true);
    at.client.layout.freeFloat(FLOAT);
    await heldOpen(at, 0);
    at.client.layout.workspaceOpened(UNSAVED);
    await heldOpen(at);
    await at.server.deliver([0]);
    await settle();
    expect(at.closes).toEqual(['free']);
});

it('app: a change another page was ahead of is made again on its save, and stored first', async () => {
    const at = await opened('app');
    const other = at.server.page();
    openLayout(other.layout);
    at.client.layout.returnFloat(FLOAT, 'main');
    await heldOpen(at);
    other.layout.openPage('Other');
    await heldOpen(at, 2);
    await at.server.deliver([1, 0]);
    await settle();
    expect(at.server.sent()).toHaveLength(3);
    expect(stored(at.server).pages.map((page) => page.label)).toEqual(['main', 'Other']);
    expect(at.closes).toEqual([null]);
});

it('app: a save that does not reach the server is sent again, the window open until then', async () => {
    const at = await opened('app');
    at.client.layout.returnFloat(FLOAT, 'main');
    await heldOpen(at);
    // The page waits before it sends the save again, on the clock of the case from here.
    vi.useFakeTimers();
    const lost = at.server.refuse('');
    await vi.advanceTimersToNextTimerAsync();
    await lost;
    expect(at.server.sent()).toHaveLength(1);
    expect(at.closes).toEqual([]);
    await vi.runOnlyPendingTimersAsync();
    vi.useRealTimers();
    await heldOpen(at, 2);
    await at.server.deliver([0]);
    await settle();
    expect(at.closes).toEqual([null]);
});

it('app: a save the server refuses keeps the window, which draws the stored float', async () => {
    const at = await opened('app');
    at.client.layout.returnFloat(FLOAT, 'main');
    await heldOpen(at);
    await at.server.refuse(REFUSED);
    await settle();
    expect(at.closes).toEqual([]);
    expect(placeOf({ floats: at.client.layout.floats() })).toBe('window');
    expect(drawsFloat()).toBe(true);
    const held = at.server.file('layouts')[UNSAVED] as { envelope: unknown };
    expect(JSON.parse(at.client.pageState.envelope(UNSAVED) ?? '')).toEqual(held.envelope);
    expect(at.client.notices.list().some((one) => one.message.includes(REFUSED))).toBe(true);
    at.client.layout.freeFloat(FLOAT);
    await heldOpen(at, 2);
    await at.server.deliver([0]);
    await settle();
    expect(at.closes).toEqual(['free']);
});
