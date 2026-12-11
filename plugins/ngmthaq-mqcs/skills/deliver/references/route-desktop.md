# Deliver route — desktop app via computer control

Part of ngmthaq-mqcs:deliver. The cases are already parsed from `test-cases.md` (SKILL.md step 1).

## Route C — Desktop App via Computer Control

For a test case system that only exists as an app on the user's machine: desktop Excel, Numbers, a
native tracker client, a legacy internal tool.

**C.0 — Prefer a file when one will do.** If the destination is desktop Excel or Numbers and the
file is reachable from the working directory (or a path the user gives), say so and offer the spreadsheet route (`route-spreadsheet.md`) instead: writing the `.xlsx` directly
is faster, exact, and does not fight the UI. Use computer control when the app is the system of
record and there is no file or API path into it.

**C.1 — Get access.** This route needs a computer-use MCP in Claude Code (screenshot / click /
type tools). If none is set up, say so and offer the spreadsheet or browser route instead. If one
is, ask the user for a go-ahead naming the app you will control, follow that tool's own access
flow, and scope control to that one app when the tool allows it.

**C.2 — Learn the screen before typing.** Screenshot the app, locate the input surface (the table
region, the "New test case" form), and confirm with the user that you are in the right file /
project / sheet before writing anything.

**C.3 — Use the clipboard for bulk text.** For multi-line steps and expected results, write the
text to the clipboard (the tool's clipboard action, or `pbcopy` / `xclip` from the shell) and paste it, rather than typing long strings key by key —
typing is slow, and autocorrect or cell auto-complete corrupts it.

**C.4 — Pilot one row, then batch** (see the [Write Rules](../../../shared/WRITE_RULES.md)): enter test case #1, screenshot it back,
get explicit approval, then continue. Save the file (or the app's own save action) once at the end
unless the user asks otherwise.

**C.5 — Discipline.**

- The user's screen is shared with you: never open unrelated apps, files, or accounts, and never
  touch anything the task does not need.
- The Write Rules apply: never overwrite existing rows, append below the first empty row.
- Stop on anything unexpected — a modal, a different window in focus, a changed layout — and ask.
  Do not click around to recover.
- If the app becomes unresponsive or a dialog blocks progress, tell the user what is on screen and
  ask them to clear it.

**C.6 — Report** which rows landed, where the file was saved, and anything skipped.

Record each landed case in `delivery.json` in the run folder (`{tc_id, title, location, status}`).
