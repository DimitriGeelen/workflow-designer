# Operator job for tools/runme-launcher.sh (T-1055). DEFINITIONS ONLY.
# Resumes job 235 (designer 0.56.0-be.1) at its step 5. Checks and step functions are job 233's (which resumed 232 the
# same way), with be.1's values; job 235 stopped at the browser tier, so this runs browser, core, push and mirror.
JOB_TITLE="Resume the 0.56.0-be.1 cut at the browser tier: browser (pool), core, push, GitHub mirror (after job 235)"
JOB_TASK="T-1922"
JOB_WHY="Job 235 stopped at its browser step (16:18Z): the pool ran 200 legs green and 1 could not run. _t1465-label-strip
could not attach to its Chrome on the pool worker (CDP ATTACH FAILED, no page target; the harness says the code under
test was never exercised). Nothing was pushed; the bump, the release commit and the tag are local and unchanged. This
job runs the browser tier on the pool again, then core, pushes bleeding-edge and the tag, and waits for the tag on
GitHub. If a tier is red or gives no result, nothing after it runs."
V="0.56.0-be.1"
PREV="0.55.0"
TAG="designer-v$V"
ART="dist/aef-workflow-designer-$V.html"
KIT="dist/aef-authoring-kit-$V"
NODEBIN="$HOME/.nvm/versions/node/v22.22.1/bin"
MIRROR="${T1552_MIRROR:-https://github.com/DimitriGeelen/workflow-designer.git}"   # where consumers download (T-1552)

bump() { git log -1 --format=%H --grep="bump designer to $V"; }

preflight() {
    check "on bleeding-edge" '[ "$(git rev-parse --abbrev-ref HEAD)" = bleeding-edge ]'
    check "./VERSION is $V (job 235 step 1 done)" '[ "$(tr -d "[:space:]" < VERSION)" = "$V" ]'
    check "tag $TAG exists locally on the commit that carries $ART (job 235 steps 3-4 done)" '[ "$(git rev-parse -q --verify "refs/tags/$TAG^{commit}")" = "$(git log -1 --format=%H -- "$ART")" ]'
    check "the artifact is the designer in src (same bytes)" 'cmp -s "$ART" src/aef-workflow-designer.html'
    check "HEAD descends from the tag, and src/ and dist/ are unchanged since it" 'git merge-base --is-ancestor "refs/tags/$TAG" HEAD && git diff --quiet "refs/tags/$TAG" HEAD -- src dist VERSION'
    check "the tag is not on origin yet" '[ -z "$(git ls-remote origin "refs/tags/$TAG")" ]'
    check "the work tree holds no change to VERSION, src or dist, and nothing is staged" 'git diff --quiet -- VERSION src dist && [ -z "$(git diff --cached --name-only)" ]'
    # T-1565's gate passed in job 235's preflight; step 1 then bumped APP_VERSION in src, so the record's sha256 now names
    # the designer just before the bump commit. These three checks say the same for the bumped designer:
    check "the designer before job 235's bump is the one the dogfood record names (sha256)" '[ "$(git show "$(bump)^:src/aef-workflow-designer.html" | sha256sum | cut -c1-64)" = "$(sed -n "s/^designer_sha256: *//p" "docs/reports/dogfood/$V.yaml")" ]'
    check "the bump changed only the APP_VERSION line in src" '[ "$(git diff "$(bump)^" HEAD -- src | grep -E "^[-+][^-+]" | grep -vc "^[-+]const APP_VERSION = ")" = 0 ]'
    check "the dogfood record's review is green (T-1565 gate, its sha check aside)" 'python3 tools/_t1565-dogfood-gate.py check --version "$V" --no-fixpoint | grep -vq "review " ; ! python3 tools/_t1565-dogfood-gate.py check --version "$V" --no-fixpoint | grep -E "^  - " | grep -v "dogfood this designer" | grep -q .'
    check "every corpus map is at Clean's positions under this designer (the gate's fixpoint run)" '[ "$(python3 tools/_t1556-corpus-positions.py --check $(ls examples/aef-processes/rendered/*.bpmn | xargs -n1 basename | sed "s/\\.bpmn$//") | grep -c "already at Clean.s positions")" = "$(ls examples/aef-processes/rendered/*.bpmn | wc -l)" ]'
}

steps() {
    step_outward "Browser tier on the pool, split (about 7-12 min, last runs 30+): stops here if red or no result, nothing pushed" 'do_browser'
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
