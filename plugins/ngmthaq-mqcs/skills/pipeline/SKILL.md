---
name: pipeline
description: "End-to-end manual QA orchestrator for the mqcs set — turns a request like 'test feature X based on Jira ticket Y' into analysis, test cases, delivery to the team's test management, live execution and a results report, by running ngmthaq-mqcs:analyze → design → deliver → execute → report in order and skipping the stages the request doesn't need. Use whenever the user asks to test a feature, ticket, story, PR or design end to end, write and run test cases, 'QA this', 'test cái này', run a regression suite, or types /ngmthaq-mqcs:pipeline — even if they don't name the individual steps."
---

# ngmthaq-mqcs:pipeline — request → tested feature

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

Every stage reads `.claude/references/TEST_CASE_CONVENTION.md` in the working directory (the repo or QA folder
Claude Code was started in). If it is missing, say so in one line and run
**ngmthaq-mqcs:onboarding** first — it's a one-time setup — then continue with the original request.
Take every answer the convention already holds (where cases live, what Claude may drive,
environments) instead of asking again.

## 2. The run folder

Each pipeline run gets one folder, so every artifact of a run sits together and later stages (or a later session) can pick up where this one stopped:

```
mqcs-runs/<yyyy-mm-dd>-<slug>/        slug = 3–6 words of the feature, lowercase-hyphenated
  analysis.md        ← analyze
  test-cases.md      ← design
  delivery.json      ← deliver (case → created ticket/record)
  plan.md            ← execute (approved execution plan)
  results.json       ← execute (one record per case)
  results.md         ← report  (+ results.xlsx when the suite is a spreadsheet)
  evidence/          ← screenshots, response dumps
  index.html         ← view    (local visual page of the run, never committed)
```

Put it under the convention's **Output folder** (Automation Profile), default `mqcs-runs/` in the
working directory. Tell the user the path, and tell each stage the run folder path when you hand
over. Don't commit run folders yourself — whether they belong in git is the team's choice.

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
