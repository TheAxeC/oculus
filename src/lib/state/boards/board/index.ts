// Layer 2, client state. The board facade owns the stable public import surface while sibling
// modules keep their implementation constants private to the folder.

export {
    AWAITING_VIEW,
    awaitingPreset,
    DEADLINE_SOON,
    boardIds,
    boardViews,
    boardsSource,
    NONE,
    SESSIONS_LIVE,
    SESSIONS_NONE,
    SESSIONS_RECENT,
    daysUntil,
    firstSentence,
    mapPreset,
    presetFor,
    RECORD_VIEW,
    recordPreset,
    shortWords,
    TAG_VIEW,
    tagPreset,
    venueText
} from './presets.ts';
export type {
    BoardColumn,
    BoardItem,
    LinkedItem,
    BoardMode,
    BoardPreset,
    BoardState,
    BoardStats,
    BoardTag,
    BoardView,
    BoardViews,
    BoardsSource,
    Facet,
    FacetValue,
    LabelMode,
    SessionsOf,
    VenueCount
} from './presets.ts';
export {
    absentDocs,
    boardItemFor,
    boardItems,
    markdownDocNames,
    newestDocDate,
    tagWords,
    takeContextOf
} from './items.ts';
export { cardSections, facets, sliceGroups } from './facets.ts';
export type { Slice, SliceGroup } from './facets.ts';
export {
    LINE_FACETS,
    blockedBadge,
    boardFilter,
    deadlineWords,
    facetHeading,
    filterGroups,
    filterSet,
    groupWords,
    listCells,
    moreWords,
    pickCell,
    searchWords,
    shownWords,
    sliceChoices,
    valueLabel,
    venueWarning,
    waitingWords
} from './filter-menu.ts';
export type { BoardFilter, FilterChoice, FilterGroup } from './filter-menu.ts';
export { disseminated, humanSize, stats } from './stats.ts';
export type { Dissemination } from './stats.ts';
export {
    appliedFilters,
    applyFilters,
    emptyBoardState,
    facetKeeps,
    facetListsOf,
    facetValues,
    isStale,
    noPicks,
    offersMine,
    oneValueFacets,
    oneValueHeld,
    parseBoardState,
    withCategory,
    withExclude,
    withPick
} from './state.ts';
export type { FacetLists, FilterPicks } from './state.ts';
export { newProjectTier } from './new-project.ts';
