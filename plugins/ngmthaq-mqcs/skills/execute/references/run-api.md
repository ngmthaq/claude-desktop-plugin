# Execute — API cases

Part of ngmthaq-mqcs:execute. Results go into `results.json` in the run folder; evidence files into `evidence/terminal/` (see [Evidence](../../../shared/EVIDENCE.md)).

## Step 2.1 — API cases

**Parse the steps** for HTTP method, path (relative to the base URL), request headers, request body
(JSON, form data, or none), and query parameters. If any of these cannot be determined, mark the
case `Blocked`: `"Steps do not contain enough information to construct the request."` Do not guess.

**Construct the request**: full URL `{base_url}{path}`, plus the auth header derived from the
resolved auth method (e.g. `Authorization: Bearer {token}`).

**If the user supplied a Postman collection**: retrieve it (`Postman:getCollection`), search for a
request matching the method + path, and execute using it as the base with environment overrides. If
no match, construct the request manually.

**Via the Postman MCP**: create or reuse a collection (`Postman:createCollection` named
`mqcs-execute-{date}` if none was supplied), add the request (`Postman:createCollectionRequest`
with method, url, headers, body), then execute it and capture the response.

**Via the shell** (no Postman MCP): issue the request with `curl` or python `requests`. Use the
shell — it runs on the tester's machine, so LAN / VPN / localhost endpoints work.

**Capture**: HTTP status code, response body (truncate to 2,000 characters and note truncation),
response time if available.

**Evaluate** against the Expected Result column — expected status code, expected response fields,
expected error messages. Fully met → `Pass`. Any stated expectation unmet → `Fail` with
`fail_reason` recording expected vs. actual. Request unconstructable or driver error → `Blocked`.

**Evidence**: `HTTP {status_code} — {first 200 chars of body or "empty body"}`, e.g.
`HTTP 200 — {"id": 42, "status": "active", ...}`. **Never include request headers in evidence** —
that is where tokens leak.

**Evidence file**: for every API case, Pass or Fail, save `evidence/terminal/{tc_id}-{pass|fail|blocked}.txt`
in the shape shown in [Evidence](../../../shared/EVIDENCE.md) (method + URL, request body, status, time, body up to 2,000
characters, result). Run its secret check on the file and redact every hit before you keep it. Put
the path in `evidence_file` and add a row to `evidence/INDEX.md`.
