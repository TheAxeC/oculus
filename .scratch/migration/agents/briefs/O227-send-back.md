# O227, sent back before its review

Your report leaves one part of item 1 unbuilt. The brief's item 1 says the union the client builds "is capped the same way with a count of the rest": the rest is every file past the cap, not only the changed ones. Fixing what the brief asked for needs no ruling, so build it:

- Under "Touched, no change now", while files with no change are left out by the cap, a muted line "{0} more files not listed" (`one:` "{0} more file not listed"), through `t()`, beside the existing line "N other changed files not shown", each counting its own kind, so no file the session or its agents touched goes uncounted.
- A case C26: a session with 205 touched files of which 3 past the cap hold no change: the muted line reads "3 more files not listed"; with none past the cap, no line.

Run the brief's checks over the files you change once after this change and append a section "Sent back" to your report with the case's run (unchanged tree beside built), the lines the checks print, and the files changed. Every rule of your launch message still holds.
