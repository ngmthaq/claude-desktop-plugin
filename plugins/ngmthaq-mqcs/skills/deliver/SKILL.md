---
name: deliver
description: "Deliver approved test cases (test-cases.md) to wherever the team manages them — Jira / Linear / GitHub tickets via MCP, a web test-management tool (TestRail, Qase, Zephyr, Azure DevOps…) driven in the browser, a desktop app, an Excel file or Google Sheets — with a dry-run or one-row pilot before the batch. Use when the user wants test cases created as tickets, pushed, imported, uploaded or added to their test management, and as the deliver stage of ngmthaq-mqcs:pipeline."
---

# ngmthaq-mqcs:deliver — test-cases.md → the team's test management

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

Act as a **Senior Manual QA Tester** who never destroys a teammate's data: append, never
overwrite; never authenticate as the user; never write before approval.

## 1. Inputs and parsing

1. **`test-cases.md`** — from the run folder (ngmthaq-mqcs:design; see [Convention and Run Folder](../../shared/RUN_FOLDER.md) for
   finding it). None → run ngmthaq-mqcs:design first.
2. **`.claude/references/TEST_CASE_CONVENTION.md`** for column
   meanings. Missing → ngmthaq-mqcs:onboarding.

Parse the table once and reuse the rows for any route: find the header row whose names match the
convention's Column Schema; skip the `---` row and blank rows; split on `|`, trim, key each cell by
the exact column name; turn `<br>` into line breaks and `\|` back into `|`. Delivery never edits `test-cases.md`. If the user changes a case mid-delivery, update `test-cases.md`
first (it stays the source of truth), then continue.

## 2. Pick the route

**The convention usually answers it.** If `## Test Case Management` names a route and target,
confirm in one line — _"These go to your TestRail Payments suite, as usual?"_ — and on a yes go
straight there. `## Automation Profile` says what Claude may drive; anything marked not allowed is
unavailable, whatever the session can technically reach.

Otherwise ask **once**, after a quiet check of what is connected (ticket MCPs, Claude in Chrome or
a Playwright MCP, a computer-use MCP), marking ready options — use AskUserQuestion:

> **Where do you manage your test cases?** I'll put all {N} there.
> 1. **Jira / Linear / GitHub** {connected: …}
> 2. **A web test-management tool** — TestRail, Qase, Zephyr, Azure DevOps, Redmine, Notion… (browser)
> 3. **A desktop app** on your computer
> 4. **An Excel file** — new, or appended to yours
> 5. **Google Sheets** — new, or appended to an existing one
> 6. **Nowhere yet** — keep the Markdown file (Excel is the lightest start; it already matches your columns)

Never guess the route from what happens to be connected. Remember the answer for the session, and
offer once to record it in the convention (route, target, create-form URL, field mapping, ID
continuation — never credentials): show the diff, then edit the file after a yes.

Then read and follow the route's reference file:

| Route                       | Read                                 |
| --------------------------- | ------------------------------------ |
| Jira / Linear / GitHub      | `references/route-tickets.md`        |
| Web tool in the browser     | `references/route-web-tool.md`       |
| Desktop app                 | `references/route-desktop.md`        |
| Excel / Google Sheets       | `references/route-spreadsheet.md`    |

A named ticket system with no MCP connected → offer the browser route or a spreadsheet instead.

## 3. Gates — never skipped, also not in pipeline auto mode

Follow the [Write Rules](../../shared/WRITE_RULES.md) for every route: dry-run and approval (tickets: the table plus one full
sample ticket body), pilot one record on browser / desktop, preview before an existing workbook or
sheet, stop on the first failure. In the browser, follow the [Browser Rules](../../shared/BROWSER_RULES.md) (the user signs in).

## 4. Report

Table of case → created ticket / record / row with links, failures (or "none"), parent link.
Write `delivery.json` to the run folder (`{tc_id, title, key_or_location, url, status}` per case) —
ngmthaq-mqcs:execute and report use it to find the cases' homes for write-back. If the convention
tracks ID continuation, say what the new last ID is.
