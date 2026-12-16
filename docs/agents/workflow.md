# Development workflow

Work runs locally, with one agent session at a time. The human merges every PR.

```text
human    shape the idea (/grill-with-docs) ─► /to-spec (label: spec) ─► /to-tickets (sub-issues, blocking links, labels)
session  implement-issue #N | next
           gate (spec / blocked / human / too big / model) ─► claim or resume ─► /tdd (non-view logic) ─► build and test
           ─► Definition of Done (builds, tests with 0 failures, docs, /code-review, manual-test checklist) ─► PR "Closes #N"
human    run the manual test, review on GitHub ─► session: implement-issue review <PR> ─► human merges ─► the next tickets unblock
```

- **Start work:** in a new session, say "implement #N" or "implement next". The `implement-issue` skill (`.claude/skills/implement-issue/`) holds the steps and the Definition of Done.
- **Tests:** each change to non-view logic starts with a failing test (`/tdd`). The skill's Build step lists what counts and when a ticket can skip `/tdd`. The tests must finish with 0 failures each time Definition of Done item 2 runs. The commands are in `.claude/rules/build-and-run.md`.
- **After review:** say "address review on PR #X".
- **Labels:**
  - `spec`: a spec. Never implement it directly.
  - `ready-for-agent`: a ticket that an agent can take.
  - `ready-for-human`: a ticket that needs the human's judgement, for example how something looks or feels.
  - `complex`: use Opus for this ticket.
  - `docs/agents/issue-tracker.md` gives the rules for these labels.
- **Unblocked tickets:** tickets with all blockers merged.
- **Board:** `docs/agents/board.json` identifies it, and `docs/agents/issue-tracker.md` describes its views. The skill moves each ticket to In Progress and then to In Review. The board's "Item closed" workflow moves it to Done when the PR merges.
- **Progress:** each ticket has one progress comment that the agent keeps current. A session that stops at a usage limit can continue from it.
- **Usage limits:**
  - Use Sonnet by default and Opus for `complex` tickets.
  - Review sub-agents run on Sonnet.
  - Do one ticket in each session. Do not run sessions in parallel.
- **Guardrails:** `.claude/hooks/guard-git.py` blocks agent pushes to `main` and agent PR merges. It prevents mistakes. It is not a security boundary.

## Template

This section belongs to the project. This process comes from `Walde-Purdik/project-template` at commit `c7cc5a58d04b3a08174ed8e927dee0f293ed9046`. The README of that repo tells how to copy its updates into this project.
