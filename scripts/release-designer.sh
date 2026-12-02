#!/usr/bin/env bash
# release-designer.sh — cut a versioned, pinnable single-file build of the
# Workflow Designer for AEF to vendor.
#
# T-174 (arc: designer-authoring-surface). 832 is the source of truth; AEF
# vendors a *pinned copy* of the versioned artifact this produces (T-173 GO,
# mechanism M3 + `fw designer`). See docs/aef-designer-integration-protocol.md
# for the pull (re-pin) and upstream-improvement protocol.
#
# Deterministic: same source + same VERSION => byte-identical artifact and
# manifest on every run (no timestamps; manifest is content-derived only).
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SRC="$REPO_ROOT/src/aef-workflow-designer.html"
# RELEASE_DIST exists so the release machinery can be exercised end to end against a scratch
# directory (T-974) without touching the real dist/, whose artifacts are pinned by consumers.
DIST="${RELEASE_DIST:-$REPO_ROOT/dist}"
VERSION_FILE="$REPO_ROOT/VERSION"

[ -f "$SRC" ]          || { echo "ERROR: source not found: $SRC" >&2; exit 1; }
[ -f "$VERSION_FILE" ] || { echo "ERROR: VERSION file not found: $VERSION_FILE" >&2; exit 1; }

VERSION="$(tr -d '[:space:]' < "$VERSION_FILE")"
[ -n "$VERSION" ] || { echo "ERROR: VERSION is empty" >&2; exit 1; }
# T-1542 (T-1539 GO): two channels. A stable release is X.Y.Z; a bleeding-edge cut is X.Y.Z-be.N, numbered towards the
# next stable. Anything else is refused, through tools/designer_tags.py (the one reader of designer versions, T-1541).
TAGS_PY="$REPO_ROOT/tools/designer_tags.py"
python3 "$TAGS_PY" cmp "$VERSION" "$VERSION" >/dev/null 2>&1 \
  || { echo "ERROR: VERSION '$VERSION' is neither X.Y.Z (stable) nor X.Y.Z-be.N (bleeding-edge cut)" >&2; exit 1; }
case "$VERSION" in *-be.*) CHANNEL=be ;; *) CHANNEL=stable ;; esac

ARTIFACT="$DIST/aef-workflow-designer-$VERSION.html"
MANIFEST="$DIST/MANIFEST.yaml"
# T-974: the vendor authoring kit (validator + exemplar + generated conformance checklist +
# authoring guide) ships BESIDE the artifact. v0.13.0 reached a vendor with none of it, and
# its generator produced 26 maps with zero governance carriers.
KIT_BUILDER="$REPO_ROOT/tools/build-authoring-kit.py"
KIT="$DIST/aef-authoring-kit-$VERSION"

# Version parity gate (T-808, value review F-10). The designer renders APP_VERSION in its
# header; that constant is a literal in src because this script's contract is a plain copy
# (`diff -q SRC ARTIFACT` below) and AEF pins the resulting sha256. A literal is only safe
# if something mechanical keeps it equal to ./VERSION — this is that something.
#
# Placed FIRST, ahead of the immutability guard and every write, for the same reason that
# guard gives for its own position: a refused release must leave dist/ untouched. Shipping
# an artifact whose header names a different version than the release it IS would be a
# confident, wrong answer to "which build am I looking at" — the question F-10 exists
# because nothing could answer.
#
# Fail-closed, and deliberately with no bypass env var. RELEASE_ALLOW_OVERWRITE and
# RELEASE_SKIP_RENDER_CHECK exist because there are real situations (a deliberate re-cut, a
# browser-less host) where the right answer is to proceed. There is no situation where
# shipping a knowingly mislabelled version is right, so there is no flag for it.
PARITY="$REPO_ROOT/tools/_t808-version-parity.sh"
if [ -x "$PARITY" ]; then
  if ! "$PARITY"; then
    echo "ERROR: version parity gate FAILED — release aborted before any write to dist/." >&2
    exit 1
  fi
else
  # Absent guard is a hard stop, not a skipped step. A missing check that degrades to
  # "allow" reads as a passing release (the exact fail-open shape AEF's hook-enable defect
  # and our own RA-series keep producing).
  echo "ERROR: version parity guard not found or not executable: $PARITY" >&2
  echo "       Refusing to cut a release whose version could not be verified." >&2
  exit 1
fi

# Kit calibration gate (T-1008, ledger L16 — confirmed by OpenAI, Z.AI and Google reviewers, T-1006).
# In 0.15.2 a drafted rubric line conflicted with the clean control map and only a live calibration
# caught it; nothing on this path ran new rules against clean.bpmn. A NEW kit version (none in the
# real dist/ yet) is refused unless docs/authoring-kit/calibration-records/<VERSION>.yaml records a
# PASS calibration of the kit bytes this tree builds NOW (hash-bound, so a rule edited after
# calibration voids it). Before any write. No bypass flag: a calibration needs a live reviewer, and
# shipping rules no reviewer has run against the control is the thing L16 exists to stop.
#
# T-1542, operator's decision 2026-12-02 (asked: calibration only at stable): a BLEEDING-EDGE cut (VERSION X.Y.Z-be.N)
# ships its kit UNCALIBRATED and says so (MANIFEST kit_calibrated: false). This is a rule about the channel, not a
# bypass: no flag or variable turns the gate off, and a stable VERSION still needs its PASS record. The calibration's
# point stands where it matters: AEF's stable releases ship only a stable designer (AEF operator, msg f575bf09), and
# every stable's kit is calibrated on its own bytes.
KIT_CALIBRATED=true
if [ "$CHANNEL" = be ]; then
  KIT_CALIBRATED=false
  echo "NOTE: bleeding-edge cut $VERSION: the kit ships uncalibrated (calibration is at stable; MANIFEST says so)" >&2
elif [ ! -d "$REPO_ROOT/dist/aef-authoring-kit-$VERSION" ]; then
  if ! python3 "$REPO_ROOT/tools/kit-calibration-gate.py" check --version "$VERSION"; then
    echo "ERROR: kit calibration gate FAILED — release aborted before any write to dist/." >&2
    exit 1
  fi
fi

# Release immutability guard (T-198, G-007). A release is a promise: version X
# means these exact bytes, forever. AEF vendors a pinned copy of a dist/ artifact
# and verifies its sha256 (protocol: docs/aef-designer-integration-protocol.md),
# so rewriting an already-released version in place breaks a consumer's pin with
# NO local signal — the checks below this point can't catch it, because they all
# verify internal self-consistency (artifact==src, manifest==artifact) rather
# than immutability against what was already published.
#
# Fires BEFORE any write (no mkdir, no cp, no manifest), so a refused release
# leaves dist/ byte-identical to its prior state. An unchanged re-cut is NOT a
# mutation and stays green — determinism is this script's contract. Fail-closed;
# the only bypass is explicit and loudly warned, never silent.
if [ -f "$ARTIFACT" ] && ! cmp -s "$SRC" "$ARTIFACT"; then
  RELEASED_SHA="$(sha256sum "$ARTIFACT" | awk '{print $1}')"
  SRC_SHA="$(sha256sum "$SRC" | awk '{print $1}')"
  if [ "${RELEASE_ALLOW_OVERWRITE:-0}" = "1" ]; then
    echo "WARNING: RELEASE_ALLOW_OVERWRITE=1 — deliberately re-cutting an ALREADY-RELEASED version." >&2
    echo "WARNING:   version:      $VERSION" >&2
    echo "WARNING:   released sha: $RELEASED_SHA" >&2
    echo "WARNING:   new sha:      $SRC_SHA" >&2
    echo "WARNING: any consumer pinned to the released sha will now FAIL verification." >&2
  else
    cat >&2 <<MSG
ERROR: refusing to overwrite an already-released version.

  version:      $VERSION
  artifact:     dist/aef-workflow-designer-$VERSION.html
  released sha: $RELEASED_SHA
  current src:  $SRC_SHA

  Version $VERSION is already released and may be pinned by a consumer (AEF
  vendors dist/ artifacts and verifies them by sha256). Rewriting it in place
  would silently break that pin. A version denotes fixed bytes, or it denotes
  nothing.

  Cutting a NEW release? Bump VERSION, then re-run:
    cd $REPO_ROOT && echo "0.3.0" > VERSION && scripts/release-designer.sh

  Re-cutting THIS version on purpose (nothing has pinned it yet)?
    cd $REPO_ROOT && RELEASE_ALLOW_OVERWRITE=1 scripts/release-designer.sh
MSG
    exit 1
  fi
fi

# T-974: the kit obeys the SAME immutability rule as the artifact, and is checked here, BEFORE
# any write, so a refused release still leaves dist/ untouched. --check builds into a temp dir
# and compares; it writes nothing. The one bypass is the artifact's own, loudly warned.
[ -f "$KIT_BUILDER" ] || { echo "ERROR: authoring-kit builder not found: $KIT_BUILDER" >&2; exit 1; }
if ! python3 "$KIT_BUILDER" --version "$VERSION" --out "$KIT" --check; then
  if [ "${RELEASE_ALLOW_OVERWRITE:-0}" = "1" ]; then
    echo "WARNING: RELEASE_ALLOW_OVERWRITE=1 — rebuilding the ALREADY-RELEASED kit $KIT" >&2
    KIT_REBUILD=1
  else
    echo "ERROR: refusing to overwrite the already-released authoring kit $KIT" >&2
    echo "       (same rule as the artifact: a version denotes fixed bytes)." >&2
    exit 1
  fi
fi

mkdir -p "$DIST"
cp "$SRC" "$ARTIFACT"

# Byte-identical guarantee: the released artifact IS the source at this version.
if ! diff -q "$SRC" "$ARTIFACT" >/dev/null; then
  echo "ERROR: released artifact differs from source" >&2
  exit 1
fi

# Render gate (T-180, arc: designer-authoring-surface). A byte-identical copy can
# still be a broken or stale build — sha256 proves bytes, not that the artifact
# renders or still carries the governance fields. Run the dynamic render-check
# against the freshly built artifact BEFORE writing the manifest, so a failed
# gate never leaves a manifest pointing at a bad build. Fail-closed; the only
# bypass (browser-less envs) is an explicit, loudly-warned opt-out — never silent.
RENDER_TEST="$REPO_ROOT/tests/test_designer_render.py"
if [ "${RELEASE_SKIP_RENDER_CHECK:-0}" = "1" ]; then
  echo "WARNING: RELEASE_SKIP_RENDER_CHECK=1 — render gate SKIPPED; artifact NOT verified to render." >&2
elif [ -f "$RENDER_TEST" ]; then
  echo "Render gate: python3 tests/test_designer_render.py"
  if ! python3 "$RENDER_TEST"; then
    echo "ERROR: render gate FAILED — built artifact did not render / lost governance fields." >&2
    echo "       release aborted (no manifest written). Fix src, or in a browser-less env" >&2
    echo "       re-run with RELEASE_SKIP_RENDER_CHECK=1 (bypass is logged to stderr)." >&2
    exit 1
  fi
else
  echo "WARNING: render test not found ($RENDER_TEST) — render gate skipped." >&2
fi

# T-974: build the kit only after the artifact passed its render gate, so a failed gate
# never leaves a kit for a release that did not happen.
[ "${KIT_REBUILD:-0}" = "1" ] && rm -rf "$KIT"
python3 "$KIT_BUILDER" --version "$VERSION" --out "$KIT"
KIT_SUMS_SHA="$(sha256sum "$KIT/SHA256SUMS" | awk '{print $1}')"

SHA="$(sha256sum "$ARTIFACT" | awk '{print $1}')"
BYTES="$(wc -c < "$ARTIFACT" | tr -d '[:space:]')"

# T-387 — the four consumer-facing fields AEF asked for at rail 464. They exist so
# AEF can compute BOTH lags from its own seat instead of asking us: `released` gives
# the age of what they hold, `src_commit` lets them measure build lag against our src
# themselves, `supersedes` turns "behind" into a countable chain so "1 behind" and
# "skipped 4" stop being the same number.
#
# DETERMINISM. The header used to claim, unqualified, that re-running at the same
# VERSION yields an identical file. A wall-clock timestamp would have made that false.
# Rather than drop the guarantee or fake the timestamp, re-running at an unchanged
# VERSION with a byte-identical artifact PRESERVES the existing released/src_commit:
# the release happened once, and re-running this script is not a re-cut. Idempotence
# is kept honestly instead of by leaving the timestamp out.
RELEASED=""
SRC_COMMIT=""
if [ -f "$MANIFEST" ]; then
  _prev_version="$(sed -n 's/^latest: *"\(.*\)"/\1/p' "$MANIFEST" | head -1)"
  _prev_sha="$(sed -n 's/^sha256: *"\(.*\)"/\1/p' "$MANIFEST" | head -1)"
  if [ "$_prev_version" = "$VERSION" ] && [ "$_prev_sha" = "$SHA" ]; then
    RELEASED="$(sed -n 's/^released: *"\(.*\)"/\1/p' "$MANIFEST" | head -1)"
    SRC_COMMIT="$(sed -n 's/^src_commit: *"\(.*\)"/\1/p' "$MANIFEST" | head -1)"
  fi
fi
[ -n "$RELEASED" ] || RELEASED="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
[ -n "$SRC_COMMIT" ] || SRC_COMMIT="$(git -C "$REPO_ROOT" rev-parse HEAD 2>/dev/null || echo "unknown")"

# `supersedes` is read from what is actually PRESENT in dist/, not from a
# hand-maintained list: a curated chain drifts from what shipped, and the whole
# point of the field is to be countable against reality. Empty for the first release.
# The `|| true` is load-bearing under `set -euo pipefail`: on a FIRST release the
# grep filters out the only entry, exits 1, and takes the whole script down before
# the manifest is written. Found by running the probe, not by reading this line —
# the failure mode is "no manifest and no error message", which reads exactly like
# a silent success from anywhere upstream.
# T-1542: the newest OLDER version in semver order (a be cut sorts below its release), through tools/designer_tags.py;
# `sort -V` put 0.55.0-be.N after 0.55.0. Names that are not designer versions are skipped.
SUPERSEDES="$( { ls "$DIST"/aef-workflow-designer-*.html 2>/dev/null \
  | sed 's/.*aef-workflow-designer-\(.*\)\.html/\1/' \
  | grep -v "^$VERSION\$" \
  | python3 -c '
import sys; sys.path.insert(0, sys.argv[1]); import designer_tags as dt
me = dt.key(sys.argv[2])
older = [v for v in (l.strip() for l in sys.stdin) if dt.parse(v) and dt.key(v) < me]
print(max(older, key=dt.key) if older else "")' "$REPO_ROOT/tools" "$VERSION"; } || true )"

# dist/ accumulates versioned artifacts; this pointer names the latest and its
# checksum so a consumer (AEF) can pin + verify. NOTE for the consumer half of
# G-024: this file lives at a STABLE path and is overwritten at every cut — it is
# not shipped inside any versioned artifact, so it can answer "is there something
# newer?" provided it is FETCHED rather than vendored. A vendored copy of this file
# reports the state at the time it was copied, which is the failure it exists to fix.
cat > "$MANIFEST" <<EOF
# AEF Workflow Designer — release manifest. Content-derived and idempotent:
# re-running at an unchanged VERSION with a byte-identical artifact reproduces
# this file exactly, including released/src_commit (T-387).
# AEF vendors a pinned copy of the artifact named below and verifies its sha256.
# Protocol: docs/aef-designer-integration-protocol.md
latest: "$VERSION"
artifact: "dist/aef-workflow-designer-$VERSION.html"
sha256: "$SHA"
bytes: $BYTES
source: "src/aef-workflow-designer.html"
# T-387 (AEF rail 464): consumer-facing release identity. None derived from the others.
#   released   — ISO8601 UTC, when this artifact was CUT
#   src_commit — the commit it was built from
#   supersedes — the previous version present in dist/ ("" for the first release)
version: "$VERSION"
# T-1542 (T-1539): the channel of this cut — "be" (designer-vX.Y.Z-be.N, bleeding-edge) or "stable" (designer-vX.Y.Z).
channel: "$CHANNEL"
released: "$RELEASED"
src_commit: "$SRC_COMMIT"
supersedes: "$SUPERSEDES"
# T-258/T-246: structured capability flags — a consumer (AEF) self-configures
# conditional behaviour at re-pin by reading these instead of sniffing bytes.
# annotation_seam: postMessage aef:ready/aef:annotate read-only badge layer
# (contract: docs/aef-designer-integration-protocol.md §Annotation seam).
capabilities:
  annotation_seam: 1
# T-974: the vendor authoring kit for this version. Verify the directory with
#   (cd <kit> && sha256sum -c SHA256SUMS), and SHA256SUMS itself against kit_sha256.
kit: "${KIT#$REPO_ROOT/}"
kit_sha256: "$KIT_SUMS_SHA"
# T-1542: false for a bleeding-edge cut (its kit is not calibrated with live reviewers; a stable's always is).
kit_calibrated: $KIT_CALIBRATED
EOF

echo "Released designer $VERSION"
echo "  artifact: dist/aef-workflow-designer-$VERSION.html"
echo "  sha256:   $SHA"
echo "  bytes:    $BYTES"
echo "  kit:      ${KIT#$REPO_ROOT/} (SHA256SUMS $KIT_SUMS_SHA)"

# Announce to the rail (T-389, G-024 consumer half). A cut nobody can learn about
# is the gap itself: AEF re-reported a defect fixed 9 days earlier because nothing
# readable told them a newer build existed.
#
# NON-FATAL BY DESIGN, LOUD BY REQUIREMENT. The artifact is the deliverable and it
# is already on disk and verified; a hub that happens to be down must not roll that
# back or fail the cut. But an announce that fails QUIETLY is strictly worse than
# one that fails loudly — AEF's consumer check would keep reporting "current" from a
# stale rail, which is the false-green direction they called unacceptable. So the
# script always states which of the two happened, and names the standalone recovery
# command. `|| ANNOUNCE_RC=$?` is required under `set -e`.
ANNOUNCE_RC=0
if [ "${RELEASE_SKIP_ANNOUNCE:-0}" = "1" ]; then
  echo "  announce: SKIPPED (RELEASE_SKIP_ANNOUNCE=1) — rail still advertises the PREVIOUS release." >&2
else
  "$REPO_ROOT/scripts/announce-release.sh" || ANNOUNCE_RC=$?
  if [ "$ANNOUNCE_RC" -ne 0 ]; then
    echo "WARNING: release $VERSION is CUT but NOT ANNOUNCED (announce exited $ANNOUNCE_RC)." >&2
    echo "WARNING: the rail still advertises the previous release, so a consumer checking" >&2
    echo "WARNING: currency will be told it is up to date when it is not." >&2
    echo "WARNING: re-run the announce alone once the hub is reachable — no re-cut needed:" >&2
    echo "WARNING:   cd $REPO_ROOT && scripts/announce-release.sh" >&2
  fi
fi

# --- Tag state (T-396, after T-395) ------------------------------------------
# A cut has THREE outputs, not two: the artifact, the announcement, and the tag.
# The first two were reported here; the third was not, and 0.9.0 shipped untagged
# because nothing at cut time said so. All ten prior tags were applied by hand by
# a session that happened to remember — that is not a step, it is a hope.
#
# WHY THIS SCRIPT CANNOT SIMPLY TAG. The release commit does not exist yet when
# this runs: we have just written dist/ + MANIFEST into the WORKING TREE, and the
# commit that contains them comes after. `git tag` here would name the PREVIOUS
# commit — which is exactly the error T-395 nearly made by trusting MANIFEST's
# `src_commit` (the state built FROM, not the release). A tag that resolves to a
# tree without its own VERSION and artifact is worse than no tag: it looks right.
#
# WHY IT DOES NOT EXIT NON-ZERO. On a genuine fresh cut the tag CANNOT exist yet,
# so failing here would make every correct release "fail", and a warning that
# fires every time is one the reader learns to dismiss — after which an untagged
# release is indistinguishable from a tagged one again. Same fail-closed-decays-
# into-fail-open argument the rail settled for currency checks. So: exit 0, state
# the truth, name the exact command.
TAG_NAME="designer-v$VERSION"
TAG_STATE="NOT YET TAGGED"
if git -C "$REPO_ROOT" rev-parse -q --verify "refs/tags/$TAG_NAME" >/dev/null 2>&1; then
  TAG_STATE="TAGGED"
else
  echo "" >&2
  echo "WARNING: release $VERSION is NOT TAGGED — tag '$TAG_NAME' does not exist." >&2
  echo "WARNING: the release is INCOMPLETE. dist/ and the rail announcement name a" >&2
  echo "WARNING: sha, but nothing names a REF it can be fetched at, and a branch tip" >&2
  echo "WARNING: is not a release. AEF fetch the artifact by tag (rail 483)." >&2
  echo "WARNING:" >&2
  echo "WARNING: The tag must be applied AFTER the release commit exists — tagging" >&2
  echo "WARNING: now would name the previous commit, which carries neither this" >&2
  echo "WARNING: VERSION nor this artifact. So: commit first, then tag HEAD:" >&2
  echo "WARNING:   cd $REPO_ROOT && git tag -a $TAG_NAME -m \"designer $VERSION (sha256 $SHA)\" && git push origin $TAG_NAME" >&2
  echo "WARNING:" >&2
  echo "WARNING: Verify with: cd $REPO_ROOT && python3 tools/_t382-release-lag.py" >&2
fi

# Final line is the one a caller greps. It must never be ambiguous about the
# announce OR the tag. The substrings "CUT and ANNOUNCED" and "CUT but NOT
# ANNOUNCED" are preserved verbatim so existing greps (T-389) keep matching;
# the tag state is appended rather than replacing them.
if [ "$ANNOUNCE_RC" -eq 0 ] && [ "${RELEASE_SKIP_ANNOUNCE:-0}" != "1" ]; then
  echo "Release $VERSION: CUT and ANNOUNCED — $TAG_STATE"
else
  echo "Release $VERSION: CUT but NOT ANNOUNCED — $TAG_STATE"
fi
