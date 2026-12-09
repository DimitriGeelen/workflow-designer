# Operator job for tools/runme-launcher.sh. DEFINITIONS ONLY: the launcher refuses a job that runs
# anything when loaded. Steps run from the project root, each after the operator's y/N.
# --dry-run rehearses every `step` in a clone of HEAD; a step that acts outside the repo (push, tag push, /etc,
# model calls, host services), or needs such a step's result, is `step_outward "<what>" '<cmd>'` instead.
# A verb only the operator may run (fw inception decide, …), which refuses in the agent's session, is
# `step_operator "<what>" '<cmd>'` (T-1324): listed as operator only, never rehearsed, run for real like any step.
JOB_TITLE="Clear the split-shadow marker of f5c9fc9c7 (a dead pool shard, not a disagreement) and re-run the browser gate"
JOB_TASK="T-1575"
JOB_WHY="Operator's option 1 (2026-12-09). Browser pool shard 1/4 died on pool-w2 without a result (28 of its legs run, all passed); the compare then wrote DIFFER-f5c9fc9c7f40-20261208T205743Z for five legs that never ran (C1), while every leg that ran agrees (C3), the unsplit pool run is green (197/0) and the local run green. A copy is in docs/reports/T-1575-evidence/. Step 1 removes that one marker (no other); step 2 runs the browser gate alone (pool AND here, high-risk), core being green and cached. Green: the agent pushes and prepares the 0.55.0-be.2 release job. Red: nothing leaves the machine; the agent investigates."

MARKER=build/tiergate/split-shadow/DIFFER-f5c9fc9c7f40-20261208T205743Z

preflight() {
    check "on bleeding-edge" '[ "$(git rev-parse --abbrev-ref HEAD)" = bleeding-edge ]'
    check "the marker's copy is committed" 'git ls-files --error-unmatch docs/reports/T-1575-evidence/DIFFER-f5c9fc9c7f40-20261208T205743Z >/dev/null'
}

steps() {
    step_outward "remove the one marker read, after checking it is the only one and still C1 only, C3 PASS (a copy stays in docs/reports/T-1575-evidence/)" '[ "$(ls build/tiergate/split-shadow/ | grep -c ^DIFFER-)" = 1 ] && [ -f "$MARKER" ] && grep -q "^FAIL  C1" "$MARKER" && grep -q "^PASS  C3" "$MARKER" && ! grep -qE "^FAIL  C[23]" "$MARKER" && cmp -s "$MARKER" docs/reports/T-1575-evidence/DIFFER-f5c9fc9c7f40-20261208T205743Z || { echo "the marker is not the one read: stop"; return 1; }; rm -v "$MARKER" && ! ls build/tiergate/split-shadow/DIFFER-* 2>/dev/null'
    step_outward "browser gate (pool AND here; ~35 min)" 'bash tools/pool/tier-gate.sh browser || { echo "browser gate RED or refused: nothing pushed; the agent brings it to you"; return 1; }'
}
