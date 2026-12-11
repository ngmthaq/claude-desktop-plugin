# Code Review Reference (from Claude Code `/code-review`)

This file brings the habits of Claude Code's built-in `/code-review` skill into ccs. It is a **reference only**:

- Do not run the `code-review` skill. Do not call the `ReportFindings` tool.
- Never use its `max` or `ultra` levels. They start many sub-agents and cost a lot.
- Write findings in the report format of the skill that loaded this file.

Skills that use it: `build` (step 6 review), `review` (step 4 correctness review), `verify` (step 2 brainstorming).

---

## 1. Look for correctness bugs first

Read the diff and the code around it. Look for:

- logic errors and wrong conditions (off-by-one, `&&` vs `||`, wrong comparison);
- `null` / `undefined` / empty paths that are not handled;
- broken error handling (errors swallowed, wrong error returned, missing cleanup);
- race conditions and wrong async use (missing `await`, shared state);
- wrong use of an API or library (wrong arguments, wrong units, deprecated call);
- regressions in callers: other code that calls a changed function and now breaks;
- broken rules from the repo's `CLAUDE.md` files.

Keep cleanups (naming, duplication, structure) out of this pass. They belong to the clean-code checks.

## 2. Write each finding with a failure scenario

Every finding needs:

| Field            | What to write                                                       |
| ---------------- | ------------------------------------------------------------------- |
| File and line    | `path/to/file.ts:42` — the line where the bug is                     |
| Summary          | One sentence: what is wrong                                         |
| Failure scenario | Concrete inputs or state → the wrong output or the crash            |
| Severity         | `important` / `pre_existing` / `nit` (see below)                    |
| Verdict          | `CONFIRMED` / `PLAUSIBLE` (after the verification pass)              |

If you cannot write a concrete failure scenario, it is not a finding.

## 3. Verification pass

Before you report a finding, check it again:

1. Read the code of the finding again, plus its callers and the data it gets.
2. Try to prove the failure scenario with the real code path.
3. Drop the finding if the code already handles it, or you cannot show how it fails.
4. Mark the rest: `CONFIRMED` (you followed the path and it fails) or `PLAUSIBLE` (likely, but depends on something you cannot see).

## 4. Severity

| `/code-review` severity | Meaning                                    | ccs severity       |
| ----------------------- | ------------------------------------------ | ------------------ |
| `important`             | A bug the change adds or makes worse       | `critical` or `high` |
| `pre_existing`          | A bug that was there before the change     | `medium`           |
| `nit`                   | A minor issue                              | `low`              |

Pick `critical` over `high` when the bug loses data, breaks security, or breaks the main user flow.

Rank findings most severe first.
