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
4. `verify`, for UI changes.
5. A commit.
6. `ship`, which opens the PR.

It also handles "address the comments on PR #12" (`resolve`) and "review PR #12" (`review`).

Every approval each skill asks for still applies: the plan, tickets, the browser, the commit, the push, the PR, and posted comments.

Each run keeps its files together in `ccs-runs/<date>-<name>/` (`pipeline.md`, `plan.md`, `verify-plan.md`, `verify-report.md`, story docs). The run log `pipeline.md` lets you pick a run up later.

At the end of a run, the pipeline also writes `index.html` in the run folder: a visual page of the whole run (diagrams Claude draws for the pipeline, story and task graphs, request flows and data changes; test charts and failure cards), with the full text of every doc under its diagram. It stays on your machine. It is never published, and a `.gitignore` keeps it out of git. Ask for it any time with `/ngmthaq-ccs:view`.

## Skills

| Skill | What it does |
|---|---|
| `ngmthaq-ccs:pipeline` | Takes a ticket, bug or epic from request to pull request by running the skills below in order. |
| `ngmthaq-ccs:onboarding` | Researches a project and writes short `PROJECT_OVERVIEW.md` and `CODING_CONVENTIONS.md` files that every other ccs skill reads. |
| `ngmthaq-ccs:plan` | Plans an epic or story. It brainstorms with you, splits the work into stories and dev tasks, estimates in Fibonacci story points, writes a doc per story, and can create tickets in Jira, Linear or GitHub Issues. Never writes code. |
| `ngmthaq-ccs:build` | Multi-agent development. It brainstorms, plans and gets your approval. Then developer, tester and researcher sub-agents do the work, and it reviews their output and reports. It only starts when you ask for it, or when the pipeline or `resolve` runs it. |
| `ngmthaq-ccs:verify` | Tests a web app in a real browser, after asking permission. It writes a test plan, gets your approval, runs it, and reports Pass / Fail / Blocked with evidence. Never changes code. |
| `ngmthaq-ccs:ship` | Opens a PR/MR with a fully filled template, built from your commits, the ticket and the plan. |
| `ngmthaq-ccs:review` | Reviews a PR with a correctness pass (modelled on Claude Code's `/code-review`), clean-code, security-scanner and AAA-testing checks. With your OK, it posts file + line comments. |
| `ngmthaq-ccs:resolve` | Fixes reviewer comments through `build`, then replies to and resolves each fixed thread. |
| `ngmthaq-ccs:view` | Writes `index.html` in a run folder: the run as diagrams, with the full docs one click away. Local only. |

`ship`, `review` and `resolve` use the platform MCP, the gh / glab / Bitbucket CLI, or browser control.

## Evidence for your PR

`build` and `verify` save proof of each check in the run folder's `evidence/` folder: terminal output of tests, lint, typecheck, build and the security scan, plus one browser screenshot per test case. `ship` pastes the terminal output into the PR (in collapsible blocks) and lists the screenshots for you to drag into the PR, since GitHub has no API to upload them. Evidence stays local and is kept out of git.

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

The sub-agent role names (`party-mode-developer`, `party-mode-tester`, `party-mode-researcher`) are unchanged, so the agent files from ai-kit still match.

## What it runs and sends

This plugin contains only instructions (Markdown) and a plain-text list of secret patterns, `guides/SECURITY_SCANNER/secret-patterns.txt`. During a security review, Claude runs `grep` with that list over your own diff or files to find leaked secrets, and reports the matches locally.

The plugin bundles no MCP servers and no hooks, and sends no data anywhere by itself. When you ask, Claude may use tools you have already connected (GitHub, Jira, Linear, a browser) to read or create tickets and pull requests. It asks before posting anything.

The run view page (`index.html`) is one file with no outside scripts. It works offline and sends no data.

## Install

```
/plugin marketplace add ngmthaq/claude-desktop-plugin
/plugin install ngmthaq-ccs@ngmthaq-plugins
```

## License

MIT
