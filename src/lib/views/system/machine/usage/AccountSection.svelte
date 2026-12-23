<script lang="ts">
    // Layer 3, view partial of Usage.svelte and Account.svelte. The section of one account in the
    // Usage view: the explorer heading (ui/tree/TreeSection.svelte) with the account's name, after
    // a dot in `tone` where it has one, and under it the caller's rows. An account of the open
    // workspace is drawn in it with its figures (Account.svelte), and one the workspace does not
    // have with its remote folders alone (Usage.svelte). It folds by `account:<key>` under `folded`
    // of the pane's state (views/shared/card/pane-fold.ts).

    import type { Snippet } from 'svelte';
    import TreeSection from '$lib/ui/tree/TreeSection.svelte';
    import type { PaneFold } from '$lib/views/shared/card/pane-fold';

    type Props = {
        /** What tells the account apart from the view's others, which its section folds by. */
        key: string;
        /** The account's name. */
        label: string;
        fold: PaneFold;
        /** The colour name of the dot before the name, null for a heading with no dot. */
        tone?: string | null;
        /** The heading's controls, and whether they are drawn without the pointer over it. */
        actions?: Snippet<[number]>;
        showActions?: boolean;
        /** What the heading always draws at its right, handed the tabindex a control takes. */
        end?: Snippet<[number]>;
        children: Snippet;
    };

    let {
        key,
        label,
        fold,
        tone = null,
        actions,
        showActions = false,
        end,
        children
    }: Props = $props();
</script>

<section class="account" data-account={key} aria-label={label}>
    <TreeSection
        {label}
        id={`usage:${key}`}
        open={fold.open(`account:${key}`)}
        ontoggle={() => fold.toggle(`account:${key}`)}
        {showActions}
        {actions}
        {end}
        {children}
    >
        {#snippet words()}
            <span class="head-words">
                {#if tone !== null}
                    <span class="dot" style={`--tone: var(--c-${tone})`}></span>
                {/if}
                <span class="name">{label}</span>
            </span>
        {/snippet}
    </TreeSection>
</section>

<style>
    .account {
        display: flex;
        flex-direction: column;
        min-width: 0;
    }

    .head-words {
        display: flex;
        align-items: center;
        min-width: 0;
    }

    .dot {
        flex: none;
        width: 8px;
        height: 8px;
        margin-right: 6px;
        border-radius: var(--radius-pill);
        background: var(--tone);
    }

    .name {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
    }
</style>
