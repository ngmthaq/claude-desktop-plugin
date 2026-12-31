# Step 7 — Summary Report to User

When the review is `accepted`, the Root Agent does two things:

1. **Save the full report** as `report.md` in the run folder, with the template below. Use the same suffix as the plan file: `plan-s1.md` → `report-s1.md`, `plan-2.md` → `report-2.md`. Never overwrite an older report.
2. **Send a short chat message**, with the [Chat Message](#chat-message) format. Do not paste the full report in the chat.

Take every fact from the sub-agent results (Step 5) and the review (Step 6). Do not make anything up.

---

## Chat Message

```md
**Done:** {what works now, in one sentence. For a bug, name the root cause that was fixed.}

- Tests: {n} pass · {n} skipped {name each skipped TC and why}
- **Not run yet:** {TC-XX list} — browser / E2E / simulator cases, run by verify. {Leave this line out if there are none.}
- Needs your eye: {skipped checks, open risks, and `medium` recommendations, one line each. Leave this line out if there are none.}
- Full report: {<run folder>/report.md}

**Next:** {the one next action}
```

List every item under "Needs your eye", even when there are more than 5. For `low` recommendations, give only the count. When there are `DEFERRED` cases, **Next** is: run `/ngmthaq-ccs:verify` with {plan file}. Inside `ngmthaq-ccs:pipeline`, leave out the **Next** line.

---

## Full Report Template (`report.md`)

```md
# Title: Summary — {short title that matches the original request}

- Classification: feature | bug
- Description: {one sentence about what was done}

---

## Goal

- {The goal that was reached — what the user asked for. For a bug, name the root cause that was fixed, not just the symptom.}

## What Changed

{2–4 sentences about what was done. For a bug, name the root cause that was fixed, not just the symptom.}

## Files Changed

| File           | Action                       | Notes                        |
| -------------- | ---------------------------- | ---------------------------- |
| {path/to/file} | created - modified - deleted | {short note on what changed} |

## Tests

| TC    | Test file / name    | Type                                                    | Result         |
| ----- | ------------------- | ------------------------------------------------------- | -------------- |
| TC-01 | {path} — {name}     | unit - integration - e2e - browser - simulator - check  | pass - skipped - deferred (not run yet) |

- Fix loop: {per failing TC: Sonnet fix tries used (n/2), spec revisions (v1 → v2), or "no failures"}

## Verification

- {Checks that ran and their results: build, lint, tests, secret/security scan. Copy them from the latest runner result (Run Result Template).}
- {Not run in build: the `DEFERRED` cases, waiting for `ngmthaq-ccs:verify`. Or "none".}

## References

| ID   | Question                  | File                         | Key links                              |
| ---- | ------------------------- | ---------------------------- | -------------------------------------- |
| R-01 | {question in a few words} | {research/R-01-<slug>.md}    | {`path:line`, … / [1] URL (version)}   |

- {Copied from the plan's `References` section, plus any research added in the fix loop or the review. Every file path is relative to the run folder.}

## Evidence

| Kind                                   | Result      | File                                  |
| -------------------------------------- | ----------- | ------------------------------------- |
| test - lint - typecheck - build - security | pass - fail | {evidence/terminal/<nn>-<kind>-<slug>.txt} |

- {Copied from `<run folder>/evidence/INDEX.md`. `ship` uses these files in the PR.}

## Review Outcome

- Decision: accepted
- Recommendations (`medium`/`low` issues that do not block, left for later): {list, or "none"}

## Follow-ups / Notes

- {Open items, risks, or next steps — or "none".}
```

---

## Usage Notes

- Every row comes from the sub-agent results and the review. The report only puts them together. It is not new work. If a fact is not written down, say so. Do not guess.
- **Tests** and **Verification** must show only what the Haiku runner really ran. If no runner result lists a check, do not say it passed. A `DEFERRED` case is never a pass.
- List every `medium`/`low` issue that the review accepted under **Recommendations**. Then the user can decide what to do next.
- **Inside `ngmthaq-ccs:pipeline`:** after the report, give control back to the pipeline. It runs verify, the commit, and the PR. Do not tell the user to run another command.
- After the report, update the `Status` column in the `## Task List` section of the plan file. Show the final state of each task (`DONE`, `SKIPPED`, `DEFERRED`, etc.).
