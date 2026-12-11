# Execute — desktop and manual cases

Part of ngmthaq-mqcs:execute. Results go into `results.json` in the run folder; evidence files into `evidence/desktop/` (see [Evidence](../../../shared/EVIDENCE.md)).

## Step 2.3 — Desktop cases

With access granted when the plan was approved: focus the app, screenshot to confirm the right window and document,
then run the steps with the app-scoped tools. Paste long text via the clipboard rather than typing it.
Verify the expected result from a final screenshot and the visible text.

Never open unrelated apps, files, or accounts. Stop on anything unexpected — a modal, a different
window in focus, a changed layout — and ask rather than clicking around to recover.

**Evidence**: a screenshot of the app after the final step, saved as
`evidence/desktop/{tc_id}-{pass|fail}.png` in the run folder, plus a one-line description of what it
shows in `evidence/INDEX.md`. Put the path in `evidence_file`. If the tool cannot save the file, save
the description as `.txt` and mark it `add by hand`.

## Step 2.4 — Manual cases

Without a guided run, record:

```json
{ "tc_id": "...", "status": "Blocked",
  "blocked_reason": "Manual test — requires human tester. Not executed automatically." }
```

With a guided run, state the steps and expected result, wait for the tester's observation, and
record their words as `actual_result` with evidence `"reported by tester"`.
