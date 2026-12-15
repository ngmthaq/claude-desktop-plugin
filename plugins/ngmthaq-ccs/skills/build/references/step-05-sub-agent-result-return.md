# Step 5 — Sub-Agent Result Return

Every sub-agent answers with **one** of the templates below. The templates are short on purpose: the Root Agent (Opus) reads every result, so its context window must not fill up with code, logs, or file dumps.

| Role                      | Model  | Template                                               |
| ------------------------- | ------ | ------------------------------------------------------ |
| researcher                | haiku  | [Research Result Template](#research-result-template)       |
| developer, tester         | sonnet | [Implementer Result Template](#implementer-result-template) |
| runner                    | haiku  | [Run Result Template](#run-result-template)                 |
| browser runner            | opus   | [Run Result Template](#run-result-template)                 |

If a sub-agent needs more information to go on, it does not guess. It sends back the result and fills in `Open Questions`. The Root Agent finds the answers in the approved spec. If the answer is not written down, it asks the user. Then it starts the sub-agent again with the answers.

---

## Research Result Template

```md
# R-{nn} — Research — {question in a few words}

- From: researcher (`party-mode-researcher`, haiku)
- Research ID: R-{nn}
- Saved to: {<run folder>/research/R-{nn}-<slug>.md}
- Date: {yyyy-mm-dd}
- Status: complete | incomplete — {reason}

## Question

- {the question(s) from the Root Agent, word for word}

## Findings

- {fact} — `path/to/file.ts:42`
- {signature}: `function calcTotal(items: Item[], coupon?: Coupon): Money` — `src/cart/total.ts:42`
- {data flow hop}: `routes/cart.ts:18` → `services/cart.ts:55` → `repo/cart.ts:12`
- {test setup}: framework, test folder, command
- {web fact}: `stripe.webhooks.constructEvent(payload, sig, secret)` throws `StripeSignatureVerificationError` (stripe-node v14) — [1]

## Sources

- [1] {page title} — {URL} — {doc version}
- {or "none" for codebase-only research}

## Not Found

- {what was asked but does not exist, or could not be read}

## Open Questions

- {or "none"}
```

Rules: the same text is saved to the `Saved to` file; every finding links to its proof — `path:line` from the repo root, or a numbered source `[n]` with its URL and doc version; signatures, not bodies; at most 5 lines of quoted code or doc text in total; no full files or pages.

---

## Implementer Result Template

```md
# Result — {short title that matches the delegation title}

- From: developer | tester (`party-mode-developer` / `party-mode-tester`, sonnet)
- Run: write | fix try {1|2}/2 | review re-run
- Spec version: {v1 | v2 | …}
- Status: complete | incomplete — {reason} | blocked — spec — {reason}

## Work Summary

{2–4 sentences. Name the functions and file paths. On a fix run: the cause you found and what you changed.}

## Files Changed

| File           | Action                       | Notes                        |
| -------------- | ---------------------------- | ---------------------------- |
| {path/to/file} | created - modified - deleted | {short note on what changed} |

## Spec Items Done (developer)

| ID    | Outcome        | Note                          |
| ----- | -------------- | ----------------------------- |
| CS-01 | done - blocked | {or "matches spec"}           |

## Test Files Written (tester)

| TC    | Test file                | Test name                      |
| ----- | ------------------------ | ------------------------------ |
| TC-01 | {path/to/test}           | {`TC-01: …`, or `manual`}      |

## Self-Checks (optional)

| Check                       | Command          | Result      |
| --------------------------- | ---------------- | ----------- |
| typecheck - lint - compile  | {command}        | pass - fail |

## Open Questions

- {task / ID, decision needed, options — or "none"}

## Blockers

- {exact blocker, or "none". For `blocked — spec`: which `CS-XX` / `TC-XX` cannot work as written, and why}
```

Rules:

- No test results here — developers and testers do not run suites.
- `Files Changed` must be full and correct. The review in Step 6 uses it.
- Any `blocked` row, open question, or failed self-check → Status is not `complete`.

---

## Run Result Template

````md
# Run — {short title} — {first run | re-run after fix try n/2 | re-run after review}

- From: runner (`party-mode-runner`, haiku) | browser runner (`party-mode-browser-runner`, opus)
- Spec version: {v1 | v2 | …}
- Status: complete | incomplete — {reason}
- Summary: {n} PASS · {n} FAIL · {n} BLOCKED · {n} SKIPPED

## Results by Test Case

| TC    | Type                                           | Result                              | Evidence                                   |
| ----- | ---------------------------------------------- | ----------------------------------- | ------------------------------------------ |
| TC-01 | unit - integration - e2e - browser - simulator - check | PASS - FAIL - BLOCKED - SKIPPED | {evidence/terminal/03-test-cart.txt}     |

## Failures

### TC-{id} — {test name}

- Evidence: {path} {and screenshot path for browser/simulator}
- Expected: {from the TC}
- Actual: {one line}
- Excerpt (≤ 15 lines):

  ```
  {assert message, expected vs actual, top stack frames}
  ```

## Blocked

- TC-{id}: {reason, exact error}

## Open Questions

- {or "none"}
````

Rules:

- One row per `TC-XX` in the prompt. A TC with no matching test is `BLOCKED — no test found`.
- Never paste full logs. They are in the evidence files.
- `incomplete` only when some TCs could not be run (`BLOCKED`). A run with `FAIL` rows is still `complete` — the run finished; the code failed.
