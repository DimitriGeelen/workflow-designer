# Operator job for tools/runme-launcher.sh (T-1055). DEFINITIONS ONLY.
# T-1926: install the pre-push secret scan into .git/hooks/pre-push (ring20 G-237 control 3), the first build step of
# T-1924's GO (GitHub as origin): nothing may push to GitHub directly before this line is active.
JOB_TITLE="Install the pre-push secret scan (T-1926) into .git/hooks/pre-push"
JOB_TASK="T-1926"
JOB_WHY="Your GO on T-1924 puts a pre-push secret scan first: today OneDev's push mirror is ring20's secret-scan
checkpoint before our code reaches GitHub (G-237), and our pre-push hook reads no content for secrets. This job adds one
marked line to .git/hooks/pre-push that runs tools/_t1926-prepush-secret-scan.py on what each push would publish (the
lines unpushed commits add; private keys and GitHub, AWS, Slack, Google, OpenAI, Anthropic token shapes). A hit refuses
the push and names file, line and kind, never the value. tools/_t1000-install-hook.sh re-installs it on every framework
upgrade. The whole history (6462 commits) scans clean, so no current push is blocked. Undo: delete the line marked
'832-T-1926-secret-scan' from .git/hooks/pre-push."

preflight() {
    check "the scanner exists" '[ -f tools/_t1926-prepush-secret-scan.py ]'
    check "the installer exists" '[ -f tools/_t1926-install-hook.sh ]'
    check "the scanner's own test passes (15 legs)" 'python3 tests/test_t1926_secret_scan.py >/dev/null 2>&1'
    check "what the next push would publish scans clean" 'python3 tools/_t1926-prepush-secret-scan.py >/dev/null 2>&1'
    check "the pre-push hook exists (framework install)" '[ -f .git/hooks/pre-push ]'
}

steps() {
    step "Add the secret-scan line to .git/hooks/pre-push" 'bash tools/_t1926-install-hook.sh'
    step "Confirm it is active (--check)" 'bash tools/_t1926-install-hook.sh --check'
}
