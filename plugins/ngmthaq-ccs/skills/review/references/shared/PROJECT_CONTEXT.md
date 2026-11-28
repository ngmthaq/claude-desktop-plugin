# Project Context

This skill runs in **Claude Code**, inside the project's repo. This file says where to find the project facts, and where to save the files this skill makes.

---

## The three context files

| File                    | What it holds                                            | Where it lives                       | Bundled default                                                      |
| ----------------------- | -------------------------------------------------------- | ------------------------------------ | -------------------------------------------------------------------- |
| `PROJECT_OVERVIEW.md`   | Stack, Doc Directory, Testing Workflow, Playwright Check | `.claude/references/`                | [defaults/PROJECT_OVERVIEW.md](../defaults/PROJECT_OVERVIEW.md)     |
| `CODING_CONVENTIONS.md` | How code is written in this project                      | `.claude/references/`                | [defaults/CODING_CONVENTIONS.md](../defaults/CODING_CONVENTIONS.md) |
| `AGENT_RULES.md`        | DO / DO NOT rules and the writing style rules            | `.claude/references/` (if the project has its own) | [shared/AGENT_RULES.md](./AGENT_RULES.md)                           |

Read all three **once, at the start**, before step 1 of this skill. Use the repo's file when it exists. Else use the bundled default. Check each file on its own.

The repo's `CLAUDE.md` files (root and `.claude/`) also apply. If they say something different from these files, follow `CLAUDE.md` and tell the user about the difference once.

If `PROJECT_OVERVIEW.md` or `CODING_CONVENTIONS.md` comes from the bundled default, tell the user once, in one line: _"I found no project overview, so I use default values. Run `/ngmthaq-ccs:onboarding` to set them up."_ Then go on with the defaults. Do not stop.

A value of `N/A` means "not known". Ask the user when the step needs that value.

## Where to save files (plans, reports, docs)

Steps in this skill say "save to the **Doc Directory**". That is the folder named in `PROJECT_OVERVIEW.md` (default `docs/`, relative to the repo root). Create it if it does not exist. Keep the file name rules of the step (for example `yyyy-mm-dd-<summary>-plan.md`).

Do not commit these files yourself. They are part of the user's next commit, like any other change.

## Sub-agents and skill files

A sub-agent does not know this skill's folder. When you start one:

- Paste the parts of `PROJECT_OVERVIEW.md` and `CODING_CONVENTIONS.md` it needs into its prompt, or give it the paths in `.claude/references/`.
- Give **full paths** for any guide from this skill: this skill's base directory (shown when the skill loads) + the relative path. For example `<this-skill-dir>/guides/CLEAN_CODE/ENTRY_POINT.md`.

`<this-skill-dir>` in any file of this skill means this skill's base directory.
