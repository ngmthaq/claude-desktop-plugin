# Deliver route — desktop app via computer control

Part of ngmthaq-mqcs:deliver. The cases are already parsed from `test-cases.md` (SKILL.md step 1).

## Route C — Desktop App via Computer Control

For a test case system that only exists as an app on the user's machine: desktop Excel, Numbers, a
native tracker client, a legacy internal tool.

**C.0 — Prefer a file when one will do.** If the destination is desktop Excel or Numbers and the
file lives in a connected folder, say so and offer the spreadsheet route (`route-spreadsheet.md`) instead: writing the `.xlsx` directly
is faster, exact, and does not fight the UI. Use computer control when the app is the system of
record and there is no file or API path into it.

**C.1 — Get access.** Computer control is off until the user turns it on. Call
`computer_request_access` with a short `reason` and no `apps`; once it reports enabled, use
`computer_resolve_access` and then `computer_request_access` with the specific `apps`. Prefer the
app-scoped tools (`computer_app_*`) over full-screen control so only the target app is touched.

**C.2 — Learn the screen before typing.** Screenshot the app, locate the input surface (the table
region, the "New test case" form), and confirm with the user that you are in the right file /
project / sheet before writing anything.

**C.3 — Use the clipboard for bulk text.** For multi-line steps and expected results, write the
text with `computer_write_clipboard` and paste it, rather than typing long strings key by key —
typing is slow, and autocorrect or cell auto-complete corrupts it.

**C.4 — Pilot one row, then batch.** Same gate as the browser route: enter test case #1, screenshot it back,
get explicit approval, then continue. Save the file (or the app's own save action) once at the end
unless the user asks otherwise.

**C.5 — Discipline.**

- The user's screen is shared with you: never open unrelated apps, files, or accounts, and never
  touch anything the task does not need.
- Never overwrite existing rows. Find the first empty row and append below it.
- Stop on anything unexpected — a modal, a different window in focus, a changed layout — and ask.
  Do not click around to recover.
- If the app becomes unresponsive or a dialog blocks progress, tell the user what is on screen and
  ask them to clear it.

**C.6 — Report** which rows landed, where the file was saved, and anything skipped.

Record each landed case in `delivery.json` in the run folder (`{tc_id, title, location, status}`).
