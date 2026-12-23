# O237, repair round 1

The review is `agents/reviews/O237-refuter.md`. The rules of `spec.md` and of the brief hold unchanged. Each ruling below says what to build. Every item is built in this round; a shortcut is a finding.

1. **Escape in a float (Spec 1).** Escape gives back the maximised pane of the page or float the reader is in, whichever it is. The host is the one the pane that last took the pointer or the keyboard names (`lastPagePane.dataset.panePage`) while that pane is drawn and the layout still holds that host, a float that is no page included, and `readerPage()` otherwise. With nothing maximised there, Escape does what it does today, and the page behind a float is never touched. The other readers of `pageOf()` stay as they are: a view a chord opens still lands in a page. The comment above the call is made true. Cases, each before and after Escape with the focus in the float: a plain float with a maximised part, docked, free, and in its own window; the same with the page on screen maximised too, whose pane stays maximised; a plain float with none maximised over a page with one, where nothing changes; a floated page; a page shown inside a page.

2. **`:float-page` where no page is drawn (Spec 2).** In the own window of a float that is no page, `:float-page` is unavailable, with the palette's general note (`app.palette_unavailable`, "Unavailable") and no new words, and running it by any way (the palette, a chord, the application's menu) changes nothing. In the main window nothing changes: with the reader in a plain float the command takes the page on screen, and in a floated page it says "This page is in a float already". `:make-page` stays as built. Cases: the run of the review (`own.test.ts`) shows the pages and floats unchanged and the command unavailable; the main window's three states as today.

3. **A float in another window, asked for in a browser (Spec 3, Standards 1).** `SWITCH_WAIT`, the timer and the set `asked` go. When the reader goes to a float, a page or not, that another window draws, `bringTab` does this:
   - With an open reference it calls `focus()` on it.
   - It posts the notification at once, in both cases and for a float that is no page too, unless the one it posted for that float is still in the list.
   - When this page then loses the front (`blur` on the window, with `document.hasFocus()` false, so a frame of this page taking the focus is no such loss), the notification is taken out again by `notices.remove`. A browser that switches so shows none, and one that refuses leaves it.
   - Opening a tab in a window of its own posts nothing.
   The listener is one for the page's life, or is taken away with the notification. The words of `ui.float_elsewhere` become "This is open in a window or browser tab of its own", since the desktop app's windows are met here too when a browser shows the same arrangement. The head comment of `browser.ts` and every comment the change makes false say what is true. In the desktop app nothing changes. Cases, over a stand-in for the window and the reference: an open reference whose `focus()` takes the front, no notification left; an open reference that keeps the front, one notification; two presses, one notification; a closed or missing reference, one; a plain float after a reload of the main page, one; a floated page the app holds in a window, one; `openInWindow`, none.

4. **A comment (Standards 2, Proof 2).** The comment of `openUnsaved` in `bar-entries.svelte.ts` says that `switchPage` goes to the page, or brings forward the float, that holds the tab.

5. **The hover of Reset all pages (Standards 3).** In `workbench.reset_all_tip` the words "a workbench keeps every tab, a unique view included" become "a workbench and a page in a float keep every tab, a unique view included". The rest of the text stays. Check it by the run of case 12.

6. **Docks that do nothing (Behaviour 1).** The menus of a float that has nothing to join another float with (no tab in its own tree, a page that only shows other pages included) leave out the dock of each edge another float is docked on, hidden or not. Every dock such a menu still offers works. The rule is the one `landingOf` of `FloatLayer.svelte` already asks, so it stands once and both read it. A float with a tab keeps its menu as it is. Cases: an empty floated page with the right edge taken, free and docked left, and in a window of its own; the same page with a tab; a floated page that only shows another page.

7. **The report (Spec 3, Proof 1 and 2, Behaviour 2).** Brought up to date as a whole:
   - "What in the brief was wrong" gains two: the palette has no page or workbench entries, and a floated page is never in a browser tab this page opened.
   - The row of case 7 is replaced by a run with a transient tab that is live when its page is floated.
   - "What a reader sees, before and after" gains a line, with its state, for each of: a record, file or preview opened beside while the reader is in a plain float; Float this page and Make this a page in the strip's right-click menu; the status bar, `:language`, the palette's line numbers and the card keys acting on the floated page the reader is in; a unique view or a history step that shows a tab of a plain float; a float let go over a docked float's tab strip and over its sash; the hover of Reset all pages; and what items 1, 2, 3 and 6 above change.
   - Judgment calls 5, 8, 10 and 20 are rewritten to what is built.
   - The line that says every hit of check 8 is true is run again and read again.

Paths beyond the brief's list: none expected; a file one of these items needs is changed, and named in the report.

Verify, once, after the last change, each at `nice -n 10`: checks 1 to 8 of the brief over all the files the step changes, with the vitest list split into parts that run side by side with at most 6 workers in total, and the case programs with the new cases. A test that only runs out of time is run again alone with `--testTimeout 180000 --hookTimeout 180000`. No test is added.

The report stays one file, `.scratch/migration/agents/reviews/O237-report.md` in the worktree, with a section "Round 1" that gives each item above as DONE or NOT DONE with its evidence.
