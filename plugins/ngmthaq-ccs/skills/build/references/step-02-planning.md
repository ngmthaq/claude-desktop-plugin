# Step 2 — Planning: Code Spec and Test Cases (Root Agent, Opus)

When brainstorming has answered every open question, the Root Agent writes the plan **itself**. Do not start a planner or debugger sub-agent. This is the Opus job: **architecture, code logic design, and test case design**. The plan's core is two parts:

- a structured **`Code Spec`** (`CS-01`, `CS-02`, …): the files, signatures, data flow, and error handling;
- numbered **`Test Cases`** (`TC-01`, `TC-02`, …): unit, integration, E2E, and browser/simulator cases with their steps and expected results.

The Sonnet sub-agents build **only** from these two parts. So they must be exact enough that a developer never has to invent a design. Show the plan to the user **as a chat message**. The user must approve it (Step 3) before any code is written.

> Planning is read-only. Do not edit files. **DO NOT** save the plan to the run folder in this step. The plan is saved to a file only in [Step 3 — User Approval Gate](./step-03-user-approval-gate.md), after the user approves.
>
> **No research here either.** If the spec needs a fact the researcher summaries do not have (a signature, a type, a test command, an outside API's options in the project's version), start another Haiku `party-mode-researcher` with one narrow question. Do not open the code yourself.

---

## Reference: Claude Code Plan mode

Shape the plan like Claude Code's built-in **Plan mode** does. This is a reference only. Do not call `EnterPlanMode` or `ExitPlanMode`, and do not start the `Plan` agent. The Root Agent still writes the plan itself.

Take these habits from Plan mode:

- **Explore first, read-only.** Know the code the request touches before you write a single task — through the researchers' summaries, not by reading it yourself.
- **Reuse before you add.** Look for existing functions, utilities and patterns that already do part of the job. Name them with their paths.
- **One recommended approach.** Write the approach you pick. Do not list every option you thought about.
- **Name the critical files.** For a change that repeats across many files, describe the pattern once and give a few example paths.
- **Start with Context, end with Verification.** Say why the change is needed, and say how to prove it works end to end.

---

## Planning Rules

1. **Plan only when the requirement is clear.** Do not start while any question from [Step 1 — Brainstorming](./step-01-brainstorming.md) is still open.
2. **Use every related skill** you found in brainstorming. Do not plan from memory or guesses.
3. **Link the requirement to real files and modules.** Use real paths. Do not make up files.
4. **Split the work into small tasks.**
   - One sub-agent must be able to finish each task in one go.
   - Each task must name a file, a function, or a clear output.
   - Each task must have acceptance criteria you can test.
   - Do not write unclear tasks like "Refactor codebase".
5. **Set the role for each task** (`developer`, `tester`, or `runner`) in the `Responsible Role` column, and link it to its `CS-XX` / `TC-XX` IDs. Then you can build the delegation prompts straight from the task list.
6. **List risks and assumptions.** Anything you guessed from context, that the user did not say, goes here.
7. **Follow the existing code style.** Use the same patterns, frameworks, and folder structure as the codebase.

### Code Spec rules

- **One `CS-XX` row per unit of code**: a new or changed function, class, component, endpoint, migration, or config.
- **Signature / Shape** is exact: name, parameters with types, return type, and for an endpoint the method, path, request and response shape. Sonnet copies it as is.
- **Data Flow** says where the data comes from and where it goes: `input → steps → output`, with the existing helpers it calls (from the researcher summaries, with `path:line`). For an outside API, name the call and its doc URL from the researcher's `Sources`, so Sonnet does not guess it.
- **Error Handling** lists every error case: what triggers it, what is thrown or returned, and the message or code.
- **Nothing is left open.** If Sonnet would have to choose between two designs, the spec is not done. Choose, or ask the user.
- The spec never contains code bodies. Short pseudo-code for tricky logic is fine (max ~5 lines).

### References rules

- **Every fact the spec relies on has a reference.** In `Data Flow`, `Error Handling`, and `Reuse`, cite the research file: `R-02` for a codebase fact (the file has the `path:line`), `R-03 [1]` for a web source. Put `path:line` inline too when it helps Sonnet find the spot.
- The `References` section lists every research file of this run, with its question and its key links. The user reads it to double-check the plan.
- A fact with no reference is an assumption. Move it to `Risks & Assumptions`, or start a researcher to back it.

### Test Case rules

- **Number every case** `TC-01`, `TC-02`, … in run order. IDs never change and are never reused. A revision adds new IDs.
- **Every `CS-XX` is covered** by at least one `TC-XX`. Every functional requirement is covered by at least one `TC-XX`.
- **Type** is one of `unit`, `integration`, `e2e`, `browser`, `simulator`, `check` (build / lint / typecheck / security).
- **Steps / Input and Expected Result are exact**: real input values, numbered steps for `browser`/`simulator` cases (URL or screen, what to click or type, what must show), and the exact expected output or message.
- Cover the happy path, edge cases, and failure cases (one per `Error Handling` entry).
- `Testing Workflow: Skip-Testing` → only `check` and manual `browser`/`simulator` cases. No test files.
- **Who runs what:** `unit`, `integration`, and `check` cases go to the Haiku `runner`. Every `e2e`, `browser`, and `simulator` case is `DEFERRED` to `ngmthaq-ccs:verify` — with or without a test file. Build never runs it.
- A `browser`/`simulator` case with no E2E framework in the project is `manual`: verify does its steps by hand, after the user allows a browser.
- **Verify runs your cases as written and does not design them again.** So write each `e2e` / `browser` / `simulator` case in full: URL or screen, exact clicks and test data, one screen result to check, and `⚠️` before every step that cannot be undone (delete, send, pay, publish).
- **`Playwright Check: None`** (see [Project Context](../../../shared/PROJECT_CONTEXT.md)): plan no `browser` cases, unless the user asks for one. List the pages to check by hand under `Verification`.
- **Prefer the lowest level that proves it.** Logic that a `unit` or `integration` case can prove does not need a browser case too.

### Additional rules for `bug` plans

- **Fix the root cause, not only the symptom.** Every fix plan must explain why the bug happens, not only how to stop it. A plan that hides the symptom without the real cause is not complete.
- **A regression test is required.** Every fix plan must have a regression `TC-XX` and a tester task that writes it. The test must fail on the old (buggy) code and pass after the fix.
- **Do not break existing behaviour.** List the callers, edge cases, and related code the fix may affect. Point out any risk of breaking old behaviour (backward compatibility).
- **More than one possible root cause?** Do not pick one without telling the user. Go back to brainstorming. Ask the user which one matches what they saw.

---

## Plan Template

Show the full plan to the user **in a chat message** with this template. Do not save it to a file yet. Fill in every section.

```md
# Title: Plan — {short title matching the original request}

- Classification: feature | bug
- Description: {one sentence about the approach}

---

## Context

- {Why this change is needed: the problem, what prompted it, and the outcome we want.}

## Approach Summary / Goal

- {2–4 short sentences: how you will build or fix it, and why you chose this way.}
- {For a bug: the real root cause, not only the symptom.}
- {Goal}

## Functional Requirements

- FR-1: {What the feature or fix must do for this plan to succeed. Each item must be testable and covered by a `TC-XX`.}

## Non-Functional Requirements

- {Needs about speed, security, ease of maintenance, or other quality needs.}

## Files in Scope

- {All files you expect to create, change, or delete}

## Code Spec

- Spec version: v1

| ID    | File           | Action                   | Signature / Shape                                   | Data Flow                                       | Error Handling                                    |
| ----- | -------------- | ------------------------ | --------------------------------------------------- | ----------------------------------------------- | ------------------------------------------------- |
| CS-01 | {path/to/file} | create - modify - delete | {exact signature, type, or endpoint + request/response} | {input → steps (helpers with path:line) → output} — R-01 | {case → thrown/returned error + message or code} — R-02 [1] |
| …     | …              | …                        | …                                                   | …                                               | …                                                 |

### Conventions for this spec

- {Naming, folder, patterns, libraries to use; what is NOT allowed}

## Test Cases

| ID    | Covers        | Type                                                    | Preconditions | Steps / Input                    | Expected Result          |
| ----- | ------------- | ------------------------------------------------------- | ------------- | -------------------------------- | ------------------------ |
| TC-01 | CS-01         | unit - integration - e2e - browser - simulator - check  | {or "none"}   | {input values, or 1. … 2. …}     | {exact output / message} |
| TC-02 | CS-01, FR-2   | browser (manual)                                        | app running   | 1. Open `/cart` 2. Click "Apply" | {what the page shows}    |
| …     | …             | …                                                       | …             | …                                | …                        |

- Test command(s) for build: {e.g. `npm test`, `npm run lint`} — from the researcher summary
- Deferred to verify: {TC-XX list, with the E2E command (e.g. `npx playwright test tests/e2e/cart.spec.ts`) or "manual", and the target URL / app / simulator — or "none"}

## Reuse

- {Existing functions, utilities or patterns to reuse, with their paths and reference (`R-01`). Or "none found".}

## References

| ID   | Question                          | File                                  | Key links                                                      |
| ---- | --------------------------------- | ------------------------------------- | -------------------------------------------------------------- |
| R-01 | {question in a few words}         | `research/R-01-<slug>.md`             | `src/cart/total.ts:42`, `src/routes/cart.ts:18-40`             |
| R-02 | {e.g. Stripe webhook signing v14} | `research/R-02-<slug>.md`             | [1] {URL} ({doc version})                                      |
| …    | …                                 | …                                     | …                                                              |

## Verification

- {End-to-end checks: commands to run (tests, lint, typecheck, build, security scan), pages to check in the browser.}
- {Which outputs are saved as evidence for the PR (see `shared/EVIDENCE.md`).}

## Risks & Assumptions

- {Assumptions you made while planning}
- {Risks the user should know about}

## Open Questions / Blockers

> **Rule: ALWAYS tell the user about anything unclear. Never guess.**
> If any task, requirement, or design choice is still unclear, list it here and go back to brainstorming. Do not start work while blockers are open.

- {Questions the user must answer before work starts}
- {Blockers that stop a task from being planned correctly}
- Leave empty if none.

## Status

- [ ] Ready to execute
- [ ] Blocked — requires user input on: {describe each blocker clearly}

## Task List

{Ordered list of small tasks. Each task belongs to one sub-agent.}

| #   | Status | Task               | Responsible Role (model) | Spec / TC IDs  | Dependencies | Acceptance Criteria          | Skills                             |
| --- | ------ | ------------------ | ------------------------ | -------------- | ------------ | ---------------------------- | ---------------------------------- |
| 1   | TODO   | {task description} | developer (sonnet)       | CS-01, CS-02   | none         | {matches CS-01, CS-02}       | `guides/CLEAN_CODE/ENTRY_POINT.md` |
| 2   | TODO   | {task description} | tester (sonnet)          | TC-01 … TC-04  | task 1       | {one test per TC, ID in name} | `guides/AAA_TESTING.md`            |
| 3   | TODO   | run CLI TCs        | runner (haiku)           | TC-01 … TC-04  | tasks 1, 2   | {every TC PASS}              | `shared/EVIDENCE.md`               |
| 4   | DEFERRED | browser TCs, run by verify | — (`ngmthaq-ccs:verify`) | TC-05, TC-06 | tasks 1, 2 | {every TC PASS in the verify report} | — |
| …   | …      | …                  | …                        | …              | …            | …                            | …                                  |

> **Note:** Tasks must be small and clear. Do not write unclear tasks like "Refactor codebase". Split them into exact changes to files or functions. Each task must have:
>
> - a `Responsible Role` (developer, tester, or runner) and its `Spec / TC IDs`, so the Root Agent can build delegation prompts straight from the task list;
> - testable `Acceptance Criteria` (copied as-is into the delegation's `Tasks Assigned` table, and checked again at Step 6);
> - the related skills and guides to use for the task, written as file paths (from `skills/` or `guides/`).

> **Note:** The Status values in `Task List` are:

- `TODO` — not started yet
- `WIP` — in progress
- `BLOCKED` — cannot move on because of an open issue (link to the blocker in the Blockers section)
- `SKIPPED` — left out on purpose in this round (say why)
- `DEFERRED` — `e2e` / `browser` / `simulator` cases that `ngmthaq-ccs:verify` runs later
- `DONE` — finished
```

---

## Usage Notes

- Every task in the Task List must have a `Responsible Role` (developer, tester, or runner). The Root Agent picks the matching rows, and only their `CS-XX` / `TC-XX` rows, to build the [developer](../agents/party-mode-developer.md#delegation-prompt-template), [tester](../agents/party-mode-tester.md#delegation-prompt-template) and [runner](../agents/party-mode-runner.md#delegation-prompt-template) delegation prompts.
- No task may start before the `Code Spec` and `Test Cases` sections are complete. A plan without them is `Blocked`.
- **ALWAYS set Status to `Blocked` and list every open question** when anything is unclear. Do not plan around missing information. Do not guess. Go back to [Step 1 — Brainstorming](./step-01-brainstorming.md) and solve them with the user.
- The Root Agent **MUST** show the full plan to the user **as a chat message only**. Do not write it to the run folder in this step. **ALWAYS read [Step 3 — User Approval Gate](./step-03-user-approval-gate.md)**. It says how to handle the user's choice and when to save the plan to a file.
- If Status is `Blocked`, the Root Agent must ask the user before going to Step 4. Do not start work with open blockers.
- At Step 6 the Root Agent checks the finished work against this plan. So keep requirements and acceptance criteria exact enough to check.

---

## Minimum Skill References

Use these on every plan, at least:

- [clean-code](../../../guides/CLEAN_CODE/ENTRY_POINT.md) — code quality rules to follow in the plan
- [testing-workflow](../agents/party-mode-tester.md#testing-workflow) — testing workflow rules
- [Claude Code Plan mode](#reference-claude-code-plan-mode) — the plan's shape (reference only)

Also use any other skills or guides you found in brainstorming.
