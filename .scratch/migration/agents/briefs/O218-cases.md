# O218, the cases ruled at round 0

The first run of the cases found one case the brief's rules get wrong: Collapse All pressed while a root's top-level row holds a rename and no folder below the root is open. In that state `collapsedAll` in `place.ts` also closes the root, so the row is hidden, and item 3's two halves give different answers.

Ruling: Collapse All ends a rename whenever it hides the rename's row. A rename of a root's top-level row is kept when the root stays open, and ends when Collapse All closes the root itself. This follows ruling 863 (a), "closing a folder ends a rename inside it", since a root's row is a folder row, and it matches item 3's rule for a press on a root's row. Keeping every top-level rename through Collapse All, the hidden input coming back when the root reopens, was the lazy option.

The cases change as follows:
- Case 14 with folder `a` open below the root: the rename of `here` is unchanged.
- Case 14 with nothing open below the root: Collapse All closes the root and `naming` is null.

The build notes of the first run stand as the builder wrote them: the drop in the Files view and a project card's tree is judged only on a settled answer for the tree's own Show Hidden and Show Ignored settings; the Notes section drops the rename when the notes folder is absent (state `none`) or its entries lack the note, and keeps it while loading, after a failed read, for `refused` and `unreadable`, and when the rename's root has no notes group.

Everything else in the brief is unchanged. The final report carries this ruling.
