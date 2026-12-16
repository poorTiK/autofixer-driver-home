# CLAUDE.md

This file gives guidance to Claude Code (claude.ai/code) for work in this repository.

## Project

The home screen of a driver app. It shows the car status, the service items that need attention, and an "AI Insights" drawer.

- **Users:** Car owners.
- **Platform and stack:** iOS and Android, with Expo, React Native and TypeScript. The data is local JSON. There is no backend.
- **Out of scope:** A backend, login, real LLM calls, and more than one screen.

## Rules

The detailed rules are in `.claude/rules/`. Claude Code loads them in every session. They have the same authority as this file. When you need a fact that a rule owns, read the rule. Do not guess.

| Rule | Covers |
| --- | --- |
| `.claude/rules/architecture.md` | The architectural contract: platform, structure, data, errors, testing. |
| `.claude/rules/build-and-run.md` | The build, test and run commands, the visual check, and the limits for agents. |
| `.claude/rules/known-constraints.md` | The constraints that cost a crash or a debug loop to find. Read the relevant entries before you work on the surface that they name. |
| `.claude/rules/no-overhead.md` | The core principle: each change is as small as the requirement allows. |
| `.claude/rules/comments.md` | When a code comment is justified. |
| `.claude/rules/writing-style.md` | **ASD-STE100 (Simplified Technical English)** for all prose: replies, plans, reviews, docs, commits. |

Keep each rule file to its own topic. Keep this file to project-level facts that no rule owns.

## Agent skills

### Workflow

Specs → tickets → one `implement-issue` session for each ticket → the human merges. See `docs/agents/workflow.md`.

### Issue tracker

Issues and specs are in the GitHub Issues of this repo and on its project board. Use the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

The five default triage labels (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`), plus `spec` and `complex`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one root `GLOSSARY.md` and `docs/adr/`. The skills create both when they are first necessary. See `docs/agents/domain.md`.
