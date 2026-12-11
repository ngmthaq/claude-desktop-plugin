# Browser Rules

Every mqcs stage that drives a browser follows this file: onboarding (read a sheet), analyze (read a source), deliver (web tool route, Google Sheets), execute (load a suite, run web cases) and report (write-back, bugs). A stage may add its own rules on top. It never removes these.

---

## Which browser

- **Claude in Chrome** (`mcp__claude-in-chrome__*`, turned on with `/chrome`) is the default. It drives the user's real Chrome, so they are usually already signed in.
- **Playwright MCP** (`mcp__playwright__*`) when the user asks for it, or Chrome is not available. It starts signed out, so the user signs in once in the window it opens.
- The convention's Automation Profile wins: a browser it marks as not allowed is not available.
- If the tools are deferred, load every tool you need in **one** ToolSearch call.
- If the chosen browser cannot be reached, say so and ask before you switch to the other one.

## Rules every time you use it

- **Sign-in is the user's job.** If a page shows a login screen, stop. Tell the user which window or tab to sign in to, and wait until they say they are done. Never enter credentials, and never reuse credentials found anywhere.
- **Never echo or store secrets.** Run-time tokens are used, never printed or written to a plan, evidence, results or tickets.
- **Read text, not pixels.** Prefer `get_page_text` / `read_page` to decide what happened. Screenshot when the layout or a visual confirmation is the point, and for evidence (see [Evidence](./EVIDENCE.md)).
- **Fill forms with the form-input tool**, not by clicking and typing blind.
- **No dialogs.** Never click anything that opens a native `alert` / `confirm` dialog (Delete, Discard). A dialog freezes the session. If one shows, ask the user to close it.
- **Never re-submit after an unclear response.** Read the list view or re-query the record to see if the action landed first. A duplicate is worse than a Blocked row.
- **Stop when stuck.** After 2–3 failed attempts at the same interaction, stop and ask. Do not try more variations or click around to recover.
