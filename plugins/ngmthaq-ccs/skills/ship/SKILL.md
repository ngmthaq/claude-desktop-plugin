---
name: ship
description: "Open a pull request (PR) or merge request (MR) with a fully filled template — from the committed git changes, the ticket, and the plan — on GitHub, GitLab or Bitbucket. Uses the platform MCP, the gh / glab / Bitbucket CLI when no MCP is available, or Claude browser control when neither is. Use when: opening a PR, creating a MR, writing a PR description, 'ship this', 'raise a PR', /ngmthaq-ccs:ship. Also the last stage of ngmthaq-ccs:pipeline. (Formerly pull-request create.)"
---

# Ship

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

This skill opens a PR/MR. It fills the project's PR template from git changes, tickets, and plans. Then, after the user says "yes", it creates the PR. **It never changes code.**

## Before step 1

Load the shared PR files from the plugin's `shared/` folder, in order. The other PR skills use them too: follow only what they say for `ship`.

1. [PR ACCESS METHOD](../../shared/PR_ACCESS_METHOD.md) — find the platform and choose how to read and write PR data.

## Steps

Load the step files in order. Do not skip them or only skim them.

1. [Step 1 — Find the PR Template](./references/step-01-find-the-pr-template.md)
2. [Step 2 — Choose the Target Branch](./references/step-02-choose-the-target-branch.md)
3. [Step 3 — Collect Context](./references/step-03-collect-context.md)
4. [Step 4 — Fill the Template](./references/step-04-fill-the-template.md)
5. [Step 5 — Create the PR](./references/step-05-create-the-pr.md)

## Rules

- Follow the [Output Rules](../../shared/AGENT_RULES.md#output-rules): no AI attribution, and secrets become `[REDACTED]`.
- The user **must** commit their changes first, because this skill uses `git diff` to collect context. Inside `ngmthaq-ccs:pipeline`, the pipeline's commit step does this (with the user's "yes") before this skill starts.
- Inside `ngmthaq-ccs:pipeline`, use the target branch the user named in the request, if any, and still confirm it in Step 2. Take the ticket, the plan file, and the verify report from the pipeline in Step 3.
- Always use the target branch the user chose in Step 2 as the base branch for the diff and the PR.
- If the git diff is very large (more than 300 lines), sum it up by file or module. Do not list every line.
- Never push or create the PR without a clear "yes".
