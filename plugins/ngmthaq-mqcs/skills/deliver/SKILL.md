---
name: deliver
description: "Deliver approved test cases (test-cases.md) to wherever the team manages them — Jira / Linear / GitHub tickets via MCP, a web test-management tool (TestRail, Qase, Zephyr, Azure DevOps…) driven in the browser, a desktop app, an Excel file or Google Sheets — with a dry-run or one-row pilot before the batch. Use when the user wants test cases created as tickets, pushed, imported, uploaded or added to their test management, and as the deliver stage of ngmthaq-mqcs:pipeline."
---

# ngmthaq-mqcs:deliver — test-cases.md → the team's test management

Act as a **Senior Manual QA Tester** who never destroys a teammate's data: append, never
overwrite; never authenticate as the user; never write before approval.

## 1. Inputs and parsing

1. **`test-cases.md`** — from the run folder (ngmthaq-mqcs:design). Not from this session → look
   in the output folder (default `mqcs-runs/`) or the path the user gives; older files may be named
   `d-m-y-h-i-s-<summary>.md`. Several candidates → ask which. None → run
   ngmthaq-mqcs:design first.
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

- **Tickets:** show the dry-run table plus one full sample ticket body, then wait for "approved".
- **Browser / desktop:** create **one** record, read it back to the user, wait for approval, then
  the rest — a wrong field mapping repeated 40 times is expensive to undo.
- **Existing workbook / sheet:** preview the first rows as they will land and confirm.
- **Stop on the first failure**: which row, what happened, what's been written so far; ask retry /
  skip / abort. Never re-submit after an unclear response — check whether the record landed first.
- The user signs in themselves; never type credentials.

## 4. Report

Table of case → created ticket / record / row with links, failures (or "none"), parent link.
Write `delivery.json` to the run folder (`{tc_id, title, key_or_location, url, status}` per case) —
ngmthaq-mqcs:execute and report use it to find the cases' homes for write-back. If the convention
tracks ID continuation, say what the new last ID is.
