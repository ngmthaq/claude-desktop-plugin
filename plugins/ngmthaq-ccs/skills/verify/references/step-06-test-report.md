# Step 6 — Test Report

Take every fact from the test run in Step 5. Do not make anything up.

First save the full report, with the [Test Report Template](#test-report-template), in the same run folder as the test plan:

- Path: `<Runs Folder>/<yyyy-mm-dd>-<slug>/verify-report.md`
- Use the same suffix as the test plan: `verify-plan-s1.md` → `verify-report-s1.md`, `verify-plan-2.md` → `verify-report-2.md`.

Then send a short chat message. Do not paste the full report in the chat:

```md
**Result:** {n} pass · {n} fail · {n} blocked · {n} skipped

- ❌ TC-{id} {title}: expected {…}, got {…}
- ⚠️ TC-{id} {title}: blocked or skipped because {reason}
- Console or network problems: {one line. Leave it out if there are none.}
- Full report: {path to the report file}

**Next:** {the one next action}
```

List every FAIL, BLOCKED and SKIPPED case, even when there are more than 5. Do not list the PASS cases. Inside `ngmthaq-ccs:pipeline`, leave out the **Next** line.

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
- Build Plan: {path, or "none"}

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
- **From a build plan:** set the taken-over cases in the build plan's Task List from `DEFERRED` to `DONE` when all of them pass. Leave `DEFERRED` when any did not pass.
- Do not start build yourself. Do not start developer or tester sub-agents. Do not edit any code. Then **end the session**.
- **Inside `ngmthaq-ccs:pipeline`:** do not end the session. Give the report file back to the pipeline (or to `resolve`, when it started verify). The pipeline asks the user about a fix round.
