# Operator job for tools/runme-launcher.sh (T-1055). DEFINITIONS ONLY.
# Resumes job 215 (designer 0.55.0-be.3) at its step 6. Checks and step functions are job 208's (which resumed 207 the
# same way), with be.3's values; job 215's browser tier passed on the release commit, so this runs core, push and mirror.
JOB_TITLE="Resume the 0.55.0-be.3 cut again at the core tier: core, push, GitHub mirror (after job 217)"
JOB_TASK="T-1605"
JOB_WHY="Job 217 stopped on the pool: its core workers have no PIL, so the new _t1604 leg failed there (green here); fixed by making the leg measure what needs no PIL everywhere. Before that, job 216 stopped at its core step at 19:34 on two reds, both in what the agent added: the new _t1604 leg discarded a
probe's output (T-527), and T-1604's shot-count verification line tripped the G-015 hygiene check (adopted into its
baseline on your choice: a cut release's folder does not grow). Both fixed in 3493c6d22; src and dist untouched; job 215's
browser tier stays green on the release commit. This job runs the core tier, pushes bleeding-edge and the tag, and waits
for the tag on GitHub. Red or no result: nothing after it runs."
V="0.55.0-be.3"
PREV="0.55.0-be.2"
TAG="designer-v$V"
ART="dist/aef-workflow-designer-$V.html"
KIT="dist/aef-authoring-kit-$V"
NODEBIN="$HOME/.nvm/versions/node/v22.22.1/bin"
MIRROR="${T1552_MIRROR:-https://github.com/DimitriGeelen/workflow-designer.git}"   # where consumers download (T-1552)

bump() { git log -1 --format=%H --grep="bump designer to $V"; }

preflight() {
    check "on bleeding-edge" '[ "$(git rev-parse --abbrev-ref HEAD)" = bleeding-edge ]'
    check "./VERSION is $V (job 215 step 1 done)" '[ "$(tr -d "[:space:]" < VERSION)" = "$V" ]'
    check "tag $TAG exists locally on the commit that carries $ART (job 215 steps 3-4 done)" '[ "$(git rev-parse -q --verify "refs/tags/$TAG^{commit}")" = "$(git log -1 --format=%H -- "$ART")" ]'
    check "the artifact is the designer in src (same bytes)" 'cmp -s "$ART" src/aef-workflow-designer.html'
    check "HEAD descends from the tag, and src/ and dist/ are unchanged since it" 'git merge-base --is-ancestor "refs/tags/$TAG" HEAD && git diff --quiet "refs/tags/$TAG" HEAD -- src dist VERSION'
    check "the tag is not on origin yet" '[ -z "$(git ls-remote origin "refs/tags/$TAG")" ]'
    check "the work tree holds no change to VERSION, src or dist, and nothing is staged" 'git diff --quiet -- VERSION src dist && [ -z "$(git diff --cached --name-only)" ]'
    # T-1565's gate passed in job 215's preflight; step 1 then bumped APP_VERSION in src, so the record's sha256 now names
    # the designer just before the bump commit. These three checks say the same for the bumped designer:
    check "the designer before job 215's bump is the one the dogfood record names (sha256)" '[ "$(git show "$(bump)^:src/aef-workflow-designer.html" | sha256sum | cut -c1-64)" = "$(sed -n "s/^designer_sha256: *//p" "docs/reports/dogfood/$V.yaml")" ]'
    check "the bump changed only the APP_VERSION line in src" '[ "$(git diff "$(bump)^" HEAD -- src | grep -E "^[-+][^-+]" | grep -vc "^[-+]const APP_VERSION = ")" = 0 ]'
    check "the dogfood record's review is green (T-1565 gate, its sha check aside)" 'python3 tools/_t1565-dogfood-gate.py check --version "$V" --no-fixpoint | grep -vq "review " ; ! python3 tools/_t1565-dogfood-gate.py check --version "$V" --no-fixpoint | grep -E "^  - " | grep -v "dogfood this designer" | grep -q .'
    check "every corpus map is at Clean's positions under this designer (the gate's fixpoint run)" '[ "$(python3 tools/_t1556-corpus-positions.py --check $(ls examples/aef-processes/rendered/*.bpmn | xargs -n1 basename | sed "s/\\.bpmn$//") | grep -c "already at Clean.s positions")" = "$(ls examples/aef-processes/rendered/*.bpmn | wc -l)" ]'
}

steps() {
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
