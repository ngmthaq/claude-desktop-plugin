# Step 7 — Apply AAA Testing Review

If the diff has no test files, skip the AAA check. Only look for new logic that has no tests.

Else use the **[aaa-testing](../../../guides/AAA_TESTING.md)** guide on the test files in the diff.

Also note:

- New logic in the PR that has no tests
- Setup code that is repeated and should move to `beforeEach` or fixtures

For each finding, write down:

- **File and line** (for missing tests: the line of the new logic that has no test)
- **Severity**: `HIGH` when main or risky logic has no test or a test can never fail, `MEDIUM` for other missing tests, `LOW` for test names, structure and repeated setup
- **Explanation** (one sentence)
- **Suggested fix**
