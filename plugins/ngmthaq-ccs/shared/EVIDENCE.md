# Evidence

Evidence is proof that a check ran and what it showed: terminal output (tests, lint, typecheck, build, security scan) and browser screenshots. `build` and `verify` save it. `ship` puts it in the PR.

Every ccs skill that saves evidence follows this file.

---

## Where it goes

```
<run folder>/evidence/
  INDEX.md                          one row per evidence file
  terminal/<nn>-<kind>-<slug>.txt   kind = test | lint | typecheck | build | security
  browser/<TC-id>-<slug>.png        or .gif, or .txt when the tool cannot save images
```

- `<nn>` is a 2-digit counter in run order: `01`, `02`, …
- `<slug>` is 1–4 words, lowercase-hyphenated. For example `03-test-cart-total.txt`.
- A fix round adds files. It never overwrites old ones. The second run of a browser case adds `-r2`, the third `-r3`: `TC-05-login-r2.png`.
- `build` writes only `terminal/`. `verify` writes `browser/`, and `terminal/` for E2E suites. One piece of work uses one set of `TC-XX` IDs, so a file name always points to one case.
- Create the folders if they do not exist.

Evidence stays local. Add the line `evidence/` to the run folder's `.gitignore` (create it if missing). Never commit evidence files.

---

## Terminal evidence

Save the output of each check you rely on:

| Kind        | Examples                                           |
| ----------- | -------------------------------------------------- |
| `test`      | unit, integration (build), e2e (verify) test runs  |
| `lint`      | eslint, ruff, golangci-lint                        |
| `typecheck` | `tsc --noEmit`, mypy                               |
| `build`     | `npm run build`, `go build`, `cargo build`         |
| `security`  | the security-scanner run and the secrets scan      |

How to save it:

```bash
f=<run folder>/evidence/terminal/<nn>-<kind>-<slug>.txt
{ echo "$ <command>"; echo "# date: $(date -u +%Y-%m-%dT%H:%MZ)"; <command> 2>&1; echo "# exit code: $?"; } > "$f"
tail -n 40 "$f"
```

This works in both bash and zsh. Read the file (or its tail) to see the result.

- Keep the real exit code. A failed run is still evidence: save it, and do not hide it.
- If the output is very long (more than ~300 lines), keep the head with the command, the summary, every failure, and the exit code. Write `# … trimmed N lines …` where you cut.
- **Remove secrets before you keep the file.** Run `grep -nE -f <plugin-dir>/guides/SECURITY_SCANNER/secret-patterns.txt "$f"`. Replace every hit with `[REDACTED]`. Also remove tokens, cookies, personal data, and internal hostnames you would not put in a PR.

---

## Browser evidence

Save one screenshot per test case. Always save one for a `FAIL` case. Save it to a file when the browser tool can:

| Browser tool     | How to save a file                                                                                                                                                  |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Playwright MCP   | `browser_take_screenshot` with `filename` set to `<run folder>/evidence/browser/<TC-id>-<slug>.png`.                                                                 |
| Claude in Chrome | `gif_creator` to record the case as a GIF. It downloads a file, so ask the user once per run before the first download. Then move the file into `evidence/browser/`. |
| Cannot save      | Keep the screenshot in chat. Save the page URL and the page text that shows the result as `<TC-id>-<slug>.txt`. Mark it `add by hand` in `INDEX.md`.                  |

- Never capture a page that shows passwords, tokens, payment details, or real personal data. Skip it, or ask the user.
- Use test data only, so screenshots are safe to share.

---

## INDEX.md

Keep one table. Add a row for every file:

```md
# Evidence — {run title}

| #   | Stage  | Kind     | What                    | Result | File                                 |
| --- | ------ | -------- | ----------------------- | ------ | ------------------------------------ |
| 1   | build  | test     | `npm test`              | pass   | terminal/01-test-unit.txt            |
| 2   | build  | security | secrets scan on diff    | pass   | terminal/02-security-secrets.txt     |
| 3   | verify | browser  | TC-01 login works       | PASS   | browser/TC-01-login.png              |
| 4   | verify | browser  | TC-03 empty cart        | FAIL   | browser/TC-03-empty-cart.txt (add by hand) |
```

`ship` reads this table to fill the PR's Evidence section.
