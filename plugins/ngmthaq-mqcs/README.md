# MQCS Manual QA

Manual QA skills for **Claude Code**, working like a senior manual tester. Run Claude Code in your repo or QA folder. Say what to test, and Claude handles the rest:

1. Analyze the requirement.
2. Write test cases in your team's own format.
3. Put them where you manage test cases.
4. Run them against a live system.
5. Report the results.

```
/ngmthaq-mqcs:pipeline test the refund flow based on Jira ticket PAY-482 on staging
```

## Skills

| Skill | What it does |
|---|---|
| `ngmthaq-mqcs:pipeline` | **Start here.** Reads your request and runs the stages it needs, in order. It stops for your approval on the analysis and the test cases, and on anything that writes to your tools or runs on a live system. |
| `ngmthaq-mqcs:onboarding` | One-time setup. Learns your test case template and stores it as `TEST_CASE_CONVENTION.md`, together with where cases live, what Claude may drive, and your test environments. The pipeline runs it automatically if it is missing. |
| `ngmthaq-mqcs:analyze` | Fetches Jira, Linear or GitHub tickets and Figma designs, merges them with any pasted text, and writes an approved analysis. The analysis covers scope, requirements, risks and open questions. |
| `ngmthaq-mqcs:design` | Writes test cases from the analysis in your convention's exact columns, covering happy path, edge, negative, non-functional and UI-state cases. |
| `ngmthaq-mqcs:deliver` | Puts the cases into Jira, Linear or GitHub, a web tool (TestRail, Qase, Zephyr…), a desktop app, Excel or Google Sheets. It does a dry-run or a one-row pilot first. |
| `ngmthaq-mqcs:execute` | Loads a suite from any of those places and runs it after you approve the plan and the environment. API cases run through Postman or HTTP, web cases in the browser, and desktop cases through computer control. Each result is Pass, Fail or Blocked, with evidence. |
| `ngmthaq-mqcs:report` | Produces the results report and, with your approval, writes the results back where the cases live. It can also file failed cases as bugs or retry the blocked ones. |
| `ngmthaq-mqcs:view` | Writes `index.html` in a run folder: the run as diagrams (scope map, coverage matrix, result charts, failure cards), with the full docs one click away. |

Each run keeps its artifacts together in `mqcs-runs/<date>-<feature>/`:
- `analysis.md`
- `test-cases.md`
- `plan.md`
- `results.json`
- `results.md`
- `evidence/`: proof for every case — API output in `terminal/`, screenshots in `browser/` and `desktop/`, and an `INDEX.md`. `report` pastes API output into result comments and bugs, and lists the screenshots for you to attach (most tools have no API to upload images). Evidence stays local and is kept out of git.
- `index.html`: a visual page of the whole run, written at the end of the pipeline or by `/ngmthaq-mqcs:view`. It is also saved to the run's private artifact, and is kept out of git.

Because of this, you can pick a run up later, for example "execute the SSO run" or "retry the blocked ones".

### Where runs are saved

Every run is saved in two places:

- **The output folder** on your machine. This is the main copy, and skills look here first.
- **A private artifact** in your claude.ai account, one per run, updated after each stage. Only you can open it. With it you can go on with a run from another session or machine.

Files in `evidence/` and `.xlsx` files are never uploaded. Say "keep this run local" to skip the artifact for a run. If artifacts are not available in your session, runs are saved in the output folder only. When a project has more than 5 run artifacts, the pipeline asks which ones to delete. Local folders are never deleted.

## Safety

Claude always asks before it:
- creates or changes anything outside the run folder and its private artifact, including tickets, tool records, sheet rows and results written back;
- runs a test on a live environment;
- runs a state-changing test on an environment your convention protects;
- controls your computer.

These checks still apply when you ask it to run automatically. You always sign in yourself; Claude never enters credentials or stores tokens.

## What it runs and sends

This plugin contains only instructions (Markdown). It bundles no MCP servers, hooks or scripts, and has no server of its own. Claude saves run documents (analysis, test cases, results) to a private artifact in your own claude.ai account. When you ask, Claude uses tools you have already connected in Claude Code: ticket-system MCPs, Claude in Chrome or a Playwright MCP, a computer-use MCP, Postman and Google Drive. API tests run with `curl` from your machine, so localhost and VPN endpoints work. Test requests go only to the environments you approve. The run view page (`index.html`) is one file with no outside scripts. It works offline and sends no data by itself.

## Upgrading from 1.x

`create-test-cases` is now `analyze` + `design` + `deliver`. `execute-test-cases` is now `execute` + `report`. Your `TEST_CASE_CONVENTION.md` keeps working unchanged — it now lives in `.claude/references/` (move it there if you kept it in Project Knowledge). Markdown suites from 1.x (`d-m-y-h-i-s-*.md`) can still be run with `execute`.

## Install

```
/plugin marketplace add ngmthaq/claude-desktop-plugin
/plugin install ngmthaq-mqcs@ngmthaq-plugins
```

## License

MIT
