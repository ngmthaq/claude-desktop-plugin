---
name: verify
description: "Verify a web app in a real browser. First check that the user allows a browser and that a browser tool is available. Then brainstorm, write a test plan with test cases, and wait for approval. Then run each test case in the browser and report Pass / Fail / Blocked with evidence. Never changes code. Uses Claude in Chrome or a Playwright MCP. Use when: test the web, test this page in the browser, check the UI, smoke test the site, manual QA in the browser, E2E check, /ngmthaq-ccs:verify. (Formerly web-test.)"
model: opus
---

# Verify

> **Session title:** as soon as you have collected enough information to know what this run is
> about (the request is understood and your first questions are answered), rename the session to a
> short, specific title — `ccs · <what> <key detail>`, at most ~50 characters, in the user's
> language, e.g. `ccs · PROJ-123 xuất báo cáo Excel`, `ccs · Fix login 500 → PR`. Use the session-rename tool when it is available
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

> **Writing style:** Follow the writing rules in [AGENT_RULES](../../shared/AGENT_RULES.md) for all text you write — chat messages, questions, plans, reports, and generated docs.

> **Project context:** Before step 1, load `PROJECT_OVERVIEW.md`, `CODING_CONVENTIONS.md`, and `AGENT_RULES.md` as told in [Project Context](../../shared/PROJECT_CONTEXT.md). That file also says where to save the files this skill makes.

This skill tests a web app in a real browser. It has three parts:

| Part | What it does                                                                 | Needs user "yes"? |
| ---- | ---------------------------------------------------------------------------- | ----------------- |
| 1    | Checks that the user allows a browser, and that a browser tool is available. | Yes               |
| 2–4  | Brainstorms (with a read-only bug skim of the change), writes a test plan, and waits for approval. | Yes               |
| 5–6  | Opens the browser, runs each approved test case, saves screenshots as evidence, and reports.      | No                |

> **This skill only tests. It never changes code.** It plans, runs tests in the browser, and reports. Coding is the job of `ngmthaq-ccs:build`. If a test fails, ask the user to run `/ngmthaq-ccs:build` with the report file to fix it. Do not start build yourself. Inside `ngmthaq-ccs:pipeline`, give the report back to the pipeline instead — the pipeline asks the user before it starts a fix round.

---

> **Inside `ngmthaq-ccs:pipeline`:** the pipeline gives you the plan file and the changed pages. Take the test ideas from the plan's acceptance criteria, and ask only what is still missing (for example the target URL). The browser permission (Step 1) and the approval gate (Step 4) stay required.

## Step-by-Step Instructions

Load the step files in order. Do not skip them or only skim them.

1. [Step 1 — Check Browser Permission](./references/step-01-check-browser-permission.md)
2. [Step 2 — Brainstorming](./references/step-02-brainstorming.md)
3. [Step 3 — Test Plan](./references/step-03-test-plan.md)
4. [Step 4 — Approval Gate](./references/step-04-approval-gate.md)
5. [Step 5 — Run Tests in the Browser](./references/step-05-run-tests-in-the-browser.md)
6. [Step 6 — Test Report](./references/step-06-test-report.md)

---

## Constraints

- **No browser without a clear "yes".** Do not open a browser until Step 1 confirms the user allows it.
- **No test run without an approved plan.** The approval gate (Step 4) is required. Do not open the browser to run tests before the user approves the test cases.
- **The Root Agent (Opus) designs the test cases; one Opus browser runner drives the browser.** Browser checks need judgement, so they never run on Haiku. There is only one browser session, so start exactly **one** `party-mode-browser-runner` (`model: opus`) for Step 5 and never two at once. The browser runner is a sub-agent so the Root Agent's context stays small. If the runner cannot reach the browser tools, drive the browser yourself and tell the user once. Codebase research in Step 2 goes to Haiku `party-mode-researcher` sub-agents (read-only), not to the Root Agent.
- **Never change code.** Do not edit production code or test files. Do not start build, or its developer or tester sub-agents. Fixes are done only when the user runs `/ngmthaq-ccs:build`.
- **Never type secrets.** If a page asks for a password, token, or payment details, stop and ask the user to type it. Never read or show secrets.
- **Only safe actions.** Do the actions in the approved test steps only. Before an action you cannot undo (delete data, send real emails, pay, publish), ask the user — even if the plan has it.
- **Do not hide failures.** Every test case ends as `Pass`, `Fail`, or `Blocked`. Report each one with evidence.
- **Save evidence to files.** Follow [Evidence](../../shared/EVIDENCE.md): one screenshot per test case in `<run folder>/evidence/browser/`, always one for a `Fail`, so `ship` can attach them to the PR.
- **Stop when stuck.** If a browser tool fails 2–3 times on the same action, stop that test case. Mark it `Blocked`, and tell the user what went wrong.
