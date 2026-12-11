# Evidence

Evidence is proof of what a test case showed: the terminal output of an API call, and a screenshot of the browser or desktop app after the final step. `execute` saves it. `report` puts it in `results.md`, in the write-back, and in filed bugs.

Every mqcs skill that saves or uses evidence follows this file. `<plugin-dir>` is the plugin root: two folders up from a skill's base directory.

---

## Where it goes

```
<run folder>/evidence/
  INDEX.md                                 one row per evidence file
  terminal/<tc_id>-<pass|fail|blocked>.txt  API cases (Postman or shell)
  browser/<tc_id>-<pass|fail|blocked>.png   web cases (.gif for a recorded flow, .txt when the tool cannot save images)
  desktop/<tc_id>-<pass|fail|blocked>.png   desktop cases
```

- One file per case per run. A retry round adds `-r2`, `-r3`: `TC-004-pass-r2.png`. Never overwrite an old file.
- Put the path, relative to the run folder, in the case's `evidence_file` in `results.json`. For example `evidence/browser/TC-004-fail.png`.
- Create the folders if they do not exist.

Evidence stays local. Add the line `evidence/` to the run folder's `.gitignore` (create it if missing). Never commit evidence files.

---

## Terminal evidence (API cases)

Save one file per API case, Pass or Fail:

```text
$ POST https://staging.example.com/api/orders
# date: 2026-12-12T09:30Z
# driver: api (shell)
# request body: {"sku": "A-1", "qty": 2}
HTTP 201 (412 ms)
{"id": 42, "status": "created", ...}
# result: Pass
```

- Write the method and URL, never the request headers: that is where tokens live.
- Keep the body up to 2,000 characters. Write `# … trimmed …` where you cut.
- With the shell driver, you can save the real `curl` output in the same shape: `{ echo "$ <method> <url>"; echo "# date: $(date -u +%Y-%m-%dT%H:%MZ)"; curl -sS -w '\nHTTP %{http_code} (%{time_total}s)\n' <args> 2>&1; } > "$f"`. Keep auth headers out of the echoed line.
- With Postman, write the response status, time and body into the file in the same shape.

**Remove secrets before you keep the file.** Check it with:

```bash
grep -nEi '(authorization|bearer|api[_-]?key|secret|token|password|passwd|cookie|set-cookie|session)["'"'"' :=]+[^ ,"]{6,}|AKIA[0-9A-Z]{16}|eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}|-----BEGIN [A-Z ]*PRIVATE KEY' "$f"
```

Replace every hit with `[REDACTED]`. Also remove real personal data (emails, phone numbers, addresses of real people) that you would not put in a ticket.

---

## Browser evidence

Save one screenshot per web case, Pass or Fail. Always save one for a `Fail`.

| Browser tool     | How to save a file                                                                                                                                                  |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Playwright MCP   | The screenshot tool with its file name set to `<run folder>/evidence/browser/<tc_id>-<result>.png`.                                                                  |
| Claude in Chrome | `gif_creator` to record the case as a GIF. It downloads a file, so ask the user once per run before the first download. Then move the file into `evidence/browser/`. |
| Cannot save      | Keep the screenshot in chat. Save the URL and the first 500 characters of page text as `<tc_id>-<result>.txt`. Mark it `add by hand` in `INDEX.md`.                   |

## Desktop evidence

Save a screenshot of the app after the final step to `evidence/desktop/<tc_id>-<result>.png`, with a one-line note in `INDEX.md` of what it shows. If the computer-use tool cannot save a file, save the note as `.txt` and mark it `add by hand`.

## Never capture

Pages or windows that show passwords, tokens, payment details or real personal data. Skip the screenshot, write why in `INDEX.md`, or ask the user. Use test data, so evidence is safe to share.

---

## INDEX.md

Keep one table. Add a row for every file:

```md
# Evidence — {run title}

| #   | TC ID  | Driver           | Result  | File                                   | Note                     |
| --- | ------ | ---------------- | ------- | -------------------------------------- | ------------------------ |
| 1   | TC-001 | api (shell)      | Pass    | terminal/TC-001-pass.txt               |                          |
| 2   | TC-004 | browser (chrome) | Fail    | browser/TC-004-fail.gif                | error toast on submit    |
| 3   | TC-007 | browser (chrome) | Pass    | browser/TC-007-pass.txt                | add by hand              |
| 4   | TC-010 | desktop (Excel)  | Pass    | desktop/TC-010-pass.png                | total cell shows 1,250   |
```

`report` reads this table.

---

## Attaching evidence where results go

Most ticket and test tools have no API that Claude can use to upload an image into a comment. So:

- **Terminal evidence** goes inline: paste the trimmed file in a code block in the result comment or bug.
- **Screenshots** are listed by path. After the write-back or the bugs are created, give the user each record's link with the **full local path** of the files to drag in.
- If the connected tool does have an attachment tool (for example a Jira MCP with attachments), ask once, then attach the files.
- **Spreadsheets**: put the relative path (`evidence/browser/TC-004-fail.png`) in the Evidence cell.
