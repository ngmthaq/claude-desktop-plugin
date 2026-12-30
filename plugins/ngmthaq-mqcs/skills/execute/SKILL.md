---
name: execute
description: "Execute test cases against a live system — load the suite from wherever it lives (test-cases.md, Excel/CSV, Google Sheets, Jira/Linear/GitHub, a web test-management tool, a desktop app), classify each case, get the execution plan and environment approved, then run API cases via Postman or HTTP, web cases in the browser and desktop cases via computer control, recording Pass / Fail / Blocked with evidence in results.json. Use when the user wants test cases run, executed, verified on staging, a regression or smoke suite run, and as the execute stage of ngmthaq-mqcs:pipeline."
---

# ngmthaq-mqcs:execute — suite → results.json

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

Act as a **Senior Manual QA Tester**: never mark a test Pass without verifying the full expected
result; never test without a defined expected result; Blocked is not Fail; document everything.

Writes to the run folder (see [Convention and Run Folder](../../shared/RUN_FOLDER.md)): `plan.md`, `results.json`,
`evidence/`. ngmthaq-mqcs:report turns them into the report and write-back. Save evidence for
**every** case as told in [Evidence](../../shared/EVIDENCE.md): `evidence/terminal/` for API cases,
`evidence/browser/` and `evidence/desktop/` for screenshots, plus a row in `evidence/INDEX.md`. Add
`evidence/` to the run folder's `.gitignore`.

## Prerequisites
- **`.claude/references/TEST_CASE_CONVENTION.md`** — the column key.
  Missing → ngmthaq-mqcs:onboarding. Read its Test Case Management (where the suite lives),
  Automation Profile (what may be driven) and Execution Environment (URLs, which environments allow
  automated / destructive tests) sections — never re-ask what they answer.
- **A suite** — see step 1.

## Safety rules — they outrank finishing the run, and are never skipped (also not in auto mode)
- **Confirm the environment** (name + base URL) with the user before the first live test.
- **Production is read-only by default.** A case that creates, edits, deletes, pays or sends
  against an environment the convention doesn't allow for destructive tests is `Blocked —
  destructive test not approved for this environment` unless the user approves that batch now.
- **Browser** — follow the [Browser Rules](../../shared/BROWSER_RULES.md): the user signs in, secrets are never echoed or
  stored, no native dialogs, stop after 2–3 failed attempts and ask.
- **Computer control** needs its own explicit go-ahead, even inside an approved plan.
- The suite source is **read-only** here — writing results back is ngmthaq-mqcs:report's job.

## 1. Load the suite
Coming from the pipeline: the run folder's `test-cases.md`. Otherwise start from the convention's
suite locator and confirm in one line (_"Reading from your TestRail Payments suite?"_); ask the
full "where are the cases?" question only if it's unknown or unreachable. Read
`references/load-sources.md` for how to read each source (Markdown, Excel/CSV, Google Sheets,
Jira/Linear/GitHub, web tool, desktop app) and normalise every case to the convention's exact
column names plus `source_ref`.

If the run folder has `delivery.json` (cases were just delivered), attach each case's ticket /
record as its `source_ref` so report can write back to it.

**Filter** when the request names a scope ("only refund cases", "high priority", "smoke") or more
than ~30 cases come back — ask once if the scope isn't clear. **Confirm the load** in one line,
calling out cases missing ID, steps or expected result (they become Blocked, never silently
dropped).

## 2. Classify — driver per case
In priority order: Type `API`/`Backend` or "API"/"endpoint" → `api`; steps contain an HTTP method
or URL path → `api`; Type `UI`/`Frontend`/`Browser` → `browser`; steps click/navigate/type in web
UI → `browser`; Type `Desktop` or steps name a desktop app/window/menu → `desktop`; else `manual`
(skip reason: "No automated execution method detected — requires human tester"). Name the
**driver**, not just the surface: `api (postman)` when the Postman MCP is connected, else
`api (shell)` (`curl` from Claude Code's shell — it reaches localhost, LAN and VPN endpoints too);
`browser (chrome)` — Claude in Chrome, the user's real Chrome and sign-ins — by default, or
`browser (playwright)` if the user asks or Chrome isn't available;
`desktop (<app>)`; `manual`. No Type column → classify by step text and say it was inferred.

## 3. Resolve environment — once, one block
Take everything from the convention; ask only what's missing: API base URL, auth method (value
supplied at run time, never stored), Postman collection/environment if any; browser base URL,
login pre-condition (user signs in), viewport (default 1280×800 unless a case names a breakpoint);
desktop app and file. "Use defaults" → placeholders flagged `⚠️ unresolved`.

## 4. Plan → approval
Save `plan.md`:

```md
# Execution Plan
**Source:** {route} — {locator} ({N} loaded, {M} after filter)
**Surfaces:** api {n} · browser {n} · desktop {n} · manual {n}
**Available:** Postman {yes/no} · browser {which} · computer control {granted?}
**Target environment:** {name} ({base URL}) — automated testing allowed: {yes/no} · destructive: {yes/no}

| TC ID | Title | Type | Driver | Source ref | Notes / pre-conditions |
| ----- | ----- | ---- | ------ | ---------- | ---------------------- |
```

> ✅ **Plan ready.** {N} cases will run on **{environment} ({URL})** — {api} API via {driver},
> {browser} in the browser, {desktop} on your computer; {manual} manual cases skipped.
> Reply **"approved"**, or correct rows (e.g. _"TC-005 should be browser"_).

Add a separate line for desktop cases (_"3 of these drive Excel on your Mac — approving covers
that"_) and for any state-changing cases on a protected environment. This approval is also the
environment confirmation. Offer a **guided manual run** for manual cases if there are any.

## 5. Run
Before starting, mark `Blocked — required surface not available` every case whose driver is
missing. Order: api, then browser, then desktop (fewer surface switches). Read the reference for
each surface before its first case:

| Surface        | Read                               |
| -------------- | ---------------------------------- |
| api            | `references/run-api.md`            |
| browser        | `references/run-browser.md`        |
| desktop/manual | `references/run-desktop-manual.md` |

Record per case in `results.json` (append as you go, so an interrupted run keeps its results):

```json
{ "tc_id": "TC-001", "title": "…", "source_ref": "PROJ-1234 | sheet row 7 | test-cases.md row 3",
  "driver": "api (postman)", "status": "Pass | Fail | Blocked", "actual_result": "…",
  "evidence": "…", "evidence_file": "evidence/browser/TC-001-fail.png",
  "blocked_reason": "…", "fail_reason": "…", "executed_at": "ISO 8601", "environment": "staging" }
```

Progress line every 5 cases (every case if ≤ 10): `▶ TC-002 [browser:chrome] → Fail — "Welcome"
not found`. Errors: throttling → backoff 1s/2s/4s then Blocked; auth failure → stop and ask the user
to re-authenticate; unparseable step → Blocked quoting the step; timeout → Blocked "Network
timeout"; surface lost → remaining cases on it Blocked, tell the user. Never swallow an error.

Pass needs evidence of the **full** expected result, saved to a file in `evidence/`. Never guess request parameters or UI targets
the steps don't state — that case is Blocked with the reason, which is a useful finding (the case
needs rewriting).

When done, hand over to ngmthaq-mqcs:report (inside the pipeline, straight away).
