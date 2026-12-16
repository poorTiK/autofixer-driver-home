---
name: implement-issue
description: Implement one GitHub ticket of this repo end to end, or address review on one of its PRs. Use when asked to implement, build or pick up an issue or ticket (`#N` or "next"), or to address review on a PR.
---

One session, one ticket, one PR. The human merges every PR. Read `GLOSSARY.md` (if it exists) before you write anything. Use its terms in code, commits and PR text.

Pick the entry point from the request:

- **"review <PR>"**, or "address review on PR #X": follow [REVIEW.md](REVIEW.md) instead of the steps below.
- **"#N"**: implement ticket N.
- **"next"**, or no number: implement the lowest-numbered open ticket labelled `ready-for-agent` that has no assignee and no open blockers.

`docs/agents/issue-tracker.md` gives the tracker commands, the labels and the spec/ticket rules.

## 1. Gate

Run `gh api repos/{owner}/{repo}/issues/<N> --jq '{title, state, labels: [.labels[].name], assignees: [.assignees[].login], blocked_by: .issue_dependencies_summary.blocked_by}'`. Then stop at the first gate that applies:

- **Spec** (`spec` label): list its unblocked sub-issues and stop.
- **Blocked** (`blocked_by` > 0): name each open blocker and the state of its PR, list the unblocked tickets, and stop. A blocker with an open, unmerged PR still blocks.
- **Human** (`ready-for-human` label): say that the ticket needs the human, and stop.
- **Too big**: the ticket has more than 6 acceptance criteria, or adds more than one new user-facing feature. Propose a split (titles and blocking links) and wait for the human's answer.
- **Model**: the ticket is labelled `complex` and this session does not run Opus. Recommend `/model opus` and wait until the human switches or says "continue".

This step is done when every gate passes, or when you stop and report the gate that applied.

## 2. Claim or resume

1. Read the ticket body and comments, the parts of its parent spec that the ticket refers to, and the ADRs in `docs/adr/` that touch the area.
2. If an `issue-<N>-*` branch exists on origin and the ticket has a progress comment, this is a **resume**. Check out that branch, read the progress comment, and continue from its "Next" line.
3. If not: run `git switch main && git pull`, create `issue-<N>-<slug>`, run `gh issue edit <N> --add-assignee @me`, and post the progress comment.
4. In both cases, move the ticket on the project board: `.claude/skills/implement-issue/set-status.sh <N> "In Progress"`.

The **progress comment** is one comment on the ticket. Edit it in place (`gh api -X PATCH repos/{owner}/{repo}/issues/comments/<id> -f body=...`). It starts with the marker `<!-- progress -->`:

```markdown
<!-- progress -->
**Branch:** `issue-<N>-<slug>`
**Done:** <acceptance criteria completed so far>
**Next:** <the very next step>
**Watch out:** <surprises, open questions>
```

## 3. Build

- Follow `.claude/rules/architecture.md` and read the entries of `.claude/rules/known-constraints.md` for the surface that you change.
- Use `/tdd` for every change to non-view logic: domain models, state, queries, parsing, validation, and calculations. Write the failing test first.
- View-only, config-only, and docs-only tickets skip `/tdd`. The PR body's "Tests" section must give the reason. A skip with no reason is not allowed.
- After each acceptance criterion: build, commit, push, and update the progress comment. If the session stops, the next session continues from there.
- **Domain or design questions** (behaviour, terms, anything that changes `GLOSSARY.md` or an ADR): ask the human and give a recommended answer. Record the answer as a ticket comment. Update `GLOSSARY.md` or the ADRs with the domain-modeling rules.
- **Implementation choices** (internal structure, naming inside a feature): decide yourself. List each one under "Decisions made by agent" in the PR body.

## 4. Definition of Done

Do every item, in sequence. An item is done only when its check is true.

1. **Acceptance criteria:** every criterion is met and ticked in the ticket body.
2. **Builds and tests:** run every command in the "Build" and "Test" sections of `.claude/rules/build-and-run.md`. Each one finishes with 0 errors and 0 failures. No file that the ticket changed has a new warning. If a section still says "Not decided yet" and the ticket adds code, replace that text with the commands first.
3. **Manual-test checklist:** obey "Limits for agents" in `.claude/rules/build-and-run.md`. If the ticket changes what is on screen, write a numbered checklist for the PR's "Manual test" section. Give each step its expected outcome. Tickets that change nothing on screen write "None".
4. **Docs:**
   - `GLOSSARY.md` has every new domain term.
   - Each decision that is hard to reverse, surprising, and the result of a real trade-off has an ADR.
   - `CLAUDE.md` and `.claude/rules/` are correct. Edit them only when you can name the sentence that the ticket makes false.
   - If the ticket changes what a user can see or do, the `README.md` and any user documentation in the repo agree with the change.
   - Any change from the spec is a comment on the spec issue.
5. **Review:**
   - Run `/mattpocock-skills:code-review` against `main`, and start its sub-agents with `model: "sonnet"`.
   - Fix every finding that is a real problem. Give the reason for each finding that you do not fix.
   - Do item 2 again.
6. **PR:**
   - Open it ready for review. Use `.github/pull_request_template.md`: `Closes #<N>`, Summary, Acceptance criteria (each with how you verified it), Tests, Manual test, Decisions made by agent.
   - Post the `/code-review` findings, and what you did about each one, as a PR comment.
   - Update the progress comment to "PR opened: <url>".
   - Run `.claude/skills/implement-issue/set-status.sh <N> "In Review"`.

Then stop. The human runs the manual test, reviews on GitHub, and merges.

## Usage economy

The human works within Claude usage limits:

- Do one ticket in each session, and keep the session on that ticket.
- Read only the parts of the spec that the ticket needs.
- Run review sub-agents on Sonnet.
