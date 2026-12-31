# Step 5 — Run Tests in the Browser

The Root Agent hands the approved test cases to **one Opus browser runner** (`party-mode-browser-runner`, Agent call with `model: opus`; role file: [browser runner](../agents/party-mode-browser-runner.md)). Browser checks need judgement, so they never run on Haiku. The browser runner opens the browser and runs each test case. It follows sections 1–4 below, saves the evidence, and returns the [Run Result Template](../../build/references/step-05-sub-agent-result-return.md#run-result-template). The Root Agent reads only that result, updates the plan's `Status` column, and goes to Step 6.

In the browser runner's prompt, give: the approved test case table, the target URL, the run folder and `evidence/` paths, the E2E command for cases that have a test file, and the full paths of `<plugin-dir>/shared/BROWSER_RULES.md`, `<plugin-dir>/shared/EVIDENCE.md`, and this file. Say that the user already allowed the browser (Step 1) and which steps are marked `⚠️`. The browser runner must stop and return before a `⚠️` step; the Root Agent asks the user and then starts it again for the rest.

If the browser runner cannot reach the browser tools, the Root Agent drives the browser itself with the same rules and tells the user once.

> Run only the test cases in the approved plan. Do not add, remove, or change test cases during the run. If a test case is wrong, mark it `BLOCKED` and explain why in the report.

**How each type runs:**

| Type                       | How                                                                                                                                   |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `e2e`, or any case with a test file | Run the E2E command for those `TC-XX`. Save the output as terminal evidence (`test`). Open the screenshot or trace of each failure. Sections 1 and 2 (steps 1–3) do not apply. |
| `browser` / `manual`       | By hand in the browser: sections 1 and 2.                                                                                              |
| `simulator`                | By hand or with the project's simulator command. Section 2 applies, with the app screen instead of the page.                            |

---

## 1. Start the browser

Follow the [Browser Rules](../../../shared/BROWSER_RULES.md) for the whole run.

1. **Load the browser skill and tools** as the Browser Rules say. Include tabs, navigate, click/type, read page, screenshot, console messages, and network requests.
2. **Open a new tab.**
3. **Go to the target URL.** If the page does not load, stop. Tell the user (for example: "Is the app running at `http://localhost:3000`?").
4. **If the test needs a login**, the user logs in in that tab, as the Browser Rules say.

---

## 2. Run each test case

Run the test cases in the order of the plan. For each test case:

1. **Check the preconditions.** If one is not met, mark the case `BLOCKED` with the reason. Go to the next case.
2. **Do each step** exactly as written. Use the test data from the plan.
   - Before a step marked `⚠️`, the user must confirm. (The browser runner stops and returns; the Root Agent asks.) If the user says no, mark the case `SKIPPED`.
3. **Check the expected result.** Read the page (text, URL, elements). Do not guess from what you expect to see.
4. **Collect evidence** and save it as told in [Evidence](../../../shared/EVIDENCE.md):
   - A screenshot saved to `<run folder>/evidence/browser/<TC-id>-<slug>.png` (or `.gif`). If the browser tool cannot save files, save the URL and page text as `<TC-id>-<slug>.txt` and mark it `add by hand`. Always save one for a `FAIL` case.
   - Add a row to `<run folder>/evidence/INDEX.md`.
   - Console errors (filter them, do not dump the whole log).
   - Failed network requests (status 4xx or 5xx), if any.
5. **Set the result:**

| Result    | When                                                                               |
| --------- | ---------------------------------------------------------------------------------- |
| `PASS`    | The page shows the expected result.                                                |
| `FAIL`    | The page shows something else. Write what you saw, next to what you expected.      |
| `BLOCKED` | You could not finish the steps (page did not load, element not found, tool error). |
| `SKIPPED` | The user said not to run it.                                                       |

6. **Record the result** for this test case. (The Root Agent writes it into the `Status` column of the plan file.)

To change the screen size for a case, use the browser tool's resize action. Set it back after the case.

---

## 3. Browser safety rules

The [Browser Rules](../../../shared/BROWSER_RULES.md) apply (new tab, the user signs in, no dialogs, stop after 2–3 failed tries). This step adds:

- **Click only what the test steps say.** Do not click links or buttons outside the test steps.
- **Never type secrets** that are not test data in the plan.
- **A stuck action** marks that case `BLOCKED`. Then go to the next case.
- **Stop the run** if the app crashes, or more than 3 cases in a row are `BLOCKED`. Tell the user what went wrong. Ask if you should go on.
- **Never fix code.** If a test fails, only report it.

---

## 4. Finish

When all cases are done, close the tab you opened. Do not close the user's own tabs. Then go to **Step 6**.
