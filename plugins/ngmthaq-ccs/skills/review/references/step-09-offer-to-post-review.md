# Step 9 — Show the Comment List and Offer to Post It

## 9.1 Show the list in the chat

**Always print the comment list in your chat message.** The user must not need to open `review.md` to know what to post. Never send only the file path, only a summary, or only the counts. Do this also when the pipeline runs this skill.

Send one message with, in this order:

1. The overall verdict in one line, and the counts by priority.
2. The full **Comments to Post** table from the report: ID, priority, post?, file:line, and the exact comment text. Show every row, highest priority first.
3. The full **Not to Post** table, with the reason for each.
4. The path of `review.md`, for the details.
5. The question from 9.2.

```markdown
**PR #12 — ❌ Request Changes (major)** · 1 CRITICAL · 2 HIGH · 2 MEDIUM · 1 LOW

**Comments to post**

| ID  | Priority    | Post?       | File:Line         | Comment                                                                                         |
| --- | ----------- | ----------- | ----------------- | ----------------------------------------------------------------------------------------------- |
| C1  | 🔴 CRITICAL | ✅ Yes      | `file.ts:88`      | User input goes straight into the SQL query, so anyone can read the table. Use a parameterized query. |
| C2  | 🟠 HIGH     | ✅ Yes      | `file.ts:42`      | When the cart is empty, `total` is `NaN`. Return `0` for an empty cart.                        |
| C3  | 🟡 MEDIUM   | ✅ Yes      | `file.ts:120`     | This function checks, saves and sends mail. Split it so each part can be tested alone.          |
| C4  | ⚪ LOW      | ➖ Optional | `file.spec.ts:40` | The test name describes the code, not the behavior. Try "returns 401 for a wrong password".     |

**Not to post**

| ID  | Priority  | Post?     | File:Line   | Finding                      | Why not                           |
| --- | --------- | --------- | ----------- | ---------------------------- | --------------------------------- |
| C5  | 🟠 HIGH   | ⛔ Cannot | no line     | Export to Excel is not built | No line. Tell the author yourself |
| C6  | 🟡 MEDIUM | ❌ No     | `old.ts:12` | Missing `await` in old code  | It was there before this PR       |
```

If a table is empty, write "None". If there are no comments to post, say so and stop here. Do not ask 9.2.

## 9.2 Ask which ones to post

> _"Which comments should I post on PR #[number]?"_

Give these choices, with the real IDs and counts:

1. **Recommended** — only the ✅ `Yes` ones (C1, C2, C3)
2. **All** — ✅ `Yes` and ➖ `Optional` (C1–C4)
3. **Pick** — the user names the IDs, for example "C1, C3"
4. **None**

- A plain "yes" means **Recommended**.
- The user can change a text, a priority or a choice first ("post C6 too", "make C3 softer"). Update `review.md`, show the changed rows again, and ask again.
- A ⛔ `Cannot` finding is never posted.
- Post only the chosen IDs, with the exact text from the table.

## 9.3 Rules for posting

Post each chosen comment as an **inline comment on an exact file and line**. Do **not** post a general PR-level or summary comment. If a comment has no real file + line, do not turn it into a general comment.

Follow the [Output Rules](../../../shared/AGENT_RULES.md#output-rules): no AI attribution in the comment. Each comment has only the comment text: no ID and no table.

## Posting via MCP

Use the MCP tool. Post each chosen comment as a **line review comment** on its file and line. If the MCP can, post one **review** with all inline comments, not many separate comments. Never post a top-level PR comment.

## Posting via CLI

If you only have a CLI, post one inline comment per chosen ID. Use the platform's API command. It needs the file path, the line, and (for GitHub) the head commit SHA.

**GitHub** — use the REST API through `gh` for line comments. Do **not** use plain `gh pr comment`. It posts a PR-level comment.

```bash
gh api repos/{owner}/{repo}/pulls/{number}/comments \
  -f body="<comment>" \
  -f commit_id="<head-sha>" \
  -f path="<file>" \
  -F line=<line> \
  -f side="RIGHT"
```

Get the head SHA with `gh pr view <number> --json headRefOid -q .headRefOid`.

**GitLab** — post a discussion on a diff line:

```bash
glab api projects/:id/merge_requests/<number>/discussions \
  -f body="<comment>" \
  -f "position[position_type]=text" \
  -f "position[new_path]=<file>" \
  -f "position[new_line]=<line>" \
  -f "position[base_sha]=<base-sha>" \
  -f "position[head_sha]=<head-sha>" \
  -f "position[start_sha]=<base-sha>"
```

**Bitbucket** — use the inline comment command of the installed CLI. Each CLI has different flags. The command must take a file path and a line number. If the CLI cannot comment on a file + line, do not post a general comment. Tell the user which IDs are left to post by hand.

## Posting via browser

If you only have a browser tool, open the **Files changed** tab (GitHub) or the **Changes** tab (GitLab, Bitbucket). For each chosen comment:

1. Find the file and line.
2. Click the comment button on that line (e.g. the **+** icon).
3. Type the comment.
4. On GitHub, click **Start a review** for the first comment, then **Add review comment** for the rest. On other platforms, click the button that adds the line comment.

On GitHub, finish with **Finish your review** → **Comment**. Leave the summary box empty. Never choose **Approve** or **Request changes**, unless the user asks.

If you cannot comment on a line, do not post a general comment. Tell the user its ID.

## 9.4 After posting

1. In `review.md`, change `Post?` to `📨 Posted` for each comment you posted.
2. Tell the user which IDs you posted, which you did not (and why, if one failed), and give the PR/MR link.
