// Layer 1, data. A project's deck: the slides, groups and order a `present.yml` holds, and the deck
// as the deck route answers it. It is a concern module of its own beside the entities folder,
// reached through the index.ts facade alone, because a deck changes for deck reasons: a slide kind,
// a panel, a state word.

import type { Finding } from './entities/model-findings.ts';

/** The status chip of a slide: the class its colour comes from, and the word it wears. */
export type PresentTag = {
    class?: string;
    text?: string;
};

/** One chip of a slide's spec strip. */
export type PresentSpec = {
    label: string;
    value: string;
};

/** The plain-language callout of a slide: what the work is for, and what it does in plain words. */
export type PresentEli5 = {
    purpose?: string;
    plain?: string;
};

/**
 * One visual of a slide. `figure` is the file name as the slide wrote it and `src` the address the
 * file route answers it at, which is absent for a figure the deck's root does not hold;
 * `diagramHtml` is inline markup the sanitiser filters.
 */
export type PresentPanel = {
    figure?: string;
    src?: string;
    diagramHtml?: string;
    caption?: string;
    explain?: string;
    /** The named figure is not in the folder, so the view draws the gap and not a dead image. */
    missing?: boolean;
};

/**
 * The rich project slide, read from the front matter of a `kind: project` slide of a deck.
 * `equation` is LaTeX the page typesets; a value that names an image is a finding and is not kept
 * (data/sources/deck/project.ts). `body` is the Markdown under the front matter, which is what a
 * project slide with no rich key draws. `mechanism` and `headline` are what a summary row of
 * another deck reads from it.
 */
export type PresentSlide = {
    tag?: PresentTag;
    title?: string;
    sub?: string;
    hook?: string;
    eli5?: PresentEli5;
    equation?: string;
    specs: PresentSpec[];
    panels: PresentPanel[];
    method: string[];
    results: string[];
    body?: string;
    mechanism?: string;
    headline?: string;
};

/** The kinds a slide of a deck is, from the `kind:` of its front matter or computed by the deck. */
export type SlideKind =
    | 'title'
    | 'section'
    | 'text'
    | 'image'
    | 'columns'
    | 'equation'
    | 'code'
    | 'closing'
    | 'project'
    | 'idea'
    | 'summary'
    | 'grid';

/** One numbered card of a section slide. */
export type DeckCard = {
    n: string;
    title: string;
    body: string;
};

/** One card of the idea grid and the one slide of an `idea` kind. */
export type DeckIdeaCard = {
    name: string;
    desc: string;
    /**
     * The internal id of the domain the project's `domain:` resolves to, as the merge resolves it,
     * which the card's colour and words are read from.
     */
    domain?: string;
    /** The project's stage, a word of `stages:`, drawn by its label: how far the idea is. */
    maturity?: string;
};

/** One row of a summary table. */
export type DeckSummaryRow = {
    /**
     * The internal id of the domain the project's `domain:` resolves to, as the merge resolves it;
     * the field is that domain's label.
     */
    domain?: string;
    project: string;
    mechanism: string;
    headline: string;
};

/**
 * Where a slide is written: the served root and the file under it, the slide's place in that file
 * counted from 0, and `entry`, the place in the shown deck's `order:` list of the entry that placed
 * it (a group's entry for a slide of a member deck), counted with the items the reader dropped as
 * malformed, as the `entry` of a DeckOrderEntry is. For a summary or a grid the file is the deck's
 * `present.yml` and `index` is its entry's place, the same as `entry`. `line` is the 1-based line
 * of the file the slide starts on: the entry's line in `present.yml` for a summary or a grid.
 */
type DeckSlideSource = {
    root: string;
    path: string;
    index: number;
    entry: number;
    line: number;
};

/** What every slide of a deck carries. */
type SlideBase = {
    /** The slide's key inside its deck, which a pane keeps to stay on the slide. */
    key: string;
    /** Plain words naming the slide in the overview grid. */
    title: string;
    notes?: string;
    /** Absent for a slide the deck does not read from a file. */
    source?: DeckSlideSource;
    /**
     * The key of the project whose deck's file holds the slide, or whose deck places the summary or
     * the grid; absent for a slide of a deck that is no project's. The strip at the slide's foot
     * draws that project's facts (`Deck.projects`).
     */
    project?: string;
};

/** The fields of a project's facts, in the order the strip at a slide's foot draws them. */
export const FACT_FIELDS = [
    'form',
    'stage',
    'chips',
    'domain',
    'pillars',
    'datasets',
    'lead',
    'supervisors',
    'collaborators',
    'year',
    'venue',
    'funding',
    'compute',
    'code',
    'reproduced',
    'tier'
] as const;

/** One field of a project's facts, which `{{project.<field>}}` names too. */
export type FactField = (typeof FACT_FIELDS)[number];

/**
 * One field of a project that holds a value: its words, in the order of the project's ids (the
 * merged snapshot orders the collaborators and supervisors by the project's team). The form, the
 * stage and the chips also carry their words of the vocabulary and the domain its id, which the
 * strip draws their hue by, and compute the kind of each resource, which its glyph is read by:
 * `keys` holds one entry per word, for those five fields alone.
 */
export type ProjectFact = { field: FactField; words: string[]; keys?: string[] };

/**
 * The address a slide's Markdown image is given when the deck's folder lacks the file, which the
 * view draws as the gap, with the file's name as the image's alt text.
 */
export const DECK_GAP = '#gap';

/**
 * One slide of a deck as the view draws it. Words are Markdown, with the group counts and the
 * `{{project.<field>}}` placeholders in them already replaced. A `legend` is the domains of the
 * group the slide names, each the internal id of the domain a member project's `domain:` resolves
 * to, as the merge resolves it.
 */
export type DeckSlide =
    | (SlideBase & {
          kind: 'title' | 'closing';
          kicker?: string;
          heading: string;
          lede: string;
          contact?: string;
          legend: string[];
      })
    | (SlideBase & {
          kind: 'section';
          heading: string;
          lede: string;
          cards: DeckCard[];
          foot: string;
          legend: string[];
      })
    | (SlideBase & { kind: 'text'; body: string })
    | (SlideBase & { kind: 'image'; heading: string; src: string; alt: string })
    | (SlideBase & { kind: 'columns'; heading: string; left: string; right: string })
    | (SlideBase & { kind: 'equation'; heading: string; equation: string; rest: string })
    | (SlideBase & { kind: 'code'; heading: string; code: string })
    | (SlideBase & {
          kind: 'project';
          slide: PresentSlide;
          /** The project's stage, a word of `stages:`, drawn as its chip. */
          stage?: string;
          /**
           * The internal id of the domain the project's `domain:` resolves to, as the merge
           * resolves it.
           */
          domain?: string;
      })
    | (SlideBase & { kind: 'idea'; card: DeckIdeaCard })
    | (SlideBase & { kind: 'summary'; heading: string; rows: DeckSummaryRow[]; foot: string })
    | (SlideBase & {
          kind: 'grid';
          heading: string;
          lede: string;
          cards: DeckIdeaCard[];
          foot: string;
          /** The stages the group's `find:` looks for, which the maturity legend explains. */
          legend: string[];
      });

/** One deck a group holds or could hold: its name, its words and where it is under its root. */
type DeckMember = {
    name: string;
    title: string;
    /** The deck's folder under the root it was found in. */
    path: string;
    /** Whether the group's `slides:` names it; a member that is not was found by discovery. */
    named: boolean;
    /** The key of the project whose deck it is, in its own hub's files; absent for any other. */
    projectId?: string;
    /**
     * Whether the read's filter keeps it, so its slides are drawn: true for every member of a
     * read with no filter and of a group of other decks, and for every candidate.
     */
    kept: boolean;
};

/** A deck two discovering groups both find and neither names, with the other groups. */
type DeckConflict = {
    name: string;
    path: string;
    others: string[];
};

/** One group of a deck, as the Present view's Overview draws and arranges it. */
export type DeckGroup = {
    name: string;
    /** The group's `slides:` as the file holds it, which a write names as its `base`. */
    slides: string[];
    /** Every member, the ones a filter leaves out included, each saying whether it is kept. */
    members: DeckMember[];
    /** Found by the group's `find:`, in no member's place. */
    candidates: DeckMember[];
    /** Names in `slides:` that match no deck. */
    missing: string[];
    conflicts: DeckConflict[];
    /** The slides the group's kept members hold, which `{{<group>.count}}` is. */
    count: number;
};

/**
 * One entry of a deck's `order:` as the Present view's Overview arranges it: its `token`, which a
 * write names it by, what it is (a slide file, a group's slides, a summary or a grid), the file or
 * group it names, and the words that show it (the title of a file's first slide, a summary's own
 * title).
 *
 * `entry` is the entry's place in the file's `order:` list, counted with the items the reader
 * dropped as malformed, which is the place a slide's `source.entry` gives, so the slides of an
 * entry are found by it rather than by the entry's place among the entries kept. `findings` are
 * the messages the reader raised at the entry in the deck's own `present.yml`.
 */
export type DeckOrderEntry = {
    token: string;
    kind: 'file' | 'group' | 'summary' | 'grid';
    name: string;
    title: string;
    entry: number;
    findings: string[];
};

/**
 * The keys of a deck's `present.yml` the Present view's Overview sets, each as the file holds it,
 * null for a key the file does not hold: `deck.title`, `defaults.tag_tones`, and each group's
 * `find` and `discover`. A write names one of them by its path and this value as its base.
 */
export type DeckKeys = {
    title: unknown;
    tagTones: unknown;
    groups: { name: string; find: unknown; discover: unknown }[];
};

/**
 * Why a deck draws nothing, or `ok` when it draws slides. `unnamed` is the portfolio deck of a hub
 * whose own `sources.yml` does not name `portfolio_deck`, when the engine's default folder is not
 * in that hub: the hub never asked for a deck, so its absence is no failure.
 */
export type DeckState = 'ok' | 'empty' | 'no_file' | 'unreadable' | 'missing' | 'unnamed';

/**
 * The shape of every slide, its width to its height. A slide has no size of its own: each surface
 * draws it at the largest box of this shape its room holds, and every size inside it is a fraction
 * of that box. The Present view, the print route and the desktop host's print and audience windows
 * all read it here.
 */
export const SLIDE_SHAPE = { width: 16, height: 9 } as const;

/** The height of a slide of the given width, in the width's unit. */
export function slideHeight(width: number): number {
    return (width * SLIDE_SHAPE.height) / SLIDE_SHAPE.width;
}

/** The width of the page a slide prints on, in points: 13.33 inches. */
const PAGE_WIDTH_PT = 960;

/** The page a slide prints on, in points, of the slide's shape: 960 by 540, 13.33 by 7.5 inches. */
export const SLIDE_PAGE_PT = { width: PAGE_WIDTH_PT, height: slideHeight(PAGE_WIDTH_PT) } as const;

/** CSS pixels to a point: 96 px and 72 pt to the inch. */
export const PX_PER_PT = 96 / 72;

/**
 * One deck as the deck route answers it: the slides in order, the groups with their members, and
 * what was wrong with the files. `tagTones` is a hue name per `tag.class`, the engine's defaults
 * under the deck's own.
 */
export type Deck = {
    root: string;
    /** The hub the deck is read under, whose words the stages of its slides are drawn in. */
    hub: string;
    /** The deck's folder under the root. */
    path: string;
    name: string;
    title: string;
    state: DeckState;
    slides: DeckSlide[];
    /** The entries of `order:` the reader knows, in the file's order. */
    order: DeckOrderEntry[];
    groups: DeckGroup[];
    tagTones: Record<string, string>;
    /** The keys the Overview sets, as the file holds them; null for a file that was not read. */
    keys: DeckKeys | null;
    /** The facts of each project a slide names (`project`), by the project's key. */
    projects: Record<string, ProjectFact[]>;
    findings: Finding[];
};
