# Step 8 — Write the Review Report

The reader must see in a few seconds **which comments to post, and which matter most**. So first build one comment list from all findings. Then write the report around it.

## 8.1 Build the comment list

1. Take the findings of steps 2, 4, 5, 6 and 7 together.
2. **Merge** findings that have the same cause or the same line into one comment. Keep the highest severity.
3. **Decide** for each one if it should be posted. Use the first row that fits:

   | Post?         | When                                                                                                                                |
   | ------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
   | ⛔ `Cannot`   | No exact line, or the line is not in the PR diff. Say it to the author yourself                                                       |
   | ❌ `No`       | The bug was there before this PR, a linter or formatter already reports it, or it is only a matter of taste                         |
   | ✅ `Yes`      | `CRITICAL`, `HIGH` or `MEDIUM`                                                                                                      |
   | ➖ `Optional` | `LOW`                                                                                                                               |

4. **Sort** by priority (the severity): `CRITICAL` → `HIGH` → `MEDIUM` → `LOW`. In one priority, sort by file and line.
5. **Number** them `C1`, `C2`, `C3`, …: first the `Yes` and `Optional` ones, then the `No` and `Cannot` ones. These IDs stay the same in the report, in the chat and when you post.
6. **Write the comment text** for each `Yes` and `Optional`. It is the exact text that will be posted:
   - 1–3 short sentences: the problem, what goes wrong, the fix.
   - It must make sense alone. The author does not see the report. Do not write `C3`, "see above" or the priority rules in it.
   - For a `PLAUSIBLE` bug or a `Low` confidence security finding, write it as a question ("Can `items` be empty here? If yes, …").

Every finding in the detail sections has an ID in this list. Never leave a finding out of the list, also when the answer is `No`.

## 8.2 Write the report

Save the report as `review.md` in the run folder (see [Project Context](../../../shared/PROJECT_CONTEXT.md#where-to-save-files-the-run-folder)). Use this template:

```markdown
## PR Review — [PR Title] (#[number])

**Author:** [author]  
**Base ← Head:** `[base-branch]` ← `[head-branch]`  
**Files changed:** [count]  
**Tests present:** Yes / No

---

### Summary

[2–4 sentences: overall quality, risk level, and if the PR is ready to merge, needs small changes, or needs big changes.]

**Priority:** [n] CRITICAL · [n] HIGH · [n] MEDIUM · [n] LOW  
**Post:** ✅ [n] Yes · ➖ [n] Optional · ❌ [n] No · ⛔ [n] Cannot

---

### Comments to Post

| ID  | Priority    | Post?       | File:Line      | Comment                                                                                         |
| --- | ----------- | ----------- | -------------- | ----------------------------------------------------------------------------------------------- |
| C1  | 🔴 CRITICAL | ✅ Yes      | `file.ts:88`   | User input goes straight into the SQL query, so anyone can read the table. Use a parameterized query. |
| C2  | 🟠 HIGH     | ✅ Yes      | `file.ts:42`   | When the cart is empty, `total` is `NaN`. Return `0` for an empty cart.                        |
| C3  | 🟡 MEDIUM   | ✅ Yes      | `file.ts:120`  | This function checks, saves and sends mail. Split it so each part can be tested alone.          |
| C4  | ⚪ LOW      | ➖ Optional | `file.spec.ts:40` | The test name describes the code, not the behavior. Try "returns 401 for a wrong password".  |

### Not to Post

| ID  | Priority  | Post?     | File:Line     | Finding                         | Why not                         |
| --- | --------- | --------- | ------------- | ------------------------------- | ------------------------------- |
| C5  | 🟠 HIGH   | ⛔ Cannot | no line       | Export to Excel is not built    | No line. Tell the author yourself |
| C6  | 🟡 MEDIUM | ❌ No     | `old.ts:12`   | Missing `await` in old code     | It was there before this PR     |

---

## Details

### Requirements Conformance

| ID  | Requirement | Status                                     | Details |
| --- | ----------- | ------------------------------------------ | ------- |
| C5  | ...         | Missing / Partial / Mismatch / Unexplained | ...     |

---

### Correctness

| ID  | Verdict   | File      | Line | Failure scenario                     | Severity |
| --- | --------- | --------- | ---- | ------------------------------------ | -------- |
| C2  | CONFIRMED | `file.ts` | 42   | empty cart → `total` is `NaN`        | HIGH     |

---

### Clean Code

#### Findings

| ID  | Severity | File      | Line(s) | Principle | Description |
| --- | -------- | --------- | ------- | --------- | ----------- |
| C3  | MEDIUM   | `file.ts` | 120–155 | SRP       | ...         |

#### Suggestions

[Give clear refactors for the 3–5 most important findings.]

---

### Security

#### Findings

| ID  | Severity | File      | Line(s) | Category      | Description |
| --- | -------- | --------- | ------- | ------------- | ----------- |
| C1  | CRITICAL | `file.ts` | 88      | SQLi (CWE-89) | ...         |

#### Remediations

[Give code fixes for all CRITICAL and HIGH findings.]

---

### Testing _(omit section if it has no findings)_

#### AAA Violations

| ID  | Severity | File           | Test Name    | Violation                                                                 |
| --- | -------- | -------------- | ------------ | ------------------------------------------------------------------------- |
| C4  | LOW      | `file.spec.ts` | `test_login` | AAA violation: name describes implementation details rather than behavior |

#### Coverage Gaps

[List the new logic in the diff that has no tests, with its ID.]

---

### Verdict

| Dimension    | Status                                                                           |
| ------------ | -------------------------------------------------------------------------------- |
| Requirements | ✅ Fully addressed / ⚠️ Partially addressed / ❌ Missing or mismatched           |
| Correctness  | ✅ No findings / ⚠️ Medium/Low only / ❌ Confirmed Critical/High bug              |
| Clean Code   | ✅ Approved / ⚠️ Minor issues / ❌ Major issues                                  |
| Security     | ✅ No findings / ⚠️ Low/Medium only / ❌ Critical/High findings                  |
| Testing      | ✅ Adequate / ⚠️ Gaps noted / ❌ Missing / ➖ N/A                                |
| **Overall**  | ✅ **Approve** / ⚠️ **Request Changes (minor)** / ❌ **Request Changes (major)** |
```

> - Use `✅` only when an area has no findings, or only small style issues.
> - Use `⚠️` for findings that should be fixed but do not block the merge.
> - Use `❌` when there is at least one CRITICAL/HIGH security finding, a CONFIRMED CRITICAL/HIGH correctness bug, a big design problem, or no tests at all for new logic.
> - The overall verdict is the **worst** result of all the areas that apply.

## 8.3 Check before you go on

- Each ID in the detail sections is in **Comments to Post** or **Not to Post**, and the other way round.
- The counts in the Summary match the two tables.
- Each `Yes` and `Optional` line number is in the PR diff.
- A `|` inside a table cell is written as `\|`.
