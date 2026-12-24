# O241 landing

Roadmap entry O (the cockpit-to-oculus migration). Plan step O241, shorter Focus boxes and cards, and Quick add in the toolbar. Next: no step is queued.

## Open items

None.

## The check of Steps 1

The runner lists no running agent of O241: the builder, the brief check and the two reviewers are finished.

## Not done

Nothing. `~/Applications/oculus.app` is the build of 4147b7077 since 2026-12-24; the build before it is in the Trash as `oculus-before-O241.app`. The hub's change of `private-repo` is committed in the hub (38b98ec2b).

## What landed

O241 from base 844a29029 with the fixes at landing, 43 paths. Built: the findings box is not drawn while there is no finding; with every task hidden by the filters the Tasks box is not drawn and At a glance ends with the line "All tasks hidden (<count>)", which folds open in place; a project card is its name with one row of tags, `eli5` and the form on hover over the name; a tag with `focus_icon_only: true` is its icon alone; Quick add is one button of the Focus toolbar and `quick_add` is no section any more; each lane's grey line opens with its stages or its tag, read from `focus_lanes`.

## Fixes at landing

1. The form of Quick add opens at the top of the page, directly under the toolbar, in place of inside it, since the toolbar takes at most half the pane and the form pushed the filters out of view (`src/lib/views/boards/focus/Focus.svelte`, `FocusBar.svelte`, `QuickAdd.svelte`; found by the look).
2. The words of the hover's `eli5` read a hard line break as one space, a star inside mathematics as mathematics, an image as its words, a price before bracketed mathematics as a price, and an entity only with its semicolon (`src/lib/ui/html/field-words.ts`; review of round 1, Spec 1 and 2, Standards 1, Behaviour 1 and 2).

## Before and after

- Focus, no finding at all: before, a Findings box with a sentence; after, no box.
- Focus, every task hidden by the filters: before, a Tasks heading with "8 hidden"; after, no Tasks box and the line "All tasks hidden (8)" in At a glance, which folds open in place.
- A project card: before, the name, the tags with the form, and the text of `next`; after, the name and the tags.
- The hover of a card's name: before, the full title; after, the title, `eli5` and the form.
- The private repository tag on a card: before, a lock with its words; after, the lock alone, its words on hover.
- Quick add: before, a row of the page with three buttons; after, one button at the end of the toolbar with a list of three, the form opening under the toolbar.
- What a write answered: before, under the Quick add row; after, under the toolbar.
- A lane's grey line: before, "drafting toward first submission"; after, "in-prep, submit-ready | drafting toward first submission". Blocked: before, "waiting on you / coauthor"; after, "tag: blocked | waiting on you or a coauthor".
- Status bar, the findings item with no finding: before, its hover ends "Open the findings section of Focus."; after, "Open Focus."
- Settings: `focus.sections` no longer offers `quick_add`; a chip has the toggle `focus_icon_only`; the help of `focus_label_mode` says what the two hovers show.

## What was found

Outside the step: `docs/images/projects-board.png` and `docs/images/explorer.png` still show the look of the window before the later steps; `npm run docs:shots` draws them anew, and the Explorer it draws has its editor and its PDF cut to a few lines under the Problems, so both were left as they are.

## Verification

The full gate `npm run diagrams && npm run docs:palette && npm run test:quick` in the gate worktree with the fixes in: `test:quick: 178.4 s; every command passed` (svelte-check 0 errors and 0 warnings). `npm run build` exit 0. The first run of the gate was red on two comment lines past column 100, rewrapped, and on one case of `vocab.test.ts` that ran past 5000 ms under load and passed alone and in the second run. Main's staged tree was made from the gate's staged change, 43 paths, both `git write-tree` a0de043c9.

## The look

On the real hub, the build run from the gate worktree on port 8797 with its page state apart from Axel's; his app was not touched, and nothing was written to the hub. In the dark theme and in the light one, each over the wallpaper and without it: the command center, the tasks, the Quick add form, the lanes, the cards and the lock (the lanes in the dark theme without a wallpaper on the new `docs/images/focus.png`). The findings box with no finding, three made findings, all of them hidden by a filter, only muted ones left, and a search with no match; the status bar's hover with and without findings; all tasks hidden, the line closed, open and its entries pressed, and the command center folded; the hovers of the name and of the lock by mouse and by keyboard; Quick add from the top and from the foot of the page, a change of kind, Cancel, Escape with a list open, with text in the people search and with a card selected; a narrow and a short pane; the answer of a refused write, the page's own request stopped in the browser; the three Settings rows. The made findings and the light theme were settings of the gate's checkout, put back before the staged tree was compared.

## Agents

Builder a051be1bac927f695 (claude-opus-5-6): 449491 tokens, 371 tool uses, 2901 s, of which round 1 136405 tokens, 41 tool uses, 918 s. Brief check a4e20ccc136a1f6a2 (claude-opus-5-6): 146991 tokens, 72 tool uses, 396 s. Reviewer a709d67f312afe4c6 (claude-opus-5-6): 356608 tokens, 53 tool uses, 729 s. Reviewer over round 1 accf9738cbb7a0638 (claude-opus-5-6): 234623 tokens, 24 tool uses, 556 s. The builder's first report did not pass its bar; one repair round; 2 fixes at landing.

## Next

No step is queued.
