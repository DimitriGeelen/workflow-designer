# Operator job for tools/runme-launcher.sh. DEFINITIONS ONLY.
JOB_TITLE="Fast-forward master to bleeding-edge on origin (and so GitHub), no merge commit"
JOB_TASK="T-1582"
JOB_WHY="Your request, 2026-12-10: 'I suggest you make a fast-forward tomorrow', after GitHub looked far behind.
GitHub's default branch is master, which has moved only with stable releases (two channels, T-1539) and was at 0.54.0.
This makes master equal bleeding-edge, as pushed: a true fast-forward (master is an ancestor; no history is rewritten).
The checks refuse unless the 0.55.0-be.2 tag is already on origin (job 208 done) and the fast-forward is possible.
Note: from here, master shows bleeding-edge work until the next stable release moves it again."
MIRROR="${T1552_MIRROR:-https://github.com/DimitriGeelen/workflow-designer.git}"

preflight() {
    check "origin reachable and fetched" 'git fetch -q origin'
    check "designer-v0.55.0-be.2 is on origin (the be.2 cut landed, job 208)" '[ -n "$(git ls-remote origin refs/tags/designer-v0.55.0-be.2)" ]'
    check "origin/master is an ancestor of origin/bleeding-edge (a true fast-forward)" 'git merge-base --is-ancestor origin/master origin/bleeding-edge'
    check "origin/master is behind (there is something to move)" '[ "$(git rev-parse origin/master)" != "$(git rev-parse origin/bleeding-edge)" ]'
}

steps() {
    step_outward "Push origin/bleeding-edge to master on origin (fast-forward only; refused by git if not)" 'do_ff'
    step_outward "Wait for GitHub's master to name the same commit (OneDev's mirror, up to 10 min)" 'do_mirror'
}

do_ff() {
    local to; to=$(git rev-parse origin/bleeding-edge)
    git push origin "$to:refs/heads/master" || { echo "push refused (not a fast-forward, or the hook): nothing changed"; return 1; }
    git fetch -q origin
    [ "$(git rev-parse origin/master)" = "$to" ] || { echo "origin/master is not $to after the push"; return 1; }
    echo "ok  master on origin is now $(git rev-parse --short "$to")"
}

do_mirror() {
    local want got="" i
    want=$(git rev-parse origin/master)
    for i in $(seq 1 60); do
        got=$(git ls-remote "$MIRROR" refs/heads/master 2>/dev/null | cut -f1)
        [ "$got" = "$want" ] && { echo "ok  GitHub's master is $want (after about $(( (i - 1) * 10 )) s)"; return 0; }
        [ "$i" = 60 ] || sleep 10
    done
    echo "GitHub's master is ${got:-unknown}, not $want, after 10 min: check OneDev's 'Push to GitHub Mirror' run (never push GitHub directly)"
    return 1
}
