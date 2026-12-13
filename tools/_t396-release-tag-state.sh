#!/bin/bash
# T-396 — does release-designer.sh report the TAG as a release output?
#
# 0.9.0 was cut, announced, pushed and left untagged, because the script reported
# two of the three things a cut produces. This asserts the third is now reported,
# in BOTH directions — a message that only ever says "NOT YET TAGGED" would pass a
# one-sided test while being useless.
#
# Runs entirely in throwaway clones. The live dist/ and the live VERSION are never
# touched, and no rail announcement is emitted (RELEASE_SKIP_ANNOUNCE=1).
#
# Exit: 0 both branches as expected | 1 a branch disagreed | 3 could not measure

set -uo pipefail

REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
VERSION="$(tr -d '[:space:]' < "$REPO/VERSION")"
TAG="designer-v$VERSION"
SCRATCH=$(mktemp -d "${TMPDIR:-/tmp}/t396-XXXXXX")
trap 'rm -rf "$SCRATCH"' EXIT

PASS=0; FAIL=0
ok()  { PASS=$((PASS+1)); printf '  ok   %s\n' "$1"; }
bad() { FAIL=$((FAIL+1)); printf '  FAIL %s\n     %s\n' "$1" "$2"; }

echo "=== T-396 release tag-state probe (VERSION=$VERSION, tag=$TAG) ==="
echo

# --- anti-vacuity: the live repo must actually HAVE the tag ------------------
# Branch A below asserts "reports TAGGED". If the tag were absent from source,
# the clone would lack it too and branch A would fail for a reason that says
# nothing about the script. Establish the precondition before relying on it.
if ! git -C "$REPO" rev-parse -q --verify "refs/tags/$TAG" >/dev/null 2>&1; then
    echo "  CANNOT MEASURE: $TAG does not exist in $REPO, so the TAGGED branch"
    echo "  has no fixture. That is itself the T-395 condition, not a probe result."
    exit 3
fi

# Sets OUT and RC in the CALLER's scope. Never via OUT=$(run_release ...):
# command substitution forks a subshell and an RC assigned inside it never
# reaches the parent (T-391, where exactly that went unnoticed).
#
# `git clone` copies COMMITTED state, so a clone-based probe silently tests the
# last commit rather than the change under test. First run of this probe did
# exactly that: both branches reported the pre-change final line and four legs
# went red for a reason that had nothing to do with either branch. Overlay the
# working-tree script so the probe measures what is actually being changed —
# same family as [[rehearsed-in-the-wrong-shell]]: the fixture was a different
# artifact than the one under test.
#
# T-1333: the clone is also put back into the state this probe assumes, "VERSION has just been cut": the tree of the
# commit that tag $TAG names. A clone of HEAD instead carries every src/ and kit change made SINCE that cut, so the
# script finds dist/ for $VERSION differing from what it would build, refuses to overwrite it (the RELEASE_ALLOW_OVERWRITE
# remedy), and both branches read that refusal: red from the first source edit after a release until the next release,
# green right after one. The script under test still comes from the working tree (T396_SCRIPT overrides it: teeth).
REL_SHA=$(git -C "$REPO" rev-list -n1 "$TAG" 2>/dev/null)
SCRIPT="${T396_SCRIPT:-$REPO/scripts/release-designer.sh}"
run_release() { # <clone-dir>
    git -C "$1" checkout -q "$REL_SHA" -- . || { RC=3; OUT="CANNOT MEASURE: could not restore $TAG's tree"; return; }
    cp "$SCRIPT" "$1/scripts/release-designer.sh"
    ( cd "$1" && RELEASE_SKIP_ANNOUNCE=1 bash scripts/release-designer.sh ) \
        > "$SCRATCH/out.txt" 2>&1
    RC=$?
    OUT=$(cat "$SCRATCH/out.txt")
}

# --- branch A: tag PRESENT ---------------------------------------------------
echo "-- branch A: tag exists -> must report TAGGED --"
git clone --quiet "$REPO" "$SCRATCH/with-tag" 2>"$SCRATCH/clone-a.err" || { echo "  CANNOT MEASURE: clone failed (rc=$?); git said:"; head -8 "$SCRATCH/clone-a.err" | cut -c1-220 | sed 's/^/     | /'; exit 3; }
run_release "$SCRATCH/with-tag"
# T-1542: dist/ as THIS script wrote it, for the idempotence leg below (a second run must reproduce it)
cp -a "$SCRATCH/with-tag/dist" "$SCRATCH/dist-run1" 2>/dev/null
if echo "$OUT" | grep -q "^Release $VERSION: CUT but NOT ANNOUNCED — TAGGED$"; then
    ok "final line reports TAGGED"
else
    bad "final line reports TAGGED" "got: $(echo "$OUT" | tail -1)"
fi
if echo "$OUT" | grep -q "WARNING: release $VERSION is NOT TAGGED"; then
    bad "no false NOT-TAGGED warning when the tag exists" "warning fired anyway"
else
    ok "no false NOT-TAGGED warning when the tag exists"
fi

# --- idempotence: the probe must not have changed the artifact ---------------
echo
echo "-- idempotence (T-387): re-running must not alter dist/ --"
# T-1542: the guarantee is "the same script, run again at the same VERSION, writes the same bytes". This leg used to
# compare the script's dist/ with the tag's COMMITTED dist/, which measures whether a NEWER script writes what an older
# one did: any new MANIFEST field (T-1542: channel, kit_calibrated) turned it red until the next release. Now: run the
# script a second time in the same clone and compare with what its first run wrote.
( cd "$SCRATCH/with-tag" && RELEASE_SKIP_ANNOUNCE=1 bash scripts/release-designer.sh ) > "$SCRATCH/out2.txt" 2>&1
if [ -d "$SCRATCH/dist-run1" ] && diff -r "$SCRATCH/dist-run1" "$SCRATCH/with-tag/dist" > "$SCRATCH/idem.diff" 2>&1; then
    ok "dist/ byte-unchanged after a re-run at the same VERSION"
else
    bad "dist/ unchanged on re-run" "re-run mutated dist/ — breaks the T-387 guarantee ($(head -c 200 "$SCRATCH/idem.diff" 2>/dev/null | tr '\n' ' '))"
fi
# and the artifact itself is the released one, byte for byte (only MANIFEST, the pointer file, may gain fields)
if git -C "$SCRATCH/with-tag" diff --quiet -- "dist/aef-workflow-designer-$VERSION.html" "dist/aef-authoring-kit-$VERSION" 2>/dev/null; then
    ok "the released artifact and kit are byte-identical to the tag's"
else
    bad "artifact and kit equal the tag's" "a re-run changed the released artifact or kit"
fi

# T-1583: free branch A's clone before branch B clones. On a pool worker with a small scratch (pool-w2) branch A's
# clone plus its release build left 0 KiB, and branch B's clone failed (rc 128, 2026-12-13, job 226's run). The
# idempotence check above is the last reader of the with-tag clone, so it runs first and the clone goes here.
rm -rf "$SCRATCH/with-tag" "$SCRATCH/dist-run1"

# --- branch B: tag ABSENT ----------------------------------------------------
# --no-tags gives a clone with the same commits and no refs/tags, which is the
# real shape of a fresh cut: the artifact is built, the tag does not exist yet.
echo
echo "-- branch B: tag absent -> must report NOT YET TAGGED and name the command --"
# T-1583: git's own message is kept (the pool showed only "clone failed" for branch B at a551cb68d, 2026-12-12).
git clone --quiet --no-tags "$REPO" "$SCRATCH/no-tag" 2>"$SCRATCH/clone-b.err" || { echo "  CANNOT MEASURE: --no-tags clone failed (rc=$?); git said:"; head -8 "$SCRATCH/clone-b.err" | cut -c1-220 | sed 's/^/     | /'; echo "     | REPO=$REPO; $(git -C "$REPO" rev-parse --is-shallow-repository 2>&1) shallow; df: $(df -Pk "$SCRATCH" | awk 'NR==2{print $4" KiB free"}'); ulimit -f: $(ulimit -f)"; exit 3; }
if grep -q . <<<"$(git -C "$SCRATCH/no-tag" tag -l)"; then   # T-1331: no pipe into grep -q
    echo "  CANNOT MEASURE: --no-tags clone still carries tags; branch B has no fixture"
    exit 3
fi
run_release "$SCRATCH/no-tag"
# T-1583: when the release script stops at its render gate here, print the gate's own findings (the pool keeps only
# the last 40 lines of this probe, and "re-run with RELEASE_SKIP_RENDER_CHECK=1" alone named no cause, 2026-12-10).
if grep -q "render gate FAILED" <<<"$OUT"; then   # T-1331: no pipe into grep -q under pipefail
    echo "  (branch B's release run stopped at the render gate; its findings:)"
    echo "$OUT" | grep -E '^(FAIL|  - |    |Traceback|[A-Za-z]*Error)' | head -12 | cut -c1-220 | sed 's/^/     | /'
fi
if echo "$OUT" | grep -q "^Release $VERSION: CUT but NOT ANNOUNCED — NOT YET TAGGED$"; then
    ok "final line reports NOT YET TAGGED"
else
    bad "final line reports NOT YET TAGGED" "got: $(echo "$OUT" | tail -1)"
fi
echo "$OUT" | grep -q "WARNING: release $VERSION is NOT TAGGED" \
    && ok "loud warning names the missing tag" \
    || bad "loud warning names the missing tag" "absent"
# The remedy must be copy-pasteable and complete: cd, tag, push (CLAUDE.md §T-609).
echo "$OUT" | grep -q "git tag -a $TAG .*&& git push origin $TAG" \
    && ok "remedy is a single copy-pasteable line incl. cd and push" \
    || bad "remedy line" "not found or incomplete"
# The ordering trap is the whole reason the script cannot self-tag.
echo "$OUT" | grep -q "commit first, then tag HEAD" \
    && ok "states the tag must follow the release commit" \
    || bad "ordering caveat" "absent"

# --- the substrings other tooling greps must survive -------------------------
echo
echo "-- backward compatibility (T-389 greps the script source) --"
grep -q "CUT but NOT ANNOUNCED" "$REPO/scripts/release-designer.sh" \
    && ok "'CUT but NOT ANNOUNCED' still present in script source" \
    || bad "'CUT but NOT ANNOUNCED' present" "removed — T-389 verification would break"
grep -q "CUT and ANNOUNCED" "$REPO/scripts/release-designer.sh" \
    && ok "'CUT and ANNOUNCED' still present in script source" \
    || bad "'CUT and ANNOUNCED' present" "removed"

echo
echo "=== summary: $PASS as expected, $FAIL disagreeing ==="

# T-429 abstention guard — a suite that recorded no legs must not report success.
if [ $(( ${PASS:-0} + ${FAIL:-0} )) -eq 0 ]; then
  echo "ABSTAINED — no legs ran; this is not a pass." >&2
  exit 2
fi

[ "$FAIL" -eq 0 ] || exit 1
exit 0
