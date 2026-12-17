# O231, round 0: the ruling on the case handed back

The builder handed back C14 against item 4 (`agents/reviews/O231-report.md`). The builder is right: the brief's premise "its two own rows first, as today" is false. Today the group draws the email, LinkedIn and venue lines first and the two Focus rows after them (`CommandCenterView.svelte:201,204`, `src/lib/ui/display/ticker/TickerGroup.svelte:85-95`). Axel's ruling on open item 926 keeps the list as it looks now, with the new lines below.

Ruled, inside the step's part:

- Needs attention is drawn in today's order, unchanged: the inbox line (with its fold to the threads), the LinkedIn line, the venue-load line, then "manifests behind their docs" and "projects no lane shows". The new lines come below all of them, in this order: Repositories, Deposits, Sessions, Calendar. No catalogue order is used; the hooks are read in that fixed order.
- C14 now reads: the list draws the inbox, LinkedIn and venue lines, then the two Focus rows, then the Repositories, Deposits, Sessions and Calendar lines, in that order.
- Item 4's sentence "its two own rows first, as today" and the decision "The views' lines follow the view catalogue's order after the two Focus rows" are replaced by the first bullet.

Corrections to "Paths this step writes", each needed by an item:

- `src/lib/views/shared/forms/bar/filter-menu.ts` is `src/lib/state/boards/board/filter-menu.ts`.
- `src/lib/state/life/calendar.ts` and `src/lib/state/life/calendar.svelte.ts`, for the list of today's events not yet ended that the Calendar line needs.
- The client's deposit store under `src/lib/state/system/` that reads `/api/deposit`, for the deposit rows that name a mirror; name the file in the report.

Every other case stands as written. Go on with items 1 to 7 and replace the report with the full one, carrying this ruling.
