# Operator job for tools/runme-launcher.sh (T-1055). DEFINITIONS ONLY.
# Resumes job 249 (bleeding-edge 0.57.0-be.1) at its step 7. Step functions are job 249's, copied unchanged.
JOB_TITLE="Resume the 0.57.0-be.1 cut at the push: push gate, push bleeding-edge and the tag, wait for OneDev (after job 249)"
JOB_TASK="T-1968"
JOB_WHY="Job 249 stopped at its push step (20:56Z): the push gate's Why-you leg was red on T-1971, an inception I filed
without a '**Why you:**' line (my miss). Fixed in a9b1064ac (Why-you line, IW questions, research artifact). Nothing was
pushed. The bump, the release commit d317f9ec6, the local tag and the green browser and core tiers are unchanged; since
the tag only task, handover and report files changed (no src, dist, VERSION, tests or tools). This job re-checks the push
gate, pushes bleeding-edge and the tag, and waits for the tag on OneDev, which AEF reads. If a step fails, nothing after
it runs."
V="0.57.0-be.1"
TAG="designer-v$V"
ART="dist/aef-workflow-designer-$V.html"
NODEBIN="$HOME/.nvm/versions/node/v22.22.1/bin"
MIRROR="${T1552_MIRROR:-}"

preflight() {
    check "on bleeding-edge" '[ "$(git rev-parse --abbrev-ref HEAD)" = bleeding-edge ]'
    check "./VERSION is $V (job 249 step 1 done)" '[ "$(tr -d "[:space:]" < VERSION)" = "$V" ]'
    check "tag $TAG exists locally on the commit that carries $ART (job 249 steps 3-4 done)" '[ "$(git rev-parse -q --verify "refs/tags/$TAG^{commit}")" = "$(git log -1 --format=%H -- "$ART")" ]'
    check "the artifact is the designer in src (same bytes)" 'cmp -s "$ART" src/aef-workflow-designer.html'
    check "HEAD descends from the tag; since it no src, dist, VERSION, tests or tools change" 'git merge-base --is-ancestor "refs/tags/$TAG" HEAD && [ -z "$(git diff --name-only "refs/tags/$TAG" HEAD -- src dist VERSION tests tools)" ]'
    check "the tag is not on origin yet" '[ -z "$(git ls-remote origin "refs/tags/$TAG")" ]'
    check "the work tree holds no change to VERSION, src or dist, and nothing is staged" 'git diff --quiet -- VERSION src dist && [ -z "$(git diff --cached --name-only)" ]'
    check "the Why-you leg that stopped job 249 is green" 'python3 tools/_t1066-why-you-check.py >/dev/null'
}

steps() {
    step_outward "Push gate (core cached green; the 8 outside-key legs, about 15 s)" 'do_core'
    step_outward "Push bleeding-edge and $TAG to origin (no GitHub Release for a be cut)" 'do_push'
    step_outward "Wait for $TAG on the copy (OneDev, which AEF reads; up to 18 min)" 'do_mirror'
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
