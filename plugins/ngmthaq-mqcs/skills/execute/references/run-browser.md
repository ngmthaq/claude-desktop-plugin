# Execute — browser cases

Part of ngmthaq-mqcs:execute. Results go into `results.json` in the run folder; evidence files into `evidence/`.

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

**Discipline**: prefer page text over screenshots for deciding Pass/Fail; screenshot for the record.
Never re-submit a form after an unclear response — read the list view or re-query the record to find
out whether the action landed, then decide. Duplicated submissions are worse than a Blocked row.

**Evidence**: the current URL plus the first 500 characters of page text after the final step:

```
URL: https://staging.example.com/dashboard
Content: Welcome, Alice. Your account is active. [Logout] ...
```

Additionally save a screenshot for every `Fail` — a failure nobody can see is a failure nobody will
fix. Write screenshots to the run folder's `evidence/` as `{tc_id}-fail.png` (Playwright's screenshot
tool takes a file name; with Claude in Chrome, describe what the screenshot showed if it can't be
saved as a file) and put the path
in `evidence_file`.
