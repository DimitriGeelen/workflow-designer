#!/bin/bash
# _t1187-aef-pin-lag.sh — is AEF serving 832's latest designer release? (832 T-1187)
#
# Operator 2026-10-17: AEF is the designer's main consumer and the loop must be tight; a release is done only when
# AEF serves it. On that day AEF's pin was 0.14.0, nine releases behind 0.20.0, and nothing in 832 had noticed:
# a release counted as done at the tag. This reads AEF's pin from their PUBLIC bleeding-edge (832 may not read
# AEF's working tree, T-559) and compares it with 832's latest designer tag.
#
#   exit 0  CURRENT   AEF's pin equals 832's latest designer cut
#   exit 1  BEHIND    AEF's pin is older; prints how many cuts and which
#   exit 2  REFUSED   AEF's pin could not be read (network, moved file, unparseable), or is newer than ours — not a pass
#
# T-1541 (T-1539 GO): two channels. A bleeding-edge cut is designer-vX.Y.Z-be.N, a stable designer-vX.Y.Z. AEF's
# bleeding-edge follows EVERY cut (AEF operator, msg f575bf09), so its pin is compared with our latest cut of either
# kind, in semver order (a be cut sorts below its release) — through tools/designer_tags.py, the one reader of
# designer tags. Before: `sort -V` (GNU puts 0.55.0-be.1 after 0.55.0) and a pin regex that cut a be pin to 0.55.0.
# T1187_REPO overrides the repository whose tags are read (tests).
set -u
URL="${AEF_PIN_URL:-https://raw.githubusercontent.com/DimitriGeelen/agentic-engineering-framework/bleeding-edge/policy/designer-pin.yaml}"
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="${T1187_REPO:-$(cd "$HERE/.." && pwd)}"
TAGS=(python3 "$HERE/designer_tags.py" --repo "$ROOT")

pin=$(curl -fsS --max-time 20 "$URL" 2>/dev/null) || { echo "REFUSED: could not fetch AEF's pin from $URL"; exit 2; }
aef=$(printf '%s\n' "$pin" | sed -n 's/^version: *"\{0,1\}\([0-9][0-9.]*\(-be\.[0-9][0-9]*\)\{0,1\}\)"\{0,1\}.*/\1/p' | head -1)
[ -n "$aef" ] || { echo "REFUSED: no 'version:' line in AEF's pin ($URL)"; exit 2; }
"${TAGS[@]}" cmp "$aef" "$aef" >/dev/null 2>&1 || { echo "REFUSED: AEF's pin '$aef' is not a designer version"; exit 2; }

ours=$("${TAGS[@]}" latest-cut 2>/dev/null)
[ -n "$ours" ] || { echo "REFUSED: no designer-v* tag in 832"; exit 2; }

if [ "$aef" = "$ours" ]; then
    echo "CURRENT: AEF serves designer $aef, 832's latest release"
    exit 0
fi
if [ "$("${TAGS[@]}" cmp "$aef" "$ours")" = 1 ]; then
    echo "REFUSED: AEF pins $aef, newer than 832's latest tag $ours — check the tags"
    exit 2
fi
behind=$("${TAGS[@]}" list | while read -r v; do [ "$("${TAGS[@]}" cmp "$v" "$aef")" = 1 ] && echo "$v"; done)
n=$(printf '%s\n' "$behind" | grep -c .)
echo "BEHIND: AEF serves designer $aef; 832 has released $n since: $(printf '%s ' $behind)"
exit 1
