<script lang="ts">
    // Layer 3, shared view partial of Graph.svelte beside it. What the picks of a commit's menu do
    // once chosen, for the picks the commit row does not answer itself: the question of Checkout
    // (Detached), Cherry Pick and Delete Branch, the prompt of Create Branch and Create Tag, which
    // asks for the name, and for a tag its message, the new ref starting at the commit, and the
    // compare items, which open a diff pane: Compare with Remote against the checked-out branch's
    // upstream, Compare with Merge Base against the base the first page of the history carries, and
    // Compare with... against any ref chosen in a quick pick over the refs git lists. The Graph
    // hands each pick to `picked`.

    import Prompt from '$lib/ui/forms/Prompt.svelte';
    import type { PromptRequest } from '$lib/ui/forms/prompt';
    import QuickPick from '$lib/ui/forms/choice/QuickPick.svelte';
    import type { Choice } from '$lib/ui/forms/choice/quick-pick';
    import { readJson } from '$lib/data/shapes/shapes';
    import { refNamesOf } from '$lib/state/sources/repositories/answers';
    import { refsUrl } from '$lib/state/sources/repositories/repositories';
    import type { RepositoriesStore } from '$lib/state/sources/repositories/repositories.svelte';
    import { t } from '$lib/state/shared/words/text';
    import { askBranchDelete, type GraphPick } from './graph-menu';

    type Props = {
        root: string;
        /** The branch checked out, or `HEAD` on a detached HEAD, which Cherry Pick names. */
        onto: string;
        /** The refs the compare items name: the upstream and the merge base. */
        compare: { upstream: string; base: string };
        /** Ask a question, then run what it is about on a yes. */
        ask: (message: string, detail: string, act: () => void, confirm?: string) => void;
        repositories: RepositoriesStore;
        /** Handed the sentence of a read of the refs that failed. */
        onfailure: (failure: string) => void;
    };

    let { root, onto, compare, ask, repositories, onfailure }: Props = $props();

    /** The prompt of Create Branch or Create Tag while one is open. */
    let prompting: PromptRequest | null = $state(null);
    /** The refs and the commit of Compare with... while its quick pick is open. */
    let comparing: { hash: string; choices: Choice[] } | null = $state(null);

    /** Answer the pick `pick` of the menu of the commit `hash`. */
    export function picked(pick: GraphPick, hash: string): void {
        if (pick.kind === 'create-branch' || pick.kind === 'create-tag') {
            prompting = namePrompt(pick, hash, { root, repositories }, () => {
                prompting = null;
            });
        } else if (pick.kind === 'compare-remote')
            repositories.openCompare(root, compare.upstream, hash);
        else if (pick.kind === 'compare-base') repositories.openCompare(root, compare.base, hash);
        else if (pick.kind === 'compare-with') void compareWith(hash);
        else askPick(pick, hash, { root, onto, ask, repositories });
    }

    /** Open the refs git lists in a quick pick, to compare the commit with the one chosen. */
    async function compareWith(hash: string): Promise<void> {
        const choices = await refChoices(root);
        if (choices === null) onfailure(t('repositories.refs_failed'));
        else comparing = { hash, choices };
    }

    /** The writes a pick sends. */
    type PickWrites = Pick<
        RepositoriesStore,
        | 'checkoutDetached'
        | 'cherryPick'
        | 'deleteBranch'
        | 'deleteBranchAnyway'
        | 'createTag'
        | 'createBranch'
    >;

    /** What a pick is answered with: the repository, the question and the writes. */
    type PickDeps = {
        root: string;
        /** The branch checked out, or `HEAD` on a detached HEAD, which Cherry Pick names. */
        onto: string;
        ask: (message: string, detail: string, act: () => void, confirm?: string) => void;
        repositories: PickWrites;
    };

    /** Ask the question of a pick that moves the checkout or the branch, then send the write. */
    function askPick(pick: GraphPick, hash: string, deps: PickDeps): void {
        const { root, ask, repositories } = deps;
        if (pick.kind === 'detach') {
            ask(
                t('repositories.detach_confirm', hash.slice(0, 7)),
                t('repositories.detach_detail'),
                () => {
                    void repositories.checkoutDetached(root, hash);
                }
            );
        } else if (pick.kind === 'detach-ref') {
            ask(
                t('repositories.detach_confirm', pick.name),
                t('repositories.detach_detail'),
                () => {
                    void repositories.checkoutDetached(root, pick.name);
                }
            );
        } else if (pick.kind === 'cherry-pick') {
            ask(
                t('repositories.cherry_pick_confirm', hash.slice(0, 7), deps.onto),
                t('repositories.cherry_pick_detail'),
                () => {
                    void repositories.cherryPick(root, hash);
                }
            );
        } else if (pick.kind === 'delete-branch') {
            askBranchDelete(
                pick.name,
                {
                    ask,
                    deleteBranch: (name: string) => repositories.deleteBranch(root, name),
                    deleteAnyway: (name: string) => void repositories.deleteBranchAnyway(root, name)
                },
                t
            );
        }
    }

    /**
     * The prompt of Create Branch or Create Tag from a commit: the name, and a tag's message. The
     * new branch or tag starts at the commit picked. `closed` runs when the prompt is answered,
     * before the write is sent.
     */
    function namePrompt(
        pick: GraphPick,
        hash: string,
        deps: Pick<PickDeps, 'root' | 'repositories'>,
        closed: () => void
    ): PromptRequest {
        const { root, repositories } = deps;
        const tag = pick.kind === 'create-tag';
        const fields = [
            { label: tag ? t('repositories.tag_name') : t('repositories.branch_name'), value: '' },
            ...(tag ? [{ label: t('repositories.tag_message'), value: '' }] : [])
        ];
        return {
            message: tag ? t('repositories.menu_create_tag') : t('repositories.menu_create_branch'),
            fields,
            verb: tag ? t('repositories.tag_do') : t('repositories.branch_do'),
            act: (values) => {
                closed();
                const name = (values[0] ?? '').trim();
                if (name === '') return;
                if (tag) void repositories.createTag(root, name, values[1] ?? '', hash);
                else void repositories.createBranch(root, name, hash);
            }
        };
    }

    /** The refs git lists at `root`, as Compare with... offers them; null when the read failed. */
    async function refChoices(root: string): Promise<Choice[] | null> {
        try {
            const response = await fetch(refsUrl(root));
            const names = refNamesOf(response.ok, await readJson(response));
            return names === null ? null : names.map((name) => ({ id: name, label: name }));
        } catch {
            return null;
        }
    }
</script>

{#if prompting !== null}
    <Prompt
        request={prompting}
        cancel={t('ui.confirm_cancel')}
        oncancel={() => (prompting = null)}
    />
{/if}

{#if comparing !== null}
    <QuickPick
        title={t('repositories.compare_title')}
        placeholder={t('repositories.compare_placeholder')}
        choices={comparing.choices}
        onpick={(ref: string) => {
            const hash = comparing?.hash ?? '';
            comparing = null;
            repositories.openCompare(root, ref, hash);
        }}
        onclose={() => (comparing = null)}
    />
{/if}
