# Step 7 — Apply Security Scanner Review

Use the **[security-scanner](../../guides/SECURITY_SCANNER/ENTRY_POINT.md)** guide on the diff. Check the code yourself. Do not run outside SAST tools. But do run its secrets scan (`grep -E '^\+[^+]' | grep -nE -f <this-skill-dir>/guides/SECURITY_SCANNER/secret-patterns.txt`) on the diff.

For each finding, write down:

- **File and line range**
- **Severity**: `CRITICAL` / `HIGH` / `MEDIUM` / `LOW`
- **Confidence**: `High` / `Medium` / `Low`
- **CWE / OWASP category**
- **Explanation**
- **Fix** (with a code example)
