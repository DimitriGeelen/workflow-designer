# Operator job for tools/runme-launcher.sh (T-1055). DEFINITIONS ONLY.
# T-1928: resumes job 238 at its step 3 (the switch to GitHub as origin, your GO on T-1924).
JOB_TITLE="Resume the switch: remove OneDev's mirror job in a commit pushed to GitHub, read both sides back (after job 238)"
JOB_TASK="T-1928"
JOB_WHY="Job 238 did steps 1-2 (the three tags are on GitHub; origin is GitHub, OneDev is remote 'onedev') and stopped at
step 3: the commit guard (T-4528) refuses deleting a file another task last committed unless the message names that
task, and .onedev-buildspec.yml was last committed by T-016; job 238's message did not name it. Nothing was pushed.
This job commits the deletion with T-016 named, pushes it to GitHub (origin) through the core gate and the secret scan,
and reads both sides back. The deletion is already staged from job 238; the step works whether it is or not."
GH="https://github.com/DimitriGeelen/workflow-designer.git"

preflight() {
    check "on bleeding-edge" '[ "$(git rev-parse --abbrev-ref HEAD)" = bleeding-edge ]'
    check "origin is GitHub (job 238 step 2 done)" '[ "$(git config --get remote.origin.url)" = "$GH" ]'
    check "GitHub's bleeding-edge is local HEAD (nothing else to push but this commit)" '[ "$(git ls-remote origin refs/heads/bleeding-edge | cut -f1)" = "$(git rev-parse HEAD)" ]'
    check "nothing staged but the buildspec deletion" '[ -z "$(git diff --cached --name-only | grep -vx .onedev-buildspec.yml)" ]'
    check "the three tags are on GitHub (job 238 step 1 done)" 'for t in designer-v0.13.0 designer-v0.14.0 archive/master-before-designer-v0.54.0; do git ls-remote --exit-code origin "refs/tags/$t" >/dev/null || exit 1; done'
}

steps() {
    step_outward "Commit the removal of .onedev-buildspec.yml (T-016's mirror job) and push it to GitHub (origin)" 'do_buildspec'
    step_outward "Read both sides back: branches and tags" 'do_verify'
}

do_buildspec() {
    git rm -q -f --ignore-unmatch .onedev-buildspec.yml || return 1
    git commit -q -m "T-1928: remove OneDev's push-to-GitHub mirror job, made by T-016 (origin is GitHub; OneDev becomes ring20's pull mirror)" -- .onedev-buildspec.yml || return 1
    git push origin bleeding-edge || { echo "the push to GitHub failed; the commit is local — the agent brings it to you"; return 1; }
    echo "ok  .onedev-buildspec.yml removed; pushed to GitHub"
}
do_verify() {
    local b
    # here, not in preflight: the dry-run's throwaway clone has no remote onedev (job 238 added it in this repo only)
    case "$(git config --get remote.onedev.url)" in *6611*) ;; *) echo "remote onedev is not the OneDev copy"; return 1 ;; esac
    for b in master bleeding-edge; do
        echo "  $b: local $(git rev-parse --short $b)  github $(git ls-remote origin refs/heads/$b | cut -c1-9)  onedev $(git ls-remote onedev refs/heads/$b | cut -c1-9)"
    done
    [ "$(git ls-remote origin refs/heads/bleeding-edge | cut -f1)" = "$(git rev-parse bleeding-edge)" ] || { echo "GitHub's bleeding-edge is not local HEAD"; return 1; }
    echo "  tags: github $(git ls-remote --tags --refs origin | wc -l)  onedev $(git ls-remote --tags --refs onedev | wc -l)"
    [ -z "$(comm -23 <(git ls-remote --tags --refs onedev | cut -f2 | sort) <(git ls-remote --tags --refs origin | cut -f2 | sort))" ] || { echo "GitHub lacks a tag OneDev has"; return 1; }
    echo "ok  GitHub is origin and holds everything OneDev holds; OneDev's bleeding-edge is one commit behind until ring20's pull mirror runs"
}
