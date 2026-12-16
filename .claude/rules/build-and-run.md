# Build and run

The `implement-issue` skill runs every command in the "Build" and "Test" sections before it opens a PR. Give each command in a code block, ready to run from the repo root.

A section that says "Not decided yet" has no command. The ticket that adds the first code replaces that text with the commands.

## Build

{{BUILD_COMMANDS}}

## Test

{{TEST_COMMANDS}}

## Limits for agents

- The agent builds and tests. The human looks at the result.
- A green build does not prove that a change on the screen is correct. Give the human a numbered manual test, and give each step its expected outcome.
- List here each command that an agent must not run.
