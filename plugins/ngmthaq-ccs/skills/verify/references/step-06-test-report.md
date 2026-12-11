# Step 6 — Test Report

Send a report to the user **as a chat message**. Use the template below. Take every fact from the test run in Step 5. Do not make anything up.

Then save the same report in the same run folder as the test plan:

- Path: `<Runs Folder>/<yyyy-mm-dd>-<slug>/verify-report.md`
- Use the same suffix as the test plan: `verify-plan-s1.md` → `verify-report-s1.md`, `verify-plan-2.md` → `verify-report-2.md`.

---

## Test Report Template

```md
# Title: Verify Report — {short title, same as the plan title}

- Classification: feature | bug
- Description: {one sentence about the result}
- Target URL: {url}
- Environment: local | dev | staging | production
- Browser Tool: {tool used}
- Plan File: {path to the plan file}

---

## Result Summary

| Total | Pass | Fail | Blocked | Skipped |
| ----- | ---- | ---- | ------- | ------- |
| {n}   | {n}  | {n}  | {n}     | {n}     |

## Test Results

| ID    | Title   | Result                          | Evidence                             | Notes                   |
| ----- | ------- | ------------------------------- | ------------------------------------ | ----------------------- |
| TC-01 | {title} | PASS - FAIL - BLOCKED - SKIPPED | {evidence/browser/TC-01-<slug>.png}  | {short note, or reason} |
| …     | …       | …                               | …                                    | …                       |

## Failures

{One block per FAIL case. Leave empty if none.}

### TC-{id} — {title}

- Steps: {the steps you ran}
- Expected: {expected result from the plan}
- Actual: {what the page showed}
- Evidence: {evidence file path, page text, console errors, failed requests}

## Blocked / Skipped

- TC-{id}: {reason}
- Leave empty if none.

## Console and Network Problems

- {Console errors or failed requests seen during the run, even in PASS cases. Or "none".}

## Next Steps

- {If there are FAIL cases: "To fix the FAIL cases, run `/ngmthaq-ccs:build` and give it this report file: {path to the report file}." Or "none".}
```

---

## Usage Notes

- Every row must come from Step 5. If you did not check something, do not say it passed.
- Remove secrets and personal data from evidence, as the [Output Rules](../../../shared/AGENT_RULES.md#output-rules) say.
- **This skill only tests. It never fixes.** Coding is the job of `ngmthaq-ccs:build`.
- If there are `FAIL` cases, ask the user to run `/ngmthaq-ccs:build` to fix them. Give the path to the report file, so build can use the failures as `bug` requests.
- Do not start build yourself. Do not start developer or tester sub-agents. Do not edit any code. Then **end the session**.
- **Inside `ngmthaq-ccs:pipeline`:** do not end the session. Give the report file back to the pipeline. The pipeline asks the user about a fix round.
