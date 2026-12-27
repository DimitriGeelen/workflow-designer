# Operator job for tools/runme-launcher.sh. DEFINITIONS ONLY. Written by tools/release-job.py (stable), T-1542.
# Step 1 (the version bump, a commit) is rehearsed in a clone; every later step either acts outside the repo or needs a
# result that does (dist/, the pool, live reviewers, the push), so they are step_outward.
JOB_TITLE="Stable release designer 0.56.0 (field evidence, calibrated kit, master fast-forward, GitHub Release)"
JOB_TASK="T-1950"
JOB_WHY="Stable Workflow Designer 0.56.0: be.2 (AEF field-tested: their T-5911, 18 maps 0 errors, W-XML-IO-TYPE-UNKNOWN correct, --coverage) plus T-1943 (io panel as object, fields, rules), T-1947, T-1948 (unedited io keeps its bytes), T-1949. Your decision of 2026-12-27 ('stable now, cut 0.56.0'): those four ship untested in the field (docs/releases/FIELD-EVIDENCE-0.56.0.md). Dogfood pass T-1951 reviewed green. AEF asked for this stable (their v1.8.16 refuses a pre-release pin). The job calibrates the kit with codex and GLM-5.3, tags, runs the browser tier on the pool, pushes, waits for OneDev, fast-forwards master and publishes the GitHub Release."

V="0.56.0"
PREV="0.56.0-be.2"
TAG="designer-v$V"
ART="dist/aef-workflow-designer-$V.html"
KIT="dist/aef-authoring-kit-$V"
NODEBIN="$HOME/.nvm/versions/node/v22.22.1/bin"
MIRROR="${T1552_MIRROR:-}"   # T-1927: empty = do_mirror asks tools/_t1552-mirror-lag.sh --copy at run time (T-1552)

preflight() {
    check "on bleeding-edge" '[ "$(git rev-parse --abbrev-ref HEAD)" = bleeding-edge ]'
    check "./VERSION is $PREV (the release before this one)" '[ "$(tr -d "[:space:]" < VERSION)" = "$PREV" ]'
    check "$V is newer than $PREV in semver order" '[ "$(python3 tools/designer_tags.py cmp "$V" "$PREV")" = 1 ]'
    check "the work tree holds no change to VERSION or src, and nothing is staged" 'git diff --quiet HEAD -- VERSION src/aef-workflow-designer.html && [ -z "$(git diff --cached --name-only)" ]'
    check "tag $TAG does not exist locally" '! git rev-parse -q --verify "refs/tags/$TAG" >/dev/null'
    check "tag $TAG does not exist on origin" '! git ls-remote --exit-code --tags origin "$TAG" >/dev/null 2>&1'
    check "no $V artifact or kit in dist/ yet" '[ ! -e "$ART" ] && [ ! -e "$KIT" ]'
    check "$V was dogfooded on our own maps with THIS designer and reviewed green; every corpus map is at Clean layout (T-1565)" 'python3 tools/_t1565-dogfood-gate.py check --version "$V"'
    check "field evidence for $V is committed (docs/releases/FIELD-EVIDENCE-$V.md: each fix with its field test, or your decision)" 'git ls-files --error-unmatch docs/releases/FIELD-EVIDENCE-$V.md >/dev/null && git diff --quiet HEAD -- docs/releases/FIELD-EVIDENCE-$V.md'
    check "release notes for $V are committed" 'git ls-files --error-unmatch docs/releases/RELEASE-NOTES-$V.md >/dev/null && git diff --quiet HEAD -- docs/releases/RELEASE-NOTES-$V.md'
    check "origin master is an ancestor of HEAD (master can fast-forward to this release)" 'git fetch -q origin master && git merge-base --is-ancestor origin/master HEAD'
    check "gh is logged in (for the GitHub Release)" 'gh auth status -h github.com >/dev/null 2>&1'
    check "opencode lists zai-coding-plan/glm-5.3 (calibration)" 'PATH="$HOME/.opencode/bin:$PATH" timeout 60 opencode models 2>/dev/null | grep -qx "zai-coding-plan/glm-5.3"'
}

REC=docs/authoring-kit/calibration-records/$V.yaml
OUT=.context/runme/243-release-designer-0.56.0
GH="DimitriGeelen/workflow-designer"
steps() {
    step "Bump VERSION and APP_VERSION to $V and commit" 'do_bump'
    step_outward "Calibrate the $V kit with codex (OpenAI): loop.sh --calibrate, record the result" 'do_calibrate codex openai "codex exec --skip-git-repo-check --sandbox workspace-write"'
    step_outward "Calibrate the $V kit with GLM-5.3 (Z.AI, opencode): loop.sh --calibrate, record the result" 'do_calibrate glm-5.3 zai "opencode run -m zai-coding-plan/glm-5.3"'
    step_outward "Release gate: the $V kit carries a PASS calibration of its exact bytes" 'python3 tools/kit-calibration-gate.py check --version "$V"'
    step_outward "Cut stable $V: scripts/release-designer.sh (calibrated kit; MANIFEST channel stable)" 'do_cut'
    step_outward "Commit $ART, $KIT, dist/MANIFEST.yaml and the calibration record" 'do_commit "$REC"'
    step_outward "Tag $TAG (annotated) on the release commit, locally only" 'do_tag'
    step_outward "Browser tier on the pool, split (about 7-12 min): stops here if red or no result, nothing pushed" 'do_browser'
    step_outward "Core tier (about 20 minutes, or cached), so the push finds it green" 'do_core'
    step_outward "Push bleeding-edge and $TAG to origin" 'do_push'
    step_outward "Wait for $TAG on the copy (GitHub while origin is OneDev, where the GitHub Release needs it; OneDev, which AEF reads, once origin is GitHub; up to 10 min for GitHub, 18 for OneDev)" 'do_mirror'
    step_outward "Fast-forward origin master to $TAG (a plain push: refused if it is not a fast-forward)" 'do_master'
    step_outward "GitHub Release $TAG: notes, the HTML, the kit tar.gz and SHA256SUMS; read back" 'do_gh_release'
}

do_bump() {
    printf '%s\n' "$V" > VERSION || return 1
    sed -i "s/^const APP_VERSION = '[^']*';/const APP_VERSION = '$V';/" src/aef-workflow-designer.html || return 1
    bash tools/_t808-version-parity.sh >/dev/null || { echo "APP_VERSION and VERSION disagree after the bump"; return 1; }
    git commit -q -m "$JOB_TASK: bump designer to $V (stable)" -- VERSION src/aef-workflow-designer.html || return 1
    echo "ok  VERSION and APP_VERSION are $V ($(git rev-parse --short HEAD))"
}

do_cut() {
    PATH="$NODEBIN:$PATH" scripts/release-designer.sh || { echo "release-designer.sh failed (see above); dist/ may need a look"; return 1; }
    { [ -f "$ART" ] && cmp -s src/aef-workflow-designer.html "$ART"; } || { echo "$ART missing or differs from src"; return 1; }
    (cd "$KIT" && sha256sum -c SHA256SUMS --quiet) || { echo "the kit does not verify against its SHA256SUMS"; return 1; }
    grep -q '^channel: "stable"' dist/MANIFEST.yaml || { echo "MANIFEST does not say channel stable"; return 1; }
    echo "ok  artifact == src, kit verifies, MANIFEST channel stable"
}

do_commit() {
    git add "$ART" "$KIT" dist/MANIFEST.yaml "$@" || return 1
    git commit -q -m "$JOB_TASK: release designer $V (stable)" -- "$ART" "$KIT" dist/MANIFEST.yaml "$@" || return 1
    echo "ok  release commit $(git rev-parse --short HEAD)"
}

do_tag() {
    local rel sha
    rel=$(git log -1 --format=%H -- "$ART")
    [ -n "$rel" ] || { echo "no commit carries $ART"; return 1; }
    sha=$(sha256sum "$ART" | awk '{print $1}')
    git tag -a "$TAG" "$rel" -m "designer $V (stable; sha256 $sha) + authoring kit" || return 1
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
# T-1927 (T-1924 GO): the copy is GitHub while origin is OneDev, and OneDev (the remote `onedev`, ring20's pull mirror,
# read by AEF's designer intake) once origin is GitHub; tools/_t1552-mirror-lag.sh --copy says which, at run time
# (a job runs nothing at load). T1552_MIRROR overrides the url (then the copy is called GitHub, or T1552_COPY_NAME).
do_mirror() {
    local want got="" i tries wait="${T1552_MIRROR_WAIT:-10}" url="$MIRROR" copy info
    if [ -n "$url" ]; then copy="${T1552_COPY_NAME:-GitHub}"
    else
        info=$(bash tools/_t1552-mirror-lag.sh --copy 2>&1) || { echo "cannot tell which copy to wait for: $info — the agent brings it to you"; return 1; }
        copy="${info%%$'	'*}"; url="${info#*$'	'}"
    fi
    # T-1942: OneDev is ring20's pull mirror, which pulls every 15 minutes, so wait one full cycle plus margin (18 min);
    # GitHub (fed by a push) keeps 10 min. An explicit T1552_MIRROR_TRIES wins.
    if [ -n "${T1552_MIRROR_TRIES:-}" ]; then tries="$T1552_MIRROR_TRIES"
    elif [ "$copy" = "GitHub" ]; then tries=60
    else tries=108; fi
    want=$(git rev-parse -q --verify "refs/tags/$TAG^{commit}") || { echo "no local tag $TAG to compare with"; return 1; }
    for i in $(seq 1 "$tries"); do
        got=$(git ls-remote "$url" "refs/tags/$TAG" "refs/tags/$TAG^{}" 2>/dev/null | tail -1 | cut -f1)
        [ "$got" = "$want" ] && { echo "ok  $TAG is on $copy at commit $want (after about $(( (i - 1) * wait )) s)"; return 0; }
        [ "$i" = "$tries" ] || sleep "$wait"
    done
    if [ "$copy" = "GitHub" ]; then
        if [ -n "$got" ]; then echo "$TAG on GitHub names commit $got, not $want (origin's): the mirror holds another commit under this tag"
        else echo "$TAG is not on GitHub after $(( tries * wait )) s: OneDev's mirror has not carried it"; fi
        echo "Nothing after this step ran. In OneDev (project workflow-designer) look at the 'Push to GitHub Mirror' run for $TAG and re-run it; never push GitHub directly (T-823) — the agent brings it to you"
    else
        if [ -n "$got" ]; then echo "$TAG on $copy names commit $got, not $want (origin's): the copy holds another commit under this tag"
        else echo "$TAG is not on $copy after $(( tries * wait )) s: ring20's pull mirror has not carried it"; fi
        echo "Nothing after this step ran. The tag is on origin (GitHub); ask ring20 (proxmox-ring20-management) to check the pull mirror on OneDev project 45 — AEF's designer intake reads OneDev; never push OneDev by hand — the agent brings it to you"
    fi
    return 1
}

do_calibrate() {
    local name="$1" vendor="$2" cmd="$3" kit wd res rc
    kit=$(mktemp -d "/tmp/rel-$V-kit-$name.XXXXXX") || return 1
    python3 tools/build-authoring-kit.py --version "$V" --out "$kit/kit" >/dev/null || { echo "kit build failed"; rm -rf "$kit"; return 1; }
    wd="$OUT/calibrate-$name"; res="$OUT/calibrate-$name.out"
    mkdir -p "$wd"
    ( export PATH="$NODEBIN:$HOME/.opencode/bin:$PATH" KIT_REVIEWER_CMD="$cmd"; bash "$kit/kit/loop.sh" --calibrate "$PWD/$wd" ) 2>&1 | tee "$res"
    python3 tools/kit-calibration-gate.py record --version "$V" --reviewer "$name" --vendor "$vendor" --result-file "$res"
    rc=$?
    rm -rf "$kit"
    grep -E 'CALIBRATION: (PASS|FAIL|COULD NOT MEASURE)' "$res" | tail -1
    [ "$rc" = 0 ] || { echo "$name did not PASS (recorded); nothing is released — the agent brings it to you"; return 1; }
}

do_master() {
    git push origin "$TAG^{commit}:refs/heads/master" || { echo "master did not fast-forward to $TAG (someone moved it?); nothing forced — the agent brings it to you"; return 1; }
    [ "$(git ls-remote origin refs/heads/master | cut -f1)" = "$(git rev-parse "$TAG^{commit}")" ] && echo "ok  origin master = $TAG"
}

do_gh_release() {
    local d sha
    d=$(mktemp -d) || return 1
    git show "$TAG:$ART" > "$d/aef-workflow-designer-$V.html" \
      && git archive --format=tar.gz --prefix="aef-authoring-kit-$V/" -o "$d/aef-authoring-kit-$V.tar.gz" "$TAG:$KIT" \
      && git show "$TAG:docs/releases/RELEASE-NOTES-$V.md" > "$d/NOTES.md" \
      && ( cd "$d" && sha256sum "aef-workflow-designer-$V.html" "aef-authoring-kit-$V.tar.gz" > SHA256SUMS ) \
      && gh release create "$TAG" -R "$GH" --verify-tag --title "Workflow Designer $V" --notes-file "$d/NOTES.md" \
           "$d/aef-workflow-designer-$V.html" "$d/aef-authoring-kit-$V.tar.gz" "$d/SHA256SUMS" \
      && sha=$(sha256sum "$d/aef-workflow-designer-$V.html" | cut -d" " -f1) \
      && mkdir "$d/back" && gh release download "$TAG" -R "$GH" -p "aef-workflow-designer-$V.html" -D "$d/back" \
      && [ "$(sha256sum "$d/back/aef-workflow-designer-$V.html" | cut -d" " -f1)" = "$sha" ] \
      && echo "ok  GitHub Release $TAG: 3 assets; the downloaded HTML hashes to $sha"
    local rc=$?; rm -rf "$d"; return $rc
}
