# Operator job for tools/runme-launcher.sh. DEFINITIONS ONLY. Written by tools/release-job.py (be), T-1542.
# Step 1 (the version bump, a commit) is rehearsed in a clone; every later step either acts outside the repo or needs a
# result that does (dist/, the pool, live reviewers, the push), so they are step_outward.
JOB_TITLE="Bleeding-edge cut designer 0.55.0-be.2 (tag only; kit uncalibrated by rule)"
JOB_TASK="T-1570"
JOB_WHY="The second bleeding-edge cut. Since 0.55.0-be.1 (release notes: docs/releases/RELEASE-NOTES-0.55.0.md):
- ids and names off the lane lines (T-1559, T-1566); flow ends touch a gateway's or an event's outline (T-1561);
- two flows no longer start from one point (T-1558); a flow no longer runs through its own step (T-1459);
- selecting a flow no longer moves other labels (T-1560); a map from another tool opens as the file drew it (T-1557, T-1460);
- Clean layout leaves the id under a stacked step its room (T-1556); exported pictures carry their fonts (T-1554);
- the designer command in the kit (T-1549, T-1550, T-1551).
Dogfooded on our own 24 maps first (T-1565): four re-cleaned, 96 shots, reviewed green by all three reviewers (round 7);
the release job's dogfood check passes on this designer. Known and filed: T-1564, T-1569, T-1572, T-1573, T-1574.
Pushed and green on core and browser, pool and here (e3176b0be). After the cut the agent tells AEF (their T-5601) and Greenfield."

V="0.55.0-be.2"
PREV="0.55.0-be.1"
TAG="designer-v$V"
ART="dist/aef-workflow-designer-$V.html"
KIT="dist/aef-authoring-kit-$V"
NODEBIN="$HOME/.nvm/versions/node/v22.22.1/bin"
MIRROR="${T1552_MIRROR:-https://github.com/DimitriGeelen/workflow-designer.git}"   # where consumers download (T-1552)

preflight() {
    check "on bleeding-edge" '[ "$(git rev-parse --abbrev-ref HEAD)" = bleeding-edge ]'
    check "./VERSION is $PREV (the release before this one)" '[ "$(tr -d "[:space:]" < VERSION)" = "$PREV" ]'
    check "$V is newer than $PREV in semver order" '[ "$(python3 tools/designer_tags.py cmp "$V" "$PREV")" = 1 ]'
    check "the work tree holds no change to VERSION or src, and nothing is staged" 'git diff --quiet HEAD -- VERSION src/aef-workflow-designer.html && [ -z "$(git diff --cached --name-only)" ]'
    check "tag $TAG does not exist locally" '! git rev-parse -q --verify "refs/tags/$TAG" >/dev/null'
    check "tag $TAG does not exist on origin" '! git ls-remote --exit-code --tags origin "$TAG" >/dev/null 2>&1'
    check "no $V artifact or kit in dist/ yet" '[ ! -e "$ART" ] && [ ! -e "$KIT" ]'
    check "$V was dogfooded on our own maps with THIS designer and reviewed green; every corpus map is at Clean layout (T-1565)" 'python3 tools/_t1565-dogfood-gate.py check --version "$V"'
}

steps() {
    step "Bump VERSION and APP_VERSION to $V and commit" 'do_bump'
    step_outward "Cut bleeding-edge $V: scripts/release-designer.sh (kit uncalibrated by rule; MANIFEST channel be)" 'do_cut'
    step_outward "Commit $ART, $KIT and dist/MANIFEST.yaml" 'do_commit'
    step_outward "Tag $TAG (annotated) on the release commit, locally only" 'do_tag'
    step_outward "Browser tier on the pool, split (about 7-12 min): stops here if red or no result, nothing pushed" 'do_browser'
    step_outward "Core tier (about 20 minutes, or cached), so the push finds it green" 'do_core'
    step_outward "Push bleeding-edge and $TAG to origin (no GitHub Release for a be cut)" 'do_push'
    step_outward "Wait for $TAG on GitHub (OneDev's mirror, up to 10 min): consumers download from there" 'do_mirror'
}

do_bump() {
    printf '%s\n' "$V" > VERSION || return 1
    sed -i "s/^const APP_VERSION = '[^']*';/const APP_VERSION = '$V';/" src/aef-workflow-designer.html || return 1
    bash tools/_t808-version-parity.sh >/dev/null || { echo "APP_VERSION and VERSION disagree after the bump"; return 1; }
    git commit -q -m "$JOB_TASK: bump designer to $V (be)" -- VERSION src/aef-workflow-designer.html || return 1
    echo "ok  VERSION and APP_VERSION are $V ($(git rev-parse --short HEAD))"
}

do_cut() {
    PATH="$NODEBIN:$PATH" scripts/release-designer.sh || { echo "release-designer.sh failed (see above); dist/ may need a look"; return 1; }
    { [ -f "$ART" ] && cmp -s src/aef-workflow-designer.html "$ART"; } || { echo "$ART missing or differs from src"; return 1; }
    (cd "$KIT" && sha256sum -c SHA256SUMS --quiet) || { echo "the kit does not verify against its SHA256SUMS"; return 1; }
    grep -q '^channel: "be"' dist/MANIFEST.yaml || { echo "MANIFEST does not say channel be"; return 1; }
    echo "ok  artifact == src, kit verifies, MANIFEST channel be"
}

do_commit() {
    git add "$ART" "$KIT" dist/MANIFEST.yaml "$@" || return 1
    git commit -q -m "$JOB_TASK: release designer $V (be)" -- "$ART" "$KIT" dist/MANIFEST.yaml "$@" || return 1
    echo "ok  release commit $(git rev-parse --short HEAD)"
}

do_tag() {
    local rel sha
    rel=$(git log -1 --format=%H -- "$ART")
    [ -n "$rel" ] || { echo "no commit carries $ART"; return 1; }
    sha=$(sha256sum "$ART" | awk '{print $1}')
    git tag -a "$TAG" "$rel" -m "designer $V (be; sha256 $sha) + authoring kit" || return 1
    echo "ok  tagged $TAG on $(git rev-parse --short "$rel") (local; pushed later)"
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
