# Deliver route — web test-management tool via browser

Part of ngmthaq-mqcs:deliver. The cases are already parsed from `test-cases.md` (SKILL.md step 1).

## Route B — Web Tool via Browser Automation

For any web-based tool with no MCP: TestRail, Qase, Zephyr Scale, Azure DevOps, Redmine, Notion,
a self-hosted tracker, or Google Sheets in the browser.

**Browser choice.** Use the in-app browser (`mcp__remote-devices__Claude_Browser__*`) by default;
use Claude in Chrome (`mcp__claude-in-chrome__*`) when the user asks for their own Chrome by name,
or when they are already signed in there and the in-app browser is not. If the tools are deferred,
load them in **one** ToolSearch call. If the chosen browser is unreachable, say so and ask before
switching to the other one.

**B.1 — Collect the target.** Ask for:

- The **URL of the page where a test case is created** (not just the site root) — e.g. the
  TestRail "Add Test Case" form for the right project/suite.
- The **project / suite / folder** the cases belong to.
- **One existing test case** in that tool, if they have one: open it and read it to learn the real
  field names and required fields. This beats guessing the form.

**B.2 — Sign in is the user's job.** Open the page and read it. If it shows a login screen, never
enter credentials, and never reuse credentials found anywhere. Check whether the browser pane is
actually visible to the user (`tabs_context`); if it is hidden, ask them to bring it back
(Cmd+Shift+B on Mac, Ctrl+Shift+B on Windows) before asking them to sign in. Then wait.

**B.3 — Map fields.** Read the create form and map each convention column onto a real field on
the page, using the mapping table in `route-tickets.md` (A.2) as the starting point. Show the mapping to the user and
ask for corrections — a wrong mapping repeated 40 times is expensive to undo.

**B.4 — Pilot one row, then batch.** Create **test case #1 only**. Screenshot or read the saved
record back, show the user, and ask:

> ✅ **Row 1 created as {id/url}.** Does this look right?
>
> - Reply **"approved"** and I'll create the remaining {N-1}.
> - Or tell me what to fix and I'll redo this one first.

Only after approval, continue with the rest, one record at a time.

**B.5 — Discipline while driving the browser.**

- Prefer `get_page_text` / `read_page` over screenshots for reading; screenshot when the layout or
  a visual confirmation is the point.
- Fill fields with the form-input tool, not by clicking and typing blind.
- Never click anything that triggers a native confirm/alert dialog (Delete, Discard). A dialog
  freezes the session.
- Stop on the first failure or unexpected page. Say which row, what the page showed, and ask
  whether to retry, skip, or abort. Never re-submit a form after an unclear response — that is how
  duplicates are created; read the list view first to check whether the record landed.
- Capture the created record's ID and URL for every row.
- After 2–3 failed attempts at the same interaction, stop and ask for guidance instead of trying
  more variations.

**B.6 — Report** using the Route A.6 report shape (see `route-tickets.md`), and write `delivery.json`.
