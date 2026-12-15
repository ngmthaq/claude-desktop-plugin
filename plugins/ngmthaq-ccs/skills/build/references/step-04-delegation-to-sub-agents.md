# Step 4 — Write (Sonnet), Run (Haiku), Fix Loop

The Root Agent reads the approved plan and runs this loop:

```
4a Write  ── Sonnet developer + tester build the Code Spec and the TC-XX test files
4b Run    ── Haiku runner runs the CLI TCs (unit, integration, check); Opus browser runner runs the e2e / browser / simulator TCs; both return PASS/FAIL per TC-XX
4c Fix    ── FAIL → Sonnet fixes (max 2 tries per TC-XX, re-run after each) → still FAIL → Opus revises the spec
          ── all PASS → Step 6 (Review)
```

Start every sub-agent as told in [How to Start a Sub-Agent](../SKILL.md#how-to-start-a-sub-agent), **always with the `model` param**: `sonnet` for developer and tester, `haiku` for the runner (and for any researcher you need on the way), `opus` for the browser runner.

> **ALWAYS** start a sub-agent. **DO NOT** write code, create test files, or run test suites yourself. (Only when the Agent tool is not available, play each role in turn as told in way 3.)

Before the first delegation, create `<run folder>/evidence/`. Every runner prompt gets the full path of that folder and of `<plugin-dir>/shared/EVIDENCE.md`.

---

## 4a — Write (Sonnet)

Each prompt carries **only the spec slice** the sub-agent needs: its `CS-XX` rows, its `TC-XX` rows, the file scope, and the conventions. Never paste brainstorming notes, researcher summaries, or the full plan.

### Start the developer sub-agent

For the `developer` tasks. Start `party-mode-developer` with `model: sonnet`.

> Prompt template: [developer → Delegation Prompt Template](../agents/party-mode-developer.md#delegation-prompt-template)

### Start the tester sub-agent

For the `tester` tasks (skip when `Testing Workflow` is `Skip-Testing`). Start `party-mode-tester` with `model: sonnet`.

> Prompt template: [tester → Delegation Prompt Template](../agents/party-mode-tester.md#delegation-prompt-template)

### Order

- `Test-First`, or developer and tester work that does not overlap: start both in the **same tool turn**.
- `Code-First`: developer first, then tester (give it the developer's `Files Changed`).
- Large specs: split the `CS-XX` items into independent groups and start one developer per group in the same tool turn. Two sub-agents never share a file.

Handle `Open Questions`, `incomplete`, and `blocked — spec` results as told in [Step 6 — Routing](./step-06-review.md#routing) before you go to 4b.

---

## 4b — Run (Haiku CLI + Opus browser)

When the Sonnet results are `complete`, split the `TC-XX` by type and start both runners in the **same tool turn**:

| TC type                              | Runner                      | `model` | Prompt template |
| ------------------------------------ | --------------------------- | ------- | --------------- |
| `unit`, `integration`, `check`       | `party-mode-runner`         | `haiku` | [runner → Delegation Prompt Template](../agents/party-mode-runner.md#delegation-prompt-template) |
| `e2e`, `browser`, `simulator`        | `party-mode-browser-runner` | `opus`  | [browser runner → Delegation Prompt Template](../agents/party-mode-browser-runner.md#delegation-prompt-template) |

Haiku runs only simple CLI checks. Anything that drives a browser or a simulator — an E2E suite or manual steps — needs judgement and goes to the Opus browser runner.

- Give the runner its CLI `TC-XX` with the test command or test file + name, and the build / lint / typecheck / security commands.
- Give the browser runner its `TC-XX` with steps and expected results, the E2E command or `manual`, the target URL / app / simulator, and whether the user allowed a browser/simulator (Step 3).
- Only one browser runner at a time (one browser session). CLI suites may be split across parallel Haiku runners.
- Read only the runners' results: the `TC-XX` table, failure excerpts, and evidence paths. Do not open full logs. If an excerpt is not enough to route a failure, start a Haiku researcher to read the evidence file and the related code, and answer one question.

All `TC-XX` `PASS` (or `SKIPPED` with a reason the user accepted) → go to **Step 6**.

---

## 4c — Fix Loop and Escalation

For every `TC-XX` that is `FAIL`, keep a fix counter (start at 0). Write it in the plan's Task List.

1. **Route the failure.** From the runner's excerpt or the browser runner's note, decide where the fault is:
   - production code does not do what the `CS-XX` says → `developer`;
   - the test file is broken (import, setup, selector, wait) but its expected result matches the spec → `tester`;
   - the spec or the `TC-XX` itself is wrong or cannot be met → skip the tries and go to step 4 below.
2. **Sonnet fix try.** Raise the counter. Start the routed sub-agent (`model: sonnet`) with `Run: fix try {n}/2` and the `Failure Report` section filled: the failing `TC-XX`, the runner's excerpt, the evidence path, and your one-line note on the likely cause. Group failures that go to the same sub-agent into one prompt.
3. **Re-run.** Start the same runner again for the failing `TC-XX` — the Haiku runner for CLI cases, the Opus browser runner for e2e / browser / simulator cases — plus the `check` cases on the Haiku runner, to catch new breakage. `PASS` → done for that TC. `FAIL` and counter < 2 → back to step 2. `FAIL` and counter = 2 → step 4.
4. **Opus revises the spec.** You (the Root Agent) find out why two fixes did not work. Get any new fact from a Haiku researcher (next free `R-XX`), and cite it in the revised spec. Then change the `Code Spec` and/or `Test Cases` (new `TC-XX` IDs for changed cases; old ones marked `replaced by TC-YY`). Show the change at the approval gate ([Step 3 — Spec revision](./step-03-user-approval-gate.md#spec-revision-after-failures)). After approval, reset the counter and go back to **4a** with the new spec version — only for the changed `CS-XX` / `TC-XX`.
5. **Loop guard.** After **2 spec revisions** for the same failing behaviour, stop. Show the user the `TC-XX`, both spec versions, and the last failure excerpts. Ask how to go on.

A Sonnet result with `blocked — spec` goes straight to step 4. Never send a third Sonnet fix try.

---

## Re-delegation after review

If the review in Step 6 finds problems, start the sub-agent named in each issue's `Responsible Role` again (`developer` / `tester` → `model: sonnet`). Paste the review feedback into the `Review Feedback` section. Then run **4b** again before the next review.
