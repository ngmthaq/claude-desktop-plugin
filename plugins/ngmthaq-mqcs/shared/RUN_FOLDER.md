# Convention and Run Folder

Every mqcs stage (analyze, design, deliver, execute, report, view) and the pipeline read this file. It says where the team's QA setup lives, and where each run's files go.

---

## 1. The convention

Every stage reads `.claude/references/TEST_CASE_CONVENTION.md` in the working directory (the repo or QA folder Claude Code was started in).

- **Missing** → say so in one line and run **ngmthaq-mqcs:onboarding** first. It is a one-time setup. Then go on with the original request.
- **Present** → take every answer it already holds (column schema, where cases live, what Claude may drive, environments, output folder, run storage). Never ask again what it answers.

## 2. The run folder

Each run gets one folder, so every file of a run sits together and later stages (or a later session) can pick up where this one stopped:

```
<output folder>/<yyyy-mm-dd>-<slug>/   slug = 3–6 words of the feature, lowercase-hyphenated
  analysis.md        ← analyze
  test-cases.md      ← design   (+ test-cases.xlsx from deliver's spreadsheet route)
  delivery.json      ← deliver  (case → created ticket/record)
  plan.md            ← execute  (approved execution plan)
  results.json       ← execute  (one record per case)
  results.md         ← report   (+ results.xlsx when the suite is a spreadsheet)
  evidence/          ← execute  terminal/, browser/, desktop/, INDEX.md (see EVIDENCE.md) — never committed
  index.html         ← view     (visual page of the run, never committed)
```

- **Output folder** is the convention's value (Automation Profile). Default: `mqcs-runs/` in the working directory.
- **Run storage** is the convention's value (Automation Profile): `Local` (default, also when the line is missing) or `Artifact-First`. With `Artifact-First`, read [Run Storage](./RUN_STORAGE.md) before you look for, read or write a run: look in the run's private artifact first, fall back to this folder, and sync the files after each stage.
- **Which run folder.** Use the one you were given (by the pipeline, or a file the user points to: use the folder it is in). Standalone with none given → create a new one with today's date. Tell the user its path.
- **Older runs** may have files named `d-m-y-h-i-s-<summary>.md`. Several candidates → ask which.
- **Keep local-only files out of git**: `index.html` and `evidence/` go in the run folder's `.gitignore` (create it if needed).
- Do not commit run folders yourself. Whether they belong in git is the team's choice.
