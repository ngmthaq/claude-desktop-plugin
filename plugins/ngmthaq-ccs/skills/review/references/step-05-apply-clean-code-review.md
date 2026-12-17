# Step 5 — Apply Clean Code Review

Use the **[clean-code](../../../guides/CLEAN_CODE/ENTRY_POINT.md)** guide on the diff. Apply all its principles (SOLID, DRY, KISS, Separation of Concerns, Atomic Design). Then run the **[Code Review Checklist](./code-review-checklist.md)**.

For each problem, write down:

- **File and line range** (from the diff)
- **Principle violated**
- **Severity**: `HIGH` only for a design problem that will soon cause bugs or block the next change, `MEDIUM` for a problem that makes the code clearly harder to change, `LOW` for style, naming and small cleanups
- **Explanation** (one sentence)
- **Suggested fix**
