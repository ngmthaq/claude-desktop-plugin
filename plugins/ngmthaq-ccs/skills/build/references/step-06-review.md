# Step 6 — Review (Root Agent)

The Root Agent (Opus) reviews the developer and tester work itself. It does not start a reviewer sub-agent. The review checks the work against the **approved Code Spec and Test Cases**, the project **conventions**, **security**, and **business logic**. It is the last check before the user gets the result. The review starts only when the latest runner result has every CLI `TC-XX` (`unit`, `integration`, `check`) `PASS` (or `SKIPPED` with a reason the user accepted). `DEFERRED` cases do not block the review: check that their test file or steps match the spec, not their result.

> The review is read-only. Do not edit files, write tests, or run test suites, checks, or browser runs yourself — the Haiku runner runs the CLI checks, and `ngmthaq-ccs:verify` runs the browser cases after this review. You may run `git diff` / `git diff --stat`.
>
> **Context budget:** read the **diff** of the changed files, not whole files. When the diff is big (more than ~400 lines), start Haiku researchers to sum up each file's change against its `CS-XX` (one question per file group), and read the full diff only for the files that carry the core logic or security risk.

---

## Routing

| Sub-agent result                            | Root Agent action                                                                                         |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `Open Questions` present                    | Find answers in the plan/brainstorming notes, or ask the user. Then delegate again (**Step 4**) with them |
| `incomplete` or `blocked`                   | Fix the blocker (if the plan is wrong, plan again with **Step 1/2**). Then delegate again (**Step 4**)    |
| `blocked — spec` (Sonnet)                   | Revise the spec (**Step 4c**, step 4) and get approval (**Step 3**)                                       |
| Runner has `FAIL` rows                      | Run the fix loop (**Step 4c**). Do not review yet                                                         |
| `complete` — review **not fully qualified** | Go back to **Step 4**. Start the sub-agent named in each issue's `Responsible Role` again, with feedback  |
| `complete` — review **accepted**            | Go to **Step 7** (summary report)                                                                         |

---

## Review Workflow

1. **First, check the `Status` from each sub-agent.** If a result is `incomplete` or `blocked`, or has `Open Questions`, handle that first. See the routing table above.
2. **Check against the approved spec and the user's original request.** Re-read the user's original prompt word for word and the approved plan's `Code Spec` and `Test Cases`. The work must match both. A delegation summary can drift away from what the user wanted.
3. **Read the diff of every file in the `Files Changed` tables** (see the context budget note above). Do not trust the sub-agent summaries alone. Check that each `CS-XX` is built as specified — same signatures, data flow, and error handling — and that **nothing was added that the spec does not list** (extra features, options, endpoints, dependencies). Unspecified code is a `high` issue.
4. **Check the runner's evidence.** Every CLI `TC-XX` must be `PASS` in the latest Run Result. Every `e2e` / `browser` / `simulator` case must be marked `DEFERRED`, never `PASS`. Every test file must name its `TC-XX`. Check that `<run folder>/evidence/INDEX.md` has a file for every `PASS` and for the security scan. A `PASS` you cannot trace to an evidence file is not proof — start the runner again for it (`model: haiku`). If a `check` case or the security/secret scan was not run, start the runner for it. Never run it yourself.
5. **Check project conventions.** The work must follow the naming, folder structure, patterns, frameworks, and every skill given in the delegation.
6. **Check security.** Read the runner's security/secret scan evidence and apply the security guide to the diff. If a scan found anything, the review fails.
7. **Check business logic.** Follow the changed code paths. Compare them with the plan's requirements: the behavior is correct, edge cases are handled, and there are no unwanted side effects or regressions.
8. **Run a correctness pass.** Follow the [Code Review Reference](../../../shared/CODE_REVIEW_REFERENCE.md) on the full diff (habits of the built-in `/code-review`; reference only, do not run that skill). Write a failure scenario for each possible bug, then do the verification pass. A `CONFIRMED` bug with ccs severity `critical` or `high` fails the review. Put each finding in the Review Feedback table.
9. **Check tests.** Each `TC-XX` has a test that checks what the TC says (same input, same expected result, asserts not weakened during the fix loop). A bug fix must have a regression TC.
10. **On a second review, check that each old issue is fixed.** Go through the issue list from the last review. Make sure a real change fixes each one. An issue that is still there still fails.
11. **Decide.** Use `accepted` only if every checklist item passes and there are no critical or high issues left. If not, go back to Step 4 with review feedback.

---

## Checklist

| Item                                                  | Result                |
| ----------------------------------------------------- | --------------------- |
| Satisfies the approved plan and original requirement  | pass - fail - partial |
| Every task's Acceptance Criteria met                  | pass - fail - partial |
| Every CLI `TC-XX` PASS in the latest runner result, with evidence; the rest marked `DEFERRED` | pass - fail - partial |
| Code matches the `Code Spec`, nothing unspecified added | pass - fail - partial |
| Follows project conventions and skill references      | pass - fail - partial |
| No unwanted side effects or regressions               | pass - fail - partial |
| Correctness pass (code-review reference): no confirmed critical/high bugs | pass - fail - partial |
| Tests cover required scenarios, and the CLI ones pass               | pass - fail - partial |
| Evidence saved for every check that passed            | pass - fail - partial |
| No security, performance, or maintainability issues   | pass - fail - partial |

- There are only two results: `accepted` or `not qualified`. Never "accepted with issues".
- A `critical` or `high` issue always fails the review. The Root Agent may accept `medium` or `low` issues. But it must list them as recommendations in the summary report.
- Anything `partial` must be fixed before you accept. If not, the review fails. No quiet passes.

---

## Review Feedback (when not qualified)

For each issue, give enough detail so the sub-agent can fix it without asking questions. Add a `Responsible Role`, so the right sub-agent gets it:

| #   | Severity                       | File           | Responsible Role   | Description                      |
| --- | ------------------------------ | -------------- | ------------------ | -------------------------------- |
| 1   | critical - high - medium - low | {path/to/file} | developer - tester | {clear description of the issue} |
| …   | …                              | …              | …                  | …                                |

> **Note:** Do not write unclear feedback like "Code quality is poor". Be specific: "Function `calculateTotal` in `billing.js` has a cyclomatic complexity of 15. Our limit is 10." Paste the related rows into the `Review Feedback` section of the new delegation prompt.

---

## Rules

- **No hidden failures.** Show and fix every `incomplete`, `blocked`, or open question. Never hide one.
- The Root Agent never fixes issues itself. Every fix goes back to the responsible Sonnet sub-agent, and then the Haiku runner runs the CLI TCs again (Step 4b) before the next review.
- Loop guard: if the same work fails **2 reviews in a row**, show the results to the user. Ask if you should go on or stop.

---

## Minimum Skill References

Use at least these on every review:

- [clean-code](../../../guides/CLEAN_CODE/ENTRY_POINT.md) — clean code rules
- [testing-workflow](../agents/party-mode-tester.md#testing-workflow) — testing workflow principles
- [security-scanner](../../../guides/SECURITY_SCANNER/ENTRY_POINT.md) — the runner runs it on the diff before any `accepted` decision. Its secrets scan (the `grep -E -f secret-patterns.txt` check on the diff) must find nothing. Both runs are saved as `security` evidence
- [code-review reference](../../../shared/CODE_REVIEW_REFERENCE.md) — the correctness pass (from the built-in `/code-review`, reference only)
- [evidence](../../../shared/EVIDENCE.md) — where and how to save terminal output

Also check every other skill or guide given in the delegations.
