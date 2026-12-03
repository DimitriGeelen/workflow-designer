# Operator job for tools/runme-launcher.sh. DEFINITIONS ONLY. Written by tools/release-job.py (be), T-1542.
# Step 1 (the version bump, a commit) is rehearsed in a clone; every later step either acts outside the repo or needs a
# result that does (dist/, the pool, live reviewers, the push), so they are step_outward.
JOB_TITLE="Bleeding-edge cut designer 0.55.0-be.1 (tag only; kit uncalibrated by rule)"
JOB_TASK="T-1547"
JOB_WHY="The first bleeding-edge cut (T-1539 GO; you said 'ja, bereid 0.55.0-be.1 voor' on 2026-12-03). Five fixes since 0.54.0:
- a name under an event or a gateway can be clicked, dragged and opened (T-1544; Greenfield's owner could not change labels);
- Clean layout then undo gives the save from before (T-1534; Greenfield);
- phases with a gap up to 10 px move as one edge, and a phase row that cannot follow says so in the notice dock (T-1535; Greenfield);
- the notice dock no longer covers a scrolled map (T-1537);
- the authoring kit carries the designer skill as designer/SKILL.md (T-1520; AEF).
A be cut is a tag only: no GitHub Release, master does not move, and the kit ships UNCALIBRATED (your decision 2026-12-02; MANIFEST says channel be, kit_calibrated false). Notes: docs/releases/RELEASE-NOTES-0.55.0.md (drafted; they become the stable's). Step 1 bumps VERSION and APP_VERSION and commits; steps 2-4 cut, commit and tag locally; step 5 runs the browser tier on the pool (about 10-15 min) and stops with nothing pushed if red; step 6 runs core (about 20 min, or cached); step 7 pushes bleeding-edge and the tag. Answer y at every step. Afterwards the agent tells AEF (they follow every cut) and Greenfield."

V="0.55.0-be.1"
PREV="0.54.0"
TAG="designer-v$V"
ART="dist/aef-workflow-designer-$V.html"
KIT="dist/aef-authoring-kit-$V"
NODEBIN="$HOME/.nvm/versions/node/v22.22.1/bin"

preflight() {
    check "on bleeding-edge" '[ "$(git rev-parse --abbrev-ref HEAD)" = bleeding-edge ]'
    check "./VERSION is $PREV (the release before this one)" '[ "$(tr -d "[:space:]" < VERSION)" = "$PREV" ]'
    check "$V is newer than $PREV in semver order" '[ "$(python3 tools/designer_tags.py cmp "$V" "$PREV")" = 1 ]'
    check "the work tree holds no change to VERSION or src, and nothing is staged" 'git diff --quiet HEAD -- VERSION src/aef-workflow-designer.html && [ -z "$(git diff --cached --name-only)" ]'
    check "tag $TAG does not exist locally" '! git rev-parse -q --verify "refs/tags/$TAG" >/dev/null'
    check "tag $TAG does not exist on origin" '! git ls-remote --exit-code --tags origin "$TAG" >/dev/null 2>&1'
    check "no $V artifact or kit in dist/ yet" '[ ! -e "$ART" ] && [ ! -e "$KIT" ]'
}

steps() {
    step "Bump VERSION and APP_VERSION to $V and commit" 'do_bump'
    step_outward "Cut bleeding-edge $V: scripts/release-designer.sh (kit uncalibrated by rule; MANIFEST channel be)" 'do_cut'
    step_outward "Commit $ART, $KIT and dist/MANIFEST.yaml" 'do_commit'
    step_outward "Tag $TAG (annotated) on the release commit, locally only" 'do_tag'
    step_outward "Browser tier on the pool, split (about 7-12 min): stops here if red or no result, nothing pushed" 'do_browser'
    step_outward "Core tier (about 20 minutes, or cached), so the push finds it green" 'do_core'
    step_outward "Push bleeding-edge and $TAG to origin (no GitHub Release for a be cut)" 'do_push'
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
