# Claude plugins by ngmthaq

Four Claude plugins that bundle my skills. **ngmthaq-ccs** and **ngmthaq-mqcs** are built for Claude Code (they run in your repo). **ngmthaq-interview** and **ngmthaq-vms** also work in Claude Desktop and claude.ai.

| Plugin | Folder | Skills |
|---|---|---|
| CCS Dev Workflow | `plugins/ngmthaq-ccs` | ngmthaq-ccs:pipeline, ngmthaq-ccs:onboarding, ngmthaq-ccs:plan, ngmthaq-ccs:build, ngmthaq-ccs:verify, ngmthaq-ccs:ship, ngmthaq-ccs:review, ngmthaq-ccs:resolve |
| MQCS Manual QA | `plugins/ngmthaq-mqcs` | ngmthaq-mqcs:pipeline, ngmthaq-mqcs:onboarding, ngmthaq-mqcs:analyze, ngmthaq-mqcs:design, ngmthaq-mqcs:deliver, ngmthaq-mqcs:execute, ngmthaq-mqcs:report |
| Interview Skills | `plugins/ngmthaq-interview` | ngmthaq-interview:answer-coach, ngmthaq-interview:question-builder |
| VMS Video Maker | `plugins/ngmthaq-vms` | ngmthaq-vms:pipeline, ngmthaq-vms:script, ngmthaq-vms:voice, ngmthaq-vms:render, ngmthaq-vms:publish |

## Install in Claude Code

This repo is a plugin marketplace of its own (`ngmthaq-plugins`). Claude Code installs straight from GitHub. No review or submission is needed: anyone whose git login can clone this repo can use it.

Pick the guide for your device. Each one covers install, update, remove, local development and **several Claude accounts on one machine** (`CLAUDE_CONFIG_DIR`):

- **macOS / Linux** (zsh or bash, and WSL or Git Bash on Windows): [docs/install-macos.md](docs/install-macos.md)
- **Windows** (PowerShell): [docs/install-windows.md](docs/install-windows.md)

The `claude plugin …` commands are the same everywhere. Only the shell syntax around them changes, for example the account shortcuts and loops.

### Install scopes

| Scope | Who gets it | Written to |
|---|---|---|
| `--scope project` | everyone working in this repo (commit the file) | `.claude/settings.json` |
| `--scope local` | only you, only in this repo | `.claude/settings.local.json` |
| `--scope user` (default) | only you, in every repo | `~/.claude/settings.json` (or `$CLAUDE_CONFIG_DIR/settings.json`) |

### No-install option: declare the plugins in the repo

This works on any OS and in every Claude account. Commit this to a repository's `.claude/settings.json`:

```json
{
  "extraKnownMarketplaces": {
    "ngmthaq-plugins": {
      "source": { "source": "github", "repo": "ngmthaq/claude-desktop-plugin" }
    }
  },
  "enabledPlugins": {
    "ngmthaq-ccs@ngmthaq-plugins": true,
    "ngmthaq-mqcs@ngmthaq-plugins": true
  }
}
```

When someone opens the repo in Claude Code and accepts the folder-trust prompt, Claude Code adds the marketplace in the background. The plugins then load straight from it, with no install step. If a session shows `Plugins changed. Run /reload-plugins`, run it once.

### First run in a repository

1. Set up the repo:
   - dev: `/ngmthaq-ccs:onboarding`
   - QA: `/ngmthaq-mqcs:onboarding`
2. Commit the files they write in `.claude/references/`.
3. Start with `/ngmthaq-ccs:pipeline …` or `/ngmthaq-mqcs:pipeline …`.

### Claude Desktop / claude.ai

`ngmthaq-interview` and `ngmthaq-vms` also run there: Customize → Plugins → browse the directory → search for the plugin → Install.

## Release

Raise `version` in each changed plugin's `.claude-plugin/plugin.json`, then push to `main`. Check with `claude plugin validate --strict ./plugins/<name>` first.

## License

MIT
