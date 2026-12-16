#!/bin/bash
# Configure a new repo on GitHub: labels, project board, merge settings, ruleset.
# Usage: setup.sh [--plan]
# --plan prints the changes and makes none. Only differences are changed, so a second run changes nothing.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

TEMPLATE_REPO=Walde-Purdik/project-template
TEMPLATE_BOARD_OWNER=Walde-Purdik
TEMPLATE_BOARD_NUMBER=3
BOARD_FILE=docs/agents/board.json

plan=false
[[ ${1:-} == --plan ]] && plan=true
changes=0

stop() { echo "stop: $1" >&2; exit 1; }

change() { # change "<description>" <command...>
  echo "change: $1"
  changes=$((changes + 1))
  shift
  $plan || "$@" >/dev/null
}

# --- Checks -----------------------------------------------------------------

for tool in git gh jq python3; do
  command -v $tool >/dev/null || stop "$tool is not installed"
done
[[ $(gh project item-edit --help) == *--value* ]] || stop "this gh is too old: run 'brew upgrade gh'"
gh auth status >/dev/null 2>&1 || stop "gh is not logged in: run 'gh auth login'"

scopes=$(gh api -i user | tr -d '\r' | sed -n 's/^[Xx]-[Oo][Aa]uth-[Ss]copes: //p')
for scope in repo project read:org workflow; do
  [[ ", $scopes," == *", $scope,"* ]] || stop "the gh token has no '$scope' scope: run 'gh auth refresh -s $scope'"
done

info=$(gh repo view --json name,owner,viewerPermission,templateRepository)
owner=$(jq -r .owner.login <<<"$info")
repo=$(jq -r .name <<<"$info")
template=$(jq -r '.templateRepository | select(.) | "\(.owner.login)/\(.name)"' <<<"$info")
[[ $template == "$TEMPLATE_REPO" ]] || stop "$owner/$repo was not created from $TEMPLATE_REPO. Setup supports new repos only."
[[ $(jq -r .viewerPermission <<<"$info") == ADMIN ]] || stop "you are not an admin of $owner/$repo"
echo "repo: $owner/$repo"

# --- Labels -----------------------------------------------------------------

labels=$(gh label list --limit 200 --json name,color,description)

label() { # label <name> <color> <description>
  local now
  now=$(jq -r --arg n "$1" '.[] | select(.name == $n) | "\(.color | ascii_downcase) \(.description)"' <<<"$labels")
  [[ $now == "$2 $3" ]] || change "label '$1'" gh label create "$1" --color "$2" --description "$3" --force
}

label needs-triage    fbca04 "Maintainer needs to evaluate this issue"
label needs-info      d4c5f9 "Waiting on reporter for more information"
label ready-for-agent 0e8a16 "Fully specified, ready for an AFK agent"
label ready-for-human 1d76db "Requires human implementation"
label wontfix         ffffff "Will not be actioned"
label spec            5319e7 "A spec: parent of tickets, never implemented directly"
label complex         d93f0b "Touches an area in the complex triggers of docs/agents/issue-tracker.md: use Opus"

for name in bug documentation duplicate enhancement "good first issue" "help wanted" invalid question; do
  if jq -e --arg n "$name" 'any(.[]; .name == $n)' <<<"$labels" >/dev/null; then
    change "delete the default label '$name'" gh label delete "$name" --yes
  fi
done

# --- Project board ----------------------------------------------------------

linked=$(gh api graphql -F owner="$owner" -F repo="$repo" -f query='
  query($owner:String!,$repo:String!){ repository(owner:$owner,name:$repo){ projectsV2(first:20){ nodes{ number } } } }' \
  --jq '.data.repository.projectsV2.nodes[].number')
number=$(jq -r '.number // empty' $BOARD_FILE)
[[ -n $number ]] || number=$(head -1 <<<"$linked")

copy_board() {
  number=$(gh project copy $TEMPLATE_BOARD_NUMBER --source-owner $TEMPLATE_BOARD_OWNER \
    --target-owner "$owner" --title "$repo" --format json --jq .number)
}
write_board_file() { jq -n --arg o "$owner" --argjson n "$number" '{owner: $o, number: $n}' >$BOARD_FILE; }
link_board() { gh project link "$number" --owner "$owner" --repo "$repo"; }

[[ -n $number ]] || change "board '$repo', a copy of the board 'Project Template'" copy_board
[[ -n $number && $(jq -c . $BOARD_FILE) == "{\"owner\":\"$owner\",\"number\":$number}" ]] ||
  change "write the board identifiers to $BOARD_FILE" write_board_file
grep -qx "${number:-none}" <<<"$linked" || change "link the board to $owner/$repo" link_board

# --- Merge settings ---------------------------------------------------------

merge_goal="true false false true"
read_merge() {
  gh api "repos/$owner/$repo" \
    --jq '[.allow_squash_merge, .allow_merge_commit, .allow_rebase_merge, .delete_branch_on_merge] | join(" ")'
}
set_merge() {
  gh api -X PATCH "repos/$owner/$repo" -F allow_squash_merge=true -F allow_merge_commit=false \
    -F allow_rebase_merge=false -F delete_branch_on_merge=true
  # GitHub returns the old values for about 10 seconds after this write.
  for _ in {1..30}; do
    [[ $(read_merge) != "$merge_goal" ]] || return 0
    sleep 2
  done
  stop "GitHub accepted the merge settings but still returns the old values. Run this script again."
}

[[ $(read_merge) == "$merge_goal" ]] || change "squash merge only, delete branches after merge" set_merge

# --- Ruleset on main --------------------------------------------------------

if rulesets=$(gh api "repos/$owner/$repo/rulesets" --jq '.[].name' 2>&1); then
  grep -qx "Protect main" <<<"$rulesets" || change "ruleset 'Protect main': PR necessary, no force push, no deletion" \
    gh api -X POST "repos/$owner/$repo/rulesets" --input - <<'JSON'
{
  "name": "Protect main",
  "target": "branch",
  "enforcement": "active",
  "conditions": { "ref_name": { "include": ["~DEFAULT_BRANCH"], "exclude": [] } },
  "rules": [
    { "type": "deletion" },
    { "type": "non_fast_forward" },
    { "type": "pull_request", "parameters": {
        "required_approving_review_count": 0,
        "dismiss_stale_reviews_on_push": false,
        "require_code_owner_review": false,
        "require_last_push_approval": false,
        "required_review_thread_resolution": false } }
  ]
}
JSON
elif [[ $rulesets == *"Upgrade to GitHub"* ]]; then
  echo "skipped: the plan of $owner has no rulesets for a private repo. Only the guard hook protects main."
else
  stop "cannot read the rulesets: $rulesets"
fi

# --- Template commit --------------------------------------------------------

if grep -q '{{TEMPLATE_COMMIT}}' docs/agents/workflow.md; then
  # GitHub does not record the commit. The first commit of a new repo has the same tree as the template commit.
  tree=$(git rev-parse "$(git rev-list --max-parents=0 HEAD | tail -1)^{tree}")
  commit=$(gh api "repos/$TEMPLATE_REPO/commits?per_page=100" |
    jq -r --arg t "$tree" 'first(.[] | select(.commit.tree.sha == $t) | .sha) // empty')
  if [[ -n $commit ]]; then
    change "record the template commit ${commit:0:7} in docs/agents/workflow.md" \
      perl -pi -e "s/\\{\\{TEMPLATE_COMMIT\\}\\}/$commit/" docs/agents/workflow.md
  else
    echo "by hand: the template commit is unknown. Write it in docs/agents/workflow.md."
  fi
fi

# --- Board workflows: the API cannot enable them ----------------------------

if [[ -n $number ]]; then
  enabled=$(gh api graphql -F owner="$owner" -F number="$number" -f query='
    query($owner:String!,$number:Int!){ repositoryOwner(login:$owner){ ... on ProjectV2Owner{
      projectV2(number:$number){ workflows(first:50){ nodes{ name enabled } } } } } }' \
    --jq '.data.repositoryOwner.projectV2.workflows.nodes[] | select(.enabled) | .name')
  for workflow in "Auto-add sub-issues to project" "Item closed"; do
    grep -qx "$workflow" <<<"$enabled" ||
      echo "by hand: enable the workflow '$workflow' in the board: ... > Workflows"
  done
fi

if $plan; then echo "$changes planned change(s). Nothing was changed."; else echo "$changes change(s)"; fi
