// Layer 2, client state. What the socket delivered, by channel, with the memo of reads out of it
// (`reads`, below): the joins are state/client/selectors.svelte.ts's and read this. One message is
// held per channel, the latest, which is the same rule the server sends by.
//
// A message whose version is below the one held is dropped. Versions arrive in order on one
// connection, but a reconnect subscribes again and the server sends the current message of every
// channel, so the page can be handed a message it already has; the check makes that harmless. A
// reconnect may also reach a restarted server, whose hub numbers every channel from the start
// again, so after a reconnect the first message of each channel is taken whatever its version: it
// is that server's current message.
//
// The messages belong to one client rather than to the module: createEntities() is called once by
// state/client/context.ts, so two pages, or two test cases, share nothing. The same holds for
// `reads`, the answers the cards share over the payload objects held here
// (state/shared/stores/read-memo.ts): a payload replaced by a new message is let go with them.
//
// A store that acts on a change of a channel, rather than drawing what it holds, registers to hear
// every message this keeps, after it is kept: the notifications posted for a session that starts
// waiting, a job that leaves the queue and an update that lands are told apart from the message
// before on the same channel, so they are heard here once per message and not once per redraw.

import type { Message } from '../../data/model/index.ts';
import { readAs } from '../../data/shapes/shapes.ts';
import { createReadMemo } from '../shared/stores/read-memo.ts';
import type { EntitiesStore, Payloads } from '../shared/stores/shapes.ts';
import { payloadShapes } from './shapes/payloads.ts';

export type { EntitiesStore };

export function createEntities(): EntitiesStore {
    const messages: Record<string, Message | undefined> = $state({});

    /** What registered to hear every message kept. */
    const listeners: ((message: Message) => void)[] = [];

    /** The channels whose next message is taken whatever its version, after a reconnect. */
    let fresh = new Set<string>();

    /** Store a message unless the channel already holds a newer one, and tell every listener. */
    function receive(message: Message): void {
        const held = messages[message.channel];
        const first = fresh.delete(message.channel);
        if (!first && held !== undefined && message.version < held.version) return;
        messages[message.channel] = message;
        for (const listener of listeners) listener(message);
    }

    function afterReceive(listener: (message: Message) => void): void {
        listeners.push(listener);
    }

    /** The current message of a channel, or null when none has arrived. */
    function message(channel: string): Message | null {
        return messages[channel] ?? null;
    }

    /** The payload a message carries, typed by `channel`, or null when it does not read as one. */
    function payloadOf<K extends keyof Payloads>(held: Message, channel: K): Payloads[K] | null {
        return held.channel === channel ? readAs(payloadShapes[channel], held.payload) : null;
    }

    /**
     * The payload of one channel, or null before its first message. A message reaches `receive`
     * from two places, and both hand it a payload the channel's schema accepted: the socket checks
     * each frame (`handle` in state/client/socket.svelte.ts) and `seedConfig` checks the page's own
     * configuration, so the channel's declared type is applied here without reading the payload
     * again on every read.
     */
    function payload<K extends keyof Payloads>(channel: K): Payloads[K] | null {
        const held = messages[channel]?.payload;
        return held === undefined ? null : (held as Payloads[K]);
    }

    function reconnected(): void {
        fresh = new Set(Object.keys(messages));
    }

    return {
        reads: createReadMemo(),
        receive,
        reconnected,
        afterReceive,
        message,
        payloadOf,
        /** The portfolio snapshot, or null before the first one arrives. */
        portfolio: () => payload('portfolio'),
        /** The config payload: the merged map, the flat catalog and the config findings. */
        config: () => payload('config'),
        /** Every session record and the workspace tree they group into, or null before the scan. */
        sessions: () => payload('sessions'),
        /** All four feed states, or null before the starting `feeds` message arrives. */
        feeds: () => payload('feeds'),
        /** The git state of every workspace the sessions payload names, keyed by root. */
        git: () => payload('git'),
        /** The git state of every deposit mirror, keyed by its folder; no workspace root is one. */
        mirrors: () => payload('mirrors'),
        /** The latest Live HPC state, or null before the server's starting message. */
        hpc: () => payload('hpc'),
        /** The Recover runs and the login node's sessions, or null before the first push. */
        recover: () => payload('recover'),
        /** The latest read of the Processes view, or null before the first one. */
        processes: () => payload('processes'),
        /** The latest read of the schedules file, or null before the first one. */
        schedule: () => payload('schedule'),
        /** The latest calendar payload, or null before the server's first message. */
        calendar: () => payload('calendar'),
        /**
         * The latest inbox plate and its triage notes, or null before the server's first message.
         */
        inbox: () => payload('inbox'),
        /** The Claude and Codex subscription windows and seven-day token totals. */
        usage: () => payload('usage'),
        /**
         * What the audit scan found and what the reader has parked, or null before the first scan.
         */
        audit: () => payload('audit'),
        /** What the deposit checks last found by project id, or null before the first push. */
        deposits: () => payload('deposits'),
        /** The apps found in the machine's folder and the roots, or null before the first push. */
        apps: () => payload('apps'),
        /** The host of every app that names one, or null before the first push. */
        appHosts: () => payload('app-hosts'),
        /**
         * What the running hosts registered in the shell and ask the reader, or null before a push.
         */
        appShell: () => payload('app-shell'),
        /** What the running hosts registered with the tools, or null before a push. */
        appTools: () => payload('app-tools'),
        /** The debug session's state, or null before the server's first message. */
        debug: () => payload('debug')
    };
}
