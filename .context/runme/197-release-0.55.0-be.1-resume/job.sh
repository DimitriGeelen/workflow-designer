# Operator job for tools/runme-launcher.sh. DEFINITIONS ONLY: the launcher refuses a job that runs
# anything when loaded. Steps run from the project root, each after the operator's y/N.
# --dry-run rehearses every `step` in a clone of HEAD; a step that acts outside the repo (push, tag push, /etc,
# model calls, host services), or needs such a step's result, is `step_outward "<what>" '<cmd>'` instead.
# A verb only the operator may run (fw inception decide, …), which refuses in the agent's session, is
# `step_operator "<what>" '<cmd>'` (T-1324): listed as operator only, never rehearsed, run for real like any step.
# Resumes job 194 (0.55.0-be.1), which stopped at its step 6 (core) on 2026-12-04 09:40Z.
JOB_TITLE="Finish the be cut 0.55.0-be.1: core tier, then push bleeding-edge and the tag (resumes job 194)"
JOB_TASK="T-1547"
JOB_WHY="Job 194 stopped at step 6 (core). Two core tests read the repo's VERSION as X.Y.Z and went red once it was
0.55.0-be.1: the host-contract notes test (it did not find the notes for a be VERSION) and my own release-channel test
(it took 'the next stable' from VERSION). Both are fixed in 2681b4156; nothing in the designer, the kit or the cut
changed. Steps 1-5 of job 194 stand: VERSION and APP_VERSION bumped, the cut (render gate passed), the release commit
71d47ec8b, the local tag designer-v0.55.0-be.1, and the browser tier green on the pool (4 shards, 183 legs). Nothing
was pushed. This job: (1) core tier for the tree with the fix (pool and here; about 20 min), (2) push bleeding-edge and
the tag. Answer y at both steps. Afterwards the agent announces the cut to AEF and Greenfield."

V="0.55.0-be.1"
TAG="designer-v$V"
REL="71d47ec8b"   # the release commit job 194 tagged
NODEBIN="$HOME/.nvm/versions/node/v22.22.1/bin"

do_core() {
    PATH="$NODEBIN:$PATH" bash tools/_t1288-prepush-gate.sh || { echo "core tier RED; nothing pushed — the agent brings it to you"; return 1; }
    echo "ok  core tier green for this tree"
}
do_push() {
    git push origin bleeding-edge || { echo "push of bleeding-edge failed"; return 1; }
    git push origin "$TAG" || { echo "push of $TAG failed"; return 1; }
    echo "ok  pushed bleeding-edge and $TAG"
}

preflight() {
    check "on bleeding-edge" '[ "$(git rev-parse --abbrev-ref HEAD)" = bleeding-edge ]'
    check "./VERSION is $V (job 194 bumped it)" '[ "$(tr -d "[:space:]" < VERSION)" = "$V" ]'
    check "tag $TAG exists locally, on the release commit $REL" '[ "$(git rev-parse --short=9 "$TAG^{commit}")" = "$REL" ]'
    check "tag $TAG is not on origin yet" '! git ls-remote --exit-code --tags origin "$TAG" >/dev/null 2>&1'
    check "HEAD descends from the release commit" 'git merge-base --is-ancestor "$REL" HEAD'
    check "nothing after the release commit touches src, the validator, dist or the kit sources" '[ -z "$(git diff --name-only "$REL" HEAD -- src tools/validate-workflow.py dist docs/authoring-kit tools/build-authoring-kit.py skills)" ]'
    check "the two fixed core tests pass" 'python3 tests/test_t1289_host_contract_notes.py >/dev/null 2>&1 && python3 tests/test_t1542_release_channels.py >/dev/null 2>&1'
}

steps() {
    step_outward "Core tier (pool and here, about 20 minutes, or cached), so the push finds it green" 'do_core'
    step_outward "Push bleeding-edge and $TAG to origin (no GitHub Release for a be cut)" 'do_push'
}
