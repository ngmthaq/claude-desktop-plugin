# Deliver route — Excel or Google Sheets

Part of ngmthaq-mqcs:deliver. The cases are already parsed from `test-cases.md` (SKILL.md step 1).

## Route D — Excel File or Google Sheets

For testers with no ticket system, or who keep the canonical suite in a spreadsheet.

### D.1 — Excel (.xlsx)

1. The rows are already parsed. Build the workbook with Python `openpyxl` (`pip install openpyxl`
   if missing), or with the `xlsx` skill if it is installed.
2. **Columns**: exactly the convention's Column Schema — same names, same order, no extras. Header
   row bold and frozen; wrap text on the steps / expected-result columns; sensible column widths;
   an autofilter on the header row.
3. **Appending to an existing workbook** (follow the [Write Rules](../../../shared/WRITE_RULES.md)): ask for its path. Work on it in place — but first copy it
   to `<run folder>/backup-<name>.xlsx`, so a bad append can be undone. Find the header row, match the convention's columns to the real columns by name, and
   append below the last used row. **Never** reorder columns, rewrite the header, restyle existing
   rows, or renumber existing test case IDs — continue their sequence (last case `TC-042` → the
   new batch starts at `TC-043`).
4. **Write the file**: a new workbook goes to the run folder as `test-cases.xlsx`; an append updates
   the tester's own workbook at its path. Tell them the path.
5. Show a short preview of the first two rows as they will appear, and confirm before writing into
   an existing workbook. A fresh workbook needs no gate.

### D.2 — Google Sheets

1. Ask whether it is a **new sheet** or an **existing one** (URL and exact tab name for existing).
2. **New sheet**: create it with a Google Drive / Sheets MCP if one is connected (otherwise in the
   browser), headers from the convention's Column
   Schema, then the rows. Give the user the link.
3. **Existing sheet**: appending precise rows to a specific tab is safest through the browser
   (`route-web-tool.md`) with the sheet open — read the header row, find the first empty row, and paste the new
   block. Ask the user to confirm the tab and the first empty row before pasting.
4. Same non-destructive rules as D.1: never touch existing rows, never rewrite the header, continue
   the existing ID sequence.
5. Confirm back with the sheet URL and the row range written.

Record what was written in `delivery.json` in the run folder: the file path or sheet URL, tab, and the row range per case (`{tc_id, title, location, status}`).
