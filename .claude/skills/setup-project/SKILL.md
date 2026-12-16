---
name: setup-project
description: Set up a new repo that was created from the project template. One interview, one script, one PR.
disable-model-invocation: true
---

Run this skill one time, in a new repo from `Walde-Purdik/project-template`. It does not support an existing project.

Change nothing on GitHub and no file before the human approves the summary in step 4.

## 1. Check

Run `.claude/skills/setup-project/setup.sh --plan`. It checks the tools, the `gh` login, the token scopes, the owner, and that the repo comes from the template. Then it lists the changes that it would make.

If it prints `stop:`, give the human the reason and the command that fixes it. Then stop.

Run `python3 .claude/hooks/guard-git.py --test`. All cases must pass.

## 2. Interview

Ask these six questions. "Not decided" is a valid answer to each one.

1. **Purpose:** what does the project do, in one or two sentences?
2. **Users:** who uses it?
3. **Platform and stack:** where does it run, and with which languages and frameworks?
4. **Commands:** how do you build it and test it?
5. **Risky areas:** which areas need the strongest model? Recommend the areas that fit the stack, for example data schemas and migrations, concurrency, authentication, and secrets.
6. **Out of scope:** what does the project not do?

Do not ask for details that a spec can decide later.

## 3. Offer extras

If the stack is not decided, skip this step and say so.

- **Skills:** suggest a maximum of three skills for the stack. For each one, give the name, the source repo, and one sentence on its use. Suggest only a skill that you found in a real source. Check first that it exists. Prefer plugins from `claude-plugins-official`.
- **CI:** offer one GitHub Actions workflow that runs the build and test commands on each PR. Offer it only if the commands run on `ubuntu-latest`. macOS runners cost much more than Linux runners, so do not recommend CI for a project that needs them.

## 4. Summary

Show one summary of everything that setup will do:

- **Files:** each file that you will write, with the text that you will put in each placeholder.
- **GitHub:** each `change:` line from step 1, in plain words, and each `skipped:` line.
- **Extras:** the skills and the CI workflow that the human chose, with the source of each skill.

Then ask: "Do you approve this setup?" Wait for a clear yes. If the human changes something, show the summary again.

## 5. Run the script

1. Run `git switch -c setup`.
2. Run `.claude/skills/setup-project/setup.sh`.
3. Run it again. The second run must print `0 change(s)`. If not, find the cause before you continue.

Keep each `skipped:` and `by hand:` line for step 9.

## 6. Fill in the files

Replace every `{{PLACEHOLDER}}`:

| File | Content |
| --- | --- |
| `CLAUDE.md` | Purpose, users, platform and stack, out of scope. |
| `.claude/rules/architecture.md` | Platform and stack. Keep "Not decided yet" in each section that the human did not decide. |
| `.claude/rules/build-and-run.md` | The build and test commands, in code blocks. |
| `docs/agents/issue-tracker.md` | The `complex` triggers, as a list. |

- For each "Not decided" answer, write "Not decided yet." Do not guess.
- If the risky areas are not decided, write "Not decided yet. Ask the human before you add the label."
- Add the build and test commands to `permissions.allow` in `.claude/settings.json`.
- Add the ignore rules for the stack to `.gitignore`.

Install only the approved extras:

- **A plugin:** add it to `enabledPlugins` in `.claude/settings.json`. If it is not from `claude-plugins-official`, add its source to `extraKnownMarketplaces` too.
- **A skill that is not a plugin:** run `npx skills add <owner>/<repo> --skill <name>`, and commit the files that it makes.
- **CI:** write `.github/workflows/ci.yml` from this skeleton:

```yaml
name: CI
on: pull_request
permissions:
  contents: read
jobs:
  check:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@<latest major version>
      # The setup step for the stack, then one step for each build and test command.
```

## 7. Remove the template parts

1. Replace `README.md` with a project README: the name, the purpose, the users, how to build and test, and a link to `docs/agents/workflow.md`.
2. Run `git rm -r -f .claude/skills/setup-project`.
3. Run `git grep -nE '\{\{[A-Z_]+\}\}'`. It must find nothing.

## 8. Open the PR

1. Commit everything on the `setup` branch and push the branch.
2. Open a PR to `main` with the title "Set up the project". Use the sections of `.github/pull_request_template.md`, but remove the `Closes #` line, because setup has no ticket.

Do not merge it. The human merges it.

## 9. Hand over

Give the human a numbered list of the steps that only the human can do:

- Merge the setup PR.
- Each `by hand:` line from step 5.
- Install the declared plugins if Claude Code asks for it at the next start.
- Everything that the `skipped:` lines make necessary.

End with this instruction: start a new session on `main` and run `/grill-with-docs` with the idea for the first spec.
