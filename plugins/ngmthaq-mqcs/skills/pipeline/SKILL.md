---
name: pipeline
description: "End-to-end manual QA orchestrator for the mqcs set — turns a request like 'test feature X based on Jira ticket Y' into analysis, test cases, delivery to the team's test management, live execution and a results report, by running ngmthaq-mqcs:analyze → design → deliver → execute → report in order and skipping the stages the request doesn't need. Use whenever the user asks to test a feature, ticket, story, PR or design end to end, write and run test cases, 'QA this', 'test cái này', run a regression suite, or types /ngmthaq-mqcs:pipeline — even if they don't name the individual steps."
---

# ngmthaq-mqcs:pipeline — request → tested feature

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

The mqcs set is a Senior Manual QA Tester packaged as skills. This skill drives the others so the
tester only has to say what to test; your job is to run the stages and stop only where a human
decision adds value or a safety rule requires it.

```
onboarding (once per project) ─▶ TEST_CASE_CONVENTION.md
request ─analyze─▶ analysis.md ─design─▶ test-cases.md ─deliver─▶ tickets / tool / sheet
                                                       └─execute─▶ plan.md ▸ results.json ─report─▶ results.md + write-back
```

## 0. Read the request and pick the stages

Work out from the request — don't ask unless it is genuinely ambiguous:

| The user says…                                                    | Stages                                        |
| ----------------------------------------------------------------- | --------------------------------------------- |
| "test feature X based on ticket Y" / "QA this story"              | analyze → design → [deliver] → execute → report (deliver only if they want the cases stored — see step 3) |
| "write test cases for Y" / "create test cases"                    | analyze → design → deliver                    |
| "put these test cases into Jira / TestRail / the sheet"           | deliver                                       |
| "run the regression suite in <sheet / JQL / TestRail run>"        | execute → report                              |
| "report these results" / "write the results back"                 | report                                        |

Inputs to collect from the request: the **requirement sources** (ticket keys/URLs, Figma URLs,
pasted text, PR links), the **feature focus** if the source is broader than what they want tested
("only the refund flow"), the **environment** if named ("on staging"), and any limits ("smoke
only", "API only", "high priority only"). Carry them into every stage.

## 1. Convention check

Follow [Convention and Run Folder](../../shared/RUN_FOLDER.md) §1. If the convention is missing, run **ngmthaq-mqcs:onboarding** first, then continue with the original request.

## 2. The run folder

Each pipeline run gets one run folder, laid out as told in [Convention and Run Folder](../../shared/RUN_FOLDER.md) §2. Create it at the start, tell the user its path, and tell each stage the path when you hand over.

## 3. Run the stages

Follow each stage's own skill, and track the stages in the todo list (TodoWrite) so the tester can
see where the run is. The pipeline adds only these rules on top:

- **No "shall I continue?" hand-offs.** The request already said how far to go. Move to the next
  stage as soon as the current one's own approval is given.
- **Content gates (default on):** analysis approval (analyze) and test-case list approval
  (design). Combine questions: show the analysis *with* its Ambiguities & Questions in one message.
  If the user said to run automatically ("auto", "khỏi hỏi", "don't ask"), skip these two — but if
  the analysis has open ambiguities that change what gets tested, still ask them; testing against a
  guess is worse than a short pause.
- **Deliver only when wanted.** For a "test feature X" request, ask once — in the same message as
  the test-case approval — whether to also store the cases in their test management
  (convention route named). Don't deliver unasked; don't skip it if asked. Deliver runs right
  after design and before execute, so report can write results onto the delivered cases.
- **Safety gates — never skipped, even in auto mode:**
  - any write outside the run folder (tickets, tool records, sheet rows, write-back) — dry-run or
    pilot first, then explicit approval (deliver / report);
  - confirming the target environment before the first live test, and any state-changing test on
    an environment the convention doesn't allow (execute);
  - computer control on the user's machine (execute / deliver);
  - signing in is always the user's job — never enter credentials.

## 4. Finish

First build the run view: load **ngmthaq-mqcs:view** and follow it for this run folder. It writes
`index.html` in the run folder, a local page that shows the whole run as diagrams. Skip it if the
user said not to.

Then one short summary: what was tested (requirement + environment), the Pass / Fail / Blocked counts,
the failed cases with one-line reasons, where the artifacts are (run folder path, the run view
`index.html`, ticket links),
and what's left for the user (blocked cases needing a human, bugs to file). Offer the natural
next step — usually "file the failures as bugs" or "retry blocked" (both in ngmthaq-mqcs:report).

## Picking up an earlier run

"Continue the SSO run", "now execute those cases", "retry the blocked ones" → find the run folder
(newest matching slug in the output folder; ask if several match) and resume at the
first stage whose artifact is missing or that the user asked for.
