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

## Short, focused replies

Every skill follows `shared/FOCUS_RULES.md` in its plugin: the main point first, no filler, one next action at the end. Say "normal mode" to turn it off. The rules are adapted from [i-have-adhd](https://github.com/ayghri/i-have-adhd) (MIT).

## For maintainers

Each plugin installs on its own, so each has its own copy of `shared/FOCUS_RULES.md`. Keep the 5 copies the same.

Before pushing a change, raise `version` in the plugin's `.claude-plugin/plugin.json` and run `claude plugin validate --strict ./plugins/<name>`.

MIT License
