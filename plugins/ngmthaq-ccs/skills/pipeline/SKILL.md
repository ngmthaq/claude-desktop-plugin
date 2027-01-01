---
name: pipeline
description: "End-to-end software delivery orchestrator for the ngmthaq-ccs skills. Takes a request like 'implement ticket PROJ-123', 'fix bug X', 'build epic Y' or 'address the comments on PR #12', picks the stages it needs, and runs them in order: onboarding (if missing) → plan (big work) → build (code) → verify (browser check) → commit → ship (open the PR), plus review and resolve for PR feedback. Use whenever the user wants a ticket, story, bug or feature taken from request to pull request, says 'implement', 'build', 'ship', 'làm ticket này', 'fix and open a PR', or types /ngmthaq-ccs:pipeline — even if they do not name the single skills."
model: opus
---

# Pipeline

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

> **Model routing:** the pipeline and every stage's lead run on **Opus** (this skill sets `model: opus` when you type `/ngmthaq-ccs:pipeline`; if the session is not on Opus, tell the user once to run `/model opus`). Research goes to **Haiku** researchers, code and test files to **Sonnet**, simple CLI checks (unit / integration tests, lint, typecheck, build) to **Haiku** runners, and e2e / browser / simulator cases to the **Opus** browser runner of `verify` — see [build → Model Routing](../build/SKILL.md#model-routing). Keep the lead's context small: pass file paths between stages, not file contents.

This skill runs the other ngmthaq-ccs skills in order, so the user only says **what** they want. Each stage still follows its own skill file. The pipeline adds only the order, the hand-over between stages, and a run log.

```
request ─► [onboarding] ─► [plan] ─► build ─► [verify] ─► commit ─► ship
                                       ▲          │
                                       └─ fix ────┘ (FAIL cases, after the user's "yes")
PR comments ─► resolve (build ─► [verify] ─► push)
PR link ─► review
```

`[ ]` = only when needed.

---

## Step 1 — Read the request and pick the stages

Do not ask when the request is clear. Ask one short question only when it is not.

| The user says…                                            | Stages                                                           |
| --------------------------------------------------------- | ---------------------------------------------------------------- |
| "implement / fix / build {ticket or text}" (small enough) | build → verify (if needed, rule 6) → commit → ship               |
| "build epic {key}" / a big story                          | plan → then, for each story the user picks: the row above        |
| "plan / break down / estimate {epic or story}"            | plan only                                                        |
| "fix the failed web tests in {report}"                    | build (verify fix round) → verify (failed cases) → commit        |
| "address / resolve the comments on PR {n}"                | resolve (it runs verify itself, before its push)                 |
| "review PR {n}"                                           | review only                                                      |
| "test {page} in the browser"                              | verify only                                                      |

Also collect from the request: the ticket keys or links, the target branch if named, the environment URL for web tests, and limits ("no PR", "do not test", "only the BE task").

**Is the work big?** It is big when it covers many layers (DB / API / business logic / UI), is an epic or a story too big for a few small tasks, or has many independent parts. This is the same rule as the "Check Task Complexity" step of `ngmthaq-ccs:build`. If it is big, run `ngmthaq-ccs:plan` first. Inside the pipeline, build does **not** end the session for big work — it gives the decision back to the pipeline.

## Step 2 — Check the project context

If `PROJECT_OVERVIEW.md` is only the bundled default (no onboarding yet), tell the user in one line and ask: run `ngmthaq-ccs:onboarding` now (recommended — every stage works better with it), or go on with defaults. If they choose onboarding, run it, then come back to Step 3 with the same request. Do not make the user type it again.

## Step 3 — Start the run log

Create the **run folder** for this request (see [Project Context](../../shared/PROJECT_CONTEXT.md#where-to-save-files-the-run-folder)): `<Runs Folder>/<yyyy-mm-dd>-<slug>/`, default `ccs-runs/`. If the request is a story from an existing run folder (it has the story doc), use that folder instead. Tell the user the path, and give it to every stage.

Write a short run log in it, so the user (or a later chat) can see where the run is and pick it up again:

- File name: `pipeline.md` in the run folder.
- Content: the request, the stage list, and one line per stage: `⬜ not started` / `🔄 running` / `✅ done` / `⛔ stopped`, plus the file or link each stage made (plan file, story docs, tickets, test report, commit, PR link).

Update it after each stage. Sync the run folder to its artifact then too ([Run Storage](../../shared/RUN_STORAGE.md)).

## Step 4 — Run the stages

Load and follow each stage's own skill. Track the stages in the todo list (TodoWrite) as well as in the run log. The pipeline only adds these rules:

1. **No "go on to the next skill?" questions.** The request already says how far to go. When a stage ends, start the next one. Do not tell the user to run another slash command.
2. **Hand over the facts.** Give each stage the run folder path and what the last one made: the ticket and the story doc to `build`; the plan file and the changed pages to `verify` (it takes over the plan's `DEFERRED` cases with the same IDs); the plan file, the ticket, the test report and the `evidence/` folder to `ship`.
3. **Keep every gate of every stage.** The pipeline never skips an approval that a stage asks for. These are always required, also when the user says "auto" or "do not ask":
   - the plan approval in `build` (no code before it);
   - creating or changing tickets (`plan`, step 6);
   - opening a browser (`verify`, step 1), and the approval of every test case that is new or changed in `verify` (step 4). Cases taken over unchanged were approved with the plan in `build`;
   - the commit (Step 5 below), any `git push`, and creating the PR;
   - posting review comments or replies (`review`, `resolve`).
   When the user says "auto", only the content reviews inside `plan` steps 1–5 may be shown together in one message instead of one by one.
4. **Did `plan` make several stories?** Show the story list with points and ask which story to build first (suggest the first one with no "blocked by" link). Build **one story per round** (build → verify → commit → ship). Then ask before the next story.
5. **Does `verify` have FAIL cases?** The short chat message from `verify` already lists them, so do not paste the report again. Ask: _"Start a fix round for the FAIL cases?"_ On "yes", run `build`'s [Verify fix round](../build/references/step-04-delegation-to-sub-agents.md#verify-fix-round) with the plan and the report (no new plan, no new approval, unless the spec must change), then run `verify` again for the failed cases only. After 2 fix rounds that still fail, stop and ask the user.
6. **When to run `verify`:**
   - The plan has `DEFERRED` cases → always run it. They were not tested in `build`.
   - No `DEFERRED` cases, but the UI changed → run it, unless `Playwright Check` is `None` and the user did not ask for a browser test.
   - No `DEFERRED` cases and no UI change → skip it.
   - The user says no to the browser → skip it.

   When you skip it, write the reason in the run log. If `DEFERRED` cases were not run, name them in the run log, in the final summary, and to `ship`. Never call them passed.

## Step 5 — Commit (between build and ship)

`ship` needs committed changes. After the `build` review is `accepted`, and `verify` is done or skipped (rule 6):

1. Show `git status` in short form and the files from the `build` summary. If there are changes that `build` did not make, list them and ask whether to leave them out.
2. Suggest a branch (if the user is on the target branch): `<type>/<ticket-key>-<short-name>`, for example `feat/PROJ-123-export-report`. Follow `CODING_CONVENTIONS.md` if it has branch rules.
3. Suggest a commit message in the project style (Conventional Commits if the repo uses them — check `git log`), with the ticket key.
4. Wait for a clear "yes". Then create the branch and commit only the files in the list (`git add <files>`, never `git add -A`).
5. Do not push here. `ship` pushes, after its own "yes".

## Step 6 — Finish

First build the run view: load `ngmthaq-ccs:view` and follow it for this run folder. It writes `index.html` in the run folder, a page that shows the whole run as diagrams. If the user said not to, or the run made no docs, skip it.

Do the last sync, then the [artifact clean-up](../../shared/RUN_STORAGE.md#clean-up-old-artifacts). Put its question at the end of the summary.

Then send one short summary:

- what was built or fixed, and the ticket;
- the result of each stage (plan file, tests: pass / fail / blocked, commit, PR link);
- the path of the run view (`<run folder>/index.html`), and the artifact link when the run has one;
- what is left for the user (stories not built yet, FAIL or BLOCKED cases, review comments).

Then offer the next natural step, for example _"Build the next story S2?"_ or _"Review the PR?"_.

## Pick up an old run

If the user says "go on with the export run" or "build the next story", find the newest matching run folder (by slug) in the Runs Folder (then in the run artifacts, see [Run Storage](../../shared/RUN_STORAGE.md#find-and-load-a-run-local-first)) and read its `pipeline.md`. Ask if there are many. Go on from the first stage that is not `✅ done`.

## Constraints

- **The pipeline does not write code, create test files, run tests, or research the codebase itself.** Only the Sonnet developer and tester sub-agents of `build` write code and tests. Only the Haiku runner of `build` runs the CLI checks, and only the Opus browser runner of `verify` runs the e2e / browser / simulator cases. Only Haiku researchers search the codebase.
- **One story per round.** Never build many stories in one `build` round.
- **No hidden failures.** A stage that ends `incomplete`, `blocked`, or with FAIL cases is shown to the user and written in the run log.
- **No AI attribution** in commits, PR titles, descriptions, or comments (see the [Output Rules](../../shared/AGENT_RULES.md#output-rules)).
