#!/bin/bash
# _t1552-mirror-lag.sh — does GitHub hold what origin holds? (832 T-1552)
#
# Releases are pushed to origin (OneDev), whose mirror job carries them to GitHub, and consumers download from GitHub
# (Greenfield pins from raw.githubusercontent.com; a stable's GitHub Release needs its tag there). On 2026-12-04 tag
# designer-v0.55.0-be.1 was on origin and never reached GitHub (it arrived on origin in one push with its branch;
# the mirror ran for the branch only), and nothing in 832 looked: Greenfield's download gave 404 (msg 359611a7).
# The same day the mirror did not carry master's forced update (T-1543). This compares the two, ref by ref.
#
# Compared: every designer tag (refs/tags/designer-v*), bleeding-edge and master.
#   exit 0  MIRROR: CURRENT      GitHub has every one of them at origin's commit
#   exit 1  MIRROR: BEHIND       names each ref GitHub lacks or holds at another commit
#   exit 2  NOT CHECKED: <why>   origin or GitHub could not be read, or origin listed nothing (never read as a pass)
# A branch pushed seconds ago can read BEHIND until the mirror job has run; a tag or a branch still BEHIND at the next
# session is a mirror run that failed (OneDev, 'Push to GitHub Mirror'). GitHub is never pushed directly (T-823).
# T1552_ORIGIN / T1552_MIRROR override the two remotes (tests).
set -u
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$HERE/.." || { echo "NOT CHECKED: cannot enter the repository"; exit 2; }
ORIGIN="${T1552_ORIGIN:-origin}"
MIRROR="${T1552_MIRROR:-https://github.com/DimitriGeelen/workflow-designer.git}"
REFS=('refs/tags/designer-v*' refs/heads/bleeding-edge refs/heads/master)

# "<commit> <ref>" per ref; fails when the remote cannot be read. A tag is compared by the COMMIT it names (its peeled
# "^{}" entry when it is an annotated tag): origin holds annotated tags, and the mirror writes each as a lightweight
# tag on the same commit (measured 2026-12-04: designer-v0.54.0 is tag object 4dd197624 on origin and commit
# 12fe5191d on GitHub), so the tag objects differ for every release while the released commit is the same.
list() {
    local out
    out=$(GIT_TERMINAL_PROMPT=0 timeout 30 git ls-remote "$1" "${REFS[@]}" 2>/dev/null) || return 1
    printf '%s\n' "$out" | awk 'NF == 2 { r = $2; sub(/\^\{\}$/, "", r); if (!(r in sha)) order[++n] = r; sha[r] = $1 }
        END { for (i = 1; i <= n; i++) print sha[order[i]] " " order[i] }'
}

o=$(list "$ORIGIN") || { echo "NOT CHECKED: could not read origin ($ORIGIN)"; exit 2; }
m=$(list "$MIRROR") || { echo "NOT CHECKED: could not read GitHub ($MIRROR)"; exit 2; }
[ -n "$o" ] || { echo "NOT CHECKED: origin ($ORIGIN) listed no designer tag or channel branch"; exit 2; }

n=0; lacks=(); differs=()
while read -r sha ref; do
    [ -n "$ref" ] || continue
    n=$((n + 1))
    name="${ref#refs/tags/}"; name="${name#refs/heads/}"
    got=$(printf '%s\n' "$m" | awk -v r="$ref" '$2 == r { print $1 }')
    if [ -z "$got" ]; then lacks+=("$name")
    elif [ "$got" != "$sha" ]; then differs+=("$name (origin ${sha:0:9} / GitHub ${got:0:9})"); fi
done <<< "$o"

if [ "${#lacks[@]}" -eq 0 ] && [ "${#differs[@]}" -eq 0 ]; then
    echo "MIRROR: CURRENT: GitHub has all $n refs origin has (designer tags, bleeding-edge, master)"
    exit 0
fi
join() { local IFS=,; printf '%s' "$*" | sed 's/,/, /g'; }
msg="MIRROR: BEHIND:"
[ "${#lacks[@]}" -gt 0 ] && msg="$msg GitHub lacks $(join "${lacks[@]}");"
[ "${#differs[@]}" -gt 0 ] && msg="$msg differs: $(join "${differs[@]}");"
echo "$msg check OneDev's 'Push to GitHub Mirror' runs (never push GitHub directly)"
exit 1
