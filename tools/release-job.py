#!/usr/bin/env python3
"""release-job.py — write the operator job for a designer release, on one of the two channels (T-1542, T-1539 GO).

  python3 tools/release-job.py be     --version 0.55.0-be.1 --task T-NNNN --why "…" [--name …] [--print]
  python3 tools/release-job.py stable --version 0.55.0      --task T-NNNN --why "…" [--name …] [--print]

It scaffolds the job with tools/runme-new.sh (or, with --print, writes the job to stdout and creates nothing) and fills
job.sh from the template below. The agent then dry-runs it (`bash runme.sh --dry-run <NNN>-<name>`), commits it and
hands the operator the one command. Nothing here runs a release.

be      a bleeding-edge cut designer-vX.Y.Z-be.N (T-1539): bump VERSION and APP_VERSION, cut (the kit ships
        UNCALIBRATED, operator's decision 2026-12-02; MANIFEST says channel "be", kit_calibrated false), commit, tag
        locally, browser tier on the pool, core tier, push bleeding-edge and the tag. No GitHub Release (AEF's rule:
        be-tags are tags only). The agent announces it to AEF and Greenfield afterwards (tag, sha256, bytes, "be cut").
stable  a stable designer-vX.Y.Z, only on field evidence (AEF's rule, msg 04217cda): preflight needs
        docs/releases/FIELD-EVIDENCE-<V>.md committed (each fix with its field test from another project, or the
        operator's decision written in it) and the release notes. Then: bump, calibrate the kit with codex and GLM-5.3,
        the calibration gate, cut, commit, tag, browser tier, core tier, push, master FAST-FORWARD to the tag (a plain
        push: refused if it is not a fast-forward), and the GitHub Release (HTML, kit tar.gz, SHA256SUMS; as job 191).

The previous version (PREV) is the current ./VERSION; the new one must be newer in semver order (tools/designer_tags.py).
"""
import argparse
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'tools'))
import designer_tags as dt  # noqa: E402

HEAD = '''# Operator job for tools/runme-launcher.sh. DEFINITIONS ONLY. Written by tools/release-job.py (@CHANNEL@), T-1542.
# Step 1 (the version bump, a commit) is rehearsed in a clone; every later step either acts outside the repo or needs a
# result that does (dist/, the pool, live reviewers, the push), so they are step_outward.
JOB_TITLE=@TITLE@
JOB_TASK="@TASK@"
JOB_WHY=@WHY@

V="@VERSION@"
PREV="@PREV@"
TAG="designer-v$V"
ART="dist/aef-workflow-designer-$V.html"
KIT="dist/aef-authoring-kit-$V"
NODEBIN="$HOME/.nvm/versions/node/v22.22.1/bin"
MIRROR="${T1552_MIRROR:-}"   # T-1927: empty = do_mirror asks tools/_t1552-mirror-lag.sh --copy at run time (T-1552)
'''

COMMON_PREFLIGHT = '''    check "on bleeding-edge" '[ "$(git rev-parse --abbrev-ref HEAD)" = bleeding-edge ]'
    check "./VERSION is $PREV (the release before this one)" '[ "$(tr -d "[:space:]" < VERSION)" = "$PREV" ]'
    check "$V is newer than $PREV in semver order" '[ "$(python3 tools/designer_tags.py cmp "$V" "$PREV")" = 1 ]'
    check "the work tree holds no change to VERSION or src, and nothing is staged" 'git diff --quiet HEAD -- VERSION src/aef-workflow-designer.html && [ -z "$(git diff --cached --name-only)" ]'
    check "tag $TAG does not exist locally" '! git rev-parse -q --verify "refs/tags/$TAG" >/dev/null'
    check "tag $TAG does not exist on origin" '! git ls-remote --exit-code --tags origin "$TAG" >/dev/null 2>&1'
    check "no $V artifact or kit in dist/ yet" '[ ! -e "$ART" ] && [ ! -e "$KIT" ]'
    check "$V was dogfooded on our own maps with THIS designer and reviewed green; every corpus map is at Clean layout (T-1565)" 'python3 tools/_t1565-dogfood-gate.py check --version "$V"'
'''

STABLE_PREFLIGHT = '''    check "field evidence for $V is committed (docs/releases/FIELD-EVIDENCE-$V.md: each fix with its field test, or your decision)" 'git ls-files --error-unmatch docs/releases/FIELD-EVIDENCE-$V.md >/dev/null && git diff --quiet HEAD -- docs/releases/FIELD-EVIDENCE-$V.md'
    check "release notes for $V are committed" 'git ls-files --error-unmatch docs/releases/RELEASE-NOTES-$V.md >/dev/null && git diff --quiet HEAD -- docs/releases/RELEASE-NOTES-$V.md'
    check "origin master is an ancestor of HEAD (master can fast-forward to this release)" 'git fetch -q origin master && git merge-base --is-ancestor origin/master HEAD'
    check "gh is logged in (for the GitHub Release)" 'gh auth status -h github.com >/dev/null 2>&1'
    check "opencode lists zai-coding-plan/glm-5.3 (calibration)" 'PATH="$HOME/.opencode/bin:$PATH" timeout 60 opencode models 2>/dev/null | grep -qx "zai-coding-plan/glm-5.3"'
'''

BE_STEPS = '''steps() {
    step "Bump VERSION and APP_VERSION to $V and commit" 'do_bump'
    step_outward "Cut bleeding-edge $V: scripts/release-designer.sh (kit uncalibrated by rule; MANIFEST channel be)" 'do_cut'
    step_outward "Commit $ART, $KIT and dist/MANIFEST.yaml" 'do_commit'
    step_outward "Tag $TAG (annotated) on the release commit, locally only" 'do_tag'
    step_outward "Browser tier on the pool, split (about 7-12 min): stops here if red or no result, nothing pushed" 'do_browser'
    step_outward "Core tier (about 20 minutes, or cached), so the push finds it green" 'do_core'
    step_outward "Push bleeding-edge and $TAG to origin (no GitHub Release for a be cut)" 'do_push'
    step_outward "Wait for $TAG on the copy (GitHub while origin is OneDev; OneDev, which AEF reads, once origin is GitHub; up to 10 min for GitHub, 18 for OneDev)" 'do_mirror'
}
'''

STABLE_STEPS = '''REC=docs/authoring-kit/calibration-records/$V.yaml
OUT=.context/runme/@JOBDIR@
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
'''

HELPERS = '''
do_bump() {
    printf '%s\\n' "$V" > VERSION || return 1
    sed -i "s/^const APP_VERSION = '[^']*';/const APP_VERSION = '$V';/" src/aef-workflow-designer.html || return 1
    bash tools/_t808-version-parity.sh >/dev/null || { echo "APP_VERSION and VERSION disagree after the bump"; return 1; }
    git commit -q -m "$JOB_TASK: bump designer to $V (@CHANNEL@)" -- VERSION src/aef-workflow-designer.html || return 1
    echo "ok  VERSION and APP_VERSION are $V ($(git rev-parse --short HEAD))"
}

do_cut() {
    PATH="$NODEBIN:$PATH" scripts/release-designer.sh || { echo "release-designer.sh failed (see above); dist/ may need a look"; return 1; }
    { [ -f "$ART" ] && cmp -s src/aef-workflow-designer.html "$ART"; } || { echo "$ART missing or differs from src"; return 1; }
    (cd "$KIT" && sha256sum -c SHA256SUMS --quiet) || { echo "the kit does not verify against its SHA256SUMS"; return 1; }
    grep -q '^channel: "@CHANNEL@"' dist/MANIFEST.yaml || { echo "MANIFEST does not say channel @CHANNEL@"; return 1; }
    echo "ok  artifact == src, kit verifies, MANIFEST channel @CHANNEL@"
}

do_commit() {
    git add "$ART" "$KIT" dist/MANIFEST.yaml "$@" || return 1
    git commit -q -m "$JOB_TASK: release designer $V (@CHANNEL@)" -- "$ART" "$KIT" dist/MANIFEST.yaml "$@" || return 1
    echo "ok  release commit $(git rev-parse --short HEAD)"
}

do_tag() {
    local rel sha
    rel=$(git log -1 --format=%H -- "$ART")
    [ -n "$rel" ] || { echo "no commit carries $ART"; return 1; }
    sha=$(sha256sum "$ART" | awk '{print $1}')
    git tag -a "$TAG" "$rel" -m "designer $V (@CHANNEL@; sha256 $sha) + authoring kit" || return 1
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
        copy="${info%%$'\t'*}"; url="${info#*$'\t'}"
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
'''

STABLE_HELPERS = '''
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
    git show "$TAG:$ART" > "$d/aef-workflow-designer-$V.html" \\
      && git archive --format=tar.gz --prefix="aef-authoring-kit-$V/" -o "$d/aef-authoring-kit-$V.tar.gz" "$TAG:$KIT" \\
      && git show "$TAG:docs/releases/RELEASE-NOTES-$V.md" > "$d/NOTES.md" \\
      && ( cd "$d" && sha256sum "aef-workflow-designer-$V.html" "aef-authoring-kit-$V.tar.gz" > SHA256SUMS ) \\
      && gh release create "$TAG" -R "$GH" --verify-tag --title "Workflow Designer $V" --notes-file "$d/NOTES.md" \\
           "$d/aef-workflow-designer-$V.html" "$d/aef-authoring-kit-$V.tar.gz" "$d/SHA256SUMS" \\
      && sha=$(sha256sum "$d/aef-workflow-designer-$V.html" | cut -d" " -f1) \\
      && mkdir "$d/back" && gh release download "$TAG" -R "$GH" -p "aef-workflow-designer-$V.html" -D "$d/back" \\
      && [ "$(sha256sum "$d/back/aef-workflow-designer-$V.html" | cut -d" " -f1)" = "$sha" ] \\
      && echo "ok  GitHub Release $TAG: 3 assets; the downloaded HTML hashes to $sha"
    local rc=$?; rm -rf "$d"; return $rc
}
'''


def q(s):
    """A bash double-quoted string."""
    return '"' + s.replace('\\', '\\\\').replace('"', '\\"').replace('$', '\\$').replace('`', '\\`') + '"'


def render(channel, version, prev, task, why, jobdir):
    title = ('Bleeding-edge cut designer %s (tag only; kit uncalibrated by rule)' % version if channel == 'be'
             else 'Stable release designer %s (field evidence, calibrated kit, master fast-forward, GitHub Release)' % version)
    out = HEAD + '\npreflight() {\n' + COMMON_PREFLIGHT + (STABLE_PREFLIGHT if channel == 'stable' else '') + '}\n\n'
    out += BE_STEPS if channel == 'be' else STABLE_STEPS
    out += HELPERS + (STABLE_HELPERS if channel == 'stable' else '')
    for k, v in (('@TITLE@', q(title)), ('@WHY@', q(why)), ('@TASK@', task), ('@VERSION@', version), ('@PREV@', prev),
                 ('@CHANNEL@', channel), ('@JOBDIR@', jobdir)):
        out = out.replace(k, v)
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n\n')[0])
    ap.add_argument('channel', choices=['be', 'stable'])
    ap.add_argument('--version', required=True)
    ap.add_argument('--task', required=True)
    ap.add_argument('--why', required=True, help='what this release brings and anything the operator should know')
    ap.add_argument('--name', help='job name (default release-designer-<version>)')
    ap.add_argument('--prev', help='the release before (default: ./VERSION)')
    ap.add_argument('--print', action='store_true', help='write the job to stdout; create nothing')
    a = ap.parse_args()

    if dt.parse(a.version) is None:
        sys.exit('--version %r is neither X.Y.Z nor X.Y.Z-be.N' % a.version)
    if (a.channel == 'be') != (not dt.is_stable(a.version)):
        sys.exit('channel %s does not match version %s (a be cut is X.Y.Z-be.N, a stable X.Y.Z)' % (a.channel, a.version))
    if not re.match(r'^T-\d+$', a.task):
        sys.exit('--task must be T-NNNN')
    prev = a.prev or open(os.path.join(ROOT, 'VERSION')).read().strip()
    if dt.parse(prev) is None or dt.key(a.version) <= dt.key(prev):
        sys.exit('%s is not newer than the release before, %s' % (a.version, prev))
    name = a.name or 'release-designer-%s' % a.version

    if a.print:
        sys.stdout.write(render(a.channel, a.version, prev, a.task, a.why, 'NNN-' + name))
        return 0
    r = subprocess.run(['bash', os.path.join(ROOT, 'tools', 'runme-new.sh'), name], capture_output=True, text=True, cwd=ROOT)
    path = r.stdout.strip().splitlines()[-1] if r.returncode == 0 and r.stdout.strip() else ''
    if not path.endswith('/job.sh'):
        sys.exit('runme-new.sh failed: %s' % (r.stdout + r.stderr).strip())
    jobdir = os.path.basename(os.path.dirname(path))
    with open(path, 'w', encoding='utf-8') as f:
        f.write(render(a.channel, a.version, prev, a.task, a.why, jobdir))
    print(path)
    print('next: bash runme.sh --dry-run %s' % jobdir)
    return 0


if __name__ == '__main__':
    sys.exit(main())
