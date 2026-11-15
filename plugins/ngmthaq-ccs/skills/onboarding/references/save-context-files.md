# Save the Context Files

Save `PROJECT_OVERVIEW.md` and `CODING_CONVENTIONS.md` like this. Use the same file names, so the other skills in the `ngmthaq-ccs` plugin find them.

## Claude Desktop / claude.ai

The project facts live in the **Claude Project files**, not in the source code.

1. **Never write these files into the repo**, not even into a connected folder.
2. Create the file in your working folder and send it to the user (for example with the file-sending tool).
3. Tell the user, in plain words:

   > "Add this file to your Claude Project files. If the Project already has a file with this name, replace it. Then every `ngmthaq-ccs` skill in this Project reads it."

4. You cannot add Project files yourself. If the chat is not in a Claude Project, tell the user to make one (or open one), and add the files there.

## Claude Code

Write the files to the repo's `.claude/references/` folder:

- `.claude/references/PROJECT_OVERVIEW.md`
- `.claude/references/CODING_CONVENTIONS.md`

Create the folder if it does not exist. Change only these two files.
