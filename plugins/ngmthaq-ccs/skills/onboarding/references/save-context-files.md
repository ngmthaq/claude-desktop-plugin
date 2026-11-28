# Save the Context Files

Write `PROJECT_OVERVIEW.md` and `CODING_CONVENTIONS.md` to the repo's `.claude/references/` folder. Use these exact names, so the other skills in the `ngmthaq-ccs` plugin find them:

- `.claude/references/PROJECT_OVERVIEW.md`
- `.claude/references/CODING_CONVENTIONS.md`

Create the folder if it does not exist. Change only these two files. If a file already exists, show the user what changes before you write it, and keep the values the user did not ask to change.

Do not commit the files. Tell the user they are ready to commit, so the whole team (and every ccs skill) uses the same context.
