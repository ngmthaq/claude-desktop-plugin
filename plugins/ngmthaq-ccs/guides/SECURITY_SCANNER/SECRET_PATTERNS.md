# Secret Patterns

The main pattern list is in
[`secret-patterns.txt`](./secret-patterns.txt), one extended regex per line. Run the scan
first. This file explains what the patterns find, what they cannot find, and how to fix a leak.

> **Never print a secret value in full.** Report only its type, location, severity, and a
> masked prefix (`sk_live_abc1…`).

---

## Running the Scanner

```bash
# P = <plugin-dir>/guides/SECURITY_SCANNER/secret-patterns.txt
# <plugin-dir> = two folders up from the skill's base directory (shown when the skill loads)

# Diff mode (best for reviews) — checks only added lines
git diff --cached | grep -E '^\+[^+]' | grep -nE -f "$P"
git diff         | grep -E '^\+[^+]' | grep -nE -f "$P"
git show         | grep -E '^\+[^+]' | grep -nE -f "$P"

# File mode (full-codebase audit)
grep -nHE -f "$P" path/to/file.env path/to/config.py
```

Use diff mode during reviews. It keeps CI fast and reports only new problems.
No output = clean. Any match = findings, so block the merge. Name each match with the table
below, and mask the value when you report it.

### Pattern list

The same patterns as `secret-patterns.txt`, in the same order:

| Name | Severity | Regex (ERE) |
|---|---|---|
| `AWS_ACCESS_KEY` | critical | `AKIA[0-9A-Z]{16}` |
| `AWS_SECRET_KEY` | critical | `aws_secret_access_key[[:space:]]*[:=][[:space:]]*['"]?[A-Za-z0-9/+=]{40}` |
| `GCP_SERVICE_ACCOUNT` | critical | `"type"[[:space:]]*:[[:space:]]*"service_account"` |
| `GCP_API_KEY` | high | `AIza[0-9A-Za-z_-]{35}` |
| `AZURE_CLIENT_SECRET` | critical | `azure[-_]?client[-_]?secret[[:space:]]*[:=][[:space:]]*['"]?[A-Za-z0-9_~.-]{34,}` |
| `GITHUB_PAT` | critical | `ghp_[0-9A-Za-z]{36}` |
| `GITHUB_OAUTH` | critical | `gho_[0-9A-Za-z]{36}` |
| `GITHUB_APP_TOKEN` | critical | `ghs_[0-9A-Za-z]{36}` |
| `GITHUB_REFRESH_TOKEN` | critical | `ghr_[0-9A-Za-z]{36}` |
| `GITHUB_FINE_GRAINED_PAT` | critical | `github_pat_[0-9A-Za-z_]{82}` |
| `PRIVATE_KEY` | critical | `-----BEGIN (RSA \|EC \|OPENSSH \|DSA \|PGP )?PRIVATE KEY-----` |
| `PGP_PRIVATE_BLOCK` | critical | `-----BEGIN PGP PRIVATE KEY BLOCK-----` |
| `GENERIC_SECRET` | high | `(secret\|token\|password\|passwd\|pwd\|api[-_]?key\|apikey\|access[-_]?key\|auth[-_]?token\|client[-_]?secret)[[:space:]]*[:=][[:space:]]*['"][A-Za-z0-9_/+=~.-]{8,}['"]` |
| `CONNECTION_STRING` | high | `(mongodb(\+srv)?\|postgres(ql)?\|mysql\|redis\|amqp\|mssql)://[^[:space:]'"]{10,}` |
| `BEARER_TOKEN` | medium | `[Bb]earer[[:space:]]+[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}` |
| `SLACK_TOKEN` | high | `xox[baprs]-[0-9]{10,}-[0-9A-Za-z-]+` |
| `SLACK_WEBHOOK` | high | `https://hooks\.slack\.com/services/T[0-9A-Z]{8,}/B[0-9A-Z]{8,}/[0-9A-Za-z]{24}` |
| `DISCORD_TOKEN` | high | `[MN][A-Za-z0-9]{23,}\.[A-Za-z0-9_-]{6}\.[A-Za-z0-9_-]{27,}` |
| `TWILIO_API_KEY` | high | `SK[0-9a-fA-F]{32}` |
| `SENDGRID_API_KEY` | high | `SG\.[0-9A-Za-z_-]{22}\.[0-9A-Za-z_-]{43}` |
| `STRIPE_SECRET_KEY` | critical | `sk_live_[0-9A-Za-z]{24,}` |
| `STRIPE_RESTRICTED_KEY` | high | `rk_live_[0-9A-Za-z]{24,}` |
| `NPM_TOKEN` | high | `npm_[0-9A-Za-z]{36}` |
| `JWT_TOKEN` | medium | `eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}` |
| `INTERNAL_IP_PORT` | medium | `(^\|[^.0-9])(10\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\|172\.(1[6-9]\|2[0-9]\|3[01])\.[0-9]{1,3}\.[0-9]{1,3}\|192\.168\.[0-9]{1,3}\.[0-9]{1,3}):[0-9]{2,5}([^0-9]\|$)` |

---

## Detected Patterns

| Type                      | Severity | Signature                                                    |
| ------------------------- | -------- | ------------------------------------------------------------ |
| AWS access key            | CRITICAL | `AKIA` + 16 uppercase alphanumerics                          |
| AWS secret key            | CRITICAL | `aws_secret_access_key = <40 base64 chars>`                  |
| GCP service account       | CRITICAL | `"type": "service_account"` in JSON                          |
| GCP API key               | HIGH     | `AIza` + 35 chars                                            |
| Azure client secret       | CRITICAL | `azure_client_secret = <34+ chars>`                          |
| GitHub tokens             | CRITICAL | `ghp_` / `gho_` / `ghs_` / `ghr_` + 36, `github_pat_` + 82   |
| Private keys              | CRITICAL | `-----BEGIN (RSA\|EC\|OPENSSH\|DSA\|PGP) PRIVATE KEY-----`   |
| Stripe secret             | CRITICAL | `sk_live_` + 24+; restricted `rk_live_` = HIGH               |
| Slack token / webhook     | HIGH     | `xox[baprs]-…` / `hooks.slack.com/services/…`                |
| Discord bot token         | HIGH     | `[MN]<23+>.<6>.<27+>`                                        |
| Twilio API key            | HIGH     | `SK` + 32 hex                                                |
| SendGrid API key          | HIGH     | `SG.<22>.<43>`                                               |
| npm token                 | HIGH     | `npm_` + 36                                                  |
| Generic secret assignment | HIGH     | `(secret\|token\|password\|api_key\|client_secret) = "<8+>"` |
| DB connection string      | HIGH     | `mongodb\|postgres\|mysql\|redis\|amqp\|mssql://…`           |
| Bearer / JWT              | MEDIUM   | `Bearer <jwt>` / `eyJ….eyJ….<sig>`                           |
| Internal IP + port        | MEDIUM   | RFC1918 address with an explicit port                        |

---

## What the Script Cannot Find — Check by Hand

**Random-looking strings with no known prefix.** Flag a string if all of these are true:

- It has 20+ characters.
- It mixes upper case, lower case, and digits.
- It has a security-like name (key, token, secret).
- It is not a hash of test data or a base64 test value.

Shannon entropy above 4.0 bits/char for base64 (or above 3.0 for hex) is a strong sign.

**Risky places:**

- `.env`, `.env.local`, `.env.production` committed to the repo. Check `git ls-files`, not
  only the working tree. Check that `.gitignore` covers them.
- **CI/CD** — `.github/workflows/*.yml`, `.gitlab-ci.yml`, `Jenkinsfile`. Look for: literal values in `env:`
  blocks, secrets printed in logs, `pull_request_target` used with a checkout of
  untrusted refs, and third-party actions not locked to a version (`uses: foo/bar@main`).
- **Docker** — `ENV`/`ARG` with credentials (they stay in image layers forever), `.dockerignore`
  without `.env`, and secrets in `RUN` commands.
- **IaC** — Terraform `.tfvars` and state files, Kubernetes `Secret` manifests with plain
  base64 (base64 is not encryption), Helm `values.yaml`, and Ansible vars.
- **Client bundles** — keys in `NEXT_PUBLIC_*`, `REACT_APP_*`, `VITE_*`, mobile app code,
  or anything sent to the browser.
- **Comments, docstrings, debug logs, test fixtures, README examples** — people often paste real
  credentials in all of these.
- **Git history** — a secret deleted in a later commit is still leaked, and it still works. To find out
  if a key must be changed, check `git log -p -S '<masked-prefix>'`.

**False alarms to ignore:** known placeholder values (`sk_test_…`, `AKIAIOSFODNN7EXAMPLE`,
`xxx`, `changeme`, `<your-key-here>`), example keys in vendor docs, and test values that
are clearly fake. If you are not sure, lower the severity. Do not quietly drop it.

---

## How to Fix

A real secret in the code is at least HIGH. A working production credential is CRITICAL.

1. **Rotate (replace) the key first.** The key is leaked as soon as it is committed. Deleting the
   line does not undo the leak. Rotate before you clean up.
2. **Use a reference instead.** Use an environment variable or a secrets manager (AWS Secrets
   Manager, GCP Secret Manager, HashiCorp Vault, GitHub Actions secrets, Doppler).
3. **Clean the git history** if the repo is or was public. Use `git filter-repo` or BFG. Then force-push
   and tell the other people on the repo.
4. **Add a guard.** Add a pre-commit hook that runs the same `grep -E -f secret-patterns.txt` check on the staged diff. Also turn on push
   protection on the git provider.
5. **Check for use.** Look in the provider logs for any access with the leaked key.
