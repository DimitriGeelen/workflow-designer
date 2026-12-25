# Operator job for tools/runme-launcher.sh (T-1055). DEFINITIONS ONLY.
# T-1928 (T-1924 GO): make GitHub the designer repo's origin; OneDev becomes a copy (ring20's pull mirror, asked after).
JOB_TITLE="Switch origin to GitHub; OneDev becomes the copy (T-1928, your GO on T-1924)"
JOB_TASK="T-1928"
JOB_WHY="Your GO on T-1924. The pre-push secret scan is installed (T-1926) and the mirror check and release job follow
origin (T-1927). This job: (1) pushes the three tags GitHub lacks (designer-v0.13.0, designer-v0.14.0,
archive/master-before-designer-v0.54.0) so both sides are identical; (2) points origin at
https://github.com/DimitriGeelen/workflow-designer.git and keeps OneDev as remote 'onedev'; (3) removes
.onedev-buildspec.yml (OneDev's push-to-GitHub job) in a commit pushed to GitHub only; (4) reads both sides back.
Running it retires your standing rule 'never push to GitHub directly' (T-823): from here on every push goes to GitHub,
through the core gate and the secret scan. After it, the agent asks ring20 to make OneDev a pull mirror and delete its
github-push-token secret. Way back: git remote set-url origin <the onedev url>."
GH="https://github.com/DimitriGeelen/workflow-designer.git"
TAGS="designer-v0.13.0 designer-v0.14.0 archive/master-before-designer-v0.54.0"

preflight() {
    check "on bleeding-edge, nothing staged, .onedev-buildspec.yml unchanged" '[ "$(git rev-parse --abbrev-ref HEAD)" = bleeding-edge ] && [ -z "$(git diff --cached --name-only)" ] && git diff --quiet -- .onedev-buildspec.yml'
    check "origin is still OneDev (not switched yet)" 'case "$(git config --get remote.origin.url)" in *github.com*) false ;; *6611*) true ;; *) false ;; esac'
    check "no remote named onedev yet" '! git config --get remote.onedev.url >/dev/null'
    check "gh is logged in and git uses it for github.com" 'gh auth status -h github.com >/dev/null 2>&1 && git config --global --get-regexp "credential.https://github.com.helper" | grep -q "gh auth git-credential"'
    check "the pre-push secret scan is installed (T-1926)" 'bash tools/_t1926-install-hook.sh --check >/dev/null'
    check "HEAD is on origin (nothing unpushed before the switch)" '[ "$(git rev-parse HEAD)" = "$(git ls-remote origin refs/heads/bleeding-edge | cut -f1)" ]'
    check "master and bleeding-edge are the same commit on OneDev and GitHub" 'for b in master bleeding-edge; do [ "$(git ls-remote origin refs/heads/$b | cut -f1)" = "$(git ls-remote "$GH" refs/heads/$b | cut -f1)" ] || exit 1; done'
    check "the only tags GitHub lacks are the three this job pushes" '[ "$(comm -23 <(git ls-remote --tags --refs origin | cut -f2 | sort) <(git ls-remote --tags --refs "$GH" | cut -f2 | sort) | tr "\n" " ")" = "refs/tags/archive/master-before-designer-v0.54.0 refs/tags/designer-v0.13.0 refs/tags/designer-v0.14.0 " ]'
    check "the three tags exist locally" 'for t in $TAGS; do git rev-parse -q --verify "refs/tags/$t" >/dev/null || exit 1; done'
}

steps() {
    step_outward "Push the three tags GitHub lacks to GitHub" 'do_tags'
    step_outward "Point origin at GitHub (HTTPS); keep OneDev as remote onedev; fetch both" 'do_switch'
    step_outward "Remove .onedev-buildspec.yml (OneDev's push-to-GitHub job) and push that commit to GitHub (origin)" 'do_buildspec'
    step_outward "Read both sides back: branches and tags" 'do_verify'
}

do_tags() {
    local t args=""
    for t in $TAGS; do args="$args refs/tags/$t:refs/tags/$t"; done
    git push "$GH" $args || { echo "pushing the tags to GitHub failed — nothing else changed; the agent brings it to you"; return 1; }
    echo "ok  pushed $TAGS to GitHub"
}
do_switch() {
    local od
    od=$(git config --get remote.origin.url) || return 1
    git remote add onedev "$od" || return 1
    git remote set-url origin "$GH" || return 1
    git fetch -q origin && git fetch -q onedev || { echo "fetch failed after the switch (origin $GH, onedev $od) — the agent brings it to you"; return 1; }
    echo "ok  origin = $GH; onedev = $od"
}
do_buildspec() {
    git rm -q .onedev-buildspec.yml || return 1
    git commit -q -m "T-1928: remove OneDev's push-to-GitHub mirror job (origin is GitHub; OneDev becomes ring20's pull mirror)" -- .onedev-buildspec.yml || return 1
    git push origin bleeding-edge || { echo "the push to GitHub failed; the commit is local — the agent brings it to you"; return 1; }
    echo "ok  .onedev-buildspec.yml removed; pushed to GitHub"
}
do_verify() {
    local b
    for b in master bleeding-edge; do
        echo "  $b: local $(git rev-parse --short $b)  github $(git ls-remote origin refs/heads/$b | cut -c1-9)  onedev $(git ls-remote onedev refs/heads/$b | cut -c1-9)"
    done
    [ "$(git ls-remote origin refs/heads/bleeding-edge | cut -f1)" = "$(git rev-parse bleeding-edge)" ] || { echo "GitHub's bleeding-edge is not local HEAD"; return 1; }
    echo "  tags: github $(git ls-remote --tags --refs origin | wc -l)  onedev $(git ls-remote --tags --refs onedev | wc -l)"
    [ -z "$(comm -23 <(git ls-remote --tags --refs onedev | cut -f2 | sort) <(git ls-remote --tags --refs origin | cut -f2 | sort))" ] || { echo "GitHub lacks a tag OneDev has"; return 1; }
    echo "ok  GitHub is origin and holds everything OneDev holds; OneDev's bleeding-edge is one commit behind until ring20's pull mirror runs"
}
