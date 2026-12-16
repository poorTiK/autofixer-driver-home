# Address review on a PR

Use this for the "review <PR>" entry point of `implement-issue`.

1. **Load:**
   - Run `gh pr checkout <PR>`.
   - Find the ticket from the PR's `Closes #N` line and read it.
   - Read the review threads (`gh api repos/{owner}/{repo}/pulls/<PR>/comments`) and the review summaries (`gh pr view <PR> --json reviews`).
2. **Complete the Definition of Done:** if the PR has no `/code-review` findings comment, do Definition of Done items 5 and 6 in `SKILL.md` first.
3. **Address each thread:**
   - If the reviewer is right, fix the code.
   - If you do not agree, explain why in your reply.
   - If the comment raises a domain or design question, ask the human, as `SKILL.md` step 3 describes.
   - If the human reports a failed manual-test step, fix it and update the "Manual test" section.
4. **Check again:**
   - Do Definition of Done item 2.
   - Commit and push.
5. **Reply:** answer every thread with what changed and the commit that changed it (`gh api -X POST repos/{owner}/{repo}/pulls/<PR>/comments/<comment id>/replies -f body=...`).

This is done when every review thread has a reply, Definition of Done item 2 passes, and the branch is pushed. Then stop. The human reviews again and merges.
