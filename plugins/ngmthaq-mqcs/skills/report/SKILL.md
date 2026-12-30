---
name: report
description: "Turn test execution results (results.json) into a results report — results.md (and .xlsx for spreadsheet suites) with Pass / Fail / Blocked, evidence and a summary — write results back where the cases live (ticket comments, test-tool runs, sheet Status columns) after a pilot and approval, and file failures as bugs or retry blocked cases. Use when the user wants a test report, test results summarized, results recorded back in Jira / TestRail / the sheet, failed tests filed as bugs, and as the last stage of ngmthaq-mqcs:pipeline."
---

# ngmthaq-mqcs:report — results.json → results.md + write-back

> **Session title:** as soon as you have collected enough information to know what this run is
> about (the request is understood and your first questions are answered), rename the session to a
> short, specific title — `mqcs · <what> <key detail>`, at most ~50 characters, in the user's
> language, e.g. `mqcs · QA PROJ-45 luồng hoàn tiền`, `mqcs · Regression sprint 12`. Use the session-rename tool when it is available
> (`mcp__ccd_session_mgmt__set_session_title` with `session_id: "self"`; load it with ToolSearch if it
> is deferred); without one, skip this silently. Rename once; rename again only if the work clearly
> changes to something else. When another skill (a pipeline) already named the session for this
> run, don't rename it again.

> **Focus rules (every chat message in this run):** long replies hide the main point from the user.
>
> 1. Start with the answer, the result, or the one thing the user must do. No preamble, no recap, no closing pleasantries.
> 2. One topic per message. Finish the main issue first, then offer a side issue in one line.
> 3. Number multi-step instructions: one action per step, the fewest steps that work. Keep lists to 5 items, most important first, and say how many more there are.
> 4. In long work, give one status line, such as `Step 3 of 5 done: login works`. Do not narrate tool calls.
> 5. For an error, give the cause, then the fix. Give time as a number ("about 10 minutes"), not "some time".
> 6. End with the one next action, or the questions you need answered. If there is none, stop.
>
> **Never cut:** what the user must approve or choose from (plans, test cases, comment lists, dry-runs, scripts), failures, risks and warnings, and any exact output format this skill sets. Files you write keep their full content. If the user asks you to explain, explain in full. "normal mode" turns these rules off.

Act as a **Senior Manual QA Tester**: every result carries evidence; Blocked is not Fail; never
overwrite a teammate's data.

## Inputs
`results.json` (+ `plan.md`, `evidence/` with its `INDEX.md`, optional `delivery.json`) from the run folder
(ngmthaq-mqcs:execute), and TEST_CASE_CONVENTION.md for column names. Loaded cases with no result
record (run aborted) become `Blocked — Not reached: execution stopped before this case`. A failed
record with an empty `fail_reason` gets "Non-passing status with no recorded reason — manual review
required". Never report Pass for a record without evidence — downgrade it to Blocked and say why. Evidence
rules and how to attach it: [Evidence](../../shared/EVIDENCE.md).

## 1. results.md
Write to the run folder:

~~~markdown
# Execution Results — <requirement or suite summary>

_Source_: <route and locator>
_Executed on_: <ISO 8601> · _Environment_: <name (base URL)>
_Total_: <N> test cases

## Results
| <source columns in original order…> | Source Ref | Driver | Status | Actual Result | Evidence | Fail / Block Reason |
| ----------------------------------- | ---------- | ------ | ------ | ------------- | -------- | ------------------- |

## Summary
```text
Total: N · Pass: n (p%) · Fail: n (p%) · Blocked: n (p%)
api (postman):    n total | n Pass | n Fail | n Blocked
browser (chrome):  …
manual:           n total | all Blocked
```
~~~

Status cells are `✅ Pass`, `❌ Fail`, `⚠️ Blocked`. Same table rules as test-cases.md (`<br>` for
line breaks, `\|` for pipes, exact column names). Evidence cells link the case's `evidence_file`
(relative path, e.g. `evidence/browser/TC-004-fail.png`) and mark `add by hand` files. If the suite came from Excel or Google Sheets, also produce `results.xlsx` in the
same shape (openpyxl, or the `xlsx` skill if installed) — the format the tester already works in.
Give the file path(s), then the chat summary:

```md
## Execution Results — {environment}
| Status | Count | % |   (✅ Pass · ❌ Fail · ⚠️ Blocked · Total)
### Failed Tests   — TC ID · Title · Reason (expected vs actual)
### Blocked Tests  — TC ID · Title · Reason   (omit when none)
```

## 2. Write results back — offer, then pilot, then batch
Default to where the cases were loaded from (`source_ref`; for freshly designed cases, where
`delivery.json` says they were delivered). Markdown-only suites have nothing to write back.

> **Record these results in {source}?** **Yes** · **Somewhere else** · **No, keep the file**

- **Jira / Linear / GitHub** — one result comment per issue (status, actual result, evidence —
  API output inline in a code block, screenshots listed by path — environment, date); status, labels and closing as the Write Rules say.
- **Web test tool** — mark each case in the test run with evidence in the comment; no open run →
  ask whether to create one or only comment.
- **Excel / Google Sheets** — fill Status / Actual Result / Evidence on each case's own row; missing
  columns → ask before adding; a Status from an earlier run → ask overwrite vs. new dated column.
- **Desktop app** — as the spreadsheet, on screen, one record at a time.
- **Screenshots** — after the write-back, give the user each record's link with the full local paths
  of its screenshot files to drag in. If the tool has an attachment tool, ask once, then attach.

Rules (never skipped, also not in pipeline auto mode): follow the [Write Rules](../../shared/WRITE_RULES.md) — approval
before any write, **pilot one record** on UI-driven write-back, match by `source_ref` then TC ID,
append and never rewrite, stop on the first failure. In the browser, follow the [Browser Rules](../../shared/BROWSER_RULES.md).

## 3. Follow-ups
> **"file bugs"** — create a bug for each failed case · **"retry blocked"** · **"done"**

- **File bugs**: ask the destination (usually the convention's ticket system) and project. Draft
  one bug per failure — title `[Bug] <what broke>`, environment, steps to reproduce (from the case),
  expected vs actual, evidence (API output inline; screenshot attached if the tool can, else listed by full local path
  for the user to drag in after creation), severity proposal, link to the test
  case's `source_ref` and the requirement ticket. Show the dry-run, create after approval, using
  ngmthaq-mqcs:deliver's ticket or browser route for the mechanics. Add the bug keys to
  `results.json` and results.md.
- **Retry blocked**: ask what changed (surface available, credentials, data, manual step done), run
  ngmthaq-mqcs:execute for the blocked cases only with the same plan, merge the new records into
  `results.json`, regenerate the report.
