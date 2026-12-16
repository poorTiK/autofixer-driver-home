#!/usr/bin/env python3
"""PreToolUse hook: refuse `git push` to `main` and PR merges. The human merges every PR.

Run `guard-git.py --test` to check it.
"""
# ponytail: a token scan, not a shell parser. It does not see `bash -c "..."` or a
# script's contents. If that matters, protect `main` with a GitHub ruleset.
import json
import os
import re
import shlex
import subprocess
import sys

PROTECTED = "main"
PROTECTED_REFS = (PROTECTED, f"heads/{PROTECTED}", f"refs/heads/{PROTECTED}")
SEPARATORS = "();<>|&\n"
MERGE_API = re.compile(r"pulls/[^/]+/merge\b|mergePullRequest|enablePullRequestAutoMerge|mergeBranch")

NO_MERGE = "Blocked: agents do not merge PRs. The human merges."
NO_PUSH = f"Blocked: agents do not push to '{PROTECTED}'. Push a feature branch by name and open a pull request."


def segments(command):
    """Split a command line into one token list for each simple command."""
    lexer = shlex.shlex(command, posix=True, punctuation_chars=SEPARATORS)
    lexer.whitespace = " \t\r"
    lexer.whitespace_split = True
    lexer.commenters = ""
    try:
        tokens = list(lexer)
    except ValueError:  # unbalanced quotes, for example an apostrophe in a comment
        return [part.split() for part in re.split(f"[{re.escape(SEPARATORS)}]", command)]
    found = [[]]
    for token in tokens:
        if token and all(c in SEPARATORS for c in token):
            found.append([])
        else:
            found[-1].append(token)
    return found


def current_branch(cwd):
    try:
        return subprocess.run(
            ["git", "symbolic-ref", "--short", "-q", "HEAD"],
            cwd=cwd, capture_output=True, text=True, check=True,
        ).stdout.strip()
    except (subprocess.CalledProcessError, OSError):
        return None


def on_protected_branch(cwd):
    return current_branch(cwd) in (PROTECTED, None)  # unknown branch: refuse


def pushes_to_protected(args, cwd):
    """`args` are the tokens after `git push`."""
    if any(a in ("--all", "--branches", "--mirror") for a in args):
        return True
    positional = [
        a for i, a in enumerate(args)
        if not a.startswith("-") and args[i - 1:i] not in (["-o"], ["--push-option"])
    ]
    refspecs = positional[1:]  # the first one is the remote
    if not refspecs:
        return on_protected_branch(cwd)
    for spec in refspecs:
        dst = spec.lstrip("+").split(":")[-1]
        if dst in PROTECTED_REFS or dst == "" or "*" in dst:
            return True
        if dst in ("HEAD", "@") and on_protected_branch(cwd):
            return True
    return False


def refusal(command, cwd):
    for tokens in segments(command):
        if tokens[:1] == ["cd"] and len(tokens) > 1:
            cwd = os.path.join(cwd, os.path.expanduser(tokens[1]))
        for i, token in enumerate(tokens):
            name, rest = os.path.basename(token), tokens[i + 1:]
            if name == "gh":
                if any(rest[j:j + 2] == ["pr", "merge"] for j in range(len(rest))):
                    return NO_MERGE
                if "api" in rest and any(MERGE_API.search(t) for t in rest):
                    return NO_MERGE
            elif name == "git":
                where, j = cwd, 0
                while j < len(rest) and rest[j].startswith("-"):  # git's own options
                    if rest[j] == "-C" and j + 1 < len(rest):
                        where = os.path.join(where, os.path.expanduser(rest[j + 1]))
                    j += 2 if rest[j] in ("-C", "-c", "--git-dir", "--work-tree") else 1
                if rest[j:j + 1] == ["push"] and pushes_to_protected(rest[j + 1:], where):
                    return NO_PUSH
    return None


def self_test():
    global current_branch
    current_branch = {"/on-main": "main", "/on-feature": "issue-1-x"}.get
    cases = [
        # (refused, cwd, command)
        (True, "/on-feature", "git push origin main"),
        (True, "/on-feature", "git push -u origin +HEAD:main"),
        (True, "/on-feature", "git push origin HEAD:refs/heads/main 2>&1 | tail -3"),
        (True, "/on-feature", "git push origin :main"),
        (True, "/on-feature", "git push --all"),
        (True, "/on-feature", "git push origin 'refs/heads/*:refs/heads/*'"),
        (True, "/on-feature", "echo hi # don't\ngit push origin main"),
        (True, "/on-feature", "(cd /on-main && git push)"),
        (True, "/on-feature", "git -C /on-main push"),
        (True, "/on-feature", "cd \"$DIR\" && git push"),
        (True, "/on-main", "git push"),
        (True, "/on-main", "git push origin HEAD"),
        (True, "/on-main", "git push -o ci.skip origin"),
        (False, "/on-main", "git push origin issue-1-x"),
        (False, "/on-main", "git -C /on-feature push"),
        (False, "/on-feature", "git push"),
        (False, "/on-feature", "git push -u origin HEAD"),
        (False, "/on-feature", "git push -u origin issue-1-main"),
        (False, "/on-feature", "git commit -m 'git push origin main'"),
        (False, "/on-feature", "git pull origin main && git status"),
        (True, "/on-feature", "gh pr merge 5 --squash"),
        (True, "/on-feature", "cd x\nGH_TOKEN=y gh -R o/r pr merge 5"),
        (True, "/on-feature", "gh api -X PUT repos/o/r/pulls/5/merge"),
        (True, "/on-feature", "gh api graphql -f query='mutation{ mergePullRequest(input:{}) }'"),
        (False, "/on-feature", "gh pr view 5 --json mergeable"),
        (False, "/on-feature", "gh pr create --title 'gh pr merge is blocked'"),
    ]
    failed = [c for c in cases if bool(refusal(c[2], c[1])) != c[0]]
    for refused, cwd, command in failed:
        print(f"FAIL: expected {'refusal' if refused else 'pass'} in {cwd}: {command!r}")
    print(f"{len(cases) - len(failed)} of {len(cases)} cases pass")
    sys.exit(bool(failed))


def main():
    payload = json.load(sys.stdin)
    command = payload.get("tool_input", {}).get("command", "")
    message = refusal(command, payload.get("cwd") or os.getcwd())
    if message:
        print(message, file=sys.stderr)
        sys.exit(2)


if __name__ == "__main__":
    self_test() if sys.argv[1:] == ["--test"] else main()
