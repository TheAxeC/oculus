<script lang="ts">
    // Layer 3, shared view. One Lit Watch paper as the record card
    // (views/shared/card/record/RecordCard.svelte): its metadata, its note, and the strip of the
    // projects it names at the foot. Lit Watch draws it (views/feeds/radar/Radar.svelte and
    // Bucket.svelte), where the title and the strip's Page open the paper's page, and so does that
    // page (views/boards/entry/Entry.svelte), handing it `page`, where the title is words and the
    // paper's subtasks and follow-ups are listed. It receives the feed entry and project map and
    // keeps only the Add box of a project spun from the paper locally.
    //
    // The strip holds Dismiss, Restore once dismissed, and Page, or Edit on the page. The menu has
    // Page, Edit, which opens the editor beside the card (entry-actions.ts `editorRows`), the paper
    // and the projects the strip groups under none in its Open run, the Add run (entry-actions.ts
    // `feedDated`), the Status submenu with Dismiss or Restore, which set the entry's `dismissed`,
    // then Idea, which opens the Add of the projects collection (`collectionAsk` of
    // views/shared/forms/entry/entry-add.ts) with the paper's id, title and spark, Save to
    // Literature, which writes the paper to the Literature collection (literature-save.svelte.ts),
    // and Delete, which asks first and removes the entry. The actions that write the paper are
    // disabled, the words saying why as their title, while the radar file has unsaved text in a
    // source tab or the paper's title addresses no write. A paper with no key has no page, so its
    // title is words and it offers no Page. On the page of a paper of a file with no schema, which
    // `held.schema` tells, the card writes nothing: the menu holds the paper and the projects
    // alone, and in Lit Watch it keeps every action.
    //
    // The source line (authors, venue, year) is one line, cut with an ellipsis where the card ends,
    // and its whole text is the line's tooltip; on the paper's page it is drawn whole. A web
    // address in it is a link (ui/display/text/LinkedText.svelte); the note and the threat are
    // their Markdown (views/shared/card/text/FieldMarkdown.svelte), which links its addresses
    // itself, and the threat stands in a column of its own beside its label.

    import Tag from '$lib/ui/controls/Tag.svelte';
    import LinkedText from '$lib/ui/display/text/LinkedText.svelte';
    import Glyph from '$lib/ui/display/Glyph.svelte';
    import FieldMarkdown from '$lib/views/shared/card/text/FieldMarkdown.svelte';
    import AddAsk from '$lib/views/shared/forms/entry/AddAsk.svelte';
    import { collectionAsk, type Ask } from '$lib/views/shared/forms/entry/entry-add';
    import { projectHolders, projectsKeyOf } from '$lib/state/shared/page/hub-lists';
    import {
        keylessFeedEntry,
        pageFault,
        pageFile
    } from '$lib/views/shared/forms/entry/edit/page-file';
    import { blockedBy } from '$lib/views/shared/forms/entry-file';
    import { editorRows, feedDated } from '$lib/views/shared/forms/entry/entry-actions';
    import RecordCard from '$lib/views/shared/card/record/RecordCard.svelte';
    import {
        pageAction,
        statusAction,
        type RecordAction
    } from '$lib/views/shared/card/record/record-menu';
    import { inlineMarkdown, useHtmlMemo } from '$lib/ui/html/html';
    import { createCardMath } from '$lib/views/shared/latex/card-math.svelte';
    import {
        crossLinksOf,
        ideaSeed,
        isCandidate,
        isNew,
        relevanceTone,
        sparks,
        type Project,
        type RadarEntry
    } from '$lib/state/feeds/radar';
    import { groupProjects, stripNames } from '$lib/state/boards/structure/cross-links';
    import { posting } from './posting';
    import { createLiteratureSave } from './literature-save.svelte';
    import { radarPaper } from '$lib/state/feeds/literature/saved';
    import { textOrNumber } from '$lib/data/shapes/shapes';
    import { entryPageState } from '$lib/state/forms/page-entry';
    import { feedEntryId, feedRoot } from '$lib/state/shared/page/idents';
    import { findingAbout } from '$lib/state/system/findings/owner';
    import { t } from '$lib/state/shared/words/text';
    import { useState } from '$lib/state/client/use';
    import { recordState } from '$lib/state/shared/page/records';
    import { vocabOf } from '$lib/state/shared/words/tones';

    const client = useState();
    const {
        layout: { openView },
        pages: { pageOf },
        selectors: { configMap },
        source: { unsavedFile },
        writes: { writeFeedField }
    } = client;

    type Props = {
        entry: RadarEntry;
        id: string;
        cursor: boolean;
        lastRun: unknown;
        projects: Record<string, Project>;
        dismissed?: boolean;
        /** On the paper's own page: the title as words, the source whole, the lines listed. */
        page?: boolean;
        onsaid: (words: string) => void;
    };

    let {
        entry,
        id,
        cursor,
        lastRun,
        projects,
        dismissed = false,
        page: onPage = false,
        onsaid
    }: Props = $props();

    /** How this component's Markdown fields draw their formulas, once KaTeX is in. */
    const cardMath = createCardMath();
    const htmlMemo = useHtmlMemo();
    /** The Add box of a project spun from the paper while it is open. */
    let asking = $state<Ask | null>(null);

    /** True while the question before a delete is open. */
    let deleting = $state(false);

    const held = $derived(pageOf('radar', id));
    /** The paper's internal id, which its writes name it by. */
    const record = $derived(feedEntryId(entry));
    /** The file and the fault of a paper with no key, which has no page to read them from. */
    const keyless = $derived(
        record === '' ? keylessFeedEntry(client, 'radar', feedRoot(entry)) : null
    );
    const file = $derived(held === null ? (keyless?.file ?? null) : pageFile(client, held));
    const fault = $derived(held === null ? keyless?.fault : pageFault(client, held));
    /** Why writes are disabled: unsaved text of the radar file, or a title no write addresses. */
    const blocked = $derived(
        blockedBy(file, file !== null && unsavedFile(file.root, file.path), fault)
    );

    /** One field of the paper as its words. */
    const word = (field: string): string => textOrNumber(entry[field]);
    const identity = $derived(word('title'));
    const title = $derived(identity || t('radar.untitled'));
    const relevance = $derived(word('relevance'));
    /** The hue of the relevance, by its word of `radar_relevance` in the paper's hub's words. */
    const relevanceHue = $derived(relevanceTone(relevance, vocabOf(feedRoot(entry))));
    const motif = $derived(word('motif'));
    const note = $derived(word('why') || word('idea_spark'));
    const threat = $derived(word('threatens'));
    const found = $derived(word('found'));
    const links = $derived(crossLinksOf(entry, projects, client.entities.reads));
    /** The groups of the strip at the foot, which the record card draws. */
    const linkGroups = $derived(
        groupProjects(
            links,
            configMap(),
            stripNames(client.entities.portfolio(), client.entities.reads),
            vocabOf,
            false,
            client.entities.reads
        )
    );
    /** The ids of the projects the strip at the foot groups, which the menu need not list. */
    const grouped = $derived(
        new Set(linkGroups.flatMap((group) => group.members.map((member) => member.id)))
    );
    const candidate = $derived(isCandidate(entry));
    /** Whether the paper offers the Idea form, by its bucket's `spark` flag or its `maps_to`. */
    const canSpin = $derived(sparks(entry, vocabOf(feedRoot(entry))));
    const sub = $derived(
        [word('authors'), word('venue'), word('year')].filter(Boolean).join(t('venues.sep'))
    );

    const literature = createLiteratureSave(client, () => ({
        ids: { title: identity },
        paper: radarPaper(entry),
        source: 'lit-watch'
    }));

    /** The paper's lines and deadline, which the card's Add run writes; none with no schema. */
    const dated = $derived(feedDated(client, 'radar', entry, blocked, onPage));

    /** An action's own words, or the words saying why it is disabled. */
    function why(own: string): string {
        return blocked === '' ? own : blocked;
    }

    /** The paper's page, opened from its title and Page; none on that page, none with no key. */
    const onpage = $derived(
        record === '' || onPage
            ? undefined
            : () => openView('entry', entryPageState('radar', id, title))
    );

    /** The paper's openers: Page, Edit, the paper, and each project the strip groups under none. */
    const openers = $derived.by((): RecordAction[] => {
        const rows: RecordAction[] = onpage === undefined ? [] : [pageAction(onpage)];
        rows.push(...editorRows(client, 'radar', id, title, file, fault, keyless?.schema));
        const paper = posting(word('url'));
        if (paper !== undefined) {
            rows.push({
                id: 'paper',
                label: t('radar.paper'),
                title: paper,
                glyph: 'link',
                run: 'open',
                onclick: () => {
                    window.open(paper, '_blank', 'noreferrer');
                }
            });
        }
        for (const project of links.filter((one) => !grouped.has(one.id))) {
            rows.push({
                id: `project:${project.id}`,
                label: project.title,
                glyph: 'goto',
                run: 'open',
                onclick: () => {
                    openView('project', recordState(project.id, project.title));
                }
            });
        }
        return rows;
    });

    /**
     * The card's actions: the openers, then, for a paper with a title, Dismiss or Restore, Idea,
     * Save to Literature and Delete.
     */
    const actions = $derived.by((): RecordAction[] => {
        if (identity === '' || (onPage && held?.schema === undefined)) return openers;
        const status: RecordAction = dismissed
            ? {
                  id: 'restore',
                  label: t('radar.restore'),
                  title: why(t('radar.restore_tip')),
                  glyph: 'refresh',
                  disabled: blocked !== '',
                  onclick: () => mark(null)
              }
            : {
                  id: 'dismiss',
                  label: t('radar.dismiss'),
                  title: why(t('radar.dismiss_tip')),
                  glyph: 'dismiss',
                  disabled: blocked !== '',
                  onclick: () => mark(true)
              };
        const idea: RecordAction[] =
            !dismissed && canSpin
                ? [
                      {
                          id: 'idea',
                          label: t('radar.idea'),
                          title: t('radar.idea_tip'),
                          glyph: 'spark',
                          active: asking !== null,
                          onclick: () => {
                              asking = ideaAsk();
                          }
                      }
                  ]
                : [];
        return [
            ...openers,
            ...statusAction([status], blocked === '' ? undefined : blocked),
            ...idea,
            literature.saveAction(onsaid),
            {
                id: 'delete',
                label: t('entry_form.delete'),
                title: why(t('radar.delete_tip')),
                glyph: t('entry_form.delete_glyph'),
                disabled: blocked !== '',
                onclick: () => {
                    deleting = true;
                }
            }
        ];
    });

    async function mark(value: boolean | null): Promise<void> {
        if (record === '') return;
        const answer = await writeFeedField('radar', record, 'dismissed', value);
        onsaid(
            answer.ok
                ? t('editor.saved', answer.changed.join(', '))
                : t('editor.failed', answer.error ?? '')
        );
    }

    async function created(): Promise<void> {
        await mark(true);
    }

    /**
     * The Add of a project spun from the paper, over every hub: its id typed from the paper's motif
     * or title, and the paper's title and spark written as the project's title and words.
     */
    function ideaAsk(): Ask {
        const seed = ideaSeed(entry);
        const hubs = client.fs
            .roots()
            .filter((one) => one.hub === true)
            .map((one) => one.key);
        const vocabs = client.selectors.hubVocabs();
        const key = projectsKeyOf(vocabs, client.fs.primary() ?? '');
        return collectionAsk(client, key, undefined, t('board.new_project_ask'), {
            held: projectHolders(vocabs, hubs, (hub) => client.selectors.projectSchema(hub)),
            message: t('board.new_project_ask'),
            board: { roles: null },
            typed: { id: seed.id },
            given: {
                ...(identity === '' ? {} : { title: identity }),
                ...(seed.eli5 === '' ? {} : { eli5: seed.eli5 })
            },
            oncreated: created
        });
    }
</script>

{#snippet meta()}
    {#if isNew(entry, lastRun)}
        <Tag label={t('radar.new')} tone="violet" titled />
    {/if}
    {#if relevance !== ''}
        <Tag label={relevance} tone={relevanceHue} titled />
    {/if}
    {#if found !== ''}
        <span class="date">{found}</span>
    {/if}
{/snippet}

{#snippet text()}
    {#if sub !== ''}
        <p class="sub" class:whole={onPage} title={sub}>
            <LinkedText text={sub} />
        </p>
    {/if}
    {#if motif !== ''}
        <div class="row">
            <Tag label={motif} titled />
        </div>
    {/if}
    {#if note !== ''}
        <div class="note">
            <FieldMarkdown text={note} />
        </div>
    {/if}
    {#if threat !== ''}
        <div class="threat">
            <Glyph name="warn" />
            <span class="threat-label">{t('radar.threatens')}</span>
            <div class="threat-words">
                <FieldMarkdown text={threat} />
            </div>
        </div>
    {/if}
    {#if posting(word('url')) !== undefined}
        <p class="paper">
            <!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- the address is data, an external link or the api/file endpoint, rather than a route id resolve() takes -->
            <a href={posting(word('url'))} target="_blank" rel="noreferrer">
                <Glyph name="link" />
                {t('radar.paper')}
            </a>
        </p>
    {/if}
{/snippet}

{#snippet foot()}
    {#if candidate}
        <div class="row">
            <Tag label={t('radar.new_idea_candidate')} glyph="spark" titled />
        </div>
    {/if}
{/snippet}

<RecordCard
    {id}
    {cursor}
    {title}
    titleHtml={inlineMarkdown(title, cardMath(title), htmlMemo)}
    ontitle={onpage}
    tone={relevanceHue}
    record={{ root: feedRoot(entry) }}
    findingsOf={findingAbout('radar', { id: record, root: feedRoot(entry) })}
    {actions}
    strip={[dismissed ? 'restore' : 'dismiss', onPage ? 'editor' : 'page']}
    {dated}
    {onsaid}
    {meta}
    {text}
    groups={linkGroups}
    {foot}
    deleting={deleting ? { collection: 'radar', id, onclose: () => (deleting = false) } : undefined}
/>

<AddAsk ask={asking} onclose={() => (asking = null)} />

<style>
    .sub,
    .note,
    .threat,
    .paper {
        margin: 4px 0 0;
        overflow-wrap: anywhere;
    }

    .sub {
        min-width: 0;
        overflow: hidden;
        color: var(--muted-txt, var(--muted));
        font-size: var(--fs-sm);
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .sub.whole {
        overflow: visible;
        white-space: normal;
    }

    .date {
        color: var(--muted-txt, var(--muted));
        font-size: var(--fs-sm);
    }

    .row,
    .threat {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: 6px;
    }

    /* The glyph and the label on the first line of the threat, whose words wrap in their own
       column. */
    .threat {
        flex-wrap: nowrap;
        align-items: baseline;
        color: var(--c-red-txt);
    }

    .threat-label {
        flex: 0 0 auto;
    }

    .threat-words {
        flex: 1 1 0;
        min-width: 0;
    }

    .paper a {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        color: var(--accent-txt, var(--accent));
    }
</style>
