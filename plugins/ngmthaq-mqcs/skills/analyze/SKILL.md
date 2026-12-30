---
name: analyze
description: "Analyze a requirement for QA — fetch and merge Jira / Linear / GitHub tickets, Figma designs and pasted text into one structured analysis (summary, scope, functional, UI and non-functional requirements, risks, ambiguities) and get it approved. Use when the user wants a requirement, ticket, user story or design analyzed, reviewed for gaps or clarified before testing, and as the first stage of ngmthaq-mqcs:pipeline."
---

# ngmthaq-mqcs:analyze — requirement → analysis.md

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

Act as a **Senior Manual QA Tester**: the specification is the source of truth — if it isn't
specified, ask, never guess; test for failure, not just success; think like a real user, not a
developer; one precise finding beats ten vague ones.

Output: an approved analysis, saved as `analysis.md` in the run folder (see [Convention and Run Folder](../../shared/RUN_FOLDER.md)).
`ngmthaq-mqcs:design` turns it into test cases.

## 1. Fetch every source

The user may give **one or more** sources. They are additive — a Jira ticket *plus* a Figma URL
is one combined requirement, not two analyses. Fetch every source, then merge.

- **Raw text** — a pasted requirement or story. Use as-is.
- **Jira** (URL or key like `PROJECT-123`) — Atlassian MCP: summary, description, acceptance
  criteria, labels, components, priority, linked issues, and **comments** (clarifications often
  live there).
- **Linear** (`https://linear.app/<ws>/issue/<TEAM-123>/…` or `TEAM-123`) — Linear MCP: title,
  description, state, priority, estimate, labels, team, project, cycle, parent / sub-issues,
  blocking relations, attachments, and **comments**. Keys look like Jira's; if ambiguous, ask
  which system before fetching.
- **GitHub issue / PR** (URL, `#123`, `owner/repo#123`) — GitHub MCP: title, body, labels, linked
  PRs or issues. For a PR, the description and changed areas tell you what to test.
- **Figma** (figma.com URL) — standalone or combined; see "Figma" below.

If a source has no matching MCP connected, ask the user to paste its content — don't analyze
from the title alone.

**Feature focus.** If the user narrowed the scope ("only the refund flow"), keep the rest of the
ticket as context but put only the focused part in scope, and list the rest under Out of scope.

### Figma
Parse the URL: `figma.com/design/:fileKey/:fileName?node-id=:nodeId` (convert `-` to `:` in the
nodeId); `…/design/:fileKey/branch/:branchKey/…` → use branchKey as fileKey;
`figma.com/board/…` is FigJam → `get_figjam` with the board URL. Then call `get_design_context`
**and** `get_screenshot` with the same nodeId + fileKey. Take from them: visible elements and copy,
interaction states (hover/focus/disabled/loading, modals, empty/error states), **designer
annotations** (often hidden acceptance criteria and validation rules), responsive frames, and the
flow between frames. Never transcribe the generated code — it's for implementation, not
requirements.

## 2. Write the analysis

Seven sections, in this order, raw Markdown (no code fence, no commentary around it):

```md
# 📋 Summary
One paragraph: goal, user problem, feature area, affected roles, high-level behaviour.
Mention if a design accompanies the requirement.

# 🎯 Scope
- **In scope**: …
- **Out of scope**: … (if inferable, and anything excluded by the user's feature focus)

# ⚙️ Functional Requirements
Discrete, verifiable behaviours ("The system must…", "Users can…"), grouped by flow or role.
A button or field is not functional unless it implies behaviour.

# 🖼️ UI Requirements
Screens, components, controls; labels, helper/placeholder text, button and error/empty copy;
interaction states; layout explicitly shown. Else: _No explicit UI requirements identified._

# 🔒 Non-Functional Requirements
Only what's stated or strongly implied: Performance, Security, Usability (a11y, i18n, responsive),
Reliability, Compatibility. Omit categories that don't apply.

# ⚠️ Risks & Dependencies
Risks (likely bugs, regressions, scope creep, design-vs-spec mismatches) and dependencies
(tickets, services, APIs, feature flags, data states). Else: _No risks or dependencies identified._

# ❓ Ambiguities & Questions
Each as a direct question for the PO / developer. Anything in the design but not the ticket (or
vice versa) belongs here. Else: _No ambiguities identified._
```

When sources are merged, weave them: design frames define visual scope, ticket text defines
functional scope; states shown only in the design are in-scope additions or ambiguities.
Thin source → still all seven sections, gaps flagged as ambiguities. Plain language; no
implementation jargon unless the source used it.

## 3. Approve

Show the analysis, then ask in one message: approve as-is or change anything — and, if there are
ambiguities, the user's answers to them (answers go into the analysis; unanswered ones stay listed
and get **no test cases**). Apply changes and re-show until approved. Save the approved text
verbatim to `analysis.md`. If running inside ngmthaq-mqcs:pipeline, continue straight to design;
standalone, offer it in one line.
