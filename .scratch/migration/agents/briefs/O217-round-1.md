# O217, repair round 1

The rules file `agents/spec.md`, the brief `agents/briefs/O217.md` and the cases ruling `agents/briefs/O217-cases.md` still hold. This round changes what each finding below names and nothing else. The review is `agents/reviews/O217-refuter.md`.

## Paths this round writes

- `src/lib/server/sessions/stores/transcripts.ts`
- `.scratch/migration/agents/reviews/O217-report.md` (your report, rewritten whole for the round)

## Rulings

1. **Behaviour B1: a stand-in record shows the session as it stands now.**
   - What is wrong: until the background pass ends, a stand-in record shows the age, model and state of the file's first piece. A session started days ago and active now reads "2 days ago", sorts low in its workspace and shows `ended`.
   - What to change: in `standIn`, take from the tail accumulator every field that says where the session stands now, when the tail holds it, as `cwd` is taken now. These are `lastActivity`, `model`, `effort`, `branch`, `permissionMode`, `lastPrompt`, `pending`, `lastKind`, `lastToolIds` and `turnOpen`. Do this before `stateOf` judges the state, so the state is judged by the tail.
   - What does not change: the fields that count over the whole file (`prompts`, `messages`, `tokens`, `cache`, `tools`, `files`, `agents`, `timeline`) and those the head holds (`firstCwd`, `started`, `firstPrompt`, `aiTitle`, `agentName`) stay the head's until the pass ends.
   - The doc comment of `standIn` says which fields come from which piece.
   - Case B1, to run and quote, first on the round's starting tree and then after the change: a transcript over the limit whose first piece is days old with model `model-old` and ends in a finished turn, and whose last piece is minutes old with model `model-new` and has a tool call open. Expected after the change: the stand-in's `lastActivity`, `model` and `state` equal `readSession`'s for the same file. Its `prompts` and `messages` are the first piece's.
   - The cases C1 to C16 still hold. Run them again and quote them.
2. **Standards ST1: two comments state a bound the code does not keep below 16 MiB.**
   - Where: `transcripts.ts:12` and the doc of `maxFirstReadBytes` at `transcripts.ts:80-83`.
   - What to change: make them true. A scan folds at most `maxFirstReadBytes` of a file it answers whole. A file over that limit is answered by a stand-in that reads one piece at each end, whatever the limit.
3. **Proof P1: every DONE row quotes a run taken after the last change.** Run every check of the brief's "Verify before you report" after your last edit of this round, in the brief's order, and quote those runs. If an edit comes after a check, run that check again.

## The two points not in this round

- Spec S1 (the inline `python3` that changed the case-run program) is a finding of an unapproved script. It is raised to Axel as an open item and is not yours to close. Write no script this round that the brief does not build. A file is changed with your edit tool.
- Standards ST2 (`history.test.ts` timing out under load) is no finding of the step. Rerun a test that times out with `--testTimeout=60000` and quote both runs.

## Report

Rewrite `.scratch/migration/agents/reviews/O217-report.md` in the brief's report shape. Its first line says whether everything in the brief and in this round is done. It quotes the first run of case B1 on the round's starting tree, and then the final runs.
