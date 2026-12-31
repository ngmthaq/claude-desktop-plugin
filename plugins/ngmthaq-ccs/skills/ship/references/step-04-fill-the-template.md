# Step 4 — Fill the Template

Fill every section of the template:

- **Description**: Say _what_ changed and _why_. Use plain words.
- **Type of Change**: Check the boxes that fit.
- **Changes Made**: List the real changes from the git diff or plan.
- **How to Test**: Write clear steps for the reviewer.
- **Checklist**: Check only what you know is done. Do not check "All tests pass" while a case is `DEFERRED` (planned, but verify did not run it), `FAIL` or `BLOCKED`. List those cases under **How to Test**. Leave the rest for the developer.
- **Related Issues**: Add ticket or issue links (e.g. `Closes #123`).
- **Evidence**: Fill it from `<run folder>/evidence/INDEX.md` (see [Evidence](../../../shared/EVIDENCE.md)):
  - **Test & check output** — one `<details>` block per terminal file. The summary line is `<kind> — <result>`. Paste the command, the summary and any failures, plus the exit code. Trim long output. Check again that it has no secrets.
  - **Screenshots** — list each browser file with its test case. GitHub, GitLab and Bitbucket have no API to upload images into a PR body, so the user drags them in after the PR is created. Files marked `add by hand` need the user to take the screenshot.
  - The repo's own template has no Evidence or Screenshots section: add `## Evidence` at the end.
  - No evidence folder, or no UI change: write "Not needed" for Screenshots, and paste the test output you have. Never invent output.

If you have enough context, do **not** leave a section empty.

Follow the [Output Rules](../../../shared/AGENT_RULES.md#output-rules): no AI attribution. The description must read as the developer's own.
