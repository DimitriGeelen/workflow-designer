# Operator job for tools/runme-launcher.sh. DEFINITIONS ONLY: the launcher refuses a job that runs
# anything when loaded. Steps run from the project root, each after the operator's y/N.
# --dry-run rehearses every `step` in a clone of HEAD; a step that acts outside the repo (push, tag push, /etc,
# model calls, host services), or needs such a step's result, is `step_outward "<what>" '<cmd>'` instead.
# A verb only the operator may run (fw inception decide, …), which refuses in the agent's session, is
# `step_operator "<what>" '<cmd>'` (T-1324): listed as operator only, never rehearsed, run for real like any step.
JOB_TITLE="Move master to designer-v0.54.0, the first stable (one-time force with lease; nothing lost)"
JOB_TASK="T-1543"
JOB_WHY="You chose option 1 (2026-11-29, T-1539 GO): master to designer-v0.54.0 once, then fast-forward only.
master cannot fast-forward: it holds ONE commit of its own, 9a9cb9c05 (T-1383: LICENSE + NOTICE, made on master
2026-11-04). The preflight proves that commit changes only LICENSE and NOTICE and that both are byte-identical in
designer-v0.54.0, so nothing is lost. The push is a FORCE with lease: it refuses if origin's master is no longer
9a9cb9c05. OneDev mirrors master to GitHub; the last step waits for GitHub to show it. Tags are not touched."

OLD="9a9cb9c05175a1c287b5fab265ed4c44107c487b"   # origin master now (T-1383's LICENSE commit)
NEW="12fe5191d3aabcaa61fa81ffd4cf15f000803052"   # designer-v0.54.0's commit
TAG="designer-v0.54.0"
GH="DimitriGeelen/workflow-designer"

m_push() { git push --force-with-lease="refs/heads/master:$OLD" origin "$NEW:refs/heads/master"; }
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
    step_outward "Push $TAG's commit to origin master, force WITH LEASE on $OLD (the core gate runs as on every push)" 'm_push'
    step_outward "Read origin master back: $NEW" 'm_origin'
    step_outward "Wait for GitHub's master to show $NEW (OneDev's mirror, up to 10 min)" 'm_github'
    step "Local master branch to $NEW too (a local ref, nothing pushed)" 'git branch -f master "$NEW" && git rev-parse --short master'
}
