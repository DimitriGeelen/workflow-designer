# Operator job for tools/runme-launcher.sh. DEFINITIONS ONLY: the launcher refuses a job that runs
# anything when loaded. Steps run from the project root, each after the operator's y/N.
# --dry-run rehearses every `step` in a clone of HEAD; a step that acts outside the repo (push, tag push, /etc,
# model calls, host services), or needs such a step's result, is `step_outward "<what>" '<cmd>'` instead.
# A verb only the operator may run (fw inception decide, …), which refuses in the agent's session, is
# `step_operator "<what>" '<cmd>'` (T-1324): listed as operator only, never rehearsed, run for real like any step.
# The operator's choice, 2026-12-05 ("1"): push the two refs OneDev's mirror did not carry straight to GitHub, once.
# A deliberate, one-time exception to "GitHub is never pushed directly" (T-823, D-701). Follows job 196 (retired).
JOB_TITLE="Bring GitHub up to date, once: tag designer-v0.55.0-be.1 and master at designer-v0.54.0 (your Tier 0 approval for master)"
JOB_TASK="T-1552"
JOB_WHY="GitHub is behind origin on two refs, because OneDev's mirror job did not carry them: (a) tag
designer-v0.55.0-be.1 is missing there (Greenfield's download gave 404), and (b) master is still at the old commit
9a9cb9c05, while origin's master is at designer-v0.54.0 since job 196 (your approval, 2026-12-04 23:28Z). You chose to
push both straight to GitHub this once. Steps: (1) the tag, a plain push that adds one ref, written as the mirror
writes tags (a lightweight tag on the release commit); (2) master is a forced update, so the Tier 0 guard refuses the
first try and records the request; (3) you approve it with 'fw tier0 approve' (human-only, this one ref update, valid
300 s); (4) the push again, at once: a force WITH LEASE on 9a9cb9c05, so it only replaces the commit we checked;
(5) both read back from GitHub; (6) the local master branch. Nothing is lost on master: its one own commit (LICENSE and
NOTICE) is byte-identical in designer-v0.54.0, checked below. Answer y at each step, and run step 4 right after step 3."

URL="https://github.com/DimitriGeelen/workflow-designer.git"
GH="DimitriGeelen/workflow-designer"
TAG="designer-v0.55.0-be.1"
TAGC="71d47ec8b5057bd7328577d6cf122ea891242422"   # the release commit designer-v0.55.0-be.1 names
OLD="9a9cb9c05175a1c287b5fab265ed4c44107c487b"    # GitHub's master now (T-1383's LICENSE commit)
NEW="12fe5191d3aabcaa61fa81ffd4cf15f000803052"    # designer-v0.54.0's commit, origin's master

# what GitHub holds for a ref: the commit (a tag's peeled entry when it has one)
gh_ref() { git ls-remote "$URL" "$1" "$1^{}" 2>/dev/null | tail -1 | cut -f1; }

t_push() {
    git push "$URL" "$TAGC:refs/tags/$TAG" || { echo "the tag push failed (see above); nothing else was tried"; return 1; }
    echo "ok  pushed $TAG (commit $TAGC) to GitHub"
}
m_push() { git push --force-with-lease="refs/heads/master:$OLD" "$URL" "$NEW:refs/heads/master"; }
# the first try: refused by the guard, which records the request the approval answers; anything else stops the job
m_request() {
    local out
    out=$(m_push 2>&1); local rc=$?
    printf '%s\n' "$out" | grep -E 'Push blocked|request has been recorded|tier0 approve|rejected|error' | head -6
    if [ $rc -eq 0 ]; then echo "the push went through without an approval (unexpected): GitHub's master moved; say n at the next two steps, the agent checks GitHub"; return 0; fi
    printf '%s' "$out" | grep -q 'A request has been recorded' || { echo "refused for another reason than the Tier 0 guard: stopping"; return 1; }
    echo "ok  request recorded: approve it in the next step"
}
readback() {
    local t m
    t=$(gh_ref "refs/tags/$TAG"); m=$(gh_ref refs/heads/master)
    echo "GitHub: $TAG -> ${t:-absent}; master -> ${m:-absent}"
    [ "$t" = "$TAGC" ] && [ "$m" = "$NEW" ] && echo "ok  GitHub holds both"
}

preflight() {
    check "on bleeding-edge" '[ "$(git rev-parse --abbrev-ref HEAD)" = bleeding-edge ]'
    check "gh is logged in and may push to $GH" 'gh auth status -h github.com >/dev/null 2>&1 && [ "$(gh api repos/$GH --jq .permissions.push 2>/dev/null)" = true ]'
    check "$TAG names $TAGC here and on origin" '[ "$(git rev-parse "$TAG^{commit}")" = "$TAGC" ] && [ "$(git ls-remote origin "refs/tags/$TAG^{}" | cut -f1)" = "$TAGC" ]'
    check "GitHub does not have $TAG yet" '[ -z "$(gh_ref "refs/tags/$TAG")" ]'
    check "origin master is $NEW (designer-v0.54.0)" '[ "$(git ls-remote origin refs/heads/master | cut -f1)" = "$NEW" ] && [ "$(git rev-parse "designer-v0.54.0^{commit}")" = "$NEW" ]'
    check "GitHub master is still $OLD" '[ "$(gh_ref refs/heads/master)" = "$OLD" ]'
    check "GitHub master holds exactly one commit not in designer-v0.54.0: $OLD" '[ "$(git rev-list "$NEW..$OLD")" = "$OLD" ]'
    check "that commit changes only LICENSE and NOTICE" '[ "$(git show --name-only --format= "$OLD" | sort | tr "\n" " ")" = "LICENSE NOTICE " ]'
    check "LICENSE and NOTICE are byte-identical in designer-v0.54.0 (nothing lost)" 'git diff --quiet "$OLD" "$NEW" -- LICENSE NOTICE'
}

steps() {
    step_outward "Push tag $TAG to GitHub (a plain push: adds one ref, nothing is replaced)" 't_push'
    step_outward "Ask for the approval: try the master push once (the Tier 0 guard refuses it and records the request)" 'm_request'
    step_operator "Approve that one ref update: fw tier0 approve (human-only; valid 300 s)" '.agentic-framework/bin/fw tier0 approve'
    step_outward "Push designer-v0.54.0's commit to GitHub's master, force WITH LEASE on $OLD (now approved)" 'm_push'
    step_outward "Read both back from GitHub: $TAG and master" 'readback'
    step "Local master branch to $NEW too (a local ref, nothing pushed)" 'git branch -f master "$NEW" && git rev-parse --short master'
}
