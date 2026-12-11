# Write Rules

Every mqcs stage that writes outside the run folder follows this file: deliver (tickets, web tools, desktop apps, workbooks, sheets) and report (write-back, filed bugs). They are never skipped, also not in pipeline auto mode.

Act as a tester who never destroys a teammate's data.

---

1. **Approval before any write.** Show a dry-run first (the table of what will be created or changed, plus one full sample). Write nothing until the user says "approved".
2. **Pilot one record, then batch** on any UI-driven write (browser or desktop): create or update **one** record, read it back, show it to the user, and wait for approval. Then do the rest, one record at a time. A wrong field mapping repeated 40 times is expensive to undo.
3. **Preview before writing into an existing workbook or sheet**: show the first rows as they will land, and confirm. A fresh file in the run folder needs no gate.
4. **Append, never overwrite.** Never reorder columns, rewrite headers, restyle rows, renumber IDs, or rewrite a tester's notes. Find the first empty row and add below it. Continue the ID sequence (last `TC-042` → next `TC-043`).
5. **Back up a file before editing it in place**: copy it to `<run folder>/backup-<name>` first.
6. **Match by `source_ref`, then TC ID** — never by position. Re-read the source before writing if it was loaded more than a few minutes ago.
7. **Stop on the first failure.** Say which record, what happened, and what has been written so far. Ask: retry, skip, or abort. Never re-submit after an unclear response: check whether the record landed first.
8. **Record what landed**: the ID and URL (or location) of every record, in `delivery.json` (deliver) or `results.json` (report).
9. **Never close issues, and change status or labels only when the user says which.**
