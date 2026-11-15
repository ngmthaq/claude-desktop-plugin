# MQCS Manual QA

Manual QA skills for Claude. They help a tester go from a requirement to written test cases, and from test cases to an executed run with evidence, while following the team's own test case format.

## Skills

| Skill | What it does |
|---|---|
| `ngmthaq-mqcs:onboarding` | Learns your test case template once (from a paste, a file, a Google Sheet, a web test tool or a spreadsheet) plus where test cases are managed, and stores it as `TEST_CASE_CONVENTION.md`. Run this first. |
| `ngmthaq-mqcs:create-test-cases` | Three approval-gated phases: analyze a requirement, draft test cases against your convention, then deliver them to tickets, a web test tool, a desktop app, Excel or Google Sheets. |
| `ngmthaq-mqcs:execute-test-cases` | Reads a suite from Markdown, Excel/CSV, Google Sheets, Jira/Linear/GitHub or a web tool, runs API cases via Postman or HTTP, web cases in the browser and desktop cases via computer control, then records Pass / Fail / Blocked with evidence back into the same source. |

## What it runs and sends

This plugin contains only instructions (Markdown). It bundles no MCP servers, hooks or scripts and sends no data anywhere by itself. When you ask, Claude uses tools you have already connected (browser, computer use, Postman, Google Sheets, ticket systems) and asks for approval at each phase before writing results.

## Install

**Claude Desktop / claude.ai:** Customize → Plugins → browse the directory → search for this plugin → Install.

**Claude Code:**

```
/plugin install ngmthaq-mqcs --marketplace ngmthaq/claude-desktop-plugin
```

## License

MIT
