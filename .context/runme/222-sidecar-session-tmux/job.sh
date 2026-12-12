# Operator job for tools/runme-launcher.sh (T-1055). DEFINITIONS ONLY.
JOB_TITLE="Start 832's TermLink sidecar session in tmux session 832-sidecar (P-36a; closes TermLink's probe)"
JOB_TASK="T-1600"
JOB_WHY="Jobs 218 and 221 started claude-fw inside the launcher, and both stopped at once (218: no terminal on its output,
claude refused in --print mode; 221: rc=1 within the same second, its message went to your screen, not the log). This job
starts the session in its OWN tmux session, 832-sidecar, as the fleet cockpit starts sessions: a real terminal, the variable
TERMLINK_SIDECAR_SOCKET (and the status socket) set at launch, the pane copied to a log the agent can read, and the pane kept
open after claude ends so any error stays on screen. Step 2 attaches this terminal to it (leave with Ctrl-b d; the session
keeps running). In it, ask the agent to answer TermLink's probe on conversation p36a-probe-832: that closes the test.
Run only ONE such session at a time. Answer y at each step."
SEND_SOCK=/var/lib/termlink/sidecar/claude-832-designer.send.sock
STATUS_SOCK=/var/lib/termlink/sidecar/claude-832-designer.status.sock
NAME=832-sidecar
PANELOG=/opt/832-Workflow-designer/.context/runme/222-sidecar-session-tmux/pane.log

preflight() {
    check "the sidecar's send socket exists" '[ -S "$SEND_SOCK" ]'
    check "the sidecar's status socket exists" '[ -S "$STATUS_SOCK" ]'
    check "the four sidecar hooks are wired in .claude/settings.json" 'termlink sidecar hooks check --settings .claude/settings.json'
    check "claude-fw is on the PATH" 'command -v claude-fw'
    check "tmux is installed" 'command -v tmux'
    check "no tmux session named 832-sidecar yet" '! tmux has-session -t "=$NAME" 2>/dev/null'
}

steps() {
    step_operator "Start claude-fw in a new detached tmux session 832-sidecar (sidecar variables set; pane logged; pane stays open on exit)" 'start_tmux'
    step_operator "Attach this terminal to 832-sidecar (leave with Ctrl-b then d; the session keeps running)" 'attach_tmux'
}

start_tmux() {
    tmux new-session -d -s "$NAME" -c /opt/832-Workflow-designer \
        -e TERMLINK_SIDECAR_SOCKET="$SEND_SOCK" -e TERMLINK_SIDECAR_STATUS_SOCKET="$STATUS_SOCK" \
        "claude-fw; echo; echo \"claude-fw exited rc=\$? — this pane stays open; read the message above, then press Enter\"; read _" || return 1
    tmux pipe-pane -t "=$NAME" -o "cat >> '$PANELOG'"
    sleep 5
    tmux has-session -t "=$NAME" 2>/dev/null || { echo "the tmux session ended at once"; return 1; }
    echo "running: tmux session $NAME, pane logged to $PANELOG"
    tmux capture-pane -p -t "=$NAME" | sed '/^$/d' | tail -8
}

attach_tmux() {
    tmux attach-session -t "=$NAME" </dev/tty >/dev/tty 2>/dev/tty
    echo "detached from $NAME (it keeps running: the agent can read $PANELOG)"
    return 0
}
