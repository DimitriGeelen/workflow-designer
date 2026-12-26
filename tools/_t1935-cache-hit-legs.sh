#!/usr/bin/env bash
# _t1935-cache-hit-legs.sh — T-1935 (G-096): the core legs whose inputs lie outside the pre-push cache key, run when the
# gate (tools/_t1288-prepush-gate.sh) finds the tree already green. Without this, a push that changes only task files or
# release notes skipped exactly the legs that read them (T-1928's Why-you line reached GitHub unchecked, 2026-12-26).
#
# The commands come from tools/_t1935-outside-key-legs.txt (via the census's --commands; T1935_LIST overrides it), each
# run from the repo root with a 120 s limit. Exit 0: all green (or the list is empty). Exit 1: at least one red; each
# red leg is named with the last lines of its output. Exit 2: the list could not be read (NOT CHECKED, never a pass).
set -uo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cmds=$(python3 "$ROOT/tools/_t1935-outside-key-census.py" --commands 2>&1) || {
    echo "T-1935 cache hit: NOT CHECKED, the outside-key list could not be read: $cmds" >&2; exit 2; }
start=$(date +%s); n=0; red=0
while IFS=$'\t' read -r leg cmd; do
    [ -n "${leg:-}" ] || continue
    n=$((n + 1))
    out=$(cd "$ROOT" && timeout 120 bash -c "$cmd" 2>&1); rc=$?
    if [ "$rc" -ne 0 ]; then
        red=$((red + 1))
        echo "T-1935 cache hit: RED  $leg (rc $rc): $cmd" >&2
        tail -5 <<<"$out" | sed 's/^/      | /' >&2
    fi
done <<<"$cmds"
dur=$(( $(date +%s) - start ))
if [ "$red" -gt 0 ]; then
    echo "T-1935 cache hit: $red of $n outside-key leg(s) red in ${dur}s; the cached green does not cover them" >&2
    exit 1
fi
echo "T-1935 cache hit: $n outside-key leg(s) green in ${dur}s (task files, release notes, mapping; tools/_t1935-outside-key-legs.txt)" >&2
exit 0
