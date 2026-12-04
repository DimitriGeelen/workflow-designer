# Operator job for tools/runme-launcher.sh. DEFINITIONS ONLY: the launcher refuses a job that runs
# anything when loaded. Steps run from the project root, each after the operator's y/N.
# --dry-run rehearses every `step` in a clone of HEAD; a step that acts outside the repo (push, tag push, /etc,
# model calls, host services), or needs such a step's result, is `step_outward "<what>" '<cmd>'` instead.
# A verb only the operator may run (fw inception decide, …), which refuses in the agent's session, is
# `step_operator "<what>" '<cmd>'` (T-1324): listed as operator only, never rehearsed, run for real like any step.
# Supersedes job 193, which stopped at its push (2026-12-04 08:04Z): git's pre-push guard (T-3594) refuses a forced
# ref update without a Tier 0 approval, also when the operator runs the push. 193 had no approval step.
JOB_TITLE="Move master to designer-v0.54.0, with your Tier 0 approval (replaces job 193)"
JOB_TASK="T-1543"
JOB_WHY="Job 193 stopped at the push: moving master over its one own commit is a forced update, and git's pre-push
guard (T-3594) refuses it without a Tier 0 approval, whoever runs it. Nothing was pushed. This job: (1) asks for the
approval by trying the push once (it is refused, as it should be, and the request is recorded), (2) you approve it with
'fw tier0 approve' (human-only; it covers this one ref update, for 300 s), (3) the push again, at once, (4) reads origin
back, (5) waits for GitHub's mirror, (6) sets the local master branch. Same safety as 193: the preflight proves the only
commit dropped from master (9a9cb9c05, T-1383's LICENSE + NOTICE) is byte-identical in designer-v0.54.0, and the push
is a force WITH LEASE on 9a9cb9c05. Answer y at each step, and run step 3 right after step 2."

OLD="9a9cb9c05175a1c287b5fab265ed4c44107c487b"   # origin master now (T-1383's LICENSE commit)
NEW="12fe5191d3aabcaa61fa81ffd4cf15f000803052"   # designer-v0.54.0's commit
TAG="designer-v0.54.0"
GH="DimitriGeelen/workflow-designer"

m_push() { git push --force-with-lease="refs/heads/master:$OLD" origin "$NEW:refs/heads/master"; }
# the first try: refused by the guard, which records the request the approval answers; anything else stops the job
m_request() {
    local out
    out=$(m_push 2>&1); local rc=$?
    printf '%s\n' "$out" | grep -E 'Push blocked|request has been recorded|tier0 approve|rejected|error' | head -6
    if [ $rc -eq 0 ]; then echo "the push went through without an approval (unexpected): master moved; check origin"; return 0; fi
    printf '%s' "$out" | grep -q 'A request has been recorded' || { echo "refused for another reason than the Tier 0 guard: stopping"; return 1; }
    echo "ok  request recorded: approve it in the next step"
}
m_origin() { [ "$(git ls-remote origin refs/heads/master | cut -f1)" = "$NEW" ] && echo "origin master = $NEW"; }
# OneDev mirrors to GitHub; wait up to 10 minutes for GitHub's master to show the new commit
m_github() {
    local i s
    for i in $(seq 1 60); do
        s=$(gh api "repos/$GH/branches/master" --jq .commit.sha 2>/dev/null)
        [ "$s" = "$NEW" ] && { echo "GitHub master = $NEW (after ~$((i * 10)) s)"; return 0; }
        sleep 10
    done
    echo "GitHub master is still $s after 10 minutes: the mirror has not carried it (check OneDev's push mirror)"; return 1
}

preflight() {
    check "on bleeding-edge" '[ "$(git rev-parse --abbrev-ref HEAD)" = bleeding-edge ]'
    check "origin master is still $OLD (nothing pushed to it since)" '[ "$(git ls-remote origin refs/heads/master | cut -f1)" = "$OLD" ]'
    check "$TAG is $NEW" '[ "$(git rev-parse "$TAG^{commit}")" = "$NEW" ]'
    check "master holds exactly one commit not in $TAG: $OLD" '[ "$(git rev-list "$NEW..$OLD")" = "$OLD" ]'
    check "that commit changes only LICENSE and NOTICE" '[ "$(git show --name-only --format= "$OLD" | sort | tr "\n" " ")" = "LICENSE NOTICE " ]'
    check "LICENSE and NOTICE are byte-identical in $TAG (nothing lost)" 'git diff --quiet "$OLD" "$NEW" -- LICENSE NOTICE'
    check "gh is logged in (to watch GitHub)" 'gh auth status -h github.com >/dev/null 2>&1'
}

steps() {
    step_outward "Ask for the approval: try the push once (the Tier 0 guard refuses it and records the request)" 'm_request'
    step_operator "Approve that one ref update: fw tier0 approve (human-only; valid 300 s)" '.agentic-framework/bin/fw tier0 approve'
    step_outward "Push $TAG's commit to origin master again, force WITH LEASE on $OLD (now approved)" 'm_push'
    step_outward "Read origin master back: $NEW" 'm_origin'
    step_outward "Wait for GitHub's master to show $NEW (OneDev's mirror, up to 10 min)" 'm_github'
    step "Local master branch to $NEW too (a local ref, nothing pushed)" 'git branch -f master "$NEW" && git rev-parse --short master'
}
