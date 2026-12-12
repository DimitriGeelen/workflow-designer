# Operator job for tools/runme-launcher.sh (T-1055). DEFINITIONS ONLY.
JOB_TITLE="Start the one Claude session that takes 832's TermLink sidecar mail (P-36a; closes TermLink's probe)"
JOB_TASK="T-1600"
JOB_WHY="Job 218 again, with the session attached to your terminal (218 stopped: no terminal on its output, so claude refused). Your yes to P-36a. Our sidecar (claude-832-designer) holds TermLink's probe; it is handed over only to a session
started WITH TERMLINK_SIDECAR_SOCKET set (launch-scoped: setting it later inside a session does nothing). This job starts
that session, TermLink's proposed line (their msg 98db3b99), in this terminal; it runs until you leave it. In it, ask the
agent to answer TermLink's probe on conversation p36a-probe-832: that closes the test. Run only ONE such session at a time
while the sidecar's switches are off (each session with the variable takes mail from the same sidecar). A later restart
typed by hand without the variable goes silent to the sidecar; run this job again instead. Answer y."
SEND_SOCK=/var/lib/termlink/sidecar/claude-832-designer.send.sock
STATUS_SOCK=/var/lib/termlink/sidecar/claude-832-designer.status.sock

preflight() {
    check "the sidecar's send socket exists" '[ -S "$SEND_SOCK" ]'
    check "the sidecar's status socket exists" '[ -S "$STATUS_SOCK" ]'
    check "the four sidecar hooks are wired in .claude/settings.json" 'termlink sidecar hooks check --settings .claude/settings.json'
    check "claude-fw is on the PATH" 'command -v claude-fw'
}

steps() {
    step_operator "Start the sidecar session here (claude-fw with TERMLINK_SIDECAR_SOCKET and TERMLINK_SIDECAR_STATUS_SOCKET set); it runs until you leave it" 'start_session'
}

start_session() {
    cd /opt/832-Workflow-designer || return 1
    # Job 218 stopped here (2026-12-12 12:16): the launcher pipes a step's output through tee into the log, so claude
    # saw no terminal, went to --print mode and refused for lack of a prompt. The session talks to the terminal directly.
    TERMLINK_SIDECAR_SOCKET="$SEND_SOCK" TERMLINK_SIDECAR_STATUS_SOCKET="$STATUS_SOCK" claude-fw </dev/tty >/dev/tty 2>/dev/tty
}
