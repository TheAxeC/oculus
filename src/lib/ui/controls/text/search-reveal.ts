// Layer 3, primitive support. The two names by which the `/` key reaches a search box a view keeps
// hidden: the attribute a view puts on an element it draws while its search box is hidden, and the
// event the key sends that element. The key's handler (shell/keys/key-dom.ts `focusSearch`) looks
// for the search box (Search.svelte beside this, marked `data-search`) in the view the pane shows;
// when there is none and the view carries the attribute, it sends the event, and the view draws its
// search box and puts the cursor in it. They live here, beside the search box, since the shell and
// the views may both import a primitive and neither may import the other.

/** The attribute a view's element carries while its search box is hidden. */
export const SEARCH_REVEAL_ATTRIBUTE = 'data-search-reveal';

/** The event the `/` key sends the element carrying the attribute. */
export const SEARCH_REVEAL_EVENT = 'oculus-search-reveal';
