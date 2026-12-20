<script lang="ts">
    // Layer 3, primitive. A dialog that asks for a line or two of text before a write: a stash's
    // message, a tag's name and message, the fields of a new entry. It stands on the modal ground
    // ui/frame/Modal.svelte draws and is modal as ui/controls/confirm/Confirm.svelte is: focus on
    // the first field, Enter answers yes, Escape cancels, Tab stays inside, and a press on the
    // ground behind it cancels. A field is a typed line (TextInput.svelte beside it), a box of
    // several typed lines (TextArea.svelte beside it, where Enter starts a new line), a pick of one
    // choice (choice/Select.svelte) or a multi-pick of several (choice/MultiSelect.svelte, drawn
    // with the request's `pickWords`, no free text taken), so the prompt holds only what has been
    // typed and picked until it answers, and nothing once it is gone. Whether the yes is on is
    // prompt.ts's `answered`: a field the request marks required keeps it off, and Enter answering
    // nothing, while it is unanswered: a typed line holding only spaces, a pick its empty choice,
    // a multi-pick no pick. A box to tick (Checkbox.svelte) shows and hides the fields asked only
    // while it is ticked, and a locked one is drawn as it stands and takes no press; a place is a
    // pick of a workspace folder before its typed path, and a line that follows another holds that
    // line's text after its prefix until it is typed itself. A box taller than the window keeps its
    // question and its buttons in sight and scrolls the fields between them.

    import Modal from '../frame/Modal.svelte';
    import Checkbox from './Checkbox.svelte';
    import MultiSelect from './choice/MultiSelect.svelte';
    import Select from './choice/Select.svelte';
    import TextArea from './TextArea.svelte';
    import TextInput from './TextInput.svelte';
    import { answered, followedText, shownField, type PromptRequest } from './prompt';

    /** How many lines a box of several lines opens at. */
    const LINES = 4;

    type Props = {
        request: PromptRequest;
        /** The cancelling control's words, already translated. */
        cancel: string;
        oncancel: () => void;
        /** Where the box stands (Modal.svelte): `sheet` for a prompt asked from the palette. */
        level?: 'dialog' | 'sheet';
    };

    let { request, cancel, oncancel, level = 'dialog' }: Props = $props();

    let box: HTMLDivElement | undefined = $state();
    // The fields begin with what the request holds, once; after that what is typed and picked is
    // the prompt's.
    // svelte-ignore state_referenced_locally
    let values = $state(request.fields.map((field) => field.value));
    // svelte-ignore state_referenced_locally
    let picks = $state(request.fields.map((field) => [...(field.picked ?? [])]));
    // svelte-ignore state_referenced_locally
    let roots = $state(request.fields.map((field) => field.root ?? ''));
    /** The fields whose own text has been typed, which then follow no other field. */
    let typed = $state<boolean[]>([]);

    /** The text of each field: a following field's, while not typed, is the one it follows. */
    const texts = $derived(
        request.fields.map((field, at) =>
            field.follows !== undefined && !typed[at] ? followedText(field, values) : values[at]
        )
    );

    /** Whether the fields hold what the yes needs. */
    const ready = $derived(answered(request.fields, texts, picks));

    function type(at: number, next: string): void {
        values[at] = next;
        typed[at] = true;
    }

    function submitted(event: SubmitEvent): void {
        event.preventDefault();
        if (!ready) return;
        request.act(
            [...texts],
            picks.map((one) => [...one]),
            [...roots]
        );
    }
</script>

<Modal {level} onclose={oncancel} onopen={() => box?.querySelector('input')?.focus()}>
    {#snippet children(props)}
        <div {...props} class="box" aria-label={request.message} bind:this={box}>
            <form class="form" onsubmit={submitted}>
                <p class="message">{request.message}</p>
                {#if (request.detail ?? '') !== ''}
                    <p class="detail">{request.detail}</p>
                {/if}
                <div class="fields">
                    {#each request.fields as field, at (at)}
                        {#if !shownField(field, texts)}
                            <!-- Asked only while the box it hangs on is ticked. -->
                        {:else if field.check === true}
                            <Checkbox
                                checked={texts[at] === 'true'}
                                label={field.label}
                                disabled={field.locked === true}
                                onchange={(next: boolean) => (values[at] = next ? 'true' : '')}
                            />
                        {:else if field.roots !== undefined}
                            <div class="field">
                                <span class="name">{field.label}</span>
                                <span class="place">
                                    <Select
                                        value={roots[at]}
                                        label={field.label}
                                        choices={field.roots}
                                        onchange={(next: string) => (roots[at] = next)}
                                    />
                                    <TextInput
                                        value={texts[at]}
                                        label={field.label}
                                        placeholder={field.placeholder}
                                        oninput={(next: string) => type(at, next)}
                                    />
                                </span>
                            </div>
                        {:else if field.picked !== undefined && field.choices !== undefined && request.pickWords !== undefined}
                            {@const words = request.pickWords}
                            <div class="field">
                                <span class="name">{field.label}</span>
                                <MultiSelect
                                    values={picks[at]}
                                    label={field.label}
                                    choices={field.choices}
                                    onchange={(next: string[]) => (picks[at] = next)}
                                    search={words.search}
                                    remove={words.remove}
                                    removeGlyph={words.removeGlyph}
                                    none={words.none}
                                    more={words.more}
                                />
                            </div>
                        {:else}
                            <label class="field">
                                <span class="name">{field.label}</span>
                                {#if field.choices !== undefined}
                                    <Select
                                        value={values[at]}
                                        label={field.label}
                                        empty={field.empty}
                                        choices={field.choices}
                                        onchange={(next: string) => (values[at] = next)}
                                    />
                                {:else if field.lines === true}
                                    <TextArea
                                        value={values[at]}
                                        label={field.label}
                                        placeholder={field.placeholder}
                                        size="sm"
                                        rows={LINES}
                                        oninput={(next: string) => (values[at] = next)}
                                    />
                                {:else}
                                    <TextInput
                                        value={texts[at]}
                                        label={field.label}
                                        placeholder={field.placeholder}
                                        oninput={(next: string) => type(at, next)}
                                    />
                                {/if}
                            </label>
                        {/if}
                    {/each}
                </div>
                <div class="row">
                    <button type="button" class="cancel" onclick={oncancel}>{cancel}</button>
                    <button type="submit" class="yes" disabled={!ready}>
                        {request.verb}
                    </button>
                </div>
            </form>
        </div>
    {/snippet}
</Modal>

<style>
    .form {
        display: contents;
    }

    .box {
        position: relative;
        width: min(30rem, 100%);
        max-height: 100%;
        display: flex;
        flex-direction: column;
        gap: 8px;
        margin: 0;
        padding: 14px 16px;
        border: 1px solid var(--line);
        border-radius: var(--radius-sm);
        background: var(--panel);
        color: var(--ink-txt, var(--ink));
        box-shadow: var(--shadow);
    }

    :global(body.wall) .box {
        background: color-mix(in srgb, var(--panel) var(--wall-popover), transparent);
        backdrop-filter: blur(var(--wall-blur));
    }

    .message {
        margin: 0;
        font-size: var(--fs-md);
    }

    /* The fields scroll inside a box the window cannot hold, so the question above them and the
       buttons below stay in sight. */
    .fields {
        display: flex;
        flex-direction: column;
        gap: 8px;
        min-height: 0;
        overflow-y: auto;
    }

    .detail,
    .name {
        margin: 0;
        color: var(--muted-txt, var(--muted));
        font-size: var(--fs-xs);
    }

    .field {
        display: flex;
        flex-direction: column;
        gap: 2px;
    }

    .place {
        display: flex;
        gap: 4px;
        min-width: 0;
    }

    .row {
        display: flex;
        justify-content: flex-end;
        gap: 8px;
        margin-top: 4px;
    }

    .row button {
        padding: 4px 8px;
        border: 1px solid var(--line);
        border-radius: var(--input-radius);
        line-height: calc(var(--button-line) * var(--text-scale, 1));
        background: var(--chip);
        color: var(--ink-txt, var(--ink));
        font: inherit;
        font-size: var(--fs-sm);
        cursor: pointer;
    }

    .row .yes {
        border-color: var(--accent);
        color: var(--accent-txt, var(--accent));
    }

    .row .yes:disabled {
        border-color: var(--line);
        color: var(--muted-txt, var(--muted));
        cursor: default;
    }

    .row button:focus-visible {
        outline: 1px solid var(--accent);
        outline-offset: -1px;
    }
</style>
