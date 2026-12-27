# Operator job for tools/runme-launcher.sh (T-1055). DEFINITIONS ONLY.
# Resumes job 246 (AEF be.122 -> be.123) at its step 3. Step functions are job 246's, unchanged; the checks confirm
# what steps 1-2 left: be.123 installed in the working tree, not yet committed.
JOB_TITLE="Resume the AEF be.123 upgrade at step 3: checks, pristine commit, baseline, templates, seats, Watchtower (after job 246)"
JOB_TASK="T-1962"
JOB_WHY="Job 246 stopped at its step 3 prompt (15:18Z): the launcher received an empty Enter (one character typed
before the prompt was discarded; typeahead never answers a step). Steps 1-2 ran: fw doctor BEFORE is saved and
be.123 is installed in the working tree (.framework.yaml version_sha f963949dc, VERSION 1.8.15+5628.gf963949dc), not
committed. This job runs job 246's steps 3-12 unchanged: the TermLink key and designer checks, the pristine commit,
the divergence baseline, cron, templates, settings, the review seats, Watchtower and fw doctor AFTER. Nothing is pushed.
Answer y at each step."
SHA=f963949dc2d603ce43ef5b2f3c12b5df28c11f2b
FROM=8ca6dbf3794e3fffabea926eb91a4b451cb70363
TAG=v1.8.16-be.123
UPSTREAM=https://github.com/DimitriGeelen/agentic-engineering-framework.git
DIV=.agentic-framework/.vendor-divergence.yaml
CRON=/etc/cron.d/agentic-audit-832-workflow-designer
OUT=.context/runme/246-upgrade-aef-be123   # job 246 holds doctor-before and clone-measure; doctor-after joins them
KEY=/opt/832-Workflow-designer/.context/secrets/termlink-identity.key

preflight() {
    # Only checks that hold in the rehearsal clone of HEAD: the clone has be.122 committed and none of job 246's
    # uncommitted be.123 files, so the state checks run as step 1 (step_outward) instead.
    check "on bleeding-edge" '[ "$(git rev-parse --abbrev-ref HEAD)" = bleeding-edge ]'
    check "nothing staged" '[ -z "$(git diff --cached --name-only)" ]'
    check "HEAD still records be.122 ($FROM): job 246 committed nothing" '[ "$(git show HEAD:.framework.yaml | sed -n "s/^version_sha: *//p")" = "$FROM" ]'
    check "re-vendor gate installed (T-1000)" 'bash tools/_t1000-install-hook.sh --check'
    check "upstream tag $TAG still points at f963949dc" '[ "$(git ls-remote "$UPSTREAM" "refs/tags/$TAG^{}" | cut -f1)" = "$SHA" ]'
}

steps() {
    # Every step works on what job 246 left uncommitted in the working tree, which the rehearsal clone does not have,
    # so all are step_outward (run for real, never rehearsed). Step 1 stops the job unless that state is exactly as expected.
    step_outward "Confirm job 246 left be.123 installed and uncommitted (version_sha, VERSION, fw doctor BEFORE saved)" 'do_state_check'
    step_outward "Check the upgrade kept 832's TermLink key settings (settings env, .mcp.json env, RAIL_IDENTITY_FILE)" 'do_identity_check'
    step_outward "Check the upgrade reinstalled the pinned designer: fw designer says PRESENT" 'do_designer_check'
    step_outward "Pristine commit: .agentic-framework/ exactly as the upgrade wrote it (names the owners of deleted paths)" 'do_pristine_commit'
    step_outward "Advance the divergence baseline to that commit (commit it alone)" 'do_baseline'
    step_outward "Commit what the upgrades wrote under .claude/ (settings.json: be.122's PostToolUseFailure mcp__.* -> fw hook mcp-egress-post; commands/resume.md: one line), shown first" 'do_claude_commit'
    step_outward "Check the crontab still points at the vendored framework" 'do_cron_check'
    step_outward "Task templates the upgrade synced: commit the identical ones, name the rest (T-1192)" 'do_templates'
    step_outward "Check your settings survived the upgrade: RELEASE_ARTIFACT_PATHS and HOST 0.0.0.0 still in .framework.yaml" 'do_settings_check'
    step_outward "Check the review seats survived: ESTATE ring20 set, the estate file unchanged, and be.123 lists the same 7 backends with no estate refusal" 'do_estate_check'
    step_outward "Restart Watchtower so it runs the new framework (HOST 0.0.0.0, as set in .framework.yaml), then check it answers at this machine's LAN address, port 3013" 'do_watchtower_restart'
    step_outward "Capture fw doctor AFTER" 'do_doctor after'
}

do_state_check() {
    local v; v=$(sed -n 's/^version_sha: *//p' .framework.yaml)
    [ "$v" = "$SHA" ] || { echo ".framework.yaml version_sha is $v, not be.123's $SHA: job 246 step 2 did not leave what this job resumes"; return 1; }
    grep -q "gf963949dc" .agentic-framework/VERSION || { echo ".agentic-framework/VERSION does not name f963949dc"; return 1; }
    [ -s .context/runme/246-upgrade-aef-be123/doctor-before.txt ] || { echo "job 246 saved no fw doctor BEFORE"; return 1; }
    git diff --quiet HEAD -- .agentic-framework/VERSION && { echo "VERSION is unchanged against HEAD: nothing uncommitted to resume"; return 1; }
    echo "ok  be.123 installed and uncommitted: version_sha $v, VERSION $(tr -d '[:space:]' < .agentic-framework/VERSION)"
}


identity_settings_ok() {
    python3 - "$KEY" <<'PY'
import json, sys
k = sys.argv[1]
s = (json.load(open(".claude/settings.json")).get("env") or {}).get("TERMLINK_IDENTITY_FILE")
m = ((json.load(open(".mcp.json"))["mcpServers"].get("termlink") or {}).get("env") or {}).get("TERMLINK_IDENTITY_FILE")
ok = s == k and m == k
print("settings env: %s | .mcp.json env: %s" % (s, m))
sys.exit(0 if ok else 1)
PY
}

do_doctor() {
    .agentic-framework/bin/fw doctor > "$OUT/doctor-$1.txt" 2>&1
    echo "fw doctor $1: rc=$? — saved to $OUT/doctor-$1.txt ($(grep -c . "$OUT/doctor-$1.txt") lines)"
    return 0
}

do_upgrade() {
    local src here="$PWD" t0 t1 inc   # the project the step runs in: the repo for real, the clone in a rehearsal (job 092's fix)
    src=$(mktemp -d /var/tmp/t1962-v1816be123.XXXXXX) || return 1
    t0=$(date +%s)
    # AEF T-5656's recipe: partial (no file contents until checkout), no checkout yet, at the tag.
    git clone -q --filter=blob:none --no-checkout --branch "$TAG" "$UPSTREAM" "$src/fw" || { rm -rf "$src"; return 1; }
    [ "$(git -C "$src/fw" rev-parse HEAD)" = "$SHA" ] || { echo "the tag gives $(git -C "$src/fw" rev-parse HEAD), expected $SHA"; rm -rf "$src"; return 1; }
    git -C "$src/fw" merge-base --is-ancestor "$FROM" "$SHA" || { echo "$FROM is not an ancestor of $SHA"; rm -rf "$src"; return 1; }
    # Phase 1: only what 'fw vendor --print-includes --upgrade' needs to run. Phase 2: exactly the list it prints (T-5655).
    git -C "$src/fw" sparse-checkout set --no-cone /bin/ /lib/ /policy/designer-pin.yaml || { rm -rf "$src"; return 1; }
    git -C "$src/fw" -c advice.detachedHead=false checkout -q || { rm -rf "$src"; return 1; }
    inc=$(cd "$src/fw" && env -u PROJECT_ROOT -u CONTEXT_DIR -u TASKS_DIR FRAMEWORK_ROOT="$src/fw" bin/fw vendor --print-includes --upgrade | sed '/^$/d; s|^|/|')
    [ -n "$inc" ] || { echo "fw vendor --print-includes --upgrade printed nothing (phase 1 lacks what it needs?)"; rm -rf "$src"; return 1; }
    # shellcheck disable=SC2086
    git -C "$src/fw" sparse-checkout set --no-cone $inc || { rm -rf "$src"; return 1; }
    git -C "$src/fw" -c advice.detachedHead=false checkout -q || { rm -rf "$src"; return 1; }
    t1=$(date +%s)
    {
        echo "recipe: clone --filter=blob:none --no-checkout --branch $TAG; sparse-checkout set --no-cone (bin/ lib/ policy/designer-pin.yaml, then the $(wc -w <<<"$inc") paths of fw vendor --print-includes --upgrade); checkout"
        echo "clone + checkout seconds: $((t1 - t0))"
        echo "size .git: $(du -sh "$src/fw/.git" | cut -f1)   working tree without .git: $(du -sh --exclude=.git "$src/fw" | cut -f1)   total: $(du -sh "$src/fw" | cut -f1)"
        echo "git: $(git version)"
    } | tee "$OUT/clone-measure.txt"
    (cd "$src/fw" && env -u PROJECT_ROOT -u CONTEXT_DIR -u TASKS_DIR FRAMEWORK_ROOT="$src/fw" bin/fw upgrade "$here" --allow-delete-locals)
    local rc=$?
    rm -rf "$src"
    [ "$rc" = 0 ] || { echo "fw upgrade exited $rc"; return 1; }
    [ "$(sed -n 's/^version_sha: *//p' .framework.yaml)" = "$SHA" ] || { echo ".framework.yaml version_sha is not $SHA after the upgrade"; return 1; }
    echo "VERSION now: $(tr -d '[:space:]' < .agentic-framework/VERSION)"
    bash tools/_t1000-install-hook.sh >/dev/null && bash tools/_t1000-install-hook.sh --check
}

do_identity_check() {
    identity_settings_ok || { echo "the upgrade changed 832's TermLink key settings; stop and tell the agent"; return 1; }
    local r
    r=$(sed -n 's/^RAIL_IDENTITY_FILE: *//p' .framework.yaml)
    [ "$r" = ".context/secrets/termlink-identity.key" ] || { echo "RAIL_IDENTITY_FILE is '$r'"; return 1; }
    echo "ok  RAIL_IDENTITY_FILE: $r"
}

do_designer_check() {
    # Report only: a NOT SYNCED here is a FAILS for AEF, not a reason to stop the upgrade.
    .agentic-framework/bin/fw designer 2>&1 | grep -E 'version|status'
    return 0
}

do_pristine_commit() {
    local owners
    git add -A -- .agentic-framework || return 1
    git reset -q HEAD -- "$DIV" .agentic-framework/.context/settings.yaml .agentic-framework/.context/sidecar .agentic-framework/.context/working 2>/dev/null
    if git diff --cached --name-only | grep -v '^\.agentic-framework/' | grep -q .; then
        echo "something outside .agentic-framework/ got staged; nothing committed"; return 1
    fi
    # the tasks that last committed each path this commit deletes (our local fixes, re-applied next)
    owners=$(git diff --cached --name-status | awk '$1=="D"{print $2}' | while read -r p; do git log -1 --format=%s -- "$p"; done \
             | grep -oE '^T-[0-9]+' | sort -u | tr '\n' ' ')
    echo "committing $(git diff --cached --name-only | wc -l) vendored paths; deletions: $(git diff --cached --name-status | awk '$1=="D"{print $2}' | tr '\n' ' ')"
    git commit -q -m "T-1962: pristine vendor commit — AEF v1.8.16-be.123 (f963949dc) as fw upgrade wrote it (re-vendor protocol step 1, T-1000)" \
        -m "Vendored paths only, from commit $SHA, --allow-delete-locals (our local fixes re-applied next). Excluded: .vendor-divergence.yaml and runtime state.${owners:+ Deletes local-fix paths last committed by: $owners}"
    # deliberately NO pathspec here: \`git commit -- .agentic-framework\` would commit the working-tree state of every path
    # under it, including the divergence file and runtime state just unstaged. The index is the source, and the check above
    # proved it holds only .agentic-framework/ paths.
}

do_baseline() {
    local p; p=$(git rev-parse HEAD)
    git show --name-only --format= HEAD | grep -q '^\.agentic-framework/' || { echo "HEAD is not the pristine commit"; return 1; }
    python3 - "$DIV" "$p" <<'PY' || return 1
import re, sys, yaml
path, sha = sys.argv[1:]
lines = open(path).read().split("\n")
out, skip = [], False
for ln in lines:
    if ln.startswith("baseline_note_previous:"):
        skip = True; continue
    if skip and (ln.startswith(" ") or ln == ""):
        continue
    skip = False
    out.append(ln)
s = "\n".join(out)
s, n = re.subn(r'^baseline_commit:.*$', 'baseline_commit: %s' % sha, s, count=1, flags=re.M)
if n != 1: sys.exit(1)
s, n = re.subn(r'^baseline_note:', 'baseline_note_previous:', s, count=1, flags=re.M)
if n != 1: sys.exit(1)
s = s.replace('baseline_commit: %s' % sha, 'baseline_commit: %s\nbaseline_note: "T-1962/T-1000 — pristine vendor commit of AEF v1.8.16-be.123 (f963949dc; re-vendor protocol step 1). Every declared local fix the upgrade overwrote now shows STALE in tools/_t517; resolve each via tools/_t1000-revendor-worklist.py."' % sha, 1)
yaml.safe_load(s)
open(path, "w").write(s)
PY
    git add -- "$DIV" .framework.yaml && git commit -q -m "T-1962: advance the divergence baseline to the pristine AEF v1.8.16-be.123 commit, and record the upgrade in .framework.yaml (re-vendor protocol step 2, T-1000)" -- "$DIV" .framework.yaml
}

do_claude_commit() {
    local f files=""
    for f in .claude/settings.json .claude/commands/resume.md; do git diff --quiet -- "$f" || files="$files $f"; done
    [ -n "$files" ] || { echo "nothing under .claude/ to commit"; return 0; }
    # shellcheck disable=SC2086
    git diff --stat -- $files
    python3 -c 'import json; json.load(open(".claude/settings.json"))' || { echo ".claude/settings.json is not valid JSON; nothing committed"; return 1; }
    # shellcheck disable=SC2086
    git commit -q -m "T-1962: commit what the AEF upgrades wrote under .claude/ (be.122 PostToolUseFailure mcp-egress hook; resume command line)" -- $files \
        && echo "ok  committed:$files ($(git rev-parse --short HEAD))"
}

do_cron_check() {
    if grep -q '/tmp/' "$CRON"; then
        echo "crontab has /tmp/ paths; rewriting with the vendored fw"
        .agentic-framework/bin/fw cron install && ! grep -q '/tmp/' "$CRON"
    else
        echo "crontab ok: $(grep -c 'agentic-framework/bin/fw' "$CRON") framework job line(s), no /tmp/ paths"
    fi
}

do_templates() {
    bash tools/_t1192-upgrade-templates.sh --commit --task T-1962
    local rc=$?
    [ "$rc" = 1 ] && { echo "some templates need a person: the agent settles them next (listed above)"; return 0; }
    return "$rc"
}

do_settings_check() {
    grep -qx "RELEASE_ARTIFACT_PATHS: docs/authoring-kit/calibration-records/" .framework.yaml || { echo "RELEASE_ARTIFACT_PATHS lost"; return 1; }
    grep -qx "HOST: 0.0.0.0" .framework.yaml || { echo "HOST lost"; return 1; }
    echo "ok  RELEASE_ARTIFACT_PATHS and HOST still set"
}

do_estate_check() {
    grep -qx "ESTATE: ring20" .framework.yaml || { echo "ESTATE lost from .framework.yaml"; return 1; }
    git diff --quiet -- .context/estate/review-backends.yaml || { echo "the upgrade changed .context/estate/review-backends.yaml"; return 1; }
    local st; st=$(.agentic-framework/bin/fw review estate-status) || return 1
    echo "$st"
    [ "${st%%$'\t'*}" = PASS ] || { echo "estate-status is not PASS"; return 1; }
    local ids want="antigravity claude-code codex local-gpu mistral-vibe opencode openrouter"
    ids=$(.agentic-framework/bin/fw review list-backends | awk 'NR>1{print $1}' | sort | tr '\n' ' ' | sed 's/ $//')
    [ "$ids" = "$want" ] || { echo "backends now: $ids (expected: $want)"; return 1; }
    local b
    for b in codex opencode antigravity mistral-vibe; do
        .agentic-framework/bin/fw review estate-check --id "$b" >/dev/null || { echo "$b refused by the estate check"; return 1; }
    done
    echo "ok  same 7 backends; codex, opencode, antigravity, mistral-vibe usable in estate ring20"
}

do_watchtower_restart() {
    .agentic-framework/bin/fw watchtower restart --port 3013 || return 1
    sleep 3
    echo "listening on: $(ss -tln | awk '$4 ~ /:3013$/{print $4}' | tr '\n' ' ')"
    curl -sf -o /dev/null http://127.0.0.1:3013/ && echo "ok  Watchtower answers locally"
    # The LAN address is read here, at run time: no LAN address may be committed (T-1239's gate rewrites it).
    local lan; lan=$(ip -4 route get 1.1.1.1 2>/dev/null | awk '{for (i = 1; i < NF; i++) if ($i == "src") print $(i + 1)}')
    [ -n "$lan" ] || { echo "could not read this machine's LAN address; check Watchtower from your other machine"; return 0; }
    curl -sf -o /dev/null "http://$lan:3013/" && echo "ok  Watchtower answers at http://$lan:3013" \
        || echo "NOT reachable at http://$lan:3013 (expected only if you answered n to the HOST step)"
    return 0
}
