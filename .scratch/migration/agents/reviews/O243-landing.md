# O243 landing

Roadmap entry O (the cockpit-to-oculus migration). Plan step O243, the sessions cache written by the entry. Next: step O242, a repository's remotes.

## Open items

None.

## The check of Steps 1

The runner lists no running agent of O243: the builder, the brief check and the two reviewers are finished.

## Not done

- The old file `~/.oculus/transcript-cache.json` is still there, since the app that runs today writes it. When the app is updated, its reach is carried into the new folder and the file is removed by hand.
- `~/Applications/oculus.app` is not updated; it waits for Axel's word.
- A transcript cut in place and grown past its old length between two scans keeps the removed lines, as before the step (open item 1018, closed).

## What landed

O243 from base 8c2b2d8c6 with the fixes at landing, 40 paths. Built: each transcript's entry of the sessions cache is a file of its own in the folder `~/.oculus/transcript-cache`, so a scan writes only the entries that changed; two servers over one folder keep the entry that read further; an entry goes when its transcript is gone, a damaged one is read again alone, and nothing else in the folder is touched; a folder that cannot be used leaves the sessions listed.

## Fixes at landing

1. The cache no longer keeps the entry another server wrote of a transcript that was then cut back to what this one holds of it: each save looks at every entry's file, about 8 ms per scan over 2000 transcripts (`takeWritten` in `src/lib/server/sessions/cache/cache.ts`; review of round 1, Spec 1).
2. A subagent's usage takes the new time of its file also when the file ends exactly where the last read ended (`of` in `src/lib/server/sessions/stores/agent-usage.ts`; Spec 2).
3. A `subagents` folder that is there and cannot be opened keeps the subagents its files named before (`links` in the same file; Spec 3).
4. A test of the order the first fix ends, 'does not stand where the transcript is cut back to what this thread holds of it' (`tests/server/sessions/cache/entries.test.ts`; Proof 1).
5. The help of `sessions_cache` in Settings names the folder and its default (`config/options/local.yml`), which still named the old file.
6. `tests/data/website/hubs.test.ts` is tagged slow: its setup ran past 10 s under the load of the gate and passes alone.

## Before and after

- Settings, This machine, Sessions cache, the help: before, "Where the session layer keeps its byte-offset cache. Without it the file is ~/.oculus/transcript-cache.json."; after, "The folder where the session layer keeps its byte-offset cache, one file per transcript. Without it the folder is ~/.oculus/transcript-cache."
- The same setting, its default: before, `~/.oculus/transcript-cache.json`; after, `~/.oculus/transcript-cache`.

## What was found

Measured over 1000 sessions with 1000 subagents, three runs each, before and after: a scan after a session grew 112 to 127 ms, now 84 to 125 ms; an idle scan 72 to 84 ms, now 80 to 94 ms; a start from the cache 132 to 134 ms, now 276 to 295 ms; the first read of everything about 600 ms, now 1288 to 1381 ms. All of it runs in the scan's own thread. A start is therefore about 0.15 s slower, and the first read of everything about 0.7 s slower, once.

That the rewriting of the old file caused the lock-up of 2026-12-25 is not proven.

## Verification

The full gate `npm run diagrams && npm run docs:palette && npm run test:quick` in the gate worktree with the first four fixes in: svelte-check 652 files, 0 errors and 0 warnings; prettier, eslint, the ASCII gate and the checks passed; the test runs failed on three files alone, all by a time limit under load (`hub-portfolio.test.ts` and `self.test.ts` of `tests/data/hubs/`, `tests/data/website/hubs.test.ts`), none of which reads the sessions cache, and all three pass alone (42 tests). After the last two fixes: prettier, and the 11 test files that read the settings catalogue (299 passed, 2 skipped). `npm run build` exit 0. Main's staged tree equals the gate's, both `git write-tree` 0425800bf.

## The look

The build run from the gate worktree on port 8797 over the real hub, its page state and its sessions cache in folders apart from Axel's; his app was not touched. Seen there, dark theme: Focus, the live sessions of the Usage view and the Sessions view with its six sessions under four folders and its terminals; the cache folder filled with 429 files. The Settings line was seen on a copy of the demo hub, light theme, since on the real hub it lies on the page of `local.yml`, which is never opened: its help and its default are as above.

## Agents

Builder af67bb7859fab1ee8 (claude-opus-5-6): 464834 tokens, 279 tool uses, 5428 s, of which round 1 332576 tokens, 45 tool uses, 2652 s. Brief check a096f8d090b884e23 (claude-opus-5-6): 233438 tokens, 36 tool uses, 365 s. Reviewer ae746bbdefb4f6664 (claude-opus-5-6): 282270 tokens, 43 tool uses, 806 s. Reviewer over round 1 a44b871c7b2a1f841 (claude-opus-5-6): 270256 tokens, 35 tool uses, 700 s. The builder's first report did not pass its bar; one repair round; 6 fixes at landing.

## Next

Step O242 lands on this head.
