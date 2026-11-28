# Install on Windows (PowerShell)

These commands are for PowerShell (Windows PowerShell 5.1 or PowerShell 7). In WSL or Git Bash, use [install-macos.md](install-macos.md) instead. For install scopes and the no-install option, see the [README](../README.md).

## Install

**1. Add the marketplace (once per Claude account):**

```powershell
claude plugin marketplace add ngmthaq/claude-desktop-plugin
```

**2. Install the plugins.** For a repository, run this from the repo root:

```powershell
claude plugin install ngmthaq-ccs@ngmthaq-plugins --scope project    # dev workflow
claude plugin install ngmthaq-mqcs@ngmthaq-plugins --scope project   # manual QA
```

With project scope, commit `.claude\settings.json`. Each teammate still runs steps 1 and 2 once on their own machine: the committed file turns the plugin on but doesn't download it. The repo-settings option in the README avoids even that step.

## Update

Auto-update is off for this marketplace by default. After new commits land on `main`:

```powershell
claude plugin marketplace update ngmthaq-plugins
```

Then run `/reload-plugins` in open sessions. To update automatically instead, open `/plugin` → **Marketplaces** → `ngmthaq-plugins` → **Enable auto-update**.

## Remove

```powershell
claude plugin uninstall ngmthaq-ccs@ngmthaq-plugins --scope project   # from one repo (commit the change)
claude plugin uninstall ngmthaq-ccs@ngmthaq-plugins                   # from your user settings
claude plugin marketplace remove ngmthaq-plugins                      # the marketplace and all its plugins
```

`claude plugin list` shows each installed plugin with its scope.

## Develop locally

To try changes before pushing, add your local clone as the marketplace instead of GitHub:

```powershell
claude plugin marketplace add "$HOME\path\to\claude-desktop-plugin"
claude plugin install ngmthaq-ccs@ngmthaq-plugins --scope local
```

Edits apply at the next session start or after `/reload-plugins`. Don't use `--scope project` with a local path, because teammates don't have that folder. For a one-off test: `claude --plugin-dir .\plugins\ngmthaq-ccs`.

## Several Claude accounts on one machine

Claude Code keeps its login, settings and installed plugins in one config folder, `%USERPROFILE%\.claude` by default. To use several accounts side by side (for example personal and work), give each account its own folder with `CLAUDE_CONFIG_DIR`.

PowerShell has no `VAR=value command` form. The shortcuts below therefore set the variable, run `claude`, and then clear it again.

**1. Make a shortcut per account.** Open your profile with `notepad $PROFILE`. If the file doesn't exist yet, first run `New-Item -Force $PROFILE`. Add the lines below, save, then restart PowerShell:

```powershell
function claude-work {
  $env:CLAUDE_CONFIG_DIR = "$HOME\.claude-work"
  try { claude @args } finally { Remove-Item Env:CLAUDE_CONFIG_DIR -ErrorAction SilentlyContinue }
}
function claude-personal {
  $env:CLAUDE_CONFIG_DIR = "$HOME\.claude-personal"
  try { claude @args } finally { Remove-Item Env:CLAUDE_CONFIG_DIR -ErrorAction SilentlyContinue }
}
```

`claude` on its own still uses `$HOME\.claude`. If PowerShell refuses to load the profile ("running scripts is disabled"), run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once.

**2. Sign in once per account.** Run `claude-work`, then `/login` with the work account. Do the same with `claude-personal`.

**3. Install the plugins in each account.** Each account folder has its own marketplaces and plugins. This loop covers all three accounts, and runs the default one with `CLAUDE_CONFIG_DIR` cleared:

```powershell
foreach ($d in "$HOME\.claude", "$HOME\.claude-work", "$HOME\.claude-personal") {
  if ($d -eq "$HOME\.claude") { Remove-Item Env:CLAUDE_CONFIG_DIR -ErrorAction SilentlyContinue }
  else { $env:CLAUDE_CONFIG_DIR = $d }
  claude plugin marketplace add ngmthaq/claude-desktop-plugin
  claude plugin install ngmthaq-ccs@ngmthaq-plugins
  claude plugin install ngmthaq-mqcs@ngmthaq-plugins
}
Remove-Item Env:CLAUDE_CONFIG_DIR -ErrorAction SilentlyContinue
```

For a single account, use its shortcut: `claude-work plugin install ngmthaq-ccs@ngmthaq-plugins`.

**4. Update all accounts** after new commits land on `main`:

```powershell
foreach ($d in "$HOME\.claude", "$HOME\.claude-work", "$HOME\.claude-personal") {
  if ($d -eq "$HOME\.claude") { Remove-Item Env:CLAUDE_CONFIG_DIR -ErrorAction SilentlyContinue }
  else { $env:CLAUDE_CONFIG_DIR = $d }
  claude plugin marketplace update ngmthaq-plugins
}
Remove-Item Env:CLAUDE_CONFIG_DIR -ErrorAction SilentlyContinue
```

Then run `/reload-plugins` in any open session.
