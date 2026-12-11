# Operator job for tools/runme-launcher.sh (T-1055). DEFINITIONS ONLY.
JOB_TITLE="Wire TermLink's four sidecar hooks into .claude/settings.json (P-36a step 3; inert unless TERMLINK_SIDECAR_SOCKET is set)"
JOB_TASK="T-1600"
JOB_WHY="Your yes to TermLink's P-36a (2026-12-11). TermLink installed termlink 0.12.13+640, whose 'sidecar hooks print --lines' gives
the four hooks below. Each starts with [ -z \"\${TERMLINK_SIDECAR_SOCKET:-}\" ] || exec ..., so it does nothing in a session started
without that variable: today's sessions are unaffected until TermLink's operator provisions the sidecar. Hook wiring is yours
(AEF T-5403), so the four applies are operator-only steps; they go through the framework's own verb (hook_wiring.py apply), which
also refreshes the enforcement baseline. Then termlink's own check must exit 0, and the settings and baseline are committed.
Nothing is pushed. Answer y at each step."
SETTINGS=/opt/832-Workflow-designer/.claude/settings.json
BASELINE=/opt/832-Workflow-designer/.context/project/enforcement-baseline.sha256
HW=/opt/832-Workflow-designer/.agentic-framework/lib/hook_wiring.py

preflight() {
    check "on bleeding-edge" '[ "$(git rev-parse --abbrev-ref HEAD)" = bleeding-edge ]'
    check "nothing staged" '[ -z "$(git diff --cached --name-only)" ]'
    check "settings and baseline have no uncommitted edits" 'git diff --quiet -- .claude/settings.json .context/project/enforcement-baseline.sha256'
    check "termlink has the hooks verb (0.12.13+640 or later)" 'termlink sidecar hooks print --lines | grep -q "sidecar hook session-end"'
    check "the four lines are still what termlink prints" 'hooks_as_expected'
}

steps() {
    step_operator "Wire SessionStart: termlink sidecar hook session-start (inert without TERMLINK_SIDECAR_SOCKET)" 'wire SessionStart "" session-start'
    step_operator "Wire PostToolUse (matcher *): termlink sidecar hook post-tool-use" 'wire PostToolUse "*" post-tool-use'
    step_operator "Wire Stop: termlink sidecar hook stop" 'wire Stop "" stop'
    step_operator "Wire SessionEnd: termlink sidecar hook session-end" 'wire SessionEnd "" session-end'
    step_outward "termlink's own check: all four hooks present in .claude/settings.json (exit 0)" 'termlink sidecar hooks check --settings "$SETTINGS"'
    step_outward "Commit .claude/settings.json and the enforcement baseline alone" 'do_commit'
}

hooks_as_expected() {
    local want got
    want=$(printf '%s\n' \
        'SessionStart||[ -z "${TERMLINK_SIDECAR_SOCKET:-}" ] || exec termlink sidecar hook session-start' \
        'PostToolUse|*|[ -z "${TERMLINK_SIDECAR_SOCKET:-}" ] || exec termlink sidecar hook post-tool-use' \
        'Stop||[ -z "${TERMLINK_SIDECAR_SOCKET:-}" ] || exec termlink sidecar hook stop' \
        'SessionEnd||[ -z "${TERMLINK_SIDECAR_SOCKET:-}" ] || exec termlink sidecar hook session-end')
    got=$(termlink sidecar hooks print --lines | tr '\t' '|')
    [ "$got" = "$want" ] || { echo "termlink prints other lines now:"; printf '%s\n' "$got"; return 1; }
}

wire() {
    local ev="$1" m="$2" verb="$3"
    python3 "$HW" apply --settings "$SETTINGS" --baseline "$BASELINE" --event "$ev" --matcher "$m" \
        --command "[ -z \"\${TERMLINK_SIDECAR_SOCKET:-}\" ] || exec termlink sidecar hook $verb"
}

do_commit() {
    git add -- .claude/settings.json .context/project/enforcement-baseline.sha256 || return 1
    git diff --cached --name-only | grep -v -x -e .claude/settings.json -e .context/project/enforcement-baseline.sha256 | grep -q . \
        && { echo "something else is staged; nothing committed"; return 1; }
    git commit -q -m "T-1600: operator wires TermLink's four sidecar hooks (P-36a step 3; inert without TERMLINK_SIDECAR_SOCKET); enforcement baseline refreshed by hook_wiring apply" \
        -- .claude/settings.json .context/project/enforcement-baseline.sha256 && echo "committed: $(git log -1 --format='%h %s' | cut -c1-100)"
}
