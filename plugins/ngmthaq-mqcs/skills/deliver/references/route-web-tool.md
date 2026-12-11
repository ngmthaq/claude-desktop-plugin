# Deliver route — web test-management tool via browser

Part of ngmthaq-mqcs:deliver. The cases are already parsed from `test-cases.md` (SKILL.md step 1).

## Route B — Web Tool via Browser Automation

For any web-based tool with no MCP: TestRail, Qase, Zephyr Scale, Azure DevOps, Redmine, Notion,
a self-hosted tracker, or Google Sheets in the browser.

**Browser choice and rules.** Follow the [Browser Rules](../../../shared/BROWSER_RULES.md) (Claude in Chrome by default, the user
signs in, no dialogs, never re-submit, stop after 2–3 tries).

**B.1 — Collect the target.** Ask for:

- The **URL of the page where a test case is created** (not just the site root) — e.g. the
  TestRail "Add Test Case" form for the right project/suite.
- The **project / suite / folder** the cases belong to.
- **One existing test case** in that tool, if they have one: open it and read it to learn the real
  field names and required fields. This beats guessing the form.

**B.2 — Sign in.** Open the page and read it. If it shows a login screen, the user signs in (see the
Browser Rules).

**B.3 — Map fields.** Read the create form and map each convention column onto a real field on
the page, using the mapping table in `route-tickets.md` (A.2) as the starting point. Show the mapping to the user and
ask for corrections — a wrong mapping repeated 40 times is expensive to undo.

**B.4 — Pilot one row, then batch** (see the [Write Rules](../../../shared/WRITE_RULES.md)). Create **test case #1 only**. Screenshot or read the saved
record back, show the user, and ask:

> ✅ **Row 1 created as {id/url}.** Does this look right?
>
> - Reply **"approved"** and I'll create the remaining {N-1}.
> - Or tell me what to fix and I'll redo this one first.

Only after approval, continue with the rest, one record at a time.

**B.5 — Discipline while driving the browser.**

The Browser Rules and the Write Rules apply. Also:

- Stop on an unexpected page too, not only on a failure. Say which row and what the page showed.
- Capture the created record's ID and URL for every row.

**B.6 — Report** using the Route A.6 report shape (see `route-tickets.md`), and write `delivery.json`.
