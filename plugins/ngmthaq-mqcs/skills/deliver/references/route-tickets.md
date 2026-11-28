# Deliver route — Jira / Linear / GitHub via MCP

Part of ngmthaq-mqcs:deliver. The cases are already parsed from `test-cases.md` (SKILL.md step 1).

## Route A — Ticket System via MCP (Jira / Linear / GitHub)

Create one ticket per test case row. Always dry-run with the user first, and always print the
resulting ticket URLs back.

If the user names Jira / Linear / GitHub but **no MCP is connected**, do not fail — offer the browser route
(`route-web-tool.md`, same tool driven in the browser) or the spreadsheet route (`route-spreadsheet.md`), and let them choose.
If more than one ticket MCP is connected, ask which target system to use.

### A.1 — Confirm destination settings

**Common to every target**

- **Target system**: Jira / Linear / GitHub (skip the prompt if only one MCP is connected)
- **Dry-run vs. real run**: default to dry-run on the first pass
- **Parent / epic / tracking issue** (optional): every created ticket links to it
- **Labels** (optional): in addition to any derived from Type / Module / Feature columns, always
  add `qa-test-case` so the batch is easy to bulk-find later

**Jira** — project key (e.g. `PROJ`); issue type, defaulting to `Test` if the project has it,
otherwise `Task` (ask if unsure — never silently fall back); components (optional); fix version
(optional).

**Linear** — team key (e.g. `QA`); project / cycle (optional); workflow state, defaulting to
`Backlog` (ask before overriding).

**GitHub** — repository in `owner/repo` form; milestone (optional); assignees (optional).

### A.2 — Map columns to ticket fields

Use the convention to identify which columns hold what. The default mapping:

| Column intent                | Ticket field (Jira / Linear / GitHub)                               |
| ---------------------------- | ------------------------------------------------------------------- |
| Title / Summary / Test Name  | `summary` (Jira) / `title` (Linear, GitHub)                         |
| Pre-condition / Setup        | First section of description: `### Pre-condition`                   |
| Steps / Test Steps           | Second section: `### Steps` as a numbered Markdown list             |
| Expected Result              | Third section: `### Expected Result`                                |
| Notes / Remarks              | Fourth section: `### Notes`                                         |
| Priority                     | `priority` field; translate values per the table below              |
| Type / Category              | A label, lowercase-kebab (e.g. `regression`, `edge-case`)           |
| Module / Feature / Area      | A label, lowercase-kebab                                            |
| Test Case ID (e.g. `TC-001`) | Prepended to the title in brackets, e.g. `[TC-001] User can log in` |

Columns that fit no slot go into a final `### Additional Fields` block at the bottom of the
description as a `**Column**: value` list.

**Priority translation** — if the convention's values already match the target's, pass them
through unchanged:

| Convention example | Jira    | Linear     | GitHub label |
| ------------------ | ------- | ---------- | ------------ |
| Critical / P0      | Highest | Urgent (1) | `p0`         |
| High / P1          | High    | High (2)   | `p1`         |
| Medium / P2        | Medium  | Medium (3) | `p2`         |
| Low / P3           | Low     | Low (4)    | `p3`         |

GitHub has no priority field, so priority is always a `p0`/`p1`/`p2`/`p3` label there.

### A.3 — Present the dry-run for approval

Render a table in chat, one row per test case:

| #   | TC ID | Title (after `[TC-xxx]` prefix) | Labels | Priority | Parent | Target |
| --- | ----- | ------------------------------- | ------ | -------- | ------ | ------ |

Above it, restate the target system, project/team/repo, issue type, and parent. Below it, show a
**single full sample ticket body** (the description Markdown) for row 1, so the user can
sanity-check formatting before approving the batch. Then:

> ✅ **{N} tickets ready to create in {Target} → {Project/Team/Repo}.**
>
> - Reply **"approved"** to create them.
> - Reply with row numbers and changes to revise (e.g. _"row 4 priority should be High"_,
>   _"drop rows 7 and 12"_).
> - Reply **"export only"** to skip creation and save the rendered payloads to a JSON file.

Call no MCP write tool before explicit approval.

### A.4 — Create the tickets

1. Iterate rows in order, calling the right MCP: **Jira** — create issue with project, issue
   type, summary, description, priority, labels, components, fix version, parent link;
   **Linear** — create issue with team, title, description, priority, labels, state,
   project/cycle, parent link; **GitHub** — create issue with title, body, labels (including the
   priority label), milestone, assignees.
2. **Stop on first failure.** Never silently skip. Say which row failed and the MCP's error, and
   ask whether to retry, skip, or abort — this keeps partial batches debuggable.
3. **Rate limits**: on a throttling error, retry that single row with exponential backoff
   (1s, 2s, 4s, max 3 tries) before surfacing it.
4. **Capture the returned key/URL** for every successful creation.

### A.5 — Parent linking (if requested)

- **Jira**: set the new issue's `parent` field (or the Epic Link custom field on older instances)
  at creation time.
- **Linear**: set `parentId` to the parent's UUID at creation time.
- **GitHub**: after all children are created, edit the parent issue body once to append a
  `## Test Cases` section with a Markdown task list linking every child. One edit at the end, not
  one per child.

### A.6 — Report back

```
✅ Created {N} / {M} tickets in {Target}

| TC ID  | Title                           | Ticket          |
| ------ | ------------------------------- | --------------- |
| TC-001 | User can log in with SSO        | PROJ-1234       |
| TC-002 | SSO login rejects expired token | PROJ-1235       |

❌ Failed: {row numbers + error summaries}, or "none"

Parent: {parent key/URL or "none"}
```

Then write `delivery.json` to the run folder containing an array of
`{tc_id, title, ticket_key, ticket_url, status}` records.

### Route A rules

- Never create tickets before explicit approval.
- Never invent column meanings — derive them from the convention. If a needed slot (title /
  steps / expected result) cannot be located, stop and ask which column to use.
- Never silently skip rows. Include them or surface the reason.
- Never alter the source Markdown file.
- If the user pivots mid-flow ("actually send these to Linear"), restart at A.1 — a destination
  change invalidates the dry-run.
- Always add the `qa-test-case` label.
