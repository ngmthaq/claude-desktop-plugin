# CCS Dev Workflow

A set of software delivery skills for Claude. They work in Claude Desktop, claude.ai, Cowork and Claude Code. In Claude Desktop, project context (overview and coding conventions) is kept as Claude Project files, never written into your source code; in Claude Code it lives in `.claude/references/`.

## Skills

| Skill | What it does |
|---|---|
| `ngmthaq-ccs:onboarding` | Researches a project and writes short `PROJECT_OVERVIEW.md` and `CODING_CONVENTIONS.md` files that every other ccs skill reads. Run this first. |
| `ngmthaq-ccs:agile-planning` | Takes an epic or user story, brainstorms with you, breaks it into stories and dev tasks, estimates in Fibonacci story points, writes a doc per story and can create tickets in Jira, Linear or GitHub Issues. Never writes code. |
| `ngmthaq-ccs:party-mode` | User-invoked orchestration: brainstorm, plan, get your approval, then delegate to developer / tester / researcher sub-agents, review their work and report. Load only when you ask for party mode. |
| `ngmthaq-ccs:pull-request` | Create a PR/MR from a filled template, review a PR with clean-code, security-scanner and AAA-testing checks, or resolve reviewer comments. Uses MCP, the gh / glab / Bitbucket CLI, or browser control. |
| `ngmthaq-ccs:web-test` | Tests a web app in a real browser after asking permission: test plan, approval, run, Pass / Fail / Blocked report with evidence. Never changes code. |

## What it runs and sends

This plugin contains only instructions (Markdown) and a plain-text list of secret patterns, `guides/SECURITY_SCANNER/secret-patterns.txt`. During a security review Claude runs `grep` with that list over your own diff or files to find leaked secrets, and reports the matches locally. The plugin bundles no MCP servers and no hooks, and sends no data anywhere by itself. When you ask, Claude may use tools you have already connected (GitHub, Jira, Linear, a browser) to read or create tickets and pull requests; it asks before posting anything.

## Install

**Claude Desktop / claude.ai:** Customize → Plugins → browse the directory → search for this plugin → Install.

**Claude Code:**

```
/plugin install ngmthaq-ccs --marketplace ngmthaq/claude-desktop-plugin
```

## License

MIT
