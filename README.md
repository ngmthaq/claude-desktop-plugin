# Claude plugins by ngmthaq

Four Claude plugins that bundle my skills for Claude Desktop, claude.ai, Cowork and Claude Code.

| Plugin | Folder | Skills |
|---|---|---|
| CCS Dev Workflow | `plugins/ngmthaq-ccs` | ngmthaq-ccs:onboarding, ngmthaq-ccs:agile-planning, ngmthaq-ccs:party-mode, ngmthaq-ccs:pull-request, ngmthaq-ccs:web-test |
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
