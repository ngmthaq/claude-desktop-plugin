# Project Context

This skill runs in **Claude Code**, inside the project's repo. This file says where to find the project facts, and where to save the files this skill makes.

All ngmthaq-ccs skills share this file. The plugin keeps its shared files in three folders at its root: `<plugin-dir>/shared/` (this file and other shared steps), `<plugin-dir>/defaults/` (bundled context files) and `<plugin-dir>/guides/` (clean-code, security-scanner and AAA-testing guides). `<plugin-dir>` is two folders up from this skill's base directory (shown when the skill loads): `<this-skill-dir>/../..`.

---

## The three context files

| File                    | What it holds                                            | Where it lives                       | Bundled default                                                      |
| ----------------------- | -------------------------------------------------------- | ------------------------------------ | -------------------------------------------------------------------- |
| `PROJECT_OVERVIEW.md`   | Stack, Runs Folder, Runs Storage, Testing Workflow, Playwright Check | `.claude/references/`                | [defaults/PROJECT_OVERVIEW.md](../defaults/PROJECT_OVERVIEW.md)     |
| `CODING_CONVENTIONS.md` | How code is written in this project                      | `.claude/references/`                | [defaults/CODING_CONVENTIONS.md](../defaults/CODING_CONVENTIONS.md) |
| `AGENT_RULES.md`        | DO / DO NOT rules and the writing style rules            | `.claude/references/` (if the project has its own) | [shared/AGENT_RULES.md](./AGENT_RULES.md)                           |

Read all three **once, at the start**, before step 1 of this skill. Use the repo's file when it exists. Else use the bundled default. Check each file on its own.

The repo's `CLAUDE.md` files (root and `.claude/`) also apply. If they say something different from these files, follow `CLAUDE.md` and tell the user about the difference once.

If `PROJECT_OVERVIEW.md` or `CODING_CONVENTIONS.md` comes from the bundled default, tell the user once, in one line: _"I found no project overview, so I use default values. Run `/ngmthaq-ccs:onboarding` to set them up."_ Then go on with the defaults. Do not stop.

A value of `N/A` means "not known". Ask the user when the step needs that value.

## Where to save files: the run folder

Every file a ccs skill makes (plans, test plans, reports, run logs, story docs) goes into one **run folder**, so all files of one piece of work sit together and a later stage, or a later chat, can pick up where the last one stopped:

```
<Runs Folder>/<yyyy-mm-dd>-<slug>/   slug = 3–6 words of the work, lowercase-hyphenated
  pipeline.md          ← ngmthaq-ccs:pipeline (run log)
  overview.md          ← ngmthaq-ccs:plan (epic or story overview)
  story-<slug>.md      ← ngmthaq-ccs:plan (one per user story)
  plan.md              ← ngmthaq-ccs:build (approved plan)
  report.md            ← ngmthaq-ccs:build (full summary report)
  verify-plan.md       ← ngmthaq-ccs:verify (approved test plan)
  verify-report.md     ← ngmthaq-ccs:verify (test report)
  review.md            ← ngmthaq-ccs:review (comment list with priorities, then the details)
  evidence/            ← build + verify: terminal output and screenshots for the PR (see EVIDENCE.md, never committed)
  index.html           ← ngmthaq-ccs:view (visual page of the run, never committed)
```

- **Runs Folder** is the value in `PROJECT_OVERVIEW.md` (default `ccs-runs/`, relative to the repo root). An older overview may have a `Doc Directory` line instead: do not use it, use `ccs-runs/`, and tell the user once to run `/ngmthaq-ccs:onboarding` or rename the line to `Runs Folder`.
- **Runs Storage** is `Local` (default, also when the line is missing) or `Artifact-First`. With `Artifact-First`, read [Run Storage](./RUN_STORAGE.md) before you look for, read or write a run: look in the run's private artifact first, fall back to this folder, and sync the files after each stage.
- **Which run folder.** Use the one you were given (by `ngmthaq-ccs:pipeline`, or a story doc / plan file the user points to: use the folder it is in). Else create a new one with today's date. Tell the user its path.
- **Several stories in one run folder.** When `build` or `verify` works on one story from the folder's `overview.md`, add the story ID: `plan-s1.md`, `verify-plan-s1.md`, `verify-report-s1.md`.
- **Never overwrite** an approved file (`index.html` is the one exception: it is only a view, and `ngmthaq-ccs:view` rebuilds it). A new planning round (for example a fix round) adds `-2`, `-3`, …: `plan-2.md`, `verify-report-s1-2.md`.

Create the folders if they do not exist. Do not commit these files yourself. Whether they belong in git is the team's choice.

## Sub-agents and plugin files

A sub-agent does not know the plugin's folder. When you start one:

- Paste the parts of `PROJECT_OVERVIEW.md` and `CODING_CONVENTIONS.md` it needs into its prompt, or give it the paths in `.claude/references/`.
- Give **full paths** for any guide or shared file: `<plugin-dir>` + the path. For example `<plugin-dir>/guides/CLEAN_CODE/ENTRY_POINT.md`.

In any file of this plugin, `<this-skill-dir>` means the running skill's base directory, and `<plugin-dir>` means `<this-skill-dir>/../..`.
