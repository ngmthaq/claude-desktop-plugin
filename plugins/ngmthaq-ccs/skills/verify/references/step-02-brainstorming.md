# Step 2 — Brainstorming

Before you write any test case, make the test goal clear with the user. Brainstorming is a two-way talk. Look at the related code, and list every open question. All this happens **before** the test plan is written.

> Do not open the browser in this step. Read-only work only. Do not edit files.

---

## From a build plan: take over, do not start again

When the build plan has `DEFERRED` cases, use this short path instead of the dialogue below:

1. Read the plan's `Test Cases` and `Deferred to verify` line. Take every `DEFERRED` case as it is, with its ID.
2. Look for **gaps** only: an acceptance criterion with a visible result that no `TC-XX` (from build or here) covers, or a likely bug from the skim of the changed code (item 5 below). Do not add a browser case for something a passed `unit` or `integration` case already proves.
3. Ask only what is still missing (for example the target URL or the test account). Nothing missing → no questions.

Then go to **Step 3**.

---

## Classify the Intent

| Class     | Use it when the user wants to                       |
| --------- | --------------------------------------------------- |
| `feature` | Check that a feature works as expected.             |
| `bug`     | Reproduce a bug, or check that a bug fix now works. |

If you are not sure, ask the user. Never guess.

---

## Check the Test Scope

The scope is **too big** when it covers many pages or needs more than 20 test cases. If it is too big, ask the user to split it by page or by user flow. Test one part per run.

---

## Brainstorming Dialogue

1. **Repeat the request** in your own words. This shows any misunderstanding right away.
2. **Classify the intent** (`feature` or `bug`) with the table above.
3. **Check the test scope** with the rule above.
4. **Look at the codebase (read-only).** Find the routes, pages, forms, and rules for the area under test (for example field checks, error messages, and redirects). Use real paths. Do not make up files. Do not search the code yourself: start read-only Haiku researchers (`party-mode-researcher`, `model: haiku`, see [build → Model Routing](../../build/SKILL.md#model-routing)) and read their short summaries. They must never edit project files. Give each researcher a Research ID and a reference file path in the run folder's `research/` folder, as told in [build Step 1](../../build/references/step-01-brainstorming.md#brainstorming-dialogue), and cite the `R-XX` IDs in what you write.
5. **Skim the changed code for likely bugs (read-only).** If you test a change, read its diff (only the changed files; for a big diff, ask a researcher to sum it up first) with the [Code Review Reference](../../../shared/CODE_REVIEW_REFERENCE.md) in mind (habits of the built-in `/code-review`; reference only, do not run that skill). Turn each likely bug into a test case idea with its failure scenario. Do not report code findings and do not fix code: this step only finds what to test.
6. **Load related documents.** With `Runs Storage: Artifact-First`, load matching runs from their artifacts first ([Run Storage](../../../shared/RUN_STORAGE.md)). Look in the **Runs Folder** (see [Project Context](../../../shared/PROJECT_CONTEXT.md#where-to-save-files-the-run-folder)) for run folders about this area: plans, test plans, story docs, or overview files. If you test a build plan, save your files in its run folder.
7. **Collect these details:**
   - Pages and user flows to test.
   - What is out of scope.
   - Test data to use (test accounts, sample inputs). Never put real passwords in the plan.
   - Screen sizes to test (desktop only, or also mobile).
   - Actions that change data (create, delete, send, pay). Ask if they are safe to run on this environment.
   - For a `bug`: what happens now, what should happen, and the steps to reproduce it.
8. **Show every open question to the user.** Write each one as a direct, specific question. **STOP and wait** until the user answers every question.
9. **Repeat.** If the answers bring new questions, ask again. Brainstorming ends only when nothing is left unclear.

Then go to **Step 3**.

---

## Usage Notes

- **ALWAYS ask the user when anything is unclear.** Never guess. Never go on with placeholders.
- You come back to this step when the user asks for plan changes at the approval gate (Step 4).
