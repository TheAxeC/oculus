# O241, repair round 1

The rules file and the brief (`agents/spec.md`, `agents/briefs/O241.md`) hold as before: the same worktree, base copy, limits and checks. The review (`agents/reviews/O241-refuter.md`) found every item holding and every case met; these four findings are closed in this round.

1. **`src/lib/ui/html/field-words.ts` does more than its job (Standards 1, Proof 1).** Its job is one tooltip text for `eli5`, two plain sentences of Markdown. Make it that size.
   - It keeps a walk over marked's tokens, read by `FIELD_RULE`, that leaves out the marks of emphasis, strong, strikethrough, code spans and links, and the `$` or `$$` around mathematics inside a line, so `$x_1$` reads `x_1` and `$5 and $10` keeps both signs. The text inside mathematics is never read as Markdown.
   - An entity is its character. Two blocks, a line break and any run of spaces give one space.
   - HTML written in the text stays as written, a tag of any name included.
   - Any other token gives the words of the tokens it holds, else its text, by one general rule: no case of its own for a table, a checkbox, a link definition, an image, a list or a rule across the page, and no rule for mathematics alone between two lines of `$`.
   - `judgedTags` and `INSIDE_A_LINE` go. `src/lib/ui/html/html.ts` is as in the base copy but for the export of `FIELD_RULE`, its comments included.
   - The head comment says what the file does now. No word may run into the next for a list or a heading.
2. **The guard of `html.ts` (Proof 1).** `agents/guarded.md` G5 names `tests/ui/html.dom.test.ts`. Run it and `tests/checks/source/html-sites.test.ts` after the change and quote their lines in the report.
3. **Two sentences on a lane card's hover (Standards 2).** The help of `focus_label_mode` in `config/options/layout.yml` ends "A lane card shows the full title on hover; a ticker line has no hover title.", and the comment over `focus_label_mode` in `config/defaults/layout.yml` says "The full title is always on hover." Each says what the hover of a lane card's name holds now: the full title, the project's `eli5` and its form. The rest of each sentence stays true of the surfaces it speaks of; check the comment's "always" against the ticker lines before you keep it. Both files join the paths this step writes. The report lists both sentences.
4. **The Settings row of `focus.sections` (Behaviour 1).** The report's list of visible changes gains two lines, each with its before, its after and where to see it: the row no longer offers `quick_add` and its help no longer says where the line of a quick add stands; the chips of the vocabulary have the toggle `focus_icon_only`.

Case for item 1, run before and after the change with the output quoted: `**Bold** and _it_ with `code`, [a link](https://a.b) and $x_1$; costs $5 and $10; R&amp;D; ~/data/<data>` as one text, and one text of two paragraphs with a list between them.

After the last change run, once, checks 1 to 9 of the brief, check 2 with the time limits `--testTimeout 60000 --hookTimeout 60000`, plus the two files of item 2. Independent checks run at the same time where that does not overload the machine.

Report: append `## Repair round 1` to `agents/reviews/O241-report.md`: anything not done first; each item with file and line; the case's output; the checks' lines; every file changed in the round; the size of `field-words.ts` before and after; and correct any earlier line of the report that this round makes false (the files outside the brief's list, the judgment call on mathematics and tags, the count of unused exports).
