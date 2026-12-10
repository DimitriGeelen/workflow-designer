# Operator job for tools/runme-launcher.sh. DEFINITIONS ONLY.
# Resumes job 207 (designer 0.55.0-be.2) at its step 5. Steps and their functions are job 207's, copied unchanged
# (do_browser, do_core, do_push, do_mirror; written by tools/release-job.py be); only the preflight is new.
JOB_TITLE="Resume the 0.55.0-be.2 cut at the browser tier: pool browser, core, push, GitHub mirror (job 207 steps 5-8)"
JOB_TASK="T-1570"
JOB_WHY="Job 207 stopped at step 5 at 06:41: every pool shard refused 'the last chain link names no HEAD'. Cause (T-1580):
the pool gets the repo as a chain of bundles cut at release tags, and with the tail over its size target after the be.111
upgrade, the cutter picked designer-v0.55.0-be.2 itself, the tag step 4 had just put on HEAD, so the last link held no HEAD.
Fixed in tools/pool/submit.sh (a tag on HEAD is never a cut), with a core leg and teeth (3067b6fca, on top of the release commit).
Steps 1-4 of job 207 stand: VERSION 0.55.0-be.2, dist committed (bef40310a), tag designer-v0.55.0-be.2 local on it.
This job runs 207's steps 5-8 unchanged: the browser tier on the pool, the core tier, the push of bleeding-edge and the tag,
the wait for the tag on GitHub. Red or no result at any step: nothing after it runs; the agent brings it to you."
V="0.55.0-be.2"
PREV="0.55.0-be.1"
TAG="designer-v$V"
ART="dist/aef-workflow-designer-$V.html"
KIT="dist/aef-authoring-kit-$V"
NODEBIN="$HOME/.nvm/versions/node/v22.22.1/bin"
MIRROR="${T1552_MIRROR:-https://github.com/DimitriGeelen/workflow-designer.git}"   # where consumers download (T-1552)

bump() { git log -1 --format=%H --grep="bump designer to $V"; }

preflight() {
    check "on bleeding-edge" '[ "$(git rev-parse --abbrev-ref HEAD)" = bleeding-edge ]'
    check "./VERSION is $V (job 207 step 1 done)" '[ "$(tr -d "[:space:]" < VERSION)" = "$V" ]'
    check "tag $TAG exists locally on the commit that carries $ART (job 207 steps 3-4 done)" '[ "$(git rev-parse -q --verify "refs/tags/$TAG^{commit}")" = "$(git log -1 --format=%H -- "$ART")" ]'
    check "the artifact is the designer in src (same bytes)" 'cmp -s "$ART" src/aef-workflow-designer.html'
    check "HEAD descends from the tag, and src/ and dist/ are unchanged since it" 'git merge-base --is-ancestor "refs/tags/$TAG" HEAD && git diff --quiet "refs/tags/$TAG" HEAD -- src dist VERSION'
    check "the tag is not on origin yet" '[ -z "$(git ls-remote origin "refs/tags/$TAG")" ]'
    check "the work tree holds no change to VERSION, src or dist, and nothing is staged" 'git diff --quiet -- VERSION src dist && [ -z "$(git diff --cached --name-only)" ]'
    # T-1565's gate passed in job 207's preflight; step 1 then bumped APP_VERSION in src, so the record's sha256 now names
    # the designer just before the bump commit. These three checks say the same for the bumped designer:
    check "the designer before job 207's bump is the one the dogfood record names (sha256)" '[ "$(git show "$(bump)^:src/aef-workflow-designer.html" | sha256sum | cut -c1-64)" = "$(sed -n "s/^designer_sha256: *//p" "docs/reports/dogfood/$V.yaml")" ]'
    check "the bump changed only the APP_VERSION line in src" '[ "$(git diff "$(bump)^" HEAD -- src | grep -E "^[-+][^-+]" | grep -vc "^[-+]const APP_VERSION = ")" = 0 ]'
    check "the dogfood record's review is green (T-1565 gate, its sha check aside)" 'python3 tools/_t1565-dogfood-gate.py check --version "$V" --no-fixpoint | grep -vq "review " ; ! python3 tools/_t1565-dogfood-gate.py check --version "$V" --no-fixpoint | grep -E "^  - " | grep -v "dogfood this designer" | grep -q .'
    check "every corpus map is at Clean's positions under this designer (the gate's fixpoint run)" '[ "$(python3 tools/_t1556-corpus-positions.py --check $(ls examples/aef-processes/rendered/*.bpmn | xargs -n1 basename | sed "s/\\.bpmn$//") | grep -c "already at Clean.s positions")" = "$(ls examples/aef-processes/rendered/*.bpmn | wc -l)" ]'
}

steps() {
    step_outward "Browser tier on the pool, split (about 7-12 min): stops here if red or no result, nothing pushed" 'do_browser'
    step_outward "Core tier (about 20 minutes, or cached), so the push finds it green" 'do_core'
    step_outward "Push bleeding-edge and $TAG to origin (no GitHub Release for a be cut)" 'do_push'
    step_outward "Wait for $TAG on GitHub (OneDev's mirror, up to 10 min): consumers download from there" 'do_mirror'
}

do_browser() {
    PATH="$NODEBIN:$PATH" T1467_POOL_ONLY=1 bash tools/pool/tier-gate.sh browser || { echo "browser tier RED or no pool result; nothing pushed, the tag is local — the agent brings it to you"; return 1; }
    echo "ok  browser tier green on the pool (split)"
}
do_core() {
    PATH="$NODEBIN:$PATH" bash tools/_t1288-prepush-gate.sh || { echo "core tier RED; nothing pushed — the agent brings it to you"; return 1; }
    echo "ok  core tier green for this tree"
}
do_push() {
    git push origin bleeding-edge || { echo "push of bleeding-edge failed"; return 1; }
    git push origin "$TAG" || { echo "push of $TAG failed"; return 1; }
    echo "ok  pushed bleeding-edge and $TAG"
}

# T-1552: a release is not out until the tag is where consumers download. designer-v0.55.0-be.1 reached origin and
# never GitHub (the mirror ran for the branch, not for the tag), and nothing looked: Greenfield's download gave 404.
# Compared by the COMMIT the tag names: the mirror writes our annotated tags as lightweight tags on the same commit
# (designer-v0.54.0: tag object 4dd197624 on origin, commit 12fe5191d on GitHub), so the tag objects never match.
do_mirror() {
    local want got="" i tries="${T1552_MIRROR_TRIES:-60}" wait="${T1552_MIRROR_WAIT:-10}"
    want=$(git rev-parse -q --verify "refs/tags/$TAG^{commit}") || { echo "no local tag $TAG to compare with"; return 1; }
    for i in $(seq 1 "$tries"); do
        got=$(git ls-remote "$MIRROR" "refs/tags/$TAG" "refs/tags/$TAG^{}" 2>/dev/null | tail -1 | cut -f1)
        [ "$got" = "$want" ] && { echo "ok  $TAG is on GitHub at commit $want (after about $(( (i - 1) * wait )) s)"; return 0; }
        [ "$i" = "$tries" ] || sleep "$wait"
    done
    if [ -n "$got" ]; then echo "$TAG on GitHub names commit $got, not $want (origin's): the mirror holds another commit under this tag"
    else echo "$TAG is not on GitHub after $(( tries * wait )) s: OneDev's mirror has not carried it"; fi
    echo "Nothing after this step ran. In OneDev (project workflow-designer) look at the 'Push to GitHub Mirror' run for $TAG and re-run it; never push GitHub directly (T-823) — the agent brings it to you"
    return 1
}
