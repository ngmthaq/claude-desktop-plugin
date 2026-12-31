# Step 3 — Resolve via Build

The **build** workflow makes the real fixes. The Root Agent never edits files itself. Developer/tester sub-agents make every change. Then the Root Agent reviews it.

## Check out the PR branch first

Before any fix, switch to the PR's head branch (from [FIND TARGET PR](../../../shared/FIND_TARGET_PR.md)):

```bash
gh pr checkout <number>     # GitHub
# or: git fetch origin <head-branch> && git switch <head-branch>
```

Check that there are no uncommitted changes before you delegate.

## Hand the triage list to build

Load the `ngmthaq-ccs:build` skill and run it. Use the **`resolve` rows from the Step 2 triage table** as the requirement. Here is how each build step works here:

1. **Brainstorming** — Use each reviewer request as the requirement. Answer each open question with the user, or by reading the comment again. Mark each as `feature` or `bug`, using the Step 2 tags.
2. **Planning** — The Root Agent writes a plan with a `Code Spec` and numbered `Test Cases`. Its **Task List** has one task per reviewer request (or per group). Each task has a `Responsible Role` (developer, tester, or runner), its `CS-XX` / `TC-XX` IDs, and the **comment IDs**.
3. **Approval gate** — Show the plan. **Wait for the user to clearly approve it.** Make no fix before that. This step is required.
4. **Write, run, fix** — Start Sonnet developer/tester sub-agents to make the changes (tasks that do not depend on each other at the same time), then the Haiku runner to run the CLI `TC-XX`. The e2e / browser / simulator cases are `DEFERRED` to verify (below). Failures follow build's fix loop (max 2 Sonnet tries, then the spec is revised).
5. **Result return + Review** — The Root Agent checks every result against the reviewer's comment, the project conventions, and the plan. If a task does not fully fix its comment, delegate it again.
6. **Summary** — build reports the result of each task back to this skill.

## Verify the deferred cases, before any push

If the build plan has `DEFERRED` cases, run `ngmthaq-ccs:verify` with that plan now, before Step 4. It asks for the browser permission itself.

- **All pass** → go to Step 4.
- **`FAIL`** → ask the user: _"Start a fix round for the FAIL cases?"_ On "yes", run build's [Verify fix round](../../build/references/step-04-delegation-to-sub-agents.md#verify-fix-round), then verify the failed cases again. After 2 fix rounds that still fail, stop and ask the user.
- **The user says no to the browser, or cases are `BLOCKED`** → tell the user which cases were not run, and ask whether to go on. Say it in the Step 5 report too.

## Pass-through rules

- Every build task must link to one or more **comment IDs**. Then Step 4 can reply to the right threads.
- A reviewer request is "done" only when both are true: the Root Agent's review accepts the change, its `DEFERRED` cases pass in verify (or the user accepted that they were not run), **and** the change really does what the comment asked. Just changing some code is not enough.
- Build's loop guard may stop a task that is still `incomplete` or `blocked`. Report that task. Do not resolve its thread in Step 4.
