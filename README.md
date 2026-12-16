# Project template

A private template for new projects that Claude Code agents build and a human reviews. It contains the development process only. It contains no code and no stack.

The process: shape an idea into a spec, split the spec into tickets, and run one agent session for each ticket. The human reviews and merges every PR. `docs/agents/workflow.md` gives the details.

## Start a new project

You need `git`, `jq`, `python3`, a current `gh` (tested with 2.107), and Claude Code. The `gh` token needs the scopes `repo`, `project`, `read:org` and `workflow`.

1. Create the repo:

   ```bash
   gh repo create Walde-Purdik/<name> --private --clone --template Walde-Purdik/project-template
   ```

2. Start Claude Code in the new folder, and trust the folder.
3. Run `/setup-project`. It asks about six questions, shows one summary, and changes nothing before you say yes.
4. Merge the setup PR.
5. Do the steps that setup lists for you.
6. Start a new session and run `/grill-with-docs` for the first spec.

Setup supports new repos only.

## What setup does on GitHub

A template repo copies files only. `.claude/skills/setup-project/setup.sh` does the remainder:

- It creates the seven labels of the process and deletes the other default labels of GitHub.
- It copies the board [Project Template](https://github.com/orgs/Walde-Purdik/projects/3) and links the copy to the repo.
- It permits squash merges only, and deletes branches after a merge.
- It adds a ruleset on `main` if the plan permits it. The GitHub Free plan has rulesets for public repos only. In a private repo, only the guard hook protects `main`.

`setup.sh --plan` prints the changes and makes none.

## Process files and project files

| Owner | Files |
| --- | --- |
| **Process.** Identical in every project. Change them here, not in a project. | `.claude/hooks/`, `.claude/skills/implement-issue/`, `.claude/rules/writing-style.md`, `.claude/rules/comments.md`, `.claude/rules/no-overhead.md`, `.github/pull_request_template.md`, `docs/agents/*.md` |
| **Project.** Setup fills them in, and then the project owns them. | `CLAUDE.md`, `README.md`, `.gitignore`, `.claude/settings.json`, `.claude/rules/architecture.md`, `.claude/rules/build-and-run.md`, `.claude/rules/known-constraints.md`, `docs/agents/board.json` |

Two process files end with one section that belongs to the project:

- `docs/agents/issue-tracker.md`: "`complex` triggers".
- `docs/agents/workflow.md`: "Template", with the template commit.

## Copy template updates into an older project

The "Template" section of the project's `docs/agents/workflow.md` gives the commit that the project uses now.

1. In the project, create a branch from a clean `main`.
2. In an up-to-date clone of this repo, run this command. Replace `<commit>` and `<project>`:

   ```bash
   git diff --binary <commit> main -- .claude/hooks .claude/skills/implement-issue .claude/rules/writing-style.md .claude/rules/comments.md .claude/rules/no-overhead.md .github/pull_request_template.md 'docs/agents/*.md' | git -C <project> apply --3way
   ```

3. Resolve the conflicts, if there are any. The project sections stay as they are.
4. Write the new commit in the "Template" section, and open a PR.

`.claude/settings.json` is a project file. If the template changes it, copy the change by hand.

If the project did not come from this template, copy the process files as whole files. Then fill in the two project sections and `docs/agents/board.json`.

## Change the template

- Keep it free of project names, stacks and platforms.
- After a change to the guard hook, run `python3 .claude/hooks/guard-git.py --test`.
- A change to the board "Project Template" affects new projects only. If you replace the board, update its number in `setup.sh` and in this file.
