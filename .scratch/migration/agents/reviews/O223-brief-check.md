# Step O223 brief check (on main at f99d908ab)

## 1. Names

- `git log --oneline -1` printed `f99d908ab Book ruling 902 and step O223's stop on Group by Owner`; `git status --short` showed only the orchestrator's ledger files.
- `grep -rn -- "<name>" src tests config docs README.md` was run for every name below.
- `ch_touched`, `ch_touched_empty`, `TOUCHED_ROW`, `changes:touched`, `REPOSITORY_ROW`, `changesRows`, `ChangesTouched`: every hit is in `ChangesTouched.svelte`, `ChangesSection.svelte`, `changes-folds.ts` or `config/text/views/sessions/changes.yml:139-140`, all on the write list. There is no hit outside it.
- `ag_chars`: the hits are `AgentRows.svelte:89` and `config/text/views/sessions/agents.yml:4`, both on the list.
- `resultChars`: the hits are `record.ts:205` (the zod `accShape`), `record.ts:281`, `fold.ts:283`, `stores/background.ts:108`, `model-sessions.ts:45` and `AgentRows.svelte:87,89`, all on the list.
- `agentTokens`: `folds.ts:286` and `AgentRows.svelte:24,92`, on the list.
- `TabTranscript`: `terminal-tabs.ts:31,54` and `open-session.ts:9,26` are on the list. `src/lib/views/sessions/terminal/transcript/tab-session.svelte.ts:13,33` is not. Its shape stays, so the hit stays true. That file is where the tab reads its target, so it is the likely consumer of the one-time turn target, and it is not on the list.
- `owner-index`: `Repositories.svelte:115` is on the list. Two hits are off it: `src/lib/views/sources/repositories/repo/Repo.svelte:48` and `:108`, comments that name `changes/owner-index.svelte.ts`. Both become false when the hook moves.
- `owner-input`: `owner-index.svelte.ts:18` imports it from the same folder, so the hook cannot move into `views/shared/` without `owner-input.ts`, because `views/` imports no other view. `tests/views/sources/repositories/owner-records.test.ts:2,19` imports `../../../../src/lib/views/sources/repositories/changes/owner-input.ts`. That test is off the list, and it breaks when the file moves. `grep -n "owner-records" guarded.md` printed nothing, so the test belongs to no guarded entry.
- `useOwnerIndex`: `Repositories.svelte:115,200`, on the list.
- `ChangesView`, `changesViewOf`, `withChangesView`: only `session-sections.ts` and `ChangesSection.svelte`, both on the list.
- `saidByHuman`: `fold.ts:121,251,262` and `turns.ts:32,208`, on the list.
- `MAX_TIMELINE`, `timeline`, `SessionEvent`, `timelineTurns`: the hits off the list follow.
  - `src/lib/data/model/index.ts:615` re-exports `SessionEvent` and `:623` re-exports `TurnTool`; new types need exporting there.
  - `src/lib/state/client/selectors.svelte.ts:115` re-exports `SessionEvent`.
  - `tests/server/sessions/transcripts.test.ts:238,259` read `record.timeline` filtered on `kind === 'prompt'`. This is G40's test file, and it breaks when the timeline becomes turn records.
  - `tests/fixtures/sessions-fixture.ts:67` holds `timeline: []`.
  - `src/lib/server/sessions/stores/codex.ts:250,287,298,303,316` write the Codex timeline through `addEvent`. That file is not on the list.
  - All of these become false or break.
- `TurnTool`, `Turn`, `renderTurns`, `markdownStream`, `TURN_CHARS`: `grep -rn "Turn\[\]\|type Turn\b"` hits only files on the list, and the client shape `transcript.svelte.ts:94` (`role: z.enum(['user', 'assistant', 'tool'])`) and `:117` (`results: mapOfShape(z.boolean())`) is on the list.
- `repositoryOf`: the callers are as the brief says, and the function stays unchanged. `composer.ts:445` and `status.ts:343` are unrelated functions with the same name.
- The `commit` write's fields: `git-routes.ts:311-343` `gitBodyShape` already has `paths: z.array(z.unknown()).transform(...).catch(() => [])` for every action, and `listedOf` at `git-routes.ts:439-441` sends `paths` with `folder` for the group writes of a folder-limited tab. So `paths` is no new field. An absent `paths` and `paths: []` both parse to `[]`, so "an empty list is refused" cannot be told apart from "no paths, a whole commit" without changing a shape every action shares.
- `modelShort` (`format.ts:117-119`) only strips `claude-`, so `claude-opus-5-5` shows as `opus-5-5`, where the screen list says "Opus 5.5". `AgentRows.svelte:140` already draws `modelShort(agent.model)` in a `mo` span between the type and the description.
- `EDIT_TOOLS` is only `fold.ts:41,43,357`. Codex rows of `record.files` carry the tool `FileChange` (`model-sessions.ts:18`), which is not in `EDIT_TOOLS`.

Findings:
- `Repo.svelte:48,108`, `tests/views/sources/repositories/owner-records.test.ts`, `src/lib/data/model/index.ts`, `src/lib/state/client/selectors.svelte.ts`, `tests/server/sessions/transcripts.test.ts`, `tests/fixtures/sessions-fixture.ts`, `src/lib/server/sessions/stores/codex.ts` and `tab-session.svelte.ts` are hit by the change and missing from the write list.
- `paths` already exists on the git body with an "absent reads as `[]`" default, so the commit's `paths` rule and C5's `paths: []` case cannot be built as written.
- The brief's `modelShort` rule contradicts the approved "Opus 5.5".
- The brief does not say what becomes of the model span the Agents row already draws.

## 2. The step line

- Read with `grep -n "^- \[ \] O223" plan.md` (line 1916) against the brief's "What to build".
- (1) One group row, The repository, listing only the session's files: Part 1, first and second bullets.
- (1) The switch to every change: Part 1, third bullet.
- (1) The line counting the hidden files: Part 1, fourth bullet.
- (1) Commit of the listed paths: Part 1, fifth bullet.
- (1) Group by Owner rows and button: Part 1, seventh bullet.
- (1) "Touched, no change now": Part 1, eighth bullet.
- (2) One Timeline row per prompt, with date, length, tools, files and cost: Part 2, bullets 1 to 4.
- (2) A press opens the transcript at the turn: Part 2, sixth bullet.
- (3) Tokens, cost and model on the Agents row: Part 3.
- (4) The brief and the coordinator's and other sessions' messages as turns: Part 4, first three bullets.
- (4) Results folded under each call: Part 4, bullets 4 and 5.
- (5) `/api/commands` takes a project folder: Part 5, first bullet.
- (5) A failed request says the server could not be reached: Part 5, second bullet.
- Cost from `@pydantic/genai-prices`: Part 2, second bullet, and "Every part".
- Group by Owner button on the head, per tab, off at first: Part 1, seventh bullet.
- Screen-list Timeline item 3, the row "Before the first prompt": no requirement in Part 2 states it, or what the server keeps for the records before the first prompt.
- Screen-list Deposits item 1, "or only Add Command... when it has none": Part 5 says "`RepoBody.svelte` draws the row for a folder with a command, a finding or that state". With no command and no finding, as for Linfoot today, the row is not drawn. `RepoBody.svelte:98-102` (`bar` is empty unless commands or findings) confirms that the rule as written leaves the row hidden.
- The step line's (4) reads "a message the coordinator or another session sends it while it works", which is about an agent. The brief extends it to a parent session's subagent hand-back (C14), headed "From session general-purpose". That label names an agent type as a session.

Findings:
- Screen-list Timeline item 3 has no requirement.
- Part 5's drawing rule contradicts screen-list Deposits item 1.
- C14 extends (4) to subagent hand-backs in a way the ruling does not clearly cover.

## 3. Premises

- `ls docs/adr` printed `No such file or directory`, and `grep -n "adr\|standards\|verif" .agents/plan.yaml` printed only `verification:` (line 4) and `standards: [../.scratch/migration/agents/spec.md]` (line 6). Holds.
- The verify list in `orchestrator-state.md:7` is `- npm run test:quick`. Holds.
- `wc -l` gave `SessionSections.svelte` 161, `ChangesSection` 155, `ChangesTouched` 103, `ChangesRepository` 203, `ChangesRepo` 176, `changes-folds.ts` 104, `TimelineTurns` 206, `AgentRows` 167, `GroupList` 458, `turns.ts` 365, `transcript-routes.ts` 333, `TranscriptBody` 463, `TurnList` 260, `TurnRun` 162, `turn-rows.ts` 353, `turn-window.svelte.ts` 518 and `commands.svelte.ts` 876. All hold. The five section heads read on 8790 were not checked (see Declined).
- `ChangesRepo.svelte:102-116` draws `<GroupList` with no `owners` and no `folder`. Holds.
- `session-sections.ts:62` is the `ChangesView` type. Holds.
- `model-sessions.ts:15` `SessionFile`, `:52` `SessionEvent`, `:64` `TurnTool`: hold. `fold.ts:41-43`, `:211`, `:251`, `:340`, `:354`, `:361`, `:363` and `record.ts:29`: hold. `folds.ts:269`, `:286` and `model-agents.ts:144`: hold.
- `Changes.svelte:94-102`, `GroupList.svelte:144`, `repositories.ts:202` and `:232`: hold.
- `repositories.svelte.ts:588-604` (`commit`): holds.
- "`folder-commit.ts`, called from `git-routes.ts:84`": line 84 is the import, and the call is at `git-routes.ts:465`.
- `turns.ts:197-221`: `function claudeRecord(` is at line 196 and the function ends at 224. Minor.
- `TabTranscript` at `terminal-tabs.ts:31`: holds. `repo.ts:11-28`: holds. The `repositoryOf(` callers: hold.
- The curl rerun with `-H 'Origin: http://127.0.0.1:8790'` printed `{"error":"repo is not a served root or a git repository"}`. Holds.
- `commands.svelte.ts:326-341` (`fetcherOf`), `CommandBar.svelte:154-162` and `commands.yml:25` (`findings: '{0} not read'`): hold. A fetch that throws already maps to `unreachableAnswer()` at `commands.svelte.ts:339-340`.
- `grep -rln "pricing\|priceOf\|costOf" src/lib` printed nothing (exit 1), and `accounts.ts:242` holds `total_cost_usd`. Holds.
- `readTurns` on `agent-a32905d4cc1050ccb.jsonl` (`node --experimental-strip-types` over `turns.ts`, `readTurns(path,'claude')`) printed `{"tool":136,"assistant":5}`. The brief says 114 tool turns. Does not reproduce: 136, not 114. The file's mtime is 00:06 and the brief's is 00:19.
- The first user line of that file has no `origin`, entrypoint `cli`, and starts "You are the builder of a piece of research code.": holds.
- The coordinator line is `origin: {"kind":"coordinator"}` with `isMeta: true`, which the brief does not say. A python count over the parent session gave `Counter({(None, None): 142, ('peer', True): 20, ('human', None): 12, (None, True): 8, ('task-notification', None): 2})`, so every peer line is also `isMeta: true`. All 20 peer lines carry `origin.name` (`general-purpose`) and `from`. The `name` premise holds.
- "`settleAgentFiles` ... where the server already reads the agent's file" does not hold. `background.ts:162-168` only calls `existsSync`.
  - The only read of an agent file is `stamps.of(agentFile(...))` at `background.ts:136`, a tail read of the latest stamp (`stamps.ts`, `TAIL_BYTES`), and only for background agents.
  - A sum of usage over the whole agent transcript (2,664,006 bytes for this agent) is no "read of the same bounded kind".
- The library (`npm view` and `npm pack @pydantic/genai-prices@0.3.0`): version 0.3.0, MIT, released 2026-12-04T11:36:16Z, `dependencies` None, `"type":"module"`, unpacked 4,039,048 bytes, `calcPrice(usage, modelId, options)` in `dist/index.d.ts:7`, and `claude-opus-5-5` in `dist/index.js` and `dist/cli.js`. Holds.
  - `Usage = Record<string, number | undefined>`, so the brief names no key. Reading `dist/index.js` shows the keys are `input_tokens`, `output_tokens`, `cache_write_tokens`, `cache_write_1h_tokens` and `cache_read_tokens`.
  - The library's Anthropic extractor (lines 21-32) folds `cache_creation_input_tokens` and `cache_read_input_tokens` into `input_tokens`, so `input_tokens` is total input.
  - `ce()` throws `Invalid usage data: cache_read_tokens (...) cannot exceed input_tokens` when a sub-count exceeds it.
  - Passing Claude's uncached `input` as `input_tokens`, which is what "input, output, cache write, cache read" invites, therefore throws on almost every turn.
  - `calcPrice` returns `null` for a model it does not know (`if (!s) return null`), which matches "an unknown model shows no cost". I could not run the library; the auto mode classifier refused the run. These points come from reading its code.
- Usage on Claude transcript lines: a python scan of the session file shows each assistant `message.id` written on several lines with identical usage. `msg_011Ci3kfZTUs47PZyAhHhSgZ` appears twice and `msg_011Ci3kjjmxEWVz3c8L58GGm` three times, each time with the same `cache_creation_input_tokens`. That is the cause of the "identical pairs" of rewrite rows. `foldUsage` (`fold.ts:322-327`) adds usage per line. Summing a turn's or an agent's tokens per record, as Part 2 says ("Each assistant record's `message.model`"), counts each message two or three times and multiplies the cost.
- All cache writes in this session are 1h writes (`ephemeral_1h_input_tokens` non-zero; `ephemeral_5m_input_tokens` 0 on 554 lines). The library prices `cache_write_tokens` at the 5m rate (`cache_write_mtok`) unless `cache_write_1h_tokens` is given, at for example 6 against 3.75 per million on line 165/168 of its data.

Findings:
- The "114 tool turns" premise does not reproduce (136 now).
- The `settleAgentFiles` premise is wrong.
- The coordinator and peer lines are `isMeta: true`, which conflicts with "`isMeta` lines stay out, as now" unless origin is checked first.
- The pricing input shape is unstated and the natural reading throws.
- The brief names no de-duplication of usage per `message.id`.
- The 1h cache-write rate is unstated.
- `git-routes.ts:84` is an import, not a call.
- The `turns.ts` range is off by one.

## 4. Cases and checks

- **Verify item 2 conflicts with spec.md.** It says "`npm run test:checks` passes". spec.md, "Token discipline", says no one runs `npm run test:checks` and that running it is a finding of the review.
- **Verify item 1 uses the old ASCII gate.** It names `LC_ALL=C grep -n '[^ -~]'`. spec.md, the closing ASCII-gate paragraph, says the perl form replaces the grep form wherever a brief names it.
- **The `docs/HELP.md` bullet conflicts with spec.md.** "Every part" requires the `docs/HELP.md` change. spec.md, "What every package obeys", says no step rewrites `docs/HELP.md` except a line Axel ruled into the brief. `grep -n "Open item 89[4-9]\|Open item 90[0-3]"` shows no ruling naming HELP.md. `grep -n` in HELP.md finds only `docs/HELP.md:304` ("The Details, Changes, Timeline and Agents of one agent session...") and `:37` ("a command of a repository's `.oculus/commands.yml`").
- **The guarded entries are incomplete.** The test rule names G1, G6, G7, G84 and "the git write entry at line 90". Line 90 is the Code line of G33, which the brief should name. `grep -n "<file>" guarded.md` shows entries whose code the step changes and the brief does not name:
  - G40 and G148: `turns.ts`, `transcript-routes.ts`, `transcript.svelte.ts`.
  - G86: `transcript.svelte.ts`.
  - G87: `background.ts`.
  - G55: `runs/commands/run.ts`.
  - G69 (`forgetOutside`) and G94: `commands.svelte.ts`.
  - G28 and G147: `terminal-tabs.ts`.
  - G149: `turn-window.svelte.ts`.
  - G30 and G44: `git-routes.ts`.
  - G30 and G104: `repositories.svelte.ts`.
  - G101 and G157 (`stageAndCommit` is named under G157): `CommitBox.svelte`.
  - G163: `state/sessions/folds.ts`, `record.ts`.
  - spec.md says "A step whose change touches an entry's code runs that entry's test". The new turn outcomes of C13 to C15 are new outcomes of `readTurns`, whose guarded test is G40's 'readTurns' in `tests/server/sessions/transcripts.test.ts`, not G84. G84 is about which file the route reads.
- **Moving a concern out of `commands.svelte.ts` can make G69's Code line false.** If the moved concern holds `forgetOutside`, the line naming it in `commands.svelte.ts` is wrong, and builders never edit `.scratch/`.
- **spec.md's base copy is not named.** spec.md, "Where you work" and "The principles", requires the brief to name the base copy and the base's `utils/unused-exports.sh` lines. The brief names neither, nor the worktree.
- **Verify item 3 leaves out `README.md`.** It greps `src config docs tests`; spec.md's name rule also requires `README.md`.
- **The folder rule.** `git ls-files <dir> | cut -d/ -f1 | sort -u | wc -l` shows `src/lib/views/shared/changes` holds 10, `src/lib/server/sessions` 10 and `src/lib/state/sessions/terminal` 10. The brief puts the owner index (and `owner-input.ts`) in the first, the price module in the second and the module split out of `commands.svelte.ts` in the third. Each placement breaks the ten-item rule of spec.md; each needs a subfolder or another home.
- **State-file line 134 is not met.** It says a brief lists the empty, duplicated and colliding cases of every key or id it introduces. The brief lists none for `scope`, `owner`, the new fold id of "Touched, no change now", the `message` role, `from` or `result`.
- **C7, C11 and C13 read real transcripts under `~/.claude`.** That is allowed for a case-run program. Any of them kept as a G40 test row must use a synthetic fixture (spec.md, "Where you work").
- **C19 checks places the step does not change** (the schedules, the debugger and clangd keep `repositoryOf`), as a "refused as now" run. C5's last clause and C13's last clause likewise check unchanged behaviour.
- **C7 does not reproduce from the transcript.**
  - Human prompts (python scan of `origin.kind == 'human'`) end at `2026-12-15T20:40:57Z`, which is 21:40 local; `date` gave CET. Under "one row per prompt" no row falls on 16 Dec, so the "date line where 15 Dec becomes 16 Dec" appears only if the turns started by hand-backs (turn_duration records to 23:07Z) are rows.
  - The busts, by `fold.ts`'s rule per line, are at 15:32:38Z and 15:33:36Z (two messages, each written more than once) inside the prompt of 15:32:10Z, which is 16:32 local. None is at 16:20.
  - The case also depends on the local time zone.

Findings:
- Verify item 2 breaks spec.md.
- The old ASCII gate is named.
- The HELP.md bullet breaks spec.md.
- The guarded-entry list is incomplete (G40, G148, G86, G87, G55, G69, G94, G28, G147, G149, G30, G44, G104, G101, G157, G163), and G33 is unnamed.
- The base copy and the unused-exports base are not named.
- Three placements break the ten-item folder rule.
- The key and id cases required by the state file are missing.
- C7 is not reproducible as stated.
- C19 checks places the step does not change.

## 5. The question

Could each pass without the goal, the approved screen list built as written, being reached?

- **C1:** yes. It checks filtering and the commit and could pass with the switch missing from the group row or the line not drawn; the look must cover them.
- **C2 to C4:** yes, for the drawing (fold closed at first, muted folder, press opens the file). Only the look covers it.
- **C5:** it cannot pass as written, because absent `paths` and `[]` parse alike (section 1).
- **C6:** yes. A reload and per-tab flags are DOM and state behaviour seen only at the look.
- **C7:** its outcome depends on whether hand-back turns are rows, which the brief leaves open. It could also pass on a time zone where the dates fall otherwise.
- **C8:** yes. A single-line message prices right while a message split over two or three lines is counted two or three times. Pricing also throws if `input_tokens` is not total input.
- **C9 and C10:** C9 no. C10 yes, since the read-back is a page behaviour seen only at the look.
- **C11:** yes. It names no expected token or cost figures, so doubled usage passes.
- **C12:** no.
- **C13:** no, if the builder checks origin before `isMeta`. The brief invites the opposite.
- **C14:** yes. It passes with the label "From session general-purpose", which may not be what the ruling means.
- **C15 and C16:** no.
- **C17:** yes. The route answers with no error while the row stays hidden, against screen-list item 1.
- **C18 and C19:** no.
- **Verify items:** item 3's grep passes with nothing built. `npm run check`, eslint, prettier and the ASCII gate prove nothing of the screen list. Each "What to build" item that is a drawing has the look as its only proof, as spec.md says.
- **The step line:** it could be met while the Deposits row stays hidden and the "Before the first prompt" row is missing, since the brief has no requirement for either.

Findings: C1 to C4, C6, C8, C10, C11, C14 and C17 can pass without the goal, as stated for each above. C5 and C7 cannot be built or settled as written.

## 6. Implied inputs

Each line names an input missing from "Cases" and the result the brief should expect.

- **A Codex session:** its timeline is written by `stores/codex.ts` (`addEvent` at lines 250 to 316), its file rows carry the tool `FileChange`, and its transcript goes through `codexRecord`. Expected: the Changes filter, the turn records, model, tokens and cost, and the message turns are defined for Codex, or Codex is stated out of scope. None is stated, and `codex.ts` is not on the write list.
- **A turn started by a subagent hand-back, task notification or coordinator message with no human prompt:** this session has 20 such turn_duration records between 17:35Z and 23:07Z. Expected: whether each is its own row or folds into the prompt's turn, and whether the turn's length is the sum of the durations, the first one, or wall clock.
- **One prompt turn holding several turn_duration records:** the same question of length.
- **Usage repeated on several lines of one `message.id`:** expected, counted once.
- **1h cache writes:** expected, priced through `cache_write_1h_tokens`.
- **A turn with a known and an unknown model:** expected, no cost or a partial cost; the brief is ambiguous.
- **A `<synthetic>` model on an assistant record**, which Claude Code writes for synthetic messages: expected, priced at nothing. It also must not become the agent's shown "newest" model.
- **A compaction event:** the current timeline has `compaction` rows (`codex.ts:303`). Expected: where it goes in turn records.
- **A session with no prompt at all:** expected, the single row "Before the first prompt".
- **A session whose cwd is in no git repository, or whose git state is not read yet:** expected, what the Changes head, group row, line and "Touched, no change now" show.
- **A commit under "Only this session" with none of the listed paths staged:** expected, whether `stageAndCommit` stages only the session's changed files, as a folder-limited tab stages its listed paths (`limited.ts`), or commits nothing. `limited.ts` is not on the write list.
- **Commit (Amend) under "Only this session":** expected result unstated.
- **A merge or cherry-pick in progress with `paths`:** expected, refused as the folder commit is (`folder-commit.ts` header, G6).
- **The session's repository is a deposit mirror or a worktree of one (G30):** the commit goes through the deposit route, which has no `paths`. Expected result unstated.
- **Duplicated paths in `paths`:** expected, committed once.
- **A path with a space:** expected, committed as one path.
- **A staged rename where the session edited one side:** expected, taken whole as `folder-commit.ts` takes a rename.
- **A session path through a symlink, such as `/tmp` against `/private/tmp`, compared with the repository root:** expected, resolved to the same path.
- **Suggest under "Only this session":** the requirement implies a `paths` field on `suggest` and a change in `git-diffs.ts` (`commitDiff`'s `under`, line 74) and in `commit/git-message.ts`. Neither file is on the write list, and no case covers it.
- **A peer line with no `name` and no session title for `from`:** expected "From session <from id>". There is no case.
- **A result text holding a triple backtick in the Markdown export:** expected, a fence that still closes.
- **A result with empty content:** expected "Result, 0 lines" or no row; unstated.
- **A press on a Timeline row while that session's transcript tab is already open, or open in two tabs:** expected, which tab scrolls.
- **Two prompts with the same start time, or a prompt not found in the transcript:** expected result unstated.
- **A project folder that holds `project.yml` and sits inside a git repository with its own `.oculus/commands.yml`:** expected, which file answers.
- **A `project.yml` that is a folder, or a symlink:** expected, refused.
- **The approval chain (G55, G117) for commands run from a project folder:** expected, the same approval as a repository's.
- **The agent transcript still being written:** C11 to C12 do not say how a growing file is re-read without reading 2.6 MB on every scan.

Findings: every item above is missing from "Cases". The most costly are the Codex sessions, the turns started without a prompt, the usage repeated per `message.id`, the commit with nothing staged, the merge in progress and the deposit mirror.

## 7. ADRs

- `ls docs/adr` printed `ls: docs/adr: No such file or directory`.
- `grep -n "adr" .agents/plan.yaml` printed no `adr:` line.

Findings: none. No record exists, so none touches the step.

## 8. Dictated text

`LC_ALL=C grep -n '[^ -~]' O223.md` printed nothing (exit 1), so the brief is ASCII. Each dictated line, with the `grep -n` lines that find it:

- "Only this session" / "All changes" (38, 69, 71): holds; fixed by ruling.
- "12 other changed files not shown" (39, 117): holds; fixed by ruling. The singular form is left to the catalog's `one:`.
- "Commit 3 files" (40) and "Commit <n> files" (71): holds; fixed by ruling.
- "Touched, no change now" (41, 74): holds; fixed by ruling 901.
- "The repository" (15, 36): holds.
- "Tue 15 Dec" (44, 82): holds; fixed by ruling.
- "11 min", "14 tools", "2 files", "$1.20" (45, 63): hold; fixed by ruling.
- "<1 min" (81): ASCII. It is a visible word the screen list does not name, so a part Axel has not ruled on (spec.md, the visible-parts rule).
- "Before the first prompt" (46): holds; fixed by ruling.
- "prompt cache rewritten twice, 253k tokens" (48, 83): holds; fixed by ruling. The form for three or more is not given.
- "Opus 5.5", "280k tokens", "$4.10" (52, 63): hold; fixed by ruling. They contradict the brief's own `modelShort` rule (section 1).
- "Brief", "From the coordinator", "From session <name>" (55, 56, 97): hold; fixed by ruling. For a subagent hand-back, "<name>" is an agent type ("general-purpose"), not a session.
- "Result, 42 lines", "Result, <n> lines", "Result, failed" (57, 99, 131): hold; fixed by ruling.
- "Add Command..." (60, 133): holds. It is the existing `commands.add` at `config/text/views/shared/commands.yml:4`. The tip beside it, `commands.add_tip` at line 5 ("Add a command to this repository's .oculus/commands.yml"), becomes false for a project folder and is not mentioned in the brief.
- "Server not reachable" (61, 106, 134): holds ASCII; fixed by ruling. The catalog already words the same fact as "The server could not be reached." (`config/text/views/sources/files.yml:219,248`, and `unreachableAnswer()` used at `commands.svelte.ts:340`). The new key is a second wording of one fact, a synonym the hub's prose rules ban.
- `grep -n ' -- \| - \|--' O223.md` hits only command flags and list markers (24, 112, 261 to 281). No dash stands in for punctuation.

Findings:
- "<1 min" is unruled.
- The `modelShort` rule contradicts "Opus 5.5".
- "From session <name>" reads oddly for a hand-back.
- The `commands.add_tip` line becomes false.
- "Server not reachable" duplicates an existing wording (fixed by ruling).

## Paths the work needs and visible shapes not named

- **Missing paths:**
  - `src/lib/server/sessions/stores/codex.ts`
  - `src/lib/state/sources/repositories/changes/limited.ts`
  - `src/lib/server/git/git-diffs.ts`
  - `src/lib/server/git/commit/git-message.ts`
  - `src/lib/server/sessions/stores/stamps.ts`, or `transcripts.ts`, for the agent file read
  - `src/lib/data/model/index.ts`
  - `src/lib/state/client/selectors.svelte.ts`
  - `src/lib/views/sources/repositories/repo/Repo.svelte`
  - `tests/views/sources/repositories/owner-records.test.ts`
  - `src/lib/views/boards/deposits/DepositRepo.svelte`: its head comment at lines 10-16 says "drawn for a folder with a command or a commands file that could not be read".
  - `src/lib/views/sessions/terminal/transcript/tab-session.svelte.ts`
  - `tests/fixtures/sessions-fixture.ts`
  - `tests/server/sessions/transcripts.test.ts`
  - `config/text/views/sessions/transcript.yml` exists and can be named exactly.
- **Files near the size caps:** `model-sessions.ts` is 822 of 880 and `repositories.svelte.ts` 843 of 880, and both grow in this step. The brief names no split for either.
- **Visible shapes the screen list and rulings do not name:**
  - the saved tab keys `scope` and `owner`;
  - the commit's `paths` and an implied `paths` on `suggest`;
  - the sessions payload's per-turn record, which replaces `timeline`;
  - the agent's model, tokens and cost fields;
  - the `Turn` role `message`, `from`, and `TurnTool.result`;
  - the `results` answer changing from booleans;
  - the Markdown export's new headings and fenced results, a saved file format;
  - Add Command writing a new `.oculus/commands.yml` inside a hub project folder.
  - The brief lists some of these as reversible decisions. The export format and the payload shapes are named nowhere.

## Declined to judge

- The 8790 observations: the five section heads, the "tool Bash" rows, "finished in 2017 s", and "done | 51m 18s | 147 chars". They need the page in a browser, which this check does not drive. `grep -o '"durationMs":20[0-9]{5}'` on the session file found 2008631, not about 2017000; that line does not show the field is a turn_duration, so the 2017 s figure is not verified.
- Running `calcPrice` itself: the auto mode classifier refused running the downloaded package, so the price behaviour above comes from reading `dist/index.js` and `dist/index.d.ts`.

## Closed

Each finding above, and the change to `agents/briefs/O223.md` that closes it.

- Names, files hit and missing from the write list: `Repo.svelte`, `owner-records.test.ts`, `data/model/index.ts`, `selectors.svelte.ts`, `transcripts.test.ts`, `sessions-fixture.ts`, `stores/codex.ts` and `tab-session.svelte.ts` are on "Paths this step writes", each with the change it gets in "What to build".
- Names, `paths` already on the git body: the commit and Suggest read a new field `listed`, absent meaning a whole commit, `listed: []` refused (Part 1, decision 3, C5).
- Names, `modelShort` against "Opus 5.5": a new function draws `claude-<family>-<major>-<minor>` as "Opus 5.5"; `modelShort` stays for its other callers (Part 3, decision 11).
- Names, the `mo` span: it goes, the model moving to the right-hand line (Part 3).
- Step line, "Before the first prompt": Part 2's first bullet defines the turn and when the row is drawn; C7 and the no-prompt case cover it.
- Step line, the Deposits row hidden with no command: Part 5 draws the row for every answered request, Add Command... alone when there is none; C17 checks it.
- Step line, C14 and hand-backs: a peer line whose `from` is one of the session's agents stays out as now; only a message from another session is "From session <title or id>" (Part 4, decision 8, C14).
- Premises, 114 tool turns: the count is dropped; the premise says tool and assistant turns and no user turn.
- Premises, `settleAgentFiles`: corrected; Part 3 adds `stores/agent-usage.ts`, an appended-bytes read with an offset per file (C21).
- Premises, `isMeta` on coordinator and peer lines: Part 4 reads `origin` before `isMeta`; the premise names `isMeta: true`.
- Premises, pricing input: Part 2 names every usage key, `input_tokens` as total input, the 1-hour split, and asks the builder to quote the library's reading of `cache_write_1h_tokens`.
- Premises, usage per `message.id`: Part 2 and Part 3 count usage and cache rewrites once per message (C7, C8, C11).
- Premises, the 1-hour rate: Part 2 and C8.
- Premises, `git-routes.ts:84`: now "imported at 84 and called at 465".
- Premises, the `turns.ts` range: now 196-224.
- Cases, `npm run test:checks`: removed from "Verify before you report".
- Cases, the old ASCII gate: the perl gate of `spec.md` named.
- Cases, `docs/HELP.md`: the bullet that edited it is gone; the brief lists `docs/HELP.md:37,304` and `README.md:29,30` for the report to mark, a false sentence named for the orchestrator.
- Cases, the guarded entries: all named (G1, G6, G7, G28, G30, G33, G40, G44, G55, G69, G84, G86, G87, G94, G101, G104, G147, G148, G149, G157, G163), the new transcript outcomes placed in G40's `readTurns` test, fixtures synthetic.
- Cases, G69's Code line after the move: the orchestrator brings the G69 and G94 Code lines up to date at landing; the report names them (Part 5).
- Cases, the base copy: named under "What is on the tree", unpacked at preparation.
- Cases, `README.md` in the name grep: verify item 2 greps `README.md`.
- Cases, the folder rule: the owner index goes to `views/shared/changes/groups/` (8 to 10), the price and agent-usage modules to `server/sessions/stores/` (8 to 10), `commands.svelte.ts` and its split into a new folder `state/sessions/terminal/commands/` that replaces the file (10 stays 10).
- Cases, key and id cases: the section "Keys and ids this step introduces".
- Cases, C7: rewritten from the transcript's facts in local time (last prompt 21:40 on 15 Dec, no 16 Dec date line, the two rewrites in the 16:32 turn).
- Cases, C19 on unchanged places: removed; C5's and C13's clauses on unchanged behaviour removed.
- The question: C5 and C7 are buildable as rewritten; C8 and C11 now fail on doubled usage; C14 is defined; C17 now checks the row. The drawing items have the look as their proof, which the plan's look rule gives at landing.
- Implied inputs: added as cases or requirements: Codex (C19, Parts 1 and 2), turns without a prompt and several `turn_duration` records (Part 2), repeated usage, 1-hour writes, an unknown model in a turn, `<synthetic>` (Part 2), compaction (no row), no prompt at all (Part 2), no git repository (C20), stage-and-commit and Amend with `listed`, a merge in progress, a deposit mirror, duplicated paths, a path with a space (C5, Part 1), symbolic links (Part 1), Suggest with `listed` (Part 1, `git-diffs.ts`, `git-message.ts` on the list), a peer with no title (C14), an empty result (C15), a transcript tab already open and a prompt not found (Part 2), a project folder in a repository and a `project.yml` that is a folder or a link (C17), the approval of a project folder's command (Part 5), a growing agent transcript (C21). A triple backtick in an exported result no longer arises, since the export writes no result.
- Dictated text, "<1 min": replaced by whole minutes rounded up, least "1 min", the ruled shape.
- Dictated text, "From session <name>" for a hand-back: hand-backs stay out (decision 8).
- Dictated text, `commands.add_tip`: Part 5 rewords it for a folder.
- Dictated text, "Server not reachable": the words are fixed by the approved screen list; they name the row's state in three words where `unreachableAnswer` is a sentence for a failed request, so the two do not name one thing in two ways within one place. Kept as ruled.
- Paths and shapes: `limited.ts`, `git-diffs.ts`, `git-message.ts`, `DepositRepo.svelte`, `transcript.yml` added; `stamps.ts` not needed, since the new `agent-usage.ts` reads the file. The saved keys `scope` and `owner`, `listed`, the payload's turn records, the agent fields, the `message` role, `from` and `result` are oculus's own page and server shapes, listed as reversible decisions; the export gains only the screen's own heads. Size: `repositories.svelte.ts` and `model-sessions.ts` are split by concern if they pass 880.

Agent usage: a4c38be1cd079e7a3, claude-opus-5-5, 231843 tokens, 82 tool uses, 9 min.
