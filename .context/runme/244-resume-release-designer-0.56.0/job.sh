# Operator job for tools/runme-launcher.sh (T-1055). DEFINITIONS ONLY.
# Resumes job 243 (stable designer 0.56.0) at its step 9. Step functions are job 243's, copied unchanged; checks as
# job 236 (which resumed 235 the same way), with the stable's values.
JOB_TITLE="Resume the stable 0.56.0 release at the core tier: core, push, OneDev, master fast-forward, GitHub Release (after job 243)"
JOB_TASK="T-1950"
JOB_WHY="Job 243 stopped at its core step (11:30Z): 191 legs green, 1 red, the G-015 hygiene leg, on a pinned file count
in T-1951's Verification (my line). Your option 1: adopted into the G-015 baseline (its own commit). Nothing was pushed;
the bump, both calibrations (PASS), the release commit 451b1f374, the tag and the green browser tier are local and
unchanged. Since the tag only tools/verification-hygiene-baseline.json changed (no src, dist or test change, so the
browser tier's green stands). This job runs core, pushes bleeding-edge and the tag, waits for OneDev, fast-forwards
master and publishes the GitHub Release. If a step fails, nothing after it runs."
V="0.56.0"
TAG="designer-v$V"
ART="dist/aef-workflow-designer-$V.html"
KIT="dist/aef-authoring-kit-$V"
NODEBIN="$HOME/.nvm/versions/node/v22.22.1/bin"
MIRROR="${T1552_MIRROR:-}"   # T-1927: empty = do_mirror asks tools/_t1552-mirror-lag.sh --copy at run time (T-1552)
GH="DimitriGeelen/workflow-designer"

bump() { git log -1 --format=%H --grep="bump designer to $V (stable)"; }

preflight() {
    check "on bleeding-edge" '[ "$(git rev-parse --abbrev-ref HEAD)" = bleeding-edge ]'
    check "./VERSION is $V (job 243 step 1 done)" '[ "$(tr -d "[:space:]" < VERSION)" = "$V" ]'
    check "tag $TAG exists locally on the commit that carries $ART (job 243 steps 6-7 done)" '[ "$(git rev-parse -q --verify "refs/tags/$TAG^{commit}")" = "$(git log -1 --format=%H -- "$ART")" ]'
    check "the artifact is the designer in src (same bytes)" 'cmp -s "$ART" src/aef-workflow-designer.html'
    check "the kit carries a PASS calibration of its exact bytes (job 243 steps 2-4)" 'python3 tools/kit-calibration-gate.py check --version "$V"'
    check "HEAD descends from the tag; since it only the G-015 baseline changed (no src, dist, tests, other tools)" 'git merge-base --is-ancestor "refs/tags/$TAG" HEAD && [ -z "$(git diff --name-only "refs/tags/$TAG" HEAD -- src dist VERSION tests tools | grep -vx tools/verification-hygiene-baseline.json)" ]'
    check "the tag is not on origin yet" '[ -z "$(git ls-remote origin "refs/tags/$TAG")" ]'
    check "origin master is an ancestor of the tag (master can fast-forward to it)" 'git fetch -q origin master && git merge-base --is-ancestor origin/master "refs/tags/$TAG"'
    check "gh is logged in (for the GitHub Release)" 'gh auth status -h github.com >/dev/null 2>&1'
    check "the work tree holds no change to VERSION, src or dist, and nothing is staged" 'git diff --quiet -- VERSION src dist && [ -z "$(git diff --cached --name-only)" ]'
    # T-1565's gate passed in job 243's preflight; step 1 then bumped APP_VERSION in src, so the record's sha256 names
    # the designer just before the bump commit. These two checks say the same for the bumped designer:
    check "the designer before job 243's bump is the one the dogfood record names (sha256)" '[ "$(git show "$(bump)^:src/aef-workflow-designer.html" | sha256sum | cut -c1-64)" = "$(sed -n "s/^designer_sha256: *//p" "docs/reports/dogfood/$V.yaml")" ]'
    check "the bump changed only the APP_VERSION line in src" '[ "$(git diff "$(bump)^" HEAD -- src | grep -E "^[-+][^-+]" | grep -vc "^[-+]const APP_VERSION = ")" = 0 ]'
    check "hygiene: no G-015 carrier outside the baseline (what stopped job 243)" 'python3 tools/verification-hygiene.py >/dev/null'
}

steps() {
    step_outward "Core tier (about 20 minutes, or cached), so the push finds it green" 'do_core'
    step_outward "Push bleeding-edge and $TAG to origin" 'do_push'
    step_outward "Wait for $TAG on OneDev (ring20's pull mirror, which AEF reads; up to 18 min)" 'do_mirror'
    step_outward "Fast-forward origin master to $TAG (a plain push: refused if it is not a fast-forward)" 'do_master'
    step_outward "GitHub Release $TAG: notes, the HTML, the kit tar.gz and SHA256SUMS; read back" 'do_gh_release'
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
