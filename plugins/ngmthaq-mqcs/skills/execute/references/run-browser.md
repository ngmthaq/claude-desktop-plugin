# Execute — browser cases

Part of ngmthaq-mqcs:execute. Results go into `results.json` in the run folder; evidence files into `evidence/browser/` (see [Evidence](../../../shared/EVIDENCE.md)).

## Step 2.2 — Browser cases

**Parse the steps** into a sequence of actions:

| Step text pattern                          | Action                                                |
| ------------------------------------------ | ----------------------------------------------------- |
| "Navigate to / Open / Go to {url or path}" | Navigate to the full URL                              |
| "Click {element}"                          | Click it via the browser's click/computer tool        |
| "Type {value} into {field}"                | Fill via the form-input tool                          |
| "Select {option} from {dropdown}"          | Set the select's value via the form-input tool        |
| "Submit / Press {button}"                  | Click the submit control                              |
| "Verify / Check that {text} is visible"    | Read page text and check for the string               |
| "Wait for {element / page}"                | Short poll, max 5s                                    |
| "Take a screenshot"                        | Screenshot and record the path as evidence            |

If a step cannot be mapped, mark the case `Blocked`: `"Step cannot be automated: {step text}."`

**Login pre-condition**: if the plan resolved one, handle it **once** before the first browser case,
not per case — open the login page and ask the user to sign in, then continue. If sign-in does not
happen, set all remaining browser cases to `Blocked: "Login pre-condition not satisfied"` and tell
the user before reporting.

**Run each step in sequence**, then read the page to verify the expected result:

- Expected **visible text or element** → check the page text for the stated string.
- Expected **URL / navigation** → check the current URL.
- Expected **error message** → check for the message text.

All observable expectations met → `Pass`; any unmet → `Fail` with `fail_reason`; step or driver
error → `Blocked` with `blocked_reason`.

**Discipline**: follow the [Browser Rules](../../../shared/BROWSER_RULES.md) — page text decides Pass/Fail, screenshots are for the
record, the user signs in, never re-submit after an unclear response.

**Evidence**: the current URL plus the first 500 characters of page text after the final step:

```
URL: https://staging.example.com/dashboard
Content: Welcome, Alice. Your account is active. [Logout] ...
```

Additionally save a screenshot for **every** case, Pass or Fail — and never skip it for a `Fail`: a
failure nobody can see is a failure nobody will fix. Write it to `evidence/browser/{tc_id}-{pass|fail}.png`
as told in [Evidence](../../../shared/EVIDENCE.md): Playwright's screenshot tool takes a file name; with Claude in Chrome, record
the case with `gif_creator` (ask once per run before the first download) or, if that is not possible,
save the URL and page text as `.txt` and mark it `add by hand`. Put the path in `evidence_file` and
add a row to `evidence/INDEX.md`.
