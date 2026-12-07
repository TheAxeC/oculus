<script lang="ts">
    // Layer 3, primitive. A row of actions a menu gave a surface, as VS Code draws a title menu:
    // the actions of the bar are buttons with their icon, and every other action is a choice of the
    // More Actions list at the row's end, which is drawn only when it has a choice. An action with
    // no icon is a button of its words. What an action is and what pressing it does are the
    // caller's; the press is handed the event so a caller can read the Alt key.
    //
    // A pane's header holds icon actions only (ui/frame/Pane.svelte), so a view that draws a title
    // menu in its header asks for one part of the row at a time, split by the rule of
    // ui/frame/toolbar/header-actions.ts. `part: 'icons'` draws the buttons with an icon and the
    // More Actions list, and `part: 'words'` the buttons of words, each as children of the Toolbar
    // the caller puts them in, with no row and no name of their own: the header's Toolbar then
    // measures each control on its own and moves the ones without room into its popover, and the
    // words are drawn in the pane's bar as text buttons. While the pane's tab row draws the icons
    // in place of the header, the ones without room are items of the strip's one `...`, each with
    // its words and its picture, and the More Actions list is the view's own menu, whose choices
    // the strip lists there at every width (ui/frame/toolbar/fold.svelte.ts). With no `part`, the
    // whole row is drawn in a strip of its own under its name, the buttons of words drawn small
    // for a 22 px row, as a file bar, a hunk's bar and a source control row draw it.

    import Menu from '../menu/Menu.svelte';
    import type { MenuItem } from '../menu/menu-items';
    import ToolButton from '../controls/tool-button/ToolButton.svelte';
    import { wordActions, worded } from '../frame/toolbar/header-actions';
    import { t } from '$lib/state/shared/words/text';

    /**
     * One action: its words, its icon as a glyph name or a picture's address, and where it sits.
     */
    export type StripAction = {
        id: string;
        label: string;
        glyph?: string;
        picture?: string;
        /** A button of the bar, else a choice of the More Actions list. */
        bar: boolean;
        /** Draw a rule above the choice of the list, between two menu groups. */
        rule?: boolean;
        disabled?: boolean;
    };

    type Props = {
        actions: StripAction[];
        onpick: (id: string, event: MouseEvent) => void;
    } & (
        | {
              /** The row's accessible name. */
              label: string;
              part?: undefined;
          }
        | {
              /** The part of the row drawn into the caller's Toolbar, which carries the name. */
              part: 'icons' | 'words';
              label?: undefined;
          }
    );

    let { label, part, actions, onpick }: Props = $props();

    const buttons = $derived(actions.filter((one) => one.bar));
    const items = $derived<MenuItem[]>(
        actions
            .filter((one) => !one.bar)
            .map((one) => ({
                id: one.id,
                label: one.label,
                glyph: one.glyph,
                disabled: one.disabled,
                rule: one.rule
            }))
    );
</script>

{#snippet button(action: StripAction)}
    <ToolButton
        label={action.label}
        glyph={action.glyph}
        picture={action.picture}
        compact={!worded(action)}
        bare={!worded(action)}
        small={part === undefined && worded(action)}
        disabled={action.disabled}
        onclick={(event: MouseEvent) => onpick(action.id, event)}
    />
{/snippet}

{#snippet more()}
    {#if items.length > 0}
        <Menu
            label={t('ui.actions_more')}
            glyph={t('ui.pane_more_glyph')}
            compact
            bare
            placement="down"
            align="right"
            {items}
            onpick={(id: string, event: MouseEvent) => onpick(id, event)}
            own={part === 'icons'}
        />
    {/if}
{/snippet}

{#if part === 'icons'}
    {#each buttons.filter((one) => !worded(one)) as action (action.id)}
        <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
        {@render button(action)}
    {/each}
    <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
    {@render more()}
{:else if part === 'words'}
    {#each wordActions(actions) as action (action.id)}
        <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
        {@render button(action)}
    {/each}
{:else if buttons.length > 0 || items.length > 0}
    <div class="strip" role="toolbar" aria-label={label}>
        {#each buttons as action (action.id)}
            <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
            {@render button(action)}
        {/each}
        <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
        {@render more()}
    </div>
{/if}

<style>
    .strip {
        display: flex;
        align-items: center;
        gap: var(--tab-action-gap);
    }
</style>
