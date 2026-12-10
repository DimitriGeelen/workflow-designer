#!/usr/bin/env bash
# T-1580 — a release tag ON HEAD is never a cut of the pool's bundle chain (tools/pool/submit.sh chain_cuts).
#
# The chain's last link is (last cut .. HEAD). Cut at a tag on HEAD, that link holds no commit and names no HEAD, and
# every pool worker refuses the job ("the last chain link names no HEAD"). A release job tags HEAD before its pool
# browser run; job 207 (0.55.0-be.2, 2026-12-10) lost its browser step to this.
#
# Runs chain_cuts, taken from the file under test, in a throwaway repo:
#   C1 HEAD tagged, tail over CHAIN_MAX: the tag on HEAD is not chosen; the older tag is
#   C2 the tag on HEAD already recorded in cuts.txt: it is dropped
#   C3 one commit past the tag: the tag may be a cut again (the rule is "not at HEAD", not "never this tag")
#   T  teeth: the same C1 against the submit.sh before T-1580 (git HEAD~ of this file's fix, or $T1580_OLD) chooses
#      the tag on HEAD — the scenario reaches the defect
# Exit 0 all pass, 1 a check failed, 2 cannot measure.
set -uo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SUBJECT="${T1580_SUBJECT:-$ROOT/tools/pool/submit.sh}"
fails=0
leg() { if [ "$1" = 0 ]; then echo "PASS  $2"; else echo "FAIL  $2${3:+ — $3}"; fails=$((fails + 1)); fi; }

W=$(mktemp -d -t t1580.XXXXXX); trap 'rm -rf "$W"' EXIT
funcs() {   # the helper functions of a submit.sh, from du_range() to the end of chain_cuts()
    sed -n '/^du_range()/,/^}/p' "$1"
}
funcs "$SUBJECT" > "$W/funcs.sh"
grep -q '^chain_cuts()' "$W/funcs.sh" || { echo "CANNOT MEASURE: no chain_cuts() in $SUBJECT"; exit 2; }

repo() {   # repo DIR: c1 (designer-v0.1.0), c2 (designer-v0.2.0) = HEAD, each commit with some bytes
    git init -q "$1" && cd "$1" || exit 2
    git config user.email t@example.invalid; git config user.name t
    head -c 4000 /dev/urandom > a.bin; git add a.bin; git commit -qm c1; git tag -a designer-v0.1.0 -m r1
    sleep 1   # creatordate order
    head -c 4000 /dev/urandom > b.bin; git add b.bin; git commit -qm c2; git tag -a designer-v0.2.0 -m r2
    cd - >/dev/null || exit 2
}
cuts() {   # cuts FUNCS REPO CUTSFILE -> the cuts chain_cuts prints, with CHAIN_MAX=1 (every tail is over it)
    ( cd "$2" && CHAIN_MAX=1 CHAIN_CUTS="$3" COMMIT=$(git rev-parse HEAD) bash -c ". '$1'; chain_cuts" 2>/dev/null )
}

repo "$W/r"
out=$(cuts "$W/funcs.sh" "$W/r" "$W/c1.txt")
leg $([[ " $out " != *" designer-v0.2.0 "* && " $out " == *" designer-v0.1.0 "* ]]; echo $?) \
    "C1 HEAD tagged, tail over CHAIN_MAX: the tag on HEAD is not a cut, the older tag is" "cuts: [$out]"

printf 'designer-v0.1.0\ndesigner-v0.2.0\n' > "$W/c2.txt"
out=$(cuts "$W/funcs.sh" "$W/r" "$W/c2.txt")
leg $([[ " $out " != *" designer-v0.2.0 "* ]]; echo $?) "C2 a recorded cut at HEAD is dropped" "cuts: [$out]"

( cd "$W/r" && head -c 4000 /dev/urandom > c.bin && git add c.bin && git commit -qm c3 )
out=$(cuts "$W/funcs.sh" "$W/r" "$W/c3.txt")
leg $([[ " $out " == *" designer-v0.2.0 "* ]]; echo $?) "C3 one commit past the tag, it may be a cut again" "cuts: [$out]"

# Teeth: the submit.sh before T-1580
OLD="${T1580_OLD:-}"
if [ -z "$OLD" ]; then
    fix=$(git -C "$ROOT" log --format=%H -1 -S'at_head()' -- tools/pool/submit.sh 2>/dev/null)
    if [ -n "$fix" ]; then OLD="$W/old-submit.sh"; git -C "$ROOT" show "$fix~:tools/pool/submit.sh" > "$OLD" 2>/dev/null || OLD=""
    else OLD="$W/old-submit.sh"; git -C "$ROOT" show "HEAD:tools/pool/submit.sh" > "$OLD" 2>/dev/null || OLD=""; fi
fi
if [ -n "$OLD" ] && ! grep -q 'at_head()' "$OLD"; then
    funcs "$OLD" > "$W/old.sh"
    repo "$W/r2"
    out=$(cuts "$W/old.sh" "$W/r2" "$W/t.txt")
    leg $([[ " $out " == *" designer-v0.2.0 "* ]]; echo $?) "T  teeth: the submit.sh before T-1580 cuts at the tag on HEAD" "cuts: [$out]"
else
    echo "CANNOT MEASURE: no submit.sh before T-1580 to run the teeth against"; exit 2
fi

echo
[ "$fails" = 0 ] && echo "all legs passed" || echo "$fails leg(s) FAILED"
exit $((fails > 0))
