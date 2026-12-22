<script lang="ts">
    // Layer 4, test component. A menu's list (src/lib/ui/menu/list/MenuList.svelte) open in
    // bits-ui's Dropdown Menu, as Menu.svelte draws it, for the long-list cases.

    import { DropdownMenu } from 'bits-ui';
    import type { MenuGroup, MenuItem } from '../../../src/lib/ui/menu/menu-items.ts';
    import MenuList from '../../../src/lib/ui/menu/list/MenuList.svelte';

    type Props = { items: MenuItem[]; groups?: MenuGroup[]; picked: string[] };

    let { items, groups, picked }: Props = $props();
    let open = $state(true);
</script>

<DropdownMenu.Root bind:open>
    <DropdownMenu.Trigger>
        {#snippet child({ props })}
            <span {...props}>Open</span>
        {/snippet}
    </DropdownMenu.Trigger>
    <DropdownMenu.Portal>
        <DropdownMenu.Content>
            {#snippet child({ wrapperProps, props })}
                <div {...wrapperProps}>
                    <MenuList
                        label="Long"
                        {items}
                        {groups}
                        onpick={(id: string) => picked.push(id)}
                        list={props}
                    />
                </div>
            {/snippet}
        </DropdownMenu.Content>
    </DropdownMenu.Portal>
</DropdownMenu.Root>
