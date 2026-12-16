# Issue tracker: GitHub

Issues and specs for this repo live as GitHub issues. Use the `gh` CLI for all operations.

## Conventions

- **Create an issue**: `gh issue create --title "..." --body "..."`. Use a heredoc for multi-line bodies.
- **Read an issue**: `gh issue view <number> --json number,title,body,labels,comments`.
- **List issues**: `gh issue list --state open --json number,title,body,labels,comments --jq '[.[] | {number, title, body, labels: [.labels[].name], comments: [.comments[].body]}]'` with appropriate `--label` and `--state` filters.
- **Make an issue a sub-issue of a parent**: `gh issue create --parent <parent> ...`, or `gh issue edit <parent> --add-sub-issue <child>` afterwards (`gh` 2.94+). Older `gh`: `gh api --method POST repos/<owner>/<repo>/issues/<parent>/sub_issues -F sub_issue_id=<child-db-id>` (database id, as in **Blocking** below). Without sub-issues, put `Part of #<parent>` at the top of the child body.
- **Comment on an issue**: `gh issue comment <number> --body "..."`
- **Apply / remove labels**: `gh issue edit <number> --add-label "..."` / `--remove-label "..."`
- **Close**: `gh issue close <number> --comment "..."`

Infer the repo from `git remote -v`; `gh` does this automatically when run inside a clone.

## Pull requests as a triage surface

**PRs as a request surface: no.** _(Set to `yes` if this repo treats external PRs as feature requests; `/triage` reads this flag.)_

When set to `yes`, PRs run through the same labels and states as issues, using the `gh pr` equivalents:

- **Read a PR**: `gh pr view <number> --comments` and `gh pr diff <number>` for the diff.
- **List external PRs for triage**: `gh api --paginate 'repos/{owner}/{repo}/pulls?state=open' --jq '.[] | select(.author_association | IN("OWNER","MEMBER","COLLABORATOR") | not) | {number, title, author: .user.login, author_association, labels: [.labels[].name]}'`.
- **Comment / label / close**: `gh pr comment`, `gh pr edit --add-label`/`--remove-label`, `gh pr close`.

GitHub shares one number space across issues and PRs, so a bare `#42` may be either: resolve with `gh pr view 42` and fall back to `gh issue view 42`.

## When a skill says "publish to the issue tracker"

Create a GitHub issue.

## When a skill says "fetch the relevant ticket"

Read it as in **Read an issue** above.

## Wayfinding operations

Used by `/wayfinder`. The **map** is a single issue with **child** issues as tickets.

- **Map**: a single issue labelled `wayfinder:map`, holding the Notes / Decisions-so-far / Fog body. `gh issue create --label wayfinder:map`.
- **Child ticket**: an issue linked to the map as a GitHub sub-issue (see **Make an issue a sub-issue of a parent**). Where sub-issues aren't enabled, add the child to a task list in the map body and put `Part of #<map>` at the top of the child body. Labels: `wayfinder:<type>` (`research`/`prototype`/`grilling`/`task`). Once claimed, the ticket is assigned to the driving dev.
- **Blocking**: GitHub's **native issue dependencies**, the canonical, UI-visible representation. Add an edge with `gh api --method POST repos/<owner>/<repo>/issues/<child>/dependencies/blocked_by -F issue_id=<blocker-db-id>`, where `<blocker-db-id>` is the blocker's numeric **database id** (`gh api repos/<owner>/<repo>/issues/<n> --jq .id`, _not_ the `#number` or `node_id`). GitHub reports `issue_dependencies_summary.blocked_by` (open blockers only, the live gate). Where dependencies aren't available, fall back to a `Blocked by: #<n>, #<n>` line at the top of the child body. A ticket is unblocked when every blocker is closed.
- **Frontier query**: list the map's open children (`gh issue list --state open`, scoped to the map's sub-issues / task list), drop any with an open blocker (`issue_dependencies_summary.blocked_by > 0`, or an open issue in the `Blocked by` line) or an assignee; first in map order wins.
- **Claim**: `gh issue edit <n> --add-assignee @me`, the session's first write.
- **Resolve**: `gh issue comment <n> --body "<answer>"`, then `gh issue close <n>`, then append a context pointer (gist + link) to the map's Decisions-so-far.

## Specs and tickets

This repo keeps two kinds of issue apart:

- **Spec**: labelled `spec`. A spec describes a whole body of work and is the parent of its tickets. Never implement a spec directly, and never give it `ready-for-agent`. If you get a request to implement a spec, refuse and list its unblocked tickets.
- **Ticket**: a vertical slice, labelled `ready-for-agent` or `ready-for-human`. Every ticket is a **GitHub sub-issue** of its spec. Its blocking edges are GitHub's native issue dependencies (see **Blocking** above).

When you publish a new spec (`/to-spec`):

1. Label it `spec`, not `ready-for-agent`.
2. Put it on the project board with `.claude/skills/implement-issue/set-status.sh <spec> Todo`.

The board's "Auto-add sub-issues" workflow then adds each ticket when you link it to the spec.

When you draft tickets (`/to-tickets`):

- **Size:** give each ticket a maximum of 6 acceptance criteria and one new user-facing feature. Split a larger ticket. The `implement-issue` skill stops at a ticket that is too big.
- **Link** each ticket to its spec as a sub-issue (see **Make an issue a sub-issue of a parent**).
- **Set the status** of each ticket after you link it: `.claude/skills/implement-issue/set-status.sh <ticket> Todo`. The board adds a linked ticket without a status.
- **`complex` label**: add it to a ticket that touches an area in the "`complex` triggers" list at the end of this file. The `implement-issue` skill recommends Opus for these tickets.
- **Human judgement**: move each acceptance criterion about feel or taste ("the animation feels right", "looks good") into its own ticket labelled `ready-for-human`. The agent ticket that prepares the material for the judgement blocks that ticket.

A ticket is **blocked** while any issue in its `blocked_by` dependencies is open (`gh api repos/<owner>/<repo>/issues/<n> --jq .issue_dependencies_summary.blocked_by`). A blocker with an open, unmerged PR still blocks.

In the workflow docs, a ticket with no open blockers is an **unblocked ticket**.

## Project board

The issues are on a GitHub Project that is linked to this repo. `docs/agents/board.json` holds its owner and number. To open it, run `gh project view <number> --owner <owner> --web`.

- **Status** values:
  - `Todo`: not started.
  - `In Progress`: claimed by an `implement-issue` session.
  - `In Review`: PR open, waiting for the human.
  - `Done`: merged or closed.
- **Set a status:** run `.claude/skills/implement-issue/set-status.sh <issue> "<Status>"`. The script adds the issue to the board first if necessary.
- **Views:**
  - `Next up`: unblocked, unassigned `ready-for-agent` tickets.
  - `Board`: status columns, without specs.
  - `By spec`: parent issue and sub-issue progress.
  - `Needs you`: `ready-for-human` and `needs-info`.

## `complex` triggers

This section belongs to the project. Add the `complex` label to a ticket that touches one of these areas:

- Gesture and animation code.
- Image placing and scaling.
