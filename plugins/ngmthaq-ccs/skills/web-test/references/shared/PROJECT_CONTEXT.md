# Project Context

This skill works in **Claude Desktop / claude.ai** and in **Claude Code**. The two hosts keep project facts in different places. This file says where to find them, and where to save the files this skill makes.

---

## The three context files

| File                    | What it holds                                                     | Bundled default                                                      |
| ----------------------- | ----------------------------------------------------------------- | -------------------------------------------------------------------- |
| `PROJECT_OVERVIEW.md`   | Stack, Doc Directory, Testing Workflow, Playwright Check          | [defaults/PROJECT_OVERVIEW.md](../defaults/PROJECT_OVERVIEW.md)     |
| `CODING_CONVENTIONS.md` | How code is written in this project                               | [defaults/CODING_CONVENTIONS.md](../defaults/CODING_CONVENTIONS.md) |
| `AGENT_RULES.md`        | DO / DO NOT rules and the writing style rules                     | [shared/AGENT_RULES.md](./AGENT_RULES.md)                           |

Read all three **once, at the start**, before step 1 of this skill.

## Where to look, in order

Use the first place that has the file. Check each file on its own: one can come from the Project and another from the default.

1. **Claude Project files** (Claude Desktop / claude.ai). When the chat is in a Claude Project, its files are in your context. Look for a file with the same name (for example `PROJECT_OVERVIEW.md`).
2. **The repo's `.claude/references/` folder** (Claude Code, or a repo set up with `npx @ngmthaq20/ai-kit init claude`). For example `.claude/references/PROJECT_OVERVIEW.md`.
3. **The bundled default** in this skill (the table above).

If `PROJECT_OVERVIEW.md` or `CODING_CONVENTIONS.md` comes from the bundled default, tell the user once, in one line: _"I found no project overview, so I use default values. Run `/ngmthaq-ccs:onboarding` to set them up."_ Then go on with the defaults. Do not stop.

A value of `N/A` means "not known". Ask the user when the step needs that value.

## Which host am I in?

- **Claude Code** — you run inside the repo with file and shell tools (the working folder is the repo).
- **Claude Desktop / claude.ai** — anything else. The code can come from a folder the user connected, a GitHub repo added to the session, or uploaded files. If the step needs code and you have none, ask the user to connect the repo folder or add the GitHub repo. Do not guess.

## Where to save files (plans, reports, docs)

Steps in this skill say "save to the **Doc Directory**". Do it like this:

| Host                       | What to do                                                                                                                                                       |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Claude Code                | Write the file to the Doc Directory in the repo (from `PROJECT_OVERVIEW.md`, default `/docs`).                                                                    |
| Claude Desktop / claude.ai | Do **not** write into the source code. Create the file and send it to the user. Tell them they can add it to the Claude Project files, so later chats can read it. Write into a connected repo folder only when the user asks for it. |

Keep the file name rules of the step (for example `yyyy-mm-dd-<summary>-plan.md`).

## Sub-agents cannot see Project files

A sub-agent does not see the Claude Project files or this skill's folder path. When you start one:

- Paste the parts of `PROJECT_OVERVIEW.md` and `CODING_CONVENTIONS.md` it needs into its prompt.
- Give **full paths** for any guide from this skill: this skill's base directory (shown when the skill loads) + the relative path. For example `<this-skill-dir>/guides/CLEAN_CODE/ENTRY_POINT.md`.

`<this-skill-dir>` in any file of this skill means this skill's base directory.
