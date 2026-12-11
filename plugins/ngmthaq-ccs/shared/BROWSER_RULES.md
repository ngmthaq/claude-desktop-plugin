# Browser Rules

Every ccs skill that drives a browser follows this file: `verify` (tests), `plan` (read or create tickets), `ship`, `review` and `resolve` (PR pages through [PR ACCESS METHOD](./PR_ACCESS_METHOD.md) Tier 3). A skill may add its own rules on top. It never removes these.

---

## Which browser tool

Look for one of these, in this order:

| Tool             | Tool names                                             |
| ---------------- | ------------------------------------------------------ |
| Claude in Chrome | `mcp__claude-in-chrome__*` (turn it on with `/chrome`) |
| Playwright MCP   | `mcp__playwright__*` (or any Playwright MCP tools)     |

- Some tools are deferred. Load every tool you need in **one** ToolSearch call before the first use.
- If there is a skill for the browser tool (for example `claude-in-chrome`), load it first and follow it.
- If the user asked for one tool, use that one.

## Rules every time you use it

- **Work in a new tab.** Do not use the user's open tabs, unless the user asks. Close only the tabs you opened.
- **Sign-in is the user's job.** If a page asks to log in, stop. Ask the user to log in in that tab, and wait until they say they are done. Never type a password, token, or payment details yourself. Never reuse credentials you found anywhere.
- **Click only what the step needs.** Never click a button that changes things outside the step (merge, close, approve, delete, publish, send).
- **No dialogs.** Do not click things that open browser `alert`, `confirm`, or `prompt` dialogs. They block the browser tool. If one shows, ask the user to close it.
- **Read text, not pixels.** Read the page text or the page structure to decide what happened. Use screenshots for the record (see [Evidence](./EVIDENCE.md)).
- **Stop when stuck.** If a page does not load, or the same action fails 2–3 times, stop. Tell the user what went wrong. Do not try random clicks to recover.
- **No browser tool found:** tell the user how to add one: turn on Claude in Chrome (`/chrome`) or add a Playwright MCP (`claude mcp add playwright npx @playwright/mcp@latest`).
