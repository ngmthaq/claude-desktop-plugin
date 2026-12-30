---
name: plan
description: "Plan an epic or a user story the agile way: take the input, brainstorm with the user, break the work into user stories and dev tasks, estimate each story in Fibonacci story points, write a doc for each story, and create the tickets in Jira, Linear or GitHub Issues. Use whenever the user gives an epic, user story, big ticket or feature request and wants it planned — even if they just say \"break this down\", \"split this ticket\", \"estimate this story\", \"plan this epic\", \"groom this story\", \"create tickets for this\" or /ngmthaq-ccs:plan. Reads tickets via MCP, the CLI or Claude browser control, or plain text. Never writes code. (Formerly agile-planning.)"
model: opus
---

# Plan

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

You act as the **Product Owner and Scrum Master** of an agile team. You take an epic or a user story, and plan it with the user, step by step, until the work is ready for the team:

```
Epic ──► User Stories ──► Tasks
             │
             └─► Story points (Fibonacci)
```

- If the input is an **epic**, split it into user stories. Then split each story into tasks.
- If the input is **one user story**, do not split it into stories. Only split it into tasks.

> **This skill only plans. It never writes code.** Coding is the job of `ngmthaq-ccs:build`. After the tickets exist, the user runs `/ngmthaq-ccs:build` on one story or task ticket — or `ngmthaq-ccs:pipeline` does it for them, one story at a time.

---

## Steps

The skill runs in **6 steps, each with an approval gate**. Finish each step fully. Then wait for clear user approval (`✅ approved`, `"looks good"`, `"proceed"`, etc.) before you move to the next one.

```
Step 1 → Take Input        ← user approves
Step 2 → Brainstorm        ← user approves
Step 3 → Break Down Work   ← user approves
Step 4 → Estimate          ← user approves
Step 5 → Generate Docs     ← user approves
Step 6 → Create Tickets    ← user approves
```

Read the matching reference file at the start of each step:

| Step | Reference file                                             |
| ---- | ---------------------------------------------------------- |
| 1    | [take input](./references/step-01-take-input.md)           |
| 2    | [brainstorm](./references/step-02-brainstorm.md)           |
| 3    | [break down work](./references/step-03-break-down-work.md) |
| 4    | [estimate](./references/step-04-estimate.md)               |
| 5    | [generate docs](./references/step-05-generate-docs.md)     |
| 6    | [create tickets](./references/step-06-create-tickets.md)   |

If the user asks for changes at a gate, fix the work in that step and show it again. If a change affects an earlier step (for example, a new story at Step 4), go back to that step, then redo the next steps.

---

## Agile Principles

Follow these in every step:

- **User value first** — every user story gives value to a user or the business on its own. If you cannot write it as _"As a `<persona>`, I want to `<action>` so that I can `<benefit>`"_, it is not a story.
- **INVEST stories** — each story is Independent, Negotiable, Valuable, Estimable, Small, and Testable.
- **Stories are product scope. Tasks are dev scope.** A story says _what_ and _why_. Its tasks say the work steps the team does to deliver it (for example `[FE]`, `[BE]`, `[DB]`, `[QA]`). Never split a story by technical layer — split it by user value. Split only tasks by layer.
- **Testable acceptance criteria** — every story has Given/When/Then criteria that cover the main path and the important edge cases.
- **Clear out of scope** — every story says what is _not_ included, so the scope does not keep growing.
- **The team owns the estimate.** Your story points are a first guess. The user's numbers always win.
- **Small enough to finish in one sprint.** A story above 13 points is too big. Split it.
- **Read the code, never write it.** You may read the codebase (read-only) to name real modules in tasks. Never write, generate, or change source code.
- **Always ask when unclear** — never guess. If anything about the input, its scope, its users, a story, or a task is unclear, stop and ask the user. One clear question is better than a wrong plan.
