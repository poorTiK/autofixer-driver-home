#!/bin/bash
# Set an issue's Status on the project board in docs/agents/board.json.
# Usage: set-status.sh <issue-number> "Todo|In Progress|In Review|Done"
# The issue is added to the board first if it isn't on it yet.
set -euo pipefail

board="$(git rev-parse --show-toplevel)/docs/agents/board.json"
owner=$(jq -er .owner "$board")
number=$(jq -er .number "$board")
url=$(gh issue view "$1" --json url --jq .url)

gh project item-add "$number" --owner "$owner" --url "$url" >/dev/null
gh project item-edit "$number" --owner "$owner" --url "$url" --field Status --value "$2" >/dev/null
echo "#$1 → $2"
