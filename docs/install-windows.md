# Install on Windows

Open **PowerShell** and copy-paste the commands below.

## 1. Install

```powershell
claude plugin marketplace add ngmthaq/claude-desktop-plugin
claude plugin install ngmthaq-ccs@ngmthaq-plugins
claude plugin install ngmthaq-mqcs@ngmthaq-plugins
```

That's it. Open Claude Code and type `/ngmthaq` to see the new commands.

> Only need one plugin? Run only that `install` line.
> Want the others too? Add `claude plugin install ngmthaq-vms@ngmthaq-plugins`, `claude plugin install ngmthaq-fcf@ngmthaq-plugins` or `claude plugin install ngmthaq-interview@ngmthaq-plugins`.

## 2. Update

When there is a new version:

```powershell
claude plugin marketplace update ngmthaq-plugins
```

Then restart Claude Code, or type `/reload-plugins` inside it.

## 3. Remove

```powershell
claude plugin marketplace remove ngmthaq-plugins
```

---

## I use more than one Claude account

Example: one **work** account and one **personal** account on the same PC.

**Step 1 — Create a shortcut for each account.** Run this once:

```powershell
if (!(Test-Path $PROFILE)) { New-Item -Force $PROFILE | Out-Null }
Add-Content $PROFILE @'
function claude-work { $env:CLAUDE_CONFIG_DIR = "$HOME\.claude-work"; try { claude @args } finally { Remove-Item Env:CLAUDE_CONFIG_DIR -ErrorAction SilentlyContinue } }
function claude-personal { $env:CLAUDE_CONFIG_DIR = "$HOME\.claude-personal"; try { claude @args } finally { Remove-Item Env:CLAUDE_CONFIG_DIR -ErrorAction SilentlyContinue } }
'@
```

Close PowerShell and open it again. Now you have three commands:

| Type this | Opens Claude Code with |
|---|---|
| `claude` | your normal account |
| `claude-work` | your work account |
| `claude-personal` | your personal account |

> If PowerShell says "running scripts is disabled", run this once, then reopen PowerShell:
> `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`

**Step 2 — Log in.** Run `claude-work`, type `/login`, and sign in with the work account. Do the same for `claude-personal`.

**Step 3 — Install the plugins in each account.** Use the matching shortcut in front of each command:

```powershell
claude-work plugin marketplace add ngmthaq/claude-desktop-plugin
claude-work plugin install ngmthaq-ccs@ngmthaq-plugins
claude-work plugin install ngmthaq-mqcs@ngmthaq-plugins

claude-personal plugin marketplace add ngmthaq/claude-desktop-plugin
claude-personal plugin install ngmthaq-ccs@ngmthaq-plugins
claude-personal plugin install ngmthaq-mqcs@ngmthaq-plugins
```

**To update**, run `claude-work plugin marketplace update ngmthaq-plugins` (and the same with `claude-personal`).

---

## Share with your team (optional)

Want everyone who opens a project to get the plugins automatically? Create the file `.claude\settings.json` in the project with this content, and commit it:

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

When someone opens the project in Claude Code and says "yes" to trusting the folder, the plugins turn on by themselves. This works with any account.
