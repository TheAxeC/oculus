<script lang="ts">
    // Layer 4, test component. The entries of a Settings row (editors/Cards.svelte) in the scroll
    // box of a pane, as the Settings view draws them, with the client's stores and the page's
    // tooltip group around them. An edit is applied to the draft held here, and a query filters the
    // entries as the row's editor does.

    import { provideState } from '../../../../src/lib/state/client/use.ts';
    import type { ClientState } from '../../../../src/lib/state/client/context.ts';
    import {
        applyEdit,
        type Draft
    } from '../../../../src/lib/state/system/config/editors/draft.ts';
    import type { FieldSpec } from '../../../../src/lib/state/system/config/editors/fields.ts';
    import type { Lists } from '../../../../src/lib/state/system/config/editors/sources.ts';
    import { searchDrawn } from '../../../../src/lib/state/system/config/view/matches.ts';
    import TooltipGroup from '../../../../src/lib/ui/menu/TooltipGroup.svelte';
    import { createTipIds, provideTipIds } from '../../../../src/lib/ui/menu/tip-ids.ts';
    import Cards from '../../../../src/lib/views/system/workbench/editors/Cards.svelte';

    type Props = {
        client: ClientState;
        /** The id of the tab the entries are drawn in. */
        instance: string;
        first: Draft;
        specs: Record<string, FieldSpec>;
        lists: Lists;
        query: string;
    };

    let { client, instance, first, specs, lists, query }: Props = $props();

    // svelte-ignore state_referenced_locally
    provideState(client);
    provideTipIds(createTipIds());

    // svelte-ignore state_referenced_locally
    let draft = $state.raw(first);
</script>

<TooltipGroup>
    <div data-pane data-pane-active={instance}>
        <div class="list" data-scroll>
            <Cards
                cards={draft.cards}
                fields={draft.fields}
                form={draft.form}
                {specs}
                {lists}
                {instance}
                base="f:k"
                row="f:k"
                title="Items"
                search={searchDrawn(draft.cards, query)}
                onedit={(edit) => (draft = applyEdit(draft, edit))}
            />
        </div>
    </div>
</TooltipGroup>
