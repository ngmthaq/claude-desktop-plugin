# Step 4 — Approval Gate

## Do you need to ask?

| Test cases                                                   | What to do                                                                                          |
| ------------------------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| All have `Source: build`, unchanged                          | Already approved in build. Show a short list (ID + title), save the plan, and go to **Step 5**. Do not ask again. |
| Some are `verify` or `build, changed`                        | Show **only those** in full, list the rest by ID, and wait for approval.                              |
| No build plan                                                | Show the full test plan and wait for approval.                                                       |

A step marked `⚠️` still needs its own "yes" in Step 5, always.

## Ask

Show the test plan (or the part the table says) from [Step 3 — Test Plan](./step-03-test-plan.md) to the user **as a chat message**. Then **STOP and wait** for a clear approval (for example "approved", "looks good", "go ahead"). At this point the plan is only in the chat. It is **not** in any file yet.

> **DO NOT** open the browser to run tests before the user approves. This gate is required for every new or changed case, in every planning round.

## Approved

Save the plan as `verify-plan.md` in the **run folder** (see [Project Context](../../../shared/PROJECT_CONTEXT.md#where-to-save-files-the-run-folder)): the folder of the build plan you test, or a new one. Copy it word for word from the chat message. **DO NOT** make things up.

- Path: `<Runs Folder>/<yyyy-mm-dd>-<slug>/verify-plan.md`
- Example: `ccs-runs/2026-12-01-login-page/verify-plan.md`
- Testing `plan-s1.md` → `verify-plan-s1.md`. A later round → `verify-plan-2.md`, …

Then:

- If the user allowed the browser and a browser tool was found (Step 1) → go to **Step 5**.
- If not → stop here. Tell the user where the plan file is.

## Requests Changes

Go back to [Step 2 — Brainstorming](./step-02-brainstorming.md) with the user's change request. Clear up the details again and write a new plan. Wait for approval again.

## Cancels

Stop the workflow. Tell the user it has stopped.
