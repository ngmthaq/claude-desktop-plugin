# Claude plugins by ngmthaq

Skill packs for Claude Code.

| Plugin | What it does | Start with |
|---|---|---|
| `ngmthaq-ccs` | Takes a ticket from plan to code to pull request | `/ngmthaq-ccs:pipeline implement PROJ-123` |
| `ngmthaq-mqcs` | Manual QA: test cases, test runs, reports | `/ngmthaq-mqcs:pipeline test PROJ-123 on staging` |
| `ngmthaq-vms` | Makes animated explainer videos | `/ngmthaq-vms:pipeline explain Docker in 60s` |
| `ngmthaq-fcf` | Makes 3D fight videos of original creatures in Blender | `/ngmthaq-fcf:pipeline a lava turtle vs an ice fox` |
| `ngmthaq-interview` | Interview practice and question sets | `/ngmthaq-interview:answer-coach` |

## How to install

👉 **Mac or Linux:** [docs/install-macos.md](docs/install-macos.md)
👉 **Windows:** [docs/install-windows.md](docs/install-windows.md)

## For maintainers

Before pushing a change, raise `version` in the plugin's `.claude-plugin/plugin.json` and run `claude plugin validate --strict ./plugins/<name>`.

MIT License
