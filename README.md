# Claude plugins by ngmthaq

Four Claude plugins that bundle my skills. **ngmthaq-ccs** and **ngmthaq-mqcs** are built for Claude Code (they run in your repo). **ngmthaq-interview** and **ngmthaq-vms** also work in Claude Desktop and claude.ai.

| Plugin | Folder | Skills |
|---|---|---|
| CCS Dev Workflow | `plugins/ngmthaq-ccs` | ngmthaq-ccs:pipeline, ngmthaq-ccs:onboarding, ngmthaq-ccs:plan, ngmthaq-ccs:build, ngmthaq-ccs:verify, ngmthaq-ccs:ship, ngmthaq-ccs:review, ngmthaq-ccs:resolve |
| MQCS Manual QA | `plugins/ngmthaq-mqcs` | ngmthaq-mqcs:pipeline, ngmthaq-mqcs:onboarding, ngmthaq-mqcs:analyze, ngmthaq-mqcs:design, ngmthaq-mqcs:deliver, ngmthaq-mqcs:execute, ngmthaq-mqcs:report |
| Interview Skills | `plugins/ngmthaq-interview` | ngmthaq-interview:answer-coach, ngmthaq-interview:question-builder |
| VMS Video Maker | `plugins/ngmthaq-vms` | ngmthaq-vms:pipeline, ngmthaq-vms:script, ngmthaq-vms:voice, ngmthaq-vms:render, ngmthaq-vms:publish |

## Install

**Claude Desktop / claude.ai:** open Customize → Plugins, browse the directory, search for the plugin name and click Install.

**Claude Code:**

```
claude plugin marketplace add ngmthaq/claude-desktop-plugin
claude plugin install ngmthaq-ccs@ngmthaq-plugins
```

## Release

Raise `version` in each changed plugin's `.claude-plugin/plugin.json`, then push to `main`. Check with `claude plugin validate --strict ./plugins/<name>` first.

## License

MIT
