---
name: review
description: "Review a pull request (PR) or merge request (MR): fetch its description and diff, check that the code matches the ticket's requirements, run a correctness pass (modelled on the built-in /code-review), apply clean-code, security-scanner (with a secrets scan) and AAA-testing checks (when tests are present), write a review report, show one prioritized comment list that says which comments to post, and — after the user picks — post them as file + line comments. Uses the platform MCP, the gh / glab / Bitbucket CLI, or Claude browser control. Use when: code review, review PR #n, MR review, audit a PR for security, check test quality, /ngmthaq-ccs:review. (Formerly pull-request review.)"
---

# Review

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

This skill reviews a PR/MR and writes a review report. It shows one list of comments in the chat, with a priority and a post / do not post choice for each. Then it posts the ones the user picks as file + line comments. **It is read-only:** it does not change any files unless the user clearly asks for fixes — and fixes are the job of `ngmthaq-ccs:resolve` or `ngmthaq-ccs:build`.

## Before step 1

Load the shared PR files from the plugin's `shared/` folder, in order. The other PR skills use them too: follow only what they say for `review`.

1. [PR ACCESS METHOD](../../shared/PR_ACCESS_METHOD.md) — find the platform and choose how to read and write PR data.
2. [FIND TARGET PR](../../shared/FIND_TARGET_PR.md) — find the PR to work on and get its details.

## Steps

Load the step files in order. Do not skip them or only skim them.

1. [Step 1 — Fetch the Code Diff](./references/step-01-fetch-the-code-diff.md)
2. [Step 2 — Check That the Code Matches the Requirements](./references/step-02-check-requirements.md)
3. [Step 3 — Load Guides](./references/step-03-load-guides.md)
4. [Step 4 — Apply Correctness Review](./references/step-04-apply-correctness-review.md)
5. [Step 5 — Apply Clean Code Review](./references/step-05-apply-clean-code-review.md)
6. [Step 6 — Apply Security Scanner Review](./references/step-06-apply-security-scanner-review.md)
7. [Step 7 — Apply AAA Testing Review](./references/step-07-apply-aaa-testing-review.md)
8. [Step 8 — Write the Review Report](./references/step-08-write-the-review-report.md)
9. [Step 9 — Show the Comment List and Offer to Post It](./references/step-09-offer-to-post-review.md)

## Rules

- Follow the [Output Rules](../../shared/AGENT_RULES.md#output-rules): no AI attribution, and secrets become `[REDACTED]`.
- If the PR description is empty or very short, note this in the Summary as a process issue.
- Always show the full comment list (ID, priority, post?, file:line, text) in the chat. A link to `review.md` is not enough.
- Never post comments without a clear "yes". Post only the IDs the user picked.
