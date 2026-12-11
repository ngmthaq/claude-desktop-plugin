# Step 4 — Apply Correctness Review

Look for correctness bugs in the diff. Follow the **[Code Review Reference](../../../shared/CODE_REVIEW_REFERENCE.md)**. It brings the habits of Claude Code's built-in `/code-review` skill. Use it as a reference only: do not run the `code-review` skill, and do not call `ReportFindings`.

1. Read each changed hunk and the code around it. Read the callers of every changed function.
2. List the possible bugs from the reference's checklist (logic, null paths, error handling, async, API use, regressions, `CLAUDE.md` rules).
3. Write a concrete failure scenario for each one. Drop any you cannot write a scenario for.
4. Run the **verification pass**: read the code again and mark each finding `CONFIRMED` or `PLAUSIBLE`. Drop what the code already handles.
5. Map the severity to `CRITICAL` / `HIGH` / `MEDIUM` / `LOW` with the reference's table.

For each finding, write down:

- **File and line** (from the diff)
- **Verdict** (`CONFIRMED` / `PLAUSIBLE`)
- **Failure scenario** (inputs or state → wrong output or crash)
- **Severity**
- **Suggested fix**

Leave cleanups (naming, duplication, structure) to Step 5.
