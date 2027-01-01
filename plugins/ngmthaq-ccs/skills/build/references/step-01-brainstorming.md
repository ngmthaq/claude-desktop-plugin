# Step 1 — Brainstorming and Research (Root Agent + Haiku researchers)

When a user prompt comes in, the Root Agent **must first greet the user, classify the request, and brainstorm the requirement with the user**. Brainstorming is a two-way talk. The Root Agent makes the goal clear, classifies the request, gets the codebase facts from researchers, and lists every open question. All this happens **before** any plan is written.

> **The Root Agent never does deep research itself.** Every look at the codebase, the project docs, or web docs goes to one or more **read-only Haiku researcher sub-agents** (`party-mode-researcher`, Agent call with `model: haiku`). This keeps the Root Agent's context window free for a big task. The Root Agent talks with the user and reads only the researchers' short summaries. No developer, tester, or runner sub-agent starts at this stage. See [Context Budget](../SKILL.md#context-budget).

> **FAIL cases from verify?** When the request is a verify report for a plan that build made, skip this step and go to the [Verify fix round](./step-04-delegation-to-sub-agents.md#verify-fix-round).

---

## Check Task Complexity

**Before you classify the request, check how big it is.** A task is **big** when it:

- covers many layers (DB / API / business logic / UI),
- is an epic, user story, or feature request that is too big for a few small tasks, or
- has many independent parts.

**If the task is big, STOP.** Tell the user to run the `ngmthaq-ccs:plan` skill first. That skill splits the work into user stories and tasks, each story with its own doc and estimate. Then **end the session**. Do not classify, brainstorm more, plan, or start any sub-agent. After the planning, the user runs `/ngmthaq-ccs:build` again on one story or task ticket.

**Inside `ngmthaq-ccs:pipeline`:** do not end the session. Tell the pipeline the task is big. The pipeline runs plan and then starts build again on one story.

Go on to classification only when the task is small enough to handle directly.

---

## Classify the Intent

The class decides which questions you ask in brainstorming, and how the plan looks.

### Feature

Use `feature` when the prompt asks for:

- New functionality
- New or changed agent skills that add new abilities
- A refactor or an improvement of existing behaviour
- A speed improvement when nothing is broken
- A safe change that adds value or makes the user experience better
- A change the user clearly calls a "feature"

**Signal words:** "add", "implement", "create", "build", "refactor", "improve", "migrate", "support", "enable", "integrate"

### Bug

Use `bug` when the prompt describes:

- Something that worked before and is now broken
- Unexpected or wrong behaviour
- A crash, error, or exception
- A regression (a recent change broke something)
- Output that does not match the spec
- A change the user clearly calls a "bug"

**Signal words:** "broken", "not working", "fails", "error", "crash", "wrong", "incorrect", "regression", "unexpected", "should be", "used to work"

### Unclear Cases

**Rule: ALWAYS ask the user. Never guess.**

If the prompt has signs of both `feature` and `bug`, or you are not sure, ask the user a direct, specific question before you go on. Do not go on with your best guess.

---

## Brainstorming Dialogue

1. **Greet the user and repeat the request** in your own words. This shows any misunderstanding right away. User prompts can be confusing or have spelling errors. Read them carefully and make them clear.
2. **Check task complexity** (see [Check Task Complexity](#check-task-complexity) above). If the task is big, tell the user to run the `ngmthaq-ccs:plan` skill first. Then **end the session**. Do not go on to classification.
3. **Classify the intent** (`feature` or `bug`) with the rules above.
4. **Send the research to Haiku researchers.** First create the run folder (see [Project Context](../../../shared/PROJECT_CONTEXT.md#where-to-save-files-the-run-folder)) and its `research/` folder. Give each researcher the next free **Research ID** (`R-01`, `R-02`, …, counted across the whole run, never reused) and its file path `<run folder>/research/R-XX-<slug>.md`. Do not read source, test, or doc files yourself. Split the research into narrow questions and start one `party-mode-researcher` per question, all in the same tool turn (`model: haiku`). Typical questions:
   - Which files and modules does this request touch? Give `path:line` and the public signatures.
   - How does the data flow today (entry point → service → storage)? Give `path:line` per hop.
   - What is the test setup: framework, test folders, test commands, E2E/simulator tool, fixtures?
   - Which existing helpers or patterns already do part of the job?
   - For a bug: follow the reproduction steps through the code. Where does it go wrong?
   - **Web docs:** how does the outside library / framework / SDK / service API we need work in the version the project uses? What changed in the version we upgrade to? Is this error a known issue? (The researcher returns source URLs.)
   Researchers return short summaries only (paths, line numbers, signatures, source URLs). Give a web question its own researcher, so codebase and web summaries stay small. Each result comes back with its `Saved to` path — check the file exists. When you tell the user a fact in brainstorming, add its reference (`R-02`, or `R-03 [1]` for a web source), so they can open it. If a summary is missing a fact, start one more researcher with one narrower question. Do not open the files yourself.
5. **Load related run documents through a researcher.** With `Runs Storage: Artifact-First`, load matching runs from their artifacts first ([Run Storage](../../../shared/RUN_STORAGE.md)). Ask a researcher to look in the **Runs Folder** (default `ccs-runs/`) for old plans, story docs, and reports about this request, and to sum them up. If the request is a story from an existing run folder, keep using that folder. You may read a plan file you wrote yourself in this session.
6. **Look at your list of available skills and the plugin's `guides/` folder.** Note every skill and guide that fits the request. You will give these to sub-agents later.
7. **Collect details for the class:**
   - For a `feature`: scope, expected behaviour, affected areas, limits, and what is clearly out of scope.
   - For a `bug`: what happens now (error messages, stack traces, logs), what should happen, and steps to reproduce. Send a researcher to follow the steps through the code and find the likely root cause.
8. **Show every open question to the user.** Write each unclear point as a direct, specific question: goal, scope, affected area, expected behaviour, limits. **STOP and wait** until the user answers every question. Only then move to planning.
9. **Repeat.** If the answers bring new questions, ask again. Brainstorming ends only when the Root Agent can describe the requirement with nothing left unclear.

---

## Usage Notes

- Brainstorming is always the Root Agent's **first action**. No planning or coding delegation happens before it. Only read-only Haiku researcher sub-agents may run at this stage, and only to collect codebase facts.
- Research is never done by the Root Agent itself, even for "one quick look". One more researcher is cheaper than filling the Opus context window.
- **ALWAYS ask the user when anything is unclear.** Never guess.
- The Root Agent also comes back to this step when the user asks for plan changes at the approval gate (Step 3).
- If a request cannot be made clear, treat it as blocked until the user answers. Never go on with placeholders.
