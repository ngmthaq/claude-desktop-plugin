# Install on macOS / Linux

For zsh or bash, which covers macOS, Linux, and WSL or Git Bash on Windows. Using PowerShell? See [install-windows.md](install-windows.md). For install scopes and the no-install option, see the [README](../README.md).

## Install

**1. Add the marketplace (once per Claude account):**

```bash
claude plugin marketplace add ngmthaq/claude-desktop-plugin
```

**2. Install the plugins.** For a repository, run this from the repo root:

```bash
claude plugin install ngmthaq-ccs@ngmthaq-plugins --scope project    # dev workflow
claude plugin install ngmthaq-mqcs@ngmthaq-plugins --scope project   # manual QA
```

With project scope, commit `.claude/settings.json`. Each teammate still runs steps 1 and 2 once on their own machine: the committed file turns the plugin on but doesn't download it. The repo-settings option in the README avoids even that step.

## Update

Auto-update is off for this marketplace by default. After new commits land on `main`:

```bash
claude plugin marketplace update ngmthaq-plugins
```

Then run `/reload-plugins` in open sessions. To update automatically instead, open `/plugin` → **Marketplaces** → `ngmthaq-plugins` → **Enable auto-update**.

## Remove

```bash
claude plugin uninstall ngmthaq-ccs@ngmthaq-plugins --scope project   # from one repo (commit the change)
claude plugin uninstall ngmthaq-ccs@ngmthaq-plugins                   # from your user settings
claude plugin marketplace remove ngmthaq-plugins                      # the marketplace and all its plugins
```

`claude plugin list` shows each installed plugin with its scope.

## Develop locally

To try changes before pushing, add your local clone as the marketplace instead of GitHub:

```bash
claude plugin marketplace add ~/path/to/claude-desktop-plugin
claude plugin install ngmthaq-ccs@ngmthaq-plugins --scope local
```

Edits apply at the next session start or after `/reload-plugins`. Don't use `--scope project` with a local path, because teammates don't have that folder. For a one-off test: `claude --plugin-dir ./plugins/ngmthaq-ccs`.

## Several Claude accounts on one machine

Claude Code keeps its login, settings and installed plugins in one config folder, `~/.claude` by default. To use several accounts side by side (for example personal and work), give each account its own folder with `CLAUDE_CONFIG_DIR`.

**1. Make a shortcut per account.** Add these lines to `~/.zshrc` (or `~/.bashrc`), then run `source ~/.zshrc`:

```bash
alias claude-work='CLAUDE_CONFIG_DIR=~/.claude-work claude'
alias claude-personal='CLAUDE_CONFIG_DIR=~/.claude-personal claude'
```

`claude` on its own still uses `~/.claude`.

**2. Sign in once per account.** Run `claude-work`, then `/login` with the work account. Do the same with `claude-personal`.

**3. Install the plugins in each account.** Each account folder has its own marketplaces and plugins. This loop covers all three accounts, and runs the default one with `CLAUDE_CONFIG_DIR` unset:

```bash
for d in ~/.claude ~/.claude-work ~/.claude-personal; do
  if [ "$d" = ~/.claude ]; then run() { env -u CLAUDE_CONFIG_DIR claude "$@"; }
  else run() { CLAUDE_CONFIG_DIR="$d" claude "$@"; }; fi
  run plugin marketplace add ngmthaq/claude-desktop-plugin
  run plugin install ngmthaq-ccs@ngmthaq-plugins
  run plugin install ngmthaq-mqcs@ngmthaq-plugins
done
```

For a single account, use its shortcut: `claude-work plugin install ngmthaq-ccs@ngmthaq-plugins`.

**4. Update all accounts** after new commits land on `main`:

```bash
for d in ~/.claude ~/.claude-work ~/.claude-personal; do
  if [ "$d" = ~/.claude ]; then env -u CLAUDE_CONFIG_DIR claude plugin marketplace update ngmthaq-plugins
  else CLAUDE_CONFIG_DIR="$d" claude plugin marketplace update ngmthaq-plugins; fi
done
```

Then run `/reload-plugins` in any open session.
