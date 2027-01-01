# CCS Dev Workflow

A set of software delivery skills for **Claude Code**. Run them from your repo. Project context (overview and coding conventions) lives in `.claude/references/`. Plans, story docs, reports and run logs go to one run folder per piece of work: `ccs-runs/<yyyy-mm-dd>-<slug>/` (the Runs Folder is set in `PROJECT_OVERVIEW.md`).

## Start here

```
/ngmthaq-ccs:pipeline implement PROJ-123
```

The pipeline works out which stages the request needs and runs them in order:

1. `onboarding`, if the project has not been set up yet.
2. `plan`, for big work. Stories are then built one per round.
3. `build`, which writes the code.
4. `verify`, which runs the browser, E2E and simulator test cases.
5. A commit.
6. `ship`, which opens the PR.

It also handles "address the comments on PR #12" (`resolve`) and "review PR #12" (`review`).

Every approval each skill asks for still applies: the plan, tickets, the browser, the commit, the push, the PR, and posted comments.

Each run keeps its files together in `ccs-runs/<date>-<name>/` (`pipeline.md`, `plan.md`, `report.md`, `verify-plan.md`, `verify-report.md`, story docs). The run log `pipeline.md` lets you pick a run up later.

At the end of a run, the pipeline also writes `index.html` in the run folder: a visual page of the whole run (diagrams Claude draws for the pipeline, story and task graphs, request flows and data changes; test charts and failure cards), with the full text of every doc under its diagram. It is also saved to the run's private artifact (below), and a `.gitignore` keeps it out of git. Ask for it any time with `/ngmthaq-ccs:view`.

### Where runs are saved

Every run is saved in two places:

- **The runs folder** on your machine. This is the main copy, and skills look here first.
- **A private artifact** in your claude.ai account, one per run, updated after each stage. Only you can open it. With it you can go on with a run from another session or machine.

Files in `evidence/` and `.xlsx` files are never uploaded. Say "keep this run local" to skip the artifact for a run. If artifacts are not available in your session, runs are saved in the runs folder only. When a project has more than 5 run artifacts, the pipeline asks which ones to delete. Local folders are never deleted.

## Skills

| Skill | What it does |
|---|---|
| `ngmthaq-ccs:pipeline` | Takes a ticket, bug or epic from request to pull request by running the skills below in order. |
| `ngmthaq-ccs:onboarding` | Researches a project and writes short `PROJECT_OVERVIEW.md` and `CODING_CONVENTIONS.md` files that every other ccs skill reads. |
| `ngmthaq-ccs:plan` | Plans an epic or story. It brainstorms with you, splits the work into stories and dev tasks, estimates in Fibonacci story points, writes a doc per story, and can create tickets in Jira, Linear or GitHub Issues. Never writes code. |
| `ngmthaq-ccs:build` | Spec-driven multi-agent development on 3 model tiers. Haiku researchers collect the facts; Opus brainstorms with you and writes a Code Spec and numbered Test Cases (`TC-01`, …) for your approval; Sonnet writes the code and test files to that spec; Haiku runs the CLI checks (unit and integration tests, lint, typecheck, build); failures go back to Sonnet (max 2 tries), then to Opus to revise the spec. Opus reviews and reports. Browser, E2E and simulator cases are planned here and run in `verify`. It only starts when you ask for it, or when the pipeline or `resolve` runs it. |
| `ngmthaq-ccs:verify` | The only skill that opens a browser or simulator to test, after asking permission. After `build`, it runs the test cases you already approved there. On its own, it writes a test plan and gets your approval first. An Opus browser runner runs the cases, and it reports Pass / Fail / Blocked with evidence. Never changes code. |
| `ngmthaq-ccs:ship` | Opens a PR/MR with a fully filled template, built from your commits, the ticket and the plan. |
| `ngmthaq-ccs:review` | Reviews a PR with a correctness pass (modelled on Claude Code's `/code-review`), clean-code, security-scanner and AAA-testing checks. It shows one comment list, sorted by priority, that says which comments to post. You pick, and it posts them as file + line comments. |
| `ngmthaq-ccs:resolve` | Fixes reviewer comments through `build`, then replies to and resolves each fixed thread. |
| `ngmthaq-ccs:view` | Writes `index.html` in a run folder: the run as diagrams, with the full docs one click away. |

`ship`, `review` and `resolve` use the platform MCP, the gh / glab / Bitbucket CLI, or browser control.

## Evidence for your PR

`build` and `verify` save proof of each check in the run folder's `evidence/` folder: terminal output of tests, lint, typecheck, build and the security scan, plus one browser screenshot per test case. `ship` pastes the terminal output into the PR (in collapsible blocks) and lists the screenshots for you to drag into the PR, since GitHub has no API to upload them. Evidence stays local and is kept out of git.

## What's new in 2.9 — each check runs once

- `build` runs only the CLI checks. `verify` runs every `browser`, `e2e` and `simulator` case. Before, both opened the browser for the same UI change.
- `build` still plans those cases and writes the E2E files. It marks them `DEFERRED`, and its report lists them as not run yet. `verify` takes them over with the same `TC-XX` IDs.
- You approve each case once. `verify` asks again only for cases it adds or changes. It still asks before it opens a browser.
- A `FAIL` in `verify` goes through a short fix round in `build`: fix, CLI re-run, review, then `verify` again. No new plan unless the spec must change.
- `resolve` runs `verify` before it pushes.
- `build` now follows `Playwright Check: None` and plans no browser cases.
- The browser runner's role file moved to `skills/verify/agents/party-mode-browser-runner.md`.

## What's new in 2.8 — short chat replies

- Every skill follows `shared/FOCUS_RULES.md`: the main point first, no filler, one next action at the end. Say "normal mode" to turn it off.
- `build` saves its full report as `report.md` in the run folder and sends a short message in the chat.
- `verify` still saves `verify-report.md`. The chat shows only the counts and the cases that did not pass.

## What's new in 2.7 — a clear comment list in `review`

- `review` merges all findings into one list, sorted by priority, with IDs (`C1`, `C2`, …). Every finding now has a priority, also clean code, testing and requirements.
- Each one says ✅ Yes, ➖ Optional, ❌ No or ⛔ Cannot post, and shows the exact comment text.
- The list is at the top of `review.md` and is always shown in the chat.
- You choose what to post: recommended, all, or by ID ("C1, C3").

## What's new in 2.6 — browser checks on Opus

- New `party-mode-browser-runner` sub-agent on **Opus** runs every `e2e`, `browser` and `simulator` test case — E2E suites (Playwright, Cypress, Detox, …) and manual steps in a browser or simulator — and judges the screen against each TC.
- The Haiku `party-mode-runner` now runs only simple CLI checks: unit and integration suites, lint, typecheck, build, and the security scan.
- `verify` hands its browser run to the Opus browser runner. It is a sub-agent, so the lead's context stays small.

## What's new in 2.4 — 3-tier model routing

| Tier | Model | Role(s) | Does |
|---|---|---|---|
| Lead | Opus | Root Agent | Brainstorming, architecture, the `Code Spec` (files, signatures, data flow, error handling) and numbered `Test Cases` (`TC-XX`, with browser/simulator steps), review. Never researches the codebase itself, never writes code or test files, never runs tests. |
| Implement | Sonnet | `party-mode-developer`, `party-mode-tester` | Gets only its slice of the spec. Writes production code and every unit / integration / E2E test file to it. Fixes failures, max 2 tries. |
| Research / Run | Haiku | `party-mode-researcher`, new `party-mode-runner` | Researcher: all codebase research and web docs research (official library / framework / API docs for the project's versions), short summaries (paths, line numbers, signatures, source URLs). Runner: simple CLI checks only — unit / integration suites, lint, typecheck, build, security scan; pass/fail per `TC-XX` with short failure excerpts and evidence paths. (Since 2.6, e2e / browser / simulator runs go to the Opus `party-mode-browser-runner`.) |

- Loop: Research (Haiku) → Code Spec + Test Cases (Opus) → your approval → Write (Sonnet) → Run (Haiku) → Review (Opus).
- Failure escalation: runner FAIL → Sonnet fix (up to 2 tries, re-run after each) → Opus revises the spec (and asks you to approve the change).
- Every Agent call sets the `model` parameter, which wins over the `model:` line in any agent file (also your ai-kit files and `CLAUDE_CODE_SUBAGENT_MODEL`).
- `build`, `pipeline`, `plan`, `verify` and `resolve` set `model: opus` when you type their slash command. When one skill loads another, the session keeps its model, so the lead asks you to run `/model opus` if it is not on Opus.
- Context budget: the Opus lead reads only short sub-agent results and diffs, so its context window lasts for a big task.
- Traceable research: each researcher saves its result to `ccs-runs/<run>/research/R-XX-<slug>.md` with `path:line` links and web source URLs. The plan cites the `R-XX` IDs and the summary report lists them, so you (and the lead) can double-check any fact later.
- `verify` hands the browser run to one runner sub-agent (Opus since 2.6). The test plan and the approval gate stay with the lead.

## What's new in 2.3

- `build` planning takes its shape from Claude Code's Plan mode (Context, Reuse, Verification sections). Reference only: it does not enter plan mode.
- `build` review, `review` and `verify` borrow the correctness pass of Claude Code's `/code-review` (failure scenario + verification pass for each bug). Reference only: they do not run that skill. `review` has a new Step 4, so its later steps move up by one.
- Evidence capture for the PR (see above).

## Upgrading from 2.0

- **Files move from `docs/` to `ccs-runs/`.** Plans, story docs, test reports and run logs now go to one folder per piece of work: `ccs-runs/<yyyy-mm-dd>-<slug>/`, with fixed names (`plan.md`, `verify-plan.md`, `verify-report.md`, `pipeline.md`, `overview.md`, `story-<slug>.md`). Old files in `docs/` stay where they are.
- **`Doc Directory` is now `Runs Folder`** in `.claude/references/PROJECT_OVERVIEW.md`. An old `Doc Directory` line is ignored, and the skills use `ccs-runs/`. Rename the line (or run `/ngmthaq-ccs:onboarding` again) to choose another folder.

## Upgrading from 1.x

| 1.x | 2.0 |
|---|---|
| `agile-planning` | `plan` |
| `party-mode` | `build` |
| `web-test` | `verify` |
| `pull-request create` / `review` / `resolve` | `ship` / `review` / `resolve` |

The sub-agent role names (`party-mode-developer`, `party-mode-tester`, `party-mode-researcher`) are unchanged, so the agent files from ai-kit still match. 2.4 adds `party-mode-runner`; 2.6 adds `party-mode-browser-runner`. If you keep named agent files from ai-kit, copy the updated role files from `skills/build/agents/` and `skills/verify/agents/` over them: the per-call `model` param already routes them to the right tier, but the old tester file still says to run tests.

## What it runs and sends

This plugin contains only instructions (Markdown) and a plain-text list of secret patterns, `guides/SECURITY_SCANNER/secret-patterns.txt`. During a security review, Claude runs `grep` with that list over your own diff or files to find leaked secrets, and reports the matches locally.

The plugin bundles no MCP servers and no hooks, and has no server of its own. Claude saves run documents (plans, story docs, reports) to a private artifact in your own claude.ai account. When you ask, Claude may use tools you have already connected (GitHub, Jira, Linear, a browser) to read or create tickets and pull requests. It asks before posting anything.

The run view page (`index.html`) is one file with no outside scripts. It works offline and sends no data by itself.

## Install

```
/plugin marketplace add ngmthaq/claude-desktop-plugin
/plugin install ngmthaq-ccs@ngmthaq-plugins
```

## License

MIT
