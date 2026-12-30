---
name: resolve
description: "Resolve the review comments on a pull request (PR) or merge request (MR): fetch the reviewer threads, triage and group them, hand the fixes to ngmthaq-ccs:build (Opus spec, Sonnet developer/tester, Haiku CLI runner, Opus browser runner, after plan approval), then reply to and resolve each fixed thread. Uses the platform MCP, the gh / glab / Bitbucket CLI, or Claude browser control. Use when: resolving PR comments, addressing review feedback, fixing review comments, 'apply the reviewer's changes', /ngmthaq-ccs:resolve. (Formerly pull-request resolve.)"
model: opus
---

# Resolve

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

This skill fixes what reviewers asked for on a PR/MR, then replies to and resolves their threads. **It changes code, but never directly:** the Sonnet developer and tester sub-agents of `ngmthaq-ccs:build` make every change, and its runners run the tests (Haiku for CLI checks, Opus for browser / simulator checks). The Root Agent never edits files itself.

## Before step 1

Load the shared PR files from the plugin's `shared/` folder, in order. The other PR skills use them too: follow only what they say for `resolve`.

1. [PR ACCESS METHOD](../../shared/PR_ACCESS_METHOD.md) — find the platform and choose how to read and write PR data.
2. [FIND TARGET PR](../../shared/FIND_TARGET_PR.md) — find the PR to work on and get its details.

## Steps

Load the step files in order. Do not skip them or only skim them.

1. [Step 1 — Fetch Reviewer Comments](./references/step-01-fetch-reviewer-comments.md)
2. [Step 2 — Triage and Group Comments](./references/step-02-triage-and-group-comments.md)
3. [Step 3 — Resolve via Build](./references/step-03-resolve-via-build.md)
4. [Step 4 — Reply to and Resolve Threads](./references/step-04-reply-to-and-resolve-threads.md)
5. [Step 5 — Summary Report](./references/step-05-summary-report.md)

## Rules

- Follow the [Output Rules](../../shared/AGENT_RULES.md#output-rules): no AI attribution, and secrets become `[REDACTED]`.
- The **build approval gate is required**. No fix is made until the user approves the plan.
- Only act on comments that point to a real file + line and ask for a clear change. Skip resolved threads, outdated comments, praise, and unclear notes. Report why you skipped each one.
- Never push, reply to, or resolve threads without a clear "yes".
