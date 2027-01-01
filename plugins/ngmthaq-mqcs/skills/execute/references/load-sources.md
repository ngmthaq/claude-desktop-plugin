# Execute — loading the suite

Part of ngmthaq-mqcs:execute (step 1). Whatever the source, the output is the same normalised list of cases.

### Route 1 — Markdown file

1. Use the run folder's `test-cases.md` when this run designed the cases.
2. Otherwise look in the run artifacts when **Run storage** is `Artifact-First` ([Run Storage](../../../shared/RUN_STORAGE.md)), then in the output folder (default `mqcs-runs/`) and any path the user gives for
   `test-cases.md` (or older `d-m-y-h-i-s-*.md` files from the previous create skill).
3. If several candidates exist, list them and ask which to execute.

Parse the table: locate the header row by matching pipe-separated names against the convention's
Column Schema; skip the `| --- |` separator and blank lines; split each row on `|` and trim;
replace `<br>` with a real line break and un-escape `\|` back to `|`.

`source_ref` for each row: the file path plus the row's 1-based index in the table.

### Route 2 — Excel / CSV file

Read the workbook at the path the user gives, with Python `openpyxl` / `pandas` (or the `xlsx`
skill if installed). Ask
which **sheet/tab** if there is more than one, and confirm the header row if it is not row 1
(merged title rows above the header are common in QA templates).

Match the file's real columns to the convention's Column Schema **by name**, not by position — a
tester may have inserted a column since onboarding. If a required column (ID, Title, Steps,
Expected Result) cannot be matched, show the file's actual headers and ask which is which; never
guess.

Skip fully empty rows and any row with no ID. Note merged cells: a merged "Module" cell spanning
ten rows means those ten rows share that value — fill it down rather than reading nine blanks.

`source_ref`: file path, sheet name, and the spreadsheet row number — this is what makes write-back
exact later.

### Route 3 — Google Sheet

Ask for the sheet URL and the exact tab name. Read it with a Google Drive / Sheets MCP when one is
connected and can return the tab's values; otherwise open it in the browser and read the grid. Ask the user to sign
in themselves if it is not already accessible; never enter credentials.

Same column-matching, empty-row, and fill-down rules as Route 2.

`source_ref`: sheet URL, tab name, row number.

### Route 4 — Jira / Linear / GitHub tickets

Ask how to find the cases — the convention's **suite locator** usually already holds this:

- **Jira**: a JQL query, a saved filter, a label (`qa-test-case` is what `ngmthaq-mqcs:deliver`
  applies), an epic/parent key, or an explicit list of issue keys.
- **Linear**: a team plus label, a project or cycle, a parent issue, or explicit issue IDs.
- **GitHub**: a repo plus label, a milestone, or explicit issue numbers.

Fetch via the matching MCP. Then **reverse ngmthaq-mqcs:deliver's field mapping** to rebuild each row:

| Ticket field                                  | Convention column          |
| --------------------------------------------- | -------------------------- |
| Title, minus a leading `[TC-001]` prefix       | Title / Test Name          |
| The `[TC-001]` prefix itself, if present       | Test Case ID               |
| Description section `### Pre-condition`        | Pre-condition / Setup      |
| Description section `### Steps`                | Steps                      |
| Description section `### Expected Result`      | Expected Result            |
| Description section `### Notes`                | Notes / Remarks            |
| Priority field (or `p0`–`p3` label on GitHub)  | Priority                   |
| Labels not used for priority                   | Type / Module, per convention |

If a ticket has no `[TC-xxx]` prefix, use its key (`PROJ-1234`) as the ID. If the description has
no recognisable sections — common when tickets were written by hand rather than by this skill — do
not try to split free text into steps and expected result. Load the row with what is there, and let
the run mark it `Blocked: "Ticket has no parseable steps / expected result."`

Paginate until the query is exhausted; say how many were fetched.

`source_ref`: the issue key and URL.

### Route 5 — Web test-management tool

Ask for the URL of the **suite, section, or test run** to read (not the site root), then drive the
browser as the [Browser Rules](../../../shared/BROWSER_RULES.md) say (Claude in Chrome by default;
the user signs in themselves).

Read the case list, then open cases to get their steps and expected results — list views usually
show only titles. Prefer the tool's own export or print view when it has one: one page of all cases
beats fifty page-opens. Paginate to the end of the list.

Map the tool's field names onto the convention's columns and **show the mapping to the user for
confirmation** before continuing — a misread "Preconditions" column poisons every row.

`source_ref`: the tool's case ID and URL.

### Route 6 — Desktop app

Only when the cases exist nowhere else. If the app is Excel or Numbers and the file is reachable
from the shell, use Route 2 instead and say why — reading the file is exact, screen-reading is
not. Otherwise, if a computer-use MCP is set up and the user allows it, use it to screenshot the list, and read the cases from the screen,
scrolling as needed. Confirm the row count with the user before trusting it.

`source_ref`: app name plus the row or record identifier visible on screen.

### Normalising, filtering, and confirming

**Normalise** every route into the same shape: one record per test case, keyed by the convention's
exact column names, plus `source_ref` (where this row came from) and `source_route`. Steps that
arrive as a numbered string, a list, or separate sub-rows all become one ordered list of steps.

**Filter before running.** Suites in a ticket system or test tool are often far larger than what the
user wants to run now. If more than ~30 cases come back, or the user mentions a feature, sprint, or
module, ask once: which module / priority / label / status, or "all of them". Apply the filter
before building the plan.

**Confirm the load** in one line before classifying: _"Loaded 24 test cases from the QA Payments
sheet, tab `Regression`, rows 4–27. TC-014 has no expected result."_ Call out rows missing an ID,
steps, or an expected result — they become `Blocked` in the plan, never quiet omissions.

**The source is read-only while loading and running.** Reading never edits a cell, a ticket, or a tool
record. The only writes happen in ngmthaq-mqcs:report, with approval.
