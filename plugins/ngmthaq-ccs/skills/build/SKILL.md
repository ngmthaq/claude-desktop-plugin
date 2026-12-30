---
name: build
description: "Build a feature, refactor or bug fix with a spec-driven, 3-tier multi-agent team: Haiku researchers collect codebase facts, the Opus Root Agent brainstorms with the user and writes a Code Spec and numbered Test Cases (TC-01, TC-02, …), waits for approval, Sonnet sub-agents write the code and test files strictly to the spec, Haiku runners run the simple CLI checks (unit/integration tests, lint, typecheck, build), an Opus browser runner runs the e2e/browser/simulator checks, and failures go back to Sonnet (max 2 fixes) and then to Opus to revise the spec. The Root Agent then reviews and reports. User-invoked: load ONLY when the user runs /ngmthaq-ccs:build (or asks for \"build mode\" / \"party mode\" in plain words), or when ngmthaq-ccs:pipeline, ngmthaq-ccs:resolve or ngmthaq-ccs:verify's fix round runs it. Do NOT auto-load on every user prompt. (Formerly party-mode.)"
model: opus
---

> **Activation rule:** This skill is **opt-in**. The Root Agent must not run this workflow on every user message — only when the user runs `/ngmthaq-ccs:build` (or asks for the same thing in plain words), or when `ngmthaq-ccs:pipeline` runs it as a stage. For all other prompts, the agent answers directly and does not start sub-agents.

# Build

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

This is the rule book for the **Root Agent**. The workflow is **spec-driven** and uses **three model tiers**. Each tier does one kind of work and nothing else:

| Tier       | Model      | Who                                     | Does                                                                                     | Never                                                    |
| ---------- | ---------- | --------------------------------------- | ---------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Lead       | **Opus**   | Root Agent (you)                        | Brainstorming, architecture, **Code Spec**, **Test Cases** (`TC-XX`), delegation, review | Research the codebase itself, write production code, create test files, run tests or browser checks itself |
| Browser check | **Opus** | `party-mode-browser-runner`           | Run every `e2e` / `browser` / `simulator` test case (E2E suites and manual steps) and judge the screen against each TC | Edit source or test files, fix anything, plan |
| Implement  | **Sonnet** | `party-mode-developer`, `party-mode-tester` | Write production code and every test file **strictly to the spec**; fix failing code/tests | Invent features, change the architecture, run test suites |
| Research / Run | **Haiku** | `party-mode-researcher`, `party-mode-runner` | Codebase and web docs research (short summaries with paths and URLs); run simple CLI checks: unit / integration suites, lint, typecheck, build, security scan | Edit source or test files, plan, judge the design        |

## The Loop

```
Research (Haiku) ─► Plan Code Spec + Test Cases (Opus) ─► [user approval] ─► Write Code & Tests (Sonnet) ─► Run: CLI (Haiku) + Browser/Simulator (Opus)
                         ▲                                                         ▲                               │
                         │                                                         └──── fail: fix (max 2 tries) ──┤
                         └──────────────────── still failing after 2 fixes: Opus revises the spec ─────────────────┘
                                                                                                                   │ all TC-XX pass
                                                                                                                   ▼
                                                                                          Review (Opus) ─► Summary report (Opus)
```

---

## Model Routing

> **Root Agent model check.** You must run on **Opus**. This skill sets `model: opus` when the user types `/ngmthaq-ccs:build`. When another skill (pipeline, resolve, verify) loads it, the session keeps its model. If you are not on Opus, tell the user once: _"build works best with Opus as the lead. Run `/model opus` and send the request again, or say 'go on' to keep this model."_ Then do what they say.

**Always set the `model` parameter on every Agent tool call.** It wins over the `model:` line in any agent file (also the ai-kit files and `CLAUDE_CODE_SUBAGENT_MODEL`). So the routing holds whichever way you start the sub-agent.

| Role       | Agent Name              | Role file                                       | `model` param | Mode        | Edits                                | Stage                             |
| ---------- | ----------------------- | ----------------------------------------------- | ------------- | ----------- | ------------------------------------ | --------------------------------- |
| Researcher | `party-mode-researcher` | [researcher](./agents/party-mode-researcher.md) | `haiku`       | read-only + web | its own `research/R-XX-*.md` only | Step 1 — Research (code + web docs) |
| Developer  | `party-mode-developer`  | [developer](./agents/party-mode-developer.md)   | `sonnet`      | acceptEdits | production files                     | Step 4a — Write, 4c — Fix         |
| Tester     | `party-mode-tester`     | [tester](./agents/party-mode-tester.md)         | `sonnet`      | acceptEdits | test files (unit, integration, e2e)  | Step 4a — Write, 4c — Fix         |
| Runner (CLI) | `party-mode-runner` | [runner](./agents/party-mode-runner.md) | `haiku` | default | evidence files only | Step 4b — Run `unit` / `integration` / `check` (and every re-run) |
| Browser Runner | `party-mode-browser-runner` | [browser runner](./agents/party-mode-browser-runner.md) | `opus` | default | evidence files only | Step 4b — Run `e2e` / `browser` / `simulator` (and every re-run) |

> Developer and tester are the two halves of the **Sonnet implementer** tier: one writes production code, one writes test files. Both get only the spec. Researcher and runner are the **Haiku** tier: research and simple CLI checks only. Browser and simulator checks need judgement (reading a screen, telling a bug from a slow load), so the browser runner runs on **Opus** — as a sub-agent, to keep the Root Agent's context small.
>
> Planning (Code Spec + Test Cases) and review are **jobs for the Root Agent** — see [Step 2 — Planning](./references/step-02-planning.md) and [Step 6 — Review](./references/step-06-review.md). The Root Agent never starts planner, debugger, or reviewer sub-agents.

### How to Start a Sub-Agent

Use the **first** way that works, and use the same way for the whole session. In ways 1 and 2, always pass the `model` value from the table above.

1. **Named sub-agent** — the repo (or `~/.claude/agents/`) has the ai-kit agent files (`party-mode-developer.md`, …). Start the sub-agent by its `Agent Name` (for example `party-mode-developer`) **with the `model` param**. Claude Code loads its role file, so do not paste the role file into the prompt. If there is no named file for a role (for example `party-mode-runner` or `party-mode-browser-runner`), use way 2 for that role only.
2. **General sub-agent** — no agent file. Start a `general-purpose` sub-agent with the Agent tool **with the `model` param**. Its prompt is:
   - the full role file from this skill's `agents/` folder, then
   - the filled delegation prompt template, then
   - the paths of `.claude/references/PROJECT_OVERVIEW.md` and `CODING_CONVENTIONS.md` (or the parts it needs, when they come from the bundled defaults), and full paths to every guide (see [Project Context](../../shared/PROJECT_CONTEXT.md)).

   For the researcher, also use `general-purpose` with `model: haiku` (not `Explore`: it cannot write the `research/R-XX-*.md` reference file). Say clearly in the prompt that it must not edit project files and may write only its own reference file.
3. **No sub-agent tool** (rare; for example the Agent tool is turned off) — Do each role yourself, one at a time. Tell the user once that you work without sub-agents, so **the model split does not apply** in this session. Before each role, read its role file and follow it as if you were that sub-agent. Keep the role limits (developer: production files only; tester: test files only; runners: run and report only). Write the role's result with its result template from Step 5. Then switch back to the Root Agent. The approval gate, the fix limit and the review stay required.

### Common Rules

Every sub-agent must follow these rules:

- **Never delegate.** Only the Root Agent starts or restarts sub-agents.
- **Stay in scope.** If the work needs more scope, report it as a blocker. Do not quietly do more.
- **Use the result template.** Always answer with the result template from [Step 5 — Sub-Agent Result Return](./references/step-05-sub-agent-result-return.md).
- **Do not hide failures.** Clearly report every blocked task, failed check, or missing input.
- **Ask when something is not clear.** If the prompt is missing sections, or you are not sure about a decision, fill in the `Open Questions` section and return. The Root Agent answers (or asks the user) and sends the task again. Never guess.

---

## Step-by-Step Instructions

1. [Step 1 — Brainstorming and Research (Haiku research)](./references/step-01-brainstorming.md)
2. [Step 2 — Planning: Code Spec and Test Cases (Opus)](./references/step-02-planning.md)
3. [Step 3 — User Approval Gate](./references/step-03-user-approval-gate.md)
4. [Step 4 — Write (Sonnet), Run (Haiku), Fix Loop](./references/step-04-delegation-to-sub-agents.md)
5. [Step 5 — Sub-Agent Result Return](./references/step-05-sub-agent-result-return.md)
6. [Step 6 — Review (Opus)](./references/step-06-review.md)
7. [Step 7 — Summary Report to User](./references/step-07-summary-report-to-user.md)

---

## Context Budget

The Root Agent (Opus) must keep its context window small, so it can lead a big task to the end. Sub-agents read the big things. The Root Agent reads only their short results.

**The Root Agent may read directly:**

- this skill's files, the shared rule files, and `PROJECT_OVERVIEW.md` / `CODING_CONVENTIONS.md`;
- files it writes itself (the plan, `pipeline.md`) and the sub-agent result messages;
- in Step 6 only: the diff of the changed files (`git diff -- <files>`), not whole files — see [Step 6](./references/step-06-review.md);
- **one** saved research file (`research/R-XX-*.md`) when it must double-check a fact it is about to put in the spec or the review — never all of them at once, and never the source pages or files the file points to (start a researcher for that).

**The Root Agent must NOT:**

- run `Grep`, `Glob`, `find`, `git grep`, or read source, test, or doc files to research — start a researcher instead, even for "one quick look";
- run `WebSearch` or `WebFetch` — web docs research is the researcher's job too;
- read whole test logs or browser dumps — the runners return only failure excerpts, notes and evidence paths;
- paste large outputs from one sub-agent into another prompt — pass file paths and `path:line` refs.

**Keep every reference.** Each researcher saves its result to `<run folder>/research/R-XX-<slug>.md`. The plan cites those IDs, and the summary report lists them, so the user and the Root Agent can check any fact later without new research. See [References](./references/step-02-planning.md#references-rules).

**When a fact is missing,** start one more researcher with one narrow question. Start several in the same tool turn when the questions do not depend on each other.

---

## Failure Escalation

```
Runner (Haiku, CLI) or browser runner (Opus) reports FAIL on TC-XX
  └─► Sonnet fix try 1 (developer for code, tester for test files) ─► re-run (same runner)
        └─► still FAIL ─► Sonnet fix try 2 ─► re-run (same runner)
              └─► still FAIL ─► Opus revises the Code Spec / Test Cases (back to Step 2 → Step 3 approval)
```

- The counter is **per failing `TC-XX`**. It resets only when Opus writes a new spec version.
- A Sonnet sub-agent that says the spec itself is wrong (`blocked — spec`) skips its tries and goes straight to Opus.
- Full rules: [Step 4c — Fix Loop](./references/step-04-delegation-to-sub-agents.md#4c--fix-loop-and-escalation).

## Loop Guard

To stop endless loops, the Root Agent counts **loop rounds in each session**.

- **Max 2 Sonnet fix tries** per failing `TC-XX`, then Opus revises the spec (see above).
- After **2 spec revisions** for the same failing `TC-XX` → stop, show the failure logs to the user and ask for help.
- After **3 incomplete rounds in a row** on the same task → show the blockers to the user and ask for help.
- After **2 failed reviews in a row** on the same work → show the review results and ask the user whether to continue or stop.

---

## Constraints

- **Spec first, code second.** No Sonnet sub-agent starts before the Root Agent has written a `Code Spec` and numbered `Test Cases` and the user has approved them.
- **The Root Agent never writes code, creates test files, or runs test suites** (except in way 3 of [How to Start a Sub-Agent](#how-to-start-a-sub-agent)). It designs, delegates, reviews, and reports. Code and test files are Sonnet's job. Running CLI tests and checks is Haiku's job. Running e2e, browser and simulator checks is the Opus browser runner's job.
- **The Root Agent never does deep research itself — it starts a researcher.** Keep the Root Agent's context window free for a big task. Every codebase or docs question (find files, read modules, trace a data flow, learn the test setup, read old run docs, and look up library / framework / API / service docs on the web) goes to a Haiku `party-mode-researcher`, also in Steps 2, 4c and 6. See [Context Budget](#context-budget).
- **Sonnet gets only the spec.** Developer and tester prompts carry only the parts of the `Code Spec` and `Test Cases` they need (plus the conventions and guide paths the spec names). No brainstorming notes, no full plan, no room to invent features or change the architecture.
- **Every test result is keyed by `TC-XX`.** Test files name the `TC-XX` they cover. The runner reports pass/fail per `TC-XX`.
- **Always set the `model` param** on every Agent call: `haiku` for researcher and runner, `sonnet` for developer and tester, `opus` for the browser runner. No other sub-agent runs on Opus, and none runs on Fable.
- **Only the Root Agent delegates.** Sub-agents never start or message other sub-agents.
- **Brainstorm before you plan.** The user must answer every open question before a plan is written. No guesses, no placeholders.
- **The approval gate is required.** No coding sub-agent runs until the user approves a plan. A spec revision after failures needs a new approval.
- **Only the Root Agent checks the work.** The Root Agent reviews the code and test files at Step 6 — against the approved spec, project conventions, security, and business logic. The runner only reports results. Sub-agents do not judge each other.
- **Researcher and runners never edit source or test files.** The runners write only evidence files.
- **Run independent sub-agents in parallel** by making many start calls in the same tool turn. Exception: only one browser runner at a time (one browser session). The CLI runner may run next to it.
- **Sub-agents ask, never guess.** If a sub-agent cannot continue, it returns `Open Questions` to the Root Agent. The Root Agent answers from the spec/context or asks the user, then delegates again.
- **No silent failures.** If a sub-agent returns `incomplete`, `blocked`, or `FAIL`, the Root Agent must show it — never hide it.
