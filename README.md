# Claude plugins by ngmthaq

Four Claude plugins that bundle my skills. **ngmthaq-ccs** and **ngmthaq-mqcs** are built for Claude Code (they run in your repo). **ngmthaq-interview** and **ngmthaq-vms** also work in Claude Desktop and claude.ai.

| Plugin | Folder | Skills |
|---|---|---|
| CCS Dev Workflow | `plugins/ngmthaq-ccs` | ngmthaq-ccs:pipeline, ngmthaq-ccs:onboarding, ngmthaq-ccs:plan, ngmthaq-ccs:build, ngmthaq-ccs:verify, ngmthaq-ccs:ship, ngmthaq-ccs:review, ngmthaq-ccs:resolve |
| MQCS Manual QA | `plugins/ngmthaq-mqcs` | ngmthaq-mqcs:pipeline, ngmthaq-mqcs:onboarding, ngmthaq-mqcs:analyze, ngmthaq-mqcs:design, ngmthaq-mqcs:deliver, ngmthaq-mqcs:execute, ngmthaq-mqcs:report |
| Interview Skills | `plugins/ngmthaq-interview` | ngmthaq-interview:answer-coach, ngmthaq-interview:question-builder |
| VMS Video Maker | `plugins/ngmthaq-vms` | ngmthaq-vms:pipeline, ngmthaq-vms:script, ngmthaq-vms:voice, ngmthaq-vms:render, ngmthaq-vms:publish |

## Install in Claude Code

This repo is a plugin marketplace of its own (`ngmthaq-plugins`). Claude Code installs straight from GitHub — no review or submission needed. Anyone whose git login can clone this repo can use it.

**1. Add the marketplace (once per machine):**

```bash
claude plugin marketplace add ngmthaq/claude-desktop-plugin
```

**2. Install the plugins in a repository.** Run this from the repo root:

```bash
claude plugin install ngmthaq-ccs@ngmthaq-plugins --scope project    # dev workflow
claude plugin install ngmthaq-mqcs@ngmthaq-plugins --scope project   # manual QA
```

| Scope | Who gets it | Written to |
|---|---|---|
| `--scope project` | everyone working in this repo (commit the file) | `.claude/settings.json` |
| `--scope local` | only you, only in this repo | `.claude/settings.local.json` |
| `--scope user` (default) | only you, in every repo | `~/.claude/settings.json` |

With project scope, commit `.claude/settings.json`. Each teammate still runs steps 1 and 2 once on their machine — the committed file turns the plugin on but doesn't download it.

**3. Set up the repo** with `/ngmthaq-ccs:onboarding` (dev) or `/ngmthaq-mqcs:onboarding` (QA), commit the files they write in `.claude/references/`, then start with `/ngmthaq-ccs:pipeline …` or `/ngmthaq-mqcs:pipeline …`.

### Update

Auto-update is off for this marketplace by default. After new commits land on `main`:

```bash
claude plugin marketplace update ngmthaq-plugins
```

Then run `/reload-plugins` in open sessions. To update automatically, open `/plugin` → **Marketplaces** → `ngmthaq-plugins` → **Enable auto-update**.

### Remove

```bash
claude plugin uninstall ngmthaq-ccs@ngmthaq-plugins --scope project   # from one repo (commit the change)
claude plugin uninstall ngmthaq-ccs@ngmthaq-plugins                   # from your user settings
claude plugin marketplace remove ngmthaq-plugins                      # the marketplace and all its plugins
```

`claude plugin list` shows each installed plugin with its scope.

### Develop locally

To try changes before pushing, add your local clone as the marketplace instead of GitHub:

```bash
claude plugin marketplace add ~/path/to/claude-desktop-plugin
claude plugin install ngmthaq-ccs@ngmthaq-plugins --scope local
```

Edits apply at the next session start or after `/reload-plugins`. Don't use `--scope project` with a local path — teammates don't have that folder. For a one-off test: `claude --plugin-dir ./plugins/ngmthaq-ccs`.

### Multiple Claude accounts on one machine (`CLAUDE_CONFIG_DIR`)

Claude Code keeps its login, settings and installed plugins in one config folder, `~/.claude` by default. To use several accounts side by side (for example personal and work), give each account its own folder with `CLAUDE_CONFIG_DIR`.

**1. Make a shortcut per account.** Add to `~/.zshrc` (or `~/.bashrc`), then `source ~/.zshrc`:

```bash
alias claude-work='CLAUDE_CONFIG_DIR=~/.claude-work claude'
alias claude-personal='CLAUDE_CONFIG_DIR=~/.claude-personal claude'
```

`claude` alone still uses `~/.claude`.

**2. Sign in once per account.** Run `claude-work`, then `/login` with the work account. Do the same with `claude-personal`.

**3. Install the plugins in each account.** Each folder has its own marketplaces and plugins, so install into every one. This loop covers all three; the default account runs with `CLAUDE_CONFIG_DIR` unset:

```bash
for d in ~/.claude ~/.claude-work ~/.claude-personal; do
  if [ "$d" = ~/.claude ]; then run() { env -u CLAUDE_CONFIG_DIR claude "$@"; }
  else run() { CLAUDE_CONFIG_DIR="$d" claude "$@"; }; fi
  run plugin marketplace add ngmthaq/claude-desktop-plugin
  run plugin install ngmthaq-ccs@ngmthaq-plugins
  run plugin install ngmthaq-mqcs@ngmthaq-plugins
done
```

For a single account, use its alias: `claude-work plugin install ngmthaq-ccs@ngmthaq-plugins`.

**4. Update all accounts** after new commits land on `main`:

```bash
for d in ~/.claude ~/.claude-work ~/.claude-personal; do
  if [ "$d" = ~/.claude ]; then env -u CLAUDE_CONFIG_DIR claude plugin marketplace update ngmthaq-plugins
  else CLAUDE_CONFIG_DIR="$d" claude plugin marketplace update ngmthaq-plugins; fi
done
```

Run `/reload-plugins` in any open session to load the new version.

**Skip the per-account installs for a repository.** Plugins declared in a repository's committed `.claude/settings.json` load in every account that opens it. After you accept the folder-trust prompt, Claude Code adds the marketplace in the background, and these plugins load straight from it with no install step:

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

If a session shows `Plugins changed. Run /reload-plugins`, run it once.

### Claude Desktop / claude.ai

`ngmthaq-interview` and `ngmthaq-vms` also run there: Customize → Plugins → browse the directory → search for the plugin → Install.

## Release

Raise `version` in each changed plugin's `.claude-plugin/plugin.json`, then push to `main`. Check with `claude plugin validate --strict ./plugins/<name>` first.

## License

MIT
