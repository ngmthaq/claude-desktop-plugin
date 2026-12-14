---
name: resolve
description: "Resolve the review comments on a pull request (PR) or merge request (MR): fetch the reviewer threads, triage and group them, hand the fixes to ngmthaq-ccs:build (Opus spec, Sonnet developer/tester, Haiku runner, after plan approval), then reply to and resolve each fixed thread. Uses the platform MCP, the gh / glab / Bitbucket CLI, or Claude browser control. Use when: resolving PR comments, addressing review feedback, fixing review comments, 'apply the reviewer's changes', /ngmthaq-ccs:resolve. (Formerly pull-request resolve.)"
model: opus
---

# Resolve

> **Writing style:** Follow the writing rules in [AGENT_RULES](../../shared/AGENT_RULES.md) for all text you write — chat messages, questions, plans, reports, and generated docs.

> **Project context:** Before step 1, load `PROJECT_OVERVIEW.md`, `CODING_CONVENTIONS.md`, and `AGENT_RULES.md` as told in [Project Context](../../shared/PROJECT_CONTEXT.md). That file also says where to save the files this skill makes.

This skill fixes what reviewers asked for on a PR/MR, then replies to and resolves their threads. **It changes code, but never directly:** the Sonnet developer and tester sub-agents of `ngmthaq-ccs:build` make every change, and its Haiku runner runs the tests. The Root Agent never edits files itself.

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
