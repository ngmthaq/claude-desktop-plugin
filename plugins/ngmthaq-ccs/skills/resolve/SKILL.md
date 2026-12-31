---
name: resolve
description: "Resolve the review comments on a pull request (PR) or merge request (MR): fetch the reviewer threads, triage and group them, hand the fixes to ngmthaq-ccs:build (Opus spec, Sonnet developer/tester, Haiku CLI runner, after plan approval), run the browser cases with ngmthaq-ccs:verify, then reply to and resolve each fixed thread. Uses the platform MCP, the gh / glab / Bitbucket CLI, or Claude browser control. Use when: resolving PR comments, addressing review feedback, fixing review comments, 'apply the reviewer's changes', /ngmthaq-ccs:resolve. (Formerly pull-request resolve.)"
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

> **Focus rules:** Before your first message, read [FOCUS_RULES](../../shared/FOCUS_RULES.md) (once per session) and follow it in every chat message: main point first, no filler, one next action at the end.

> **Writing style:** Follow the writing rules in [AGENT_RULES](../../shared/AGENT_RULES.md) for all text you write — chat messages, questions, plans, reports, and generated docs.

> **Project context:** Before step 1, load `PROJECT_OVERVIEW.md`, `CODING_CONVENTIONS.md`, and `AGENT_RULES.md` as told in [Project Context](../../shared/PROJECT_CONTEXT.md). That file also says where to save the files this skill makes.

This skill fixes what reviewers asked for on a PR/MR, then replies to and resolves their threads. **It changes code, but never directly:** the Sonnet developer and tester sub-agents of `ngmthaq-ccs:build` make every change, and its Haiku runner runs the CLI checks. `ngmthaq-ccs:verify` runs the browser / simulator cases, before the push. The Root Agent never edits files itself.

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
