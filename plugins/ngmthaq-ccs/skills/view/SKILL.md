---
name: view
description: "Build a visual run view: one self-contained index.html in a ccs run folder (ccs-runs/<date>-<slug>/) that shows the whole run as diagrams — SVG flowcharts, sequence, state, ER and mind map diagrams drawn by Claude for the hard parts (pipeline, story dependencies, task graph, request flow, data changes, user journey), plus test coverage matrix, Pass/Fail/Blocked charts, failure cards with evidence — with the full text of every doc one click away. Claude writes the page itself from the run's files. It stays on the user's machine and is never published or committed. Use when the user wants to see, view, open or visualize a run, a plan, stories or a test report as a page or diagram, says 'run view', 'xem run', 'xem dạng sơ đồ', 'mở dạng html', types /ngmthaq-ccs:view, and at the end of ngmthaq-ccs:pipeline."
---

# View — the run as a visual page

> **Session title:** as soon as you have collected enough information to know what this run is
> about (the request is understood and your first questions are answered), rename the session to a
> short, specific title — `ccs · <what> <key detail>`, at most ~50 characters, in the user's
> language, e.g. `ccs · PROJ-123 xuất báo cáo Excel`, `ccs · Fix login 500 → PR`. Use the session-rename tool when it is available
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

> **Writing style:** Follow the writing rules in [AGENT_RULES](../../shared/AGENT_RULES.md) for all text you write in the page.

This skill reads every file in one run folder and writes `index.html` next to them. The page shows the run as diagrams first. The full text of each doc sits under each diagram, so nothing is lost. You write the whole page yourself. Start from the skeleton in [page-kit.md](references/page-kit.md).

The `.md` files stay the source of truth. Skills keep reading and writing them. `index.html` is only a view, so you may overwrite it each time.

## Step 1 — Find the run folder

- Use the folder you were given (by `ngmthaq-ccs:pipeline`, or a path the user gives).
- Else look in the **Runs Folder** (see [Project Context](../../shared/PROJECT_CONTEXT.md#where-to-save-files-the-run-folder), default `ccs-runs/`). Pick the newest folder that matches the user's words. Ask if several match.

## Step 2 — Read the whole run

- Read every `.md` and `.json` file in the folder (and in its `research/` folder) in full. Skip `index.html`.
- List image files (`evidence/`, screenshots). Do not open them. Link them by relative path.
- If the folder has no docs yet, tell the user and stop.

## Step 3 — Work out where the run is

Before any diagram, decide the state of the run. The page must answer these first: **where did the run stop, what is done, what is not done yet.**

1. List the stages this run has: from `pipeline.md` when it exists, else from the files (overview → plan, `plan*.md` → build, `verify-*` → verify). Commit and ship come from `pipeline.md` only.
2. Give each stage a status: ✅ → `done`, 🔄 → `now`, ⬜ → `todo`, ⛔ → `stop`, skipped → `skip`. A stage marked done but with a problem in its output (FAIL cases, review not accepted) is `fail`.
3. **Where the run is** = the first stage that is `now`, `fail`, `blocked` or `stop`. If there is none, it is the first `todo` stage after the last `done` one (it waits for the user). If every stage is `done`, the run is finished.
4. **Next step** = what the user must do or decide now, taken from the docs (for example "decide on a fix round for TC-03", "approve the plan of S2"). If the docs do not say, write what the next stage is.
5. With several stories, find the status of each story at each stage (overview Status column, `plan-sN.md`, `verify-report-sN.md`, `pipeline.md`).

## Step 4 — Pick the diagrams

Use the files that exist. Build only diagrams that the files have data for. Every node, number and status must come from a file. Never guess.

Two kinds of diagrams (both in [page-kit.md](references/page-kit.md)):

- **SVG diagrams you draw** (kit: "SVG diagrams") for the hard parts: flows with branches, calls between systems, states, data models, dependency graphs, idea trees. This is the main way to explain the run.
- **Kit charts** for numbers: stat tiles, donut, bars, coverage matrix, filterable cards.

Read the docs for structure that is only written as text, and draw it. A plan that says "the API calls the PDF service, then stores the file" becomes a sequence diagram. A story that lists statuses becomes a state diagram. Draw only what the docs say.

| File | Diagrams |
|---|---|
| (whole run) | **Overview** section first. It starts with **Where the run is** from Step 3 (kit: `now-box` with the stop point, the next step and "n of m stages done"; then `.progress` with **You are here** on the current stage). With several stories, the **progress board** (stories × plan / build / verify / commit / ship). Then: hero chips (ticket, branch, PR), stat tiles (stories, points, tasks, tests, pass / fail), the pipeline as an SVG flowchart only when it has a fix loop or branches (a straight line of stages is already shown by `.progress`), and the list of what is not done yet. |
| `pipeline.md` | SVG flowchart of the stages with each stage's status (✅ `done`, 🔄 `run`, ⬜ `todo`, ⛔ `fail`) and the file or link each stage made. Skipped stages show the reason. Several rounds or dates → SVG timeline. |
| `overview.md` | SVG flowchart of the stories (node = story, points and status in the label, arrows from "Depends On", status colors). Points per story as bars. Open questions as a checklist. |
| `story-<slug>.md` | The Story tab of that story: the user story in a callout; acceptance criteria as a checklist; tasks as an SVG flowchart with one group per tag (`[BE]`, `[FE]`, `[DB]`, `[TEST]`, …) and arrows from "Depends On"; a state diagram when the story names statuses; non-functional needs and out of scope as callouts. |
| `brainstorming.md` | SVG mind map of the topic, the options and their pros and cons. The chosen option in a callout. |
| `plan.md`, `plan-s1.md`, … | Changed-file tree with a tag per file (new / changed / removed). SVG diagrams where the plan describes it: sequence diagram for the request flow between UI, API, services and DB; ER diagram for table or field changes; module diagram (flowchart with groups) for new modules and how they connect; flowchart for logic with branches and for task order by sub-agent. Risks as callouts. The plan's test list as a checklist. |
| `verify-plan*.md` | SVG flowchart of the user journey under test, with the test case IDs on the steps they check. Coverage matrix: acceptance criteria × test cases, with gaps marked. Test cases as cards, filterable by priority or type. |
| `verify-report*.md` | Donut and stat tiles for Pass / Fail / Blocked / Skipped. The journey flowchart again, colored by result, so the failed step stands out. Result table, filterable and sortable. One card per failure with steps, expected, actual and evidence images. Console and network problems as a callout. Several reports (`-2`, `-3`) → SVG timeline of the rounds. |
| `research/R-*.md` | One **References** section: a table of research IDs with question, code links (`path:line`) and web sources (URL + version), each row opening the full file text. Link `R-XX` mentions in the plan and the report to their row. |
| `review.md` | The **Comments to Post** table first, filterable by priority and by `Post?`, then **Not to Post**. Comments by priority as bars. SVG mind map of comments by file. Each comment as a card with its ID (`C1`, …). |
| any other `.md` or `.json` | One section with an SVG diagram if the doc has a flow or structure, else key points as cards. The full text below. |
| images | Evidence gallery. Clicking an image opens it large. |

### Page layout — group by story

Put everything about one story in **one section**, in stage order, so the user never jumps between sections. The table above says what to draw for each file; this says where it goes.

| Section | What it holds |
|---|---|
| **Overview** | Where the run is, the progress board, stat tiles, the pipeline diagram, what is not done yet, and the full text of `pipeline.md` (there is no separate pipeline section). |
| **Stories** | The story dependency diagram, points per story, open questions, delivery order, and the full text of `overview.md`. Leave it out when the run has one story. |
| **One section per story** (`id="s1"`, `id="s2"`, …) | Title with a status pill, a mini progress line for this story, then tabs in stage order (kit: "Story section with tabs"): **Story** (`story-<slug>.md`), **Build** (`plan-sN.md`, then `plan-sN-2.md`, … as later rounds), **Verify** (`verify-plan-sN.md` and `verify-report-sN.md`, rounds as a timeline), **Ship** (commit, branch and PR from `pipeline.md`), and **Review** (`review.md`) when it is about this story. Open the tab of the stage where the story is. A stage with no file yet keeps its tab, with a grey dot and "Not started". |
| **Other docs** | `brainstorming.md` and any other file, one section each. |
| **Evidence** | The gallery, last. |

- A run with no story docs (one bug or a small task) has one story: the request. `plan.md`, `verify-plan.md` and `verify-report.md` go in its tabs.
- Nav links: Overview, Stories, one per story, the other docs, Evidence. Every link has a `data-status`.
- Every section title has a status pill (kit: "Status everywhere").
- A link inside a doc to another doc of the run goes to that doc's tab, for example `#s1-verify`.

## Step 5 — Write `index.html`

- Copy the skeleton with this command. Do not type the skeleton out: it is about 7k tokens of fixed CSS and JS.

  ```bash
  awk '/^<!DOCTYPE html>/{f=1} f{print} f&&/^<\/html>/{exit}' <this-skill-dir>/references/page-kit.md > <run-folder>/index.html
  ```

- Then use Edit on `index.html` to fill in `<title>`, the hero (`{Run name}`, `{plugin}`, `{yyyy-mm-dd}`, `{date and time}`, the chips), the nav links and the sections (replace `<!-- sections go here -->`). Use the kit's components. Add new CSS only when a diagram really needs it.
- Every section that comes from a doc ends with `<details class="fulltext">` holding the **whole** doc as HTML. Do not cut, sum up or reword it. The user reads the run here instead of the `.md` files.
- Follow the page rules in the kit: one file, works offline, escaped text, relative image paths, no secrets.
- For a big run, add the sections in several Edit calls, a few sections each.

## Step 6 — Keep it local

- **Never publish it.** Do not upload it as an artifact or send it anywhere. It is a local file only.
- **Keep it out of git.** If the run folder is inside a git repo, run `git check-ignore -q <run-folder>/index.html`. If git does not ignore it, add a line `index.html` to `<run-folder>/.gitignore` (create the file if needed).
- Do not commit anything.

## Step 7 — Check and tell the user

1. Check the file: the Overview starts with the `now-box` and `.progress`, exactly one stage shows **You are here** (none when the run is finished), it starts with `<!DOCTYPE html>`, every `<section>` id has a nav link, every `data-deps` id exists as a `data-node`, every image path exists in the folder, and every SVG follows the kit's common rules (grid coordinates, text fits the boxes, `viewBox` holds everything, `aria-label` set).
2. If you have a browser tool, open the page once (from `file://`; if your browser tool cannot run scripts on a local file, serve the run folder with `python3 -m http.server` and stop it after). Look at every diagram and fix anything that is broken (text out of its box, arrows that miss a node, empty diagrams, lines going to the wrong node, layout on a narrow screen).
3. Tell the user the full path of the file and how to open it, for example `open ccs-runs/2026-12-01-login-page/index.html` on macOS. Say which diagrams the page has in one line.

## When to build it again

- At the end of `ngmthaq-ccs:pipeline` (Step 6), and when the user asks.
- Not after every stage. Each build costs tokens. If the user wants the page to follow the run live, ask once, and then build it again after each stage.
- Each build replaces the whole file. It is the only file in the run folder that may be overwritten.
