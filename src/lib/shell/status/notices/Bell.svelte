<script lang="ts">
    // Layer 3, shell. The notifications: the centre the bell opens above the status bar's right
    // end, and the toasts that show there while the centre is closed, as VS Code draws them. The
    // bell itself is an item of the bar (shell/status/entries/bar-entries.svelte.ts), drawn in its
    // own place or as a row of its group's menu, and opens the centre through `open`. What there
    // is to show is state/workbench/navigation/notices.svelte.ts's; whether Do Not Disturb is on
    // is the ui store's, saved with the appearance.
    //
    // Opening the centre is seeing what it lists: every notification is marked read and every
    // toast put away, since the centre lists them all, and a notification posted while it is open
    // is seen as it lands. Closing it hands the keyboard back through `onclose`, to the bell or to
    // the group item the bell is drawn in. The toasts are shown whether or not the bell is drawn.

    import { untrack } from 'svelte';
    import NoticeCentre from './NoticeCentre.svelte';
    import Toast from './Toast.svelte';
    import { Portal } from 'bits-ui';
    import { useState } from '$lib/state/client/use';

    const {
        notices: { markRead, settleAll, toasts, unread }
    } = useState();

    type Props = {
        /** Whether the centre is open. */
        open?: boolean;
        /** The centre closed from within: the keyboard goes back to what opened it. */
        onclose?: () => void;
    };

    let { open = $bindable(false), onclose = () => undefined }: Props = $props();

    const count = $derived(unread());
    const showing = $derived(open ? [] : toasts());

    /** The centre lists everything, so what it shows is seen and no toast stands beside it. */
    function seen(): void {
        markRead();
        settleAll();
    }

    // Opening the centre sees what it lists.
    $effect(() => {
        if (open) untrack(seen);
    });

    // A notification posted while the centre is open is seen as it lands in the list.
    $effect(() => {
        if (open && count > 0) untrack(seen);
    });

    function close(): void {
        open = false;
        onclose();
    }
</script>

{#if open}
    <NoticeCentre onclose={close} />
{/if}
{#if showing.length > 0}
    <!-- On the body, through bits-ui's Portal: over a wallpaper the bar filters what it holds, and
         the toasts drawn inside it would be laid out in the bar's own box. -->
    <Portal>
        <div class="toasts">
            {#each showing as notice (notice.id)}
                <Toast {notice} />
            {/each}
        </div>
    </Portal>
{/if}

<style>
    /* Over the status bar's right end, newest at the foot as VS Code stacks them, above the panes
       and under a dialog. */
    .toasts {
        position: fixed;
        right: 8px;
        bottom: calc(var(--status-height) + 8px);
        z-index: 55;
        display: flex;
        flex-direction: column-reverse;
        gap: 6px;
        width: min(450px, calc(100vw - 16px));
    }
</style>
