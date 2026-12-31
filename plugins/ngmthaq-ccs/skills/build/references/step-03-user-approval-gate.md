# Step 3 — User Approval Gate

Before any coding starts, the Root Agent **MUST** show the full plan to the user **as a chat message**. Use the plan template from [Step 2 — Planning](./step-02-planning.md). Then **wait** for clear approval. At this point the plan is only in the chat. It is **not** in any file yet. **DO NOT** make things up.

## Approved

Only **after** the user approves, save the plan as `plan.md` in the **run folder** (see [Project Context](../../../shared/PROJECT_CONTEXT.md#where-to-save-files-the-run-folder)). This is the first and only time the plan is written to disk. Copy the plan word for word from the chat message. **DO NOT** make things up.

- Path: `<Runs Folder>/<yyyy-mm-dd>-<slug>/plan.md`
- Example: `ccs-runs/2026-12-01-handle-send-registration-mail/plan.md`
- One story from a plan's `overview.md`: `plan-s<n>.md` in that story's run folder. A later planning round: `plan-2.md`, `plan-3.md`, …

If the `Test Cases` have `e2e`, `browser` or `simulator` cases, say so in the same message: _"These cases run later, in `verify`: TC-05, TC-06."_ The user's approval covers these cases too, so `ngmthaq-ccs:verify` does not ask again for a case it runs unchanged. Do not ask for browser permission here. Verify asks for it before it opens anything.

Then go to **Step 4**.

## Spec revision after failures

When Step 4c escalates a failing `TC-XX` to the Root Agent, the revised `Code Spec` / `Test Cases` go through this gate again. Show **only what changed** (a short before → after table per `CS-XX` / `TC-XX`, and why). On approval, save it as the next plan file (`plan-2.md`, …) with `Spec version` raised by one. Small fixes that do not change behaviour, a signature, or an expected result (for example a wrong file path in the spec) need no new approval: write them in the plan file and tell the user in one line.

## Requests Changes

Go back to **Step 1 (Brainstorming)** with the user's change request. Clear up the details again and write a new plan. **DO NOT** start coding sub-agents until the user clearly approves a plan. This gate applies to every planning round. This includes new plans made because of incomplete results.

## Cancels / Aborts

Stop the workflow. Tell the user it has stopped.
