---
name: view
description: "Build a visual run view: one self-contained index.html in an mqcs run folder (mqcs-runs/<date>-<slug>/) that shows the whole QA run as diagrams — SVG mind map, flowcharts, state and sequence diagrams drawn by Claude for the hard parts (scope, business flow, statuses, system calls, coverage on the flow), plus requirement × test case coverage matrix, cases by type and priority, execution lanes by driver, Pass/Fail/Blocked charts, failure cards with evidence, delivered tickets — with the full text of every doc one click away. Claude writes the page itself from the run's files. It stays on the user's machine and is never published or committed. Use when the user wants to see, view, open or visualize a QA run, test cases or results as a page or diagram, says 'run view', 'xem run', 'xem dạng sơ đồ', 'mở dạng html', types /ngmthaq-mqcs:view, and at the end of ngmthaq-mqcs:pipeline."
---

# ngmthaq-mqcs:view — the QA run as a visual page

> **Session title:** as soon as you have collected enough information to know what this run is
> about (the request is understood and your first questions are answered), rename the session to a
> short, specific title — `mqcs · <what> <key detail>`, at most ~50 characters, in the user's
> language, e.g. `mqcs · QA PROJ-45 luồng hoàn tiền`, `mqcs · Regression sprint 12`. Use the session-rename tool when it is available
> (`mcp__ccd_session_mgmt__set_session_title` with `session_id: "self"`; load it with ToolSearch if it
> is deferred); without one, skip this silently. Rename once; rename again only if the work clearly
> changes to something else. When another skill (a pipeline) already named the session for this
> run, don't rename it again.

> **Focus rules (every chat message in this run):** long replies hide the main point from the user.
>
> 1. Start with the answer, the result, or the one thing the user must do. No preamble, no recap, no closing pleasantries.
> 2. One topic per message. Finish the main issue first, then offer a side issue in one line.
> 3. Number multi-step instructions: one action per step, the fewest steps that work. Keep lists to 5 items, most important first, and say how many more there are.
> 4. In long work, give one status line, such as `Step 3 of 5 done: login works`. Do not narrate tool calls.
> 5. For an error, give the cause, then the fix. Give time as a number ("about 10 minutes"), not "some time".
> 6. End with the one next action, or the questions you need answered. If there is none, stop.
>
> **Never cut:** what the user must approve or choose from (plans, test cases, comment lists, dry-runs, scripts), failures, risks and warnings, and any exact output format this skill sets. Files you write keep their full content. If the user asks you to explain, explain in full. "normal mode" turns these rules off.

This skill reads every file in one run folder and writes `index.html` next to them. The page shows the run as diagrams first. The full text of each doc sits under each diagram, so nothing is lost. You write the whole page yourself. Start from the skeleton in [page-kit.md](references/page-kit.md). Write the page in plain, simple English.

The run files (`analysis.md`, `test-cases.md`, `results.json`, …) stay the source of truth. The other skills keep reading and writing them. `index.html` is only a view, so you may overwrite it each time.

## 1. Find the run folder

- Use the folder you were given (by ngmthaq-mqcs:pipeline, or a path the user gives).
- Else look in the convention's **Output folder** (see [Convention and Run Folder](../../shared/RUN_FOLDER.md), default `mqcs-runs/`). Pick the newest folder that matches the user's words. Ask if several match.

## 2. Read the whole run

- Read every `.md` and `.json` file in the folder in full. Skip `index.html`. `results.json` may be one JSON array or one record per line: read both forms.
- List the files in `evidence/` and its subfolders (`terminal/`, `browser/`, `desktop/`; read `evidence/INDEX.md` for what each shows) and any `.xlsx`. Do not open images or spreadsheets. Link them by relative path.
- If the folder has no docs yet, tell the user and stop.

## 3. Work out where the run is

Before any diagram, decide the state of the run. The page must answer these first: **where did the run stop, what is done, what is not done yet.**

1. The stages are analyze → design → deliver → execute → report. Leave out deliver when the pipeline did not ask for it (then it is `skip`).
2. A stage is `done` when its file exists and is complete (`analysis.md`, `test-cases.md`, `delivery.json`, `results.json` with a record for every case, `results.md`). It is `now` when its file is there but not complete (for example `results.json` has fewer records than there are cases). It is `todo` when its file is missing.
3. **Where the run is** = the first stage that is not `done`. If execute left Fail or Blocked cases, mark it `fail` or `blocked` and say how many. If every stage is `done`, the run is finished.
4. **Next step** = what the tester must do or decide now (for example "approve the test cases", "sign in on staging so the 3 blocked cases can run", "file TC-04 as a bug").
5. Count the cases: total, run, not run yet, Pass, Fail, Blocked. Group them by area or requirement for the progress board.

## 4. Pick the diagrams

Use the files that exist. Build only diagrams that the files have data for. Every node, number and status must come from a file. Never guess.

Two kinds of diagrams (both in [page-kit.md](references/page-kit.md)):

- **SVG diagrams you draw** (kit: "SVG diagrams") for the hard parts: business flows with branches, calls between systems, states, data models, scope trees. This is the main way to explain the run.
- **Kit charts** for numbers: stat tiles, donut, bars, coverage matrix, filterable cards.

Read the docs for structure that is only written as text, and draw it. A requirement that says "the refund goes from pending to approved or rejected" becomes a state diagram. Draw only what the docs say.

| File | Diagrams |
|---|---|
| (whole run) | **Overview** section first. It starts with **Where the run is** from section 3 (kit: `now-box` with the stop point, the next step and "n of m stages done"; then `.progress` analyze → design → deliver → execute → report with **You are here** on the current stage). Then the **progress board**: one row per area or requirement, columns designed / delivered / run / Pass / Fail / Blocked / not run. Then: chips (feature, date, environment, source tickets), stat tiles (requirements, test cases, run, not run, Pass, Fail, Blocked), and the list of what is not done yet (cases not run, blocked cases, bugs to file). |
| `analysis.md` | SVG mind map of the scope: the feature as root, functional / UI / non-functional areas as branches, requirements as leaves. SVG diagrams where the analysis describes it: flowchart for the business flow and its rules; state diagram for entity statuses; sequence diagram for calls to other systems (payment gateway, email, third parties); ER diagram for data. In scope vs out of scope as two lanes. Risks & dependencies as callouts. Ambiguities & questions as a checklist. |
| `test-cases.md` | The business flowchart again, with the test case IDs on the steps and branches they cover, so untested branches stand out. Coverage matrix: requirements × test cases, with gaps marked. Bars (or a a donut) of cases by type (happy path, edge, negative, non-functional, UI state) and by priority. Every case as a card, filterable by type or priority, with all its columns (steps, data, expected result). |
| `delivery.json` | SVG flowchart from each case to the ticket or record it created. Failed deliveries in red (class `fail`). Links in a table below. |
| `plan.md` | SVG flowchart with one group per driver (api, browser, desktop, manual) holding its cases, in run order. Environment and base URL in a callout. Approvals as a checklist. |
| `results.json` / `results.md` | Donut and stat tiles for Pass / Fail / Blocked. Stacked bars per driver. The business flowchart colored by result, so failed and blocked branches stand out. Result table, filterable and sortable. One card per Fail or Blocked case with steps, expected, actual, reason and evidence images. Retried cases → SVG timeline of the rounds. |
| any other `.md` or `.json` | One section with an SVG diagram if the doc has a flow or structure, else key points as cards. The full text below. |
| `evidence/` | Evidence gallery. Clicking an image opens it large. `results.xlsx` gets a download link. |

### Page layout — group by area

Put everything about one area of the feature in **one section**, so the tester never jumps between sections. An area is a group of requirements from `analysis.md` (a functional area, a screen, a flow); use the grouping the analysis or the test cases already have. The table above says what to draw for each file; this says where it goes.

| Section | What it holds |
|---|---|
| **Overview** | Where the run is, the progress board by area, stat tiles, the stage diagram, what is not done yet. |
| **Scope** | The scope mind map, in / out of scope, risks, ambiguities and questions, and the full text of `analysis.md`. |
| **One section per area** (`id="a1"`, `id="a2"`, …) | Title with a status pill, a mini progress line for this area (designed → delivered → run → reported), then tabs in stage order (kit: "Story section with tabs"): **Requirements** (this area's requirements and its flow or state diagram), **Test cases** (its cases as cards, its rows of the coverage matrix), **Delivery** (its rows of `delivery.json`), **Results** (its results, failure cards and evidence). Open the tab of the stage where the area is. A stage with no file yet keeps its tab, with a grey dot and "Not started". |
| **Execution plan** | `plan.md`: driver lanes, environment, approvals. |
| **Full results** | The whole result table (filterable), the summary, and the full text of `test-cases.md`, `results.md` and every record of `results.json`. |
| **Evidence** | The gallery, last. |

- A run whose cases have no clear areas has one area: the whole feature.
- Nav links: Overview, Scope, one per area, Execution plan, Full results, Evidence. Every link has a `data-status`.
- Every section title has a status pill (kit: "Status everywhere").

## 5. Write `index.html`

- Copy the skeleton with this command. Do not type the skeleton out: it is about 7k tokens of fixed CSS and JS. `<this-skill-dir>` is this skill's base directory.

  ```bash
  awk '/^<!DOCTYPE html>/{f=1} f{print} f&&/^<\/html>/{exit}' <this-skill-dir>/references/page-kit.md > <run-folder>/index.html
  ```

- Then use Edit on `index.html` to fill in `<title>`, the hero (`{Run name}`, `{plugin}`, `{yyyy-mm-dd}`, `{date and time}`, the chips), the nav links and the sections (replace `<!-- sections go here -->`). Use the kit's components. Add new CSS only when a diagram really needs it.
- Every section that comes from a doc ends with `<details class="fulltext">` holding the **whole** doc as HTML. For `results.json`, the full text is a table with every field of every record. Do not cut, sum up or reword anything. The tester reads the run here instead of the raw files.
- Follow the page rules in the kit: one file, works offline, escaped text, relative image paths. Never put tokens, passwords or personal data in the page, even if a record has them.
- For a big run, add the sections in several Edit calls, a few sections each.

## 6. Keep it local

- **Never publish it.** Do not upload it as an artifact or send it anywhere. It is a local file only.
- **Keep it out of git.** If the run folder is inside a git repo, run `git check-ignore -q <run-folder>/index.html`. If git does not ignore it, add a line `index.html` to `<run-folder>/.gitignore` (create the file if needed).
- Do not commit anything.

## 7. Check and tell the user

1. Check the file: the Overview starts with the `now-box` and `.progress`, exactly one stage shows **You are here** (none when the run is finished), it starts with `<!DOCTYPE html>`, every `<section>` id has a nav link, every `data-deps` id exists as a `data-node`, every image path exists in the folder, and the Pass / Fail / Blocked counts match `results.json`.
2. If you have a browser tool, open the page once (from `file://`; if your browser tool cannot run scripts on a local file, serve the run folder with `python3 -m http.server` and stop it after). Look at every diagram and fix anything that is broken (text out of its box, arrows that miss a node, empty diagrams, lines going to the wrong node, layout on a narrow screen).
3. Tell the user the full path of the file and how to open it, for example `open mqcs-runs/2026-12-01-refund-flow/index.html` on macOS. Say which diagrams the page has in one line.

## When to build it again

- At the end of ngmthaq-mqcs:pipeline, after report, and when the user asks.
- Not after every stage. Each build costs tokens. If the tester wants the page to follow the run live, ask once, and then build it again after each stage.
- Each build replaces the whole file. It is the only file in the run folder that may be overwritten.
