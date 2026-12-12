# Operator job for tools/runme-launcher.sh (T-1055). DEFINITIONS ONLY.
# Job 214's code (be.115, done on 2026-12-11) with the be.116 values (T-1607), plus a check that ESTATE and the estate backends survive.
JOB_TITLE="Upgrade AEF v1.8.16-be.115 (b01821b01) -> v1.8.16-be.116 (032d0cba8) with AEF's partial + sparse clone"
JOB_TASK="T-1607"
JOB_WHY="Track AEF's framework: be.116 (their msg 5eda39a8). Its one breaking change for us: review backends are estate-scoped
(AEF T-3773). The vendored list keeps only claude-code, local-gpu and openrouter. codex, opencode, antigravity and mistral-vibe (our
review panel seats) must be declared in this project. That is done already (commit 7b34ecd66: .context/estate/review-backends.yaml,
ESTATE ring20; be.116's own code accepts it), and this job checks it survives. Also new: fw ux shots in 1000 px bands, fw evidence
sweep, webp screenshots. Same route as job 214 (7 s): partial clone at the tag, sparse checkout of exactly what
'fw vendor --print-includes --upgrade' names, fw upgrade, then the checks, the pristine commit and the divergence baseline, the
templates, Watchtower on be.116. The agent then re-applies 832's local fixes, runs BOTH test tiers, runs one real judge, pushes and
reports to AEF. Nothing is pushed by this job. Answer y at each step."
SHA=032d0cba81be163c77512263ef00ff0bbc0f6ab0
FROM=b01821b010fbc41deca019b638ba15166ee16652
TAG=v1.8.16-be.116
UPSTREAM=https://github.com/DimitriGeelen/agentic-engineering-framework.git
DIV=.agentic-framework/.vendor-divergence.yaml
CRON=/etc/cron.d/agentic-audit-832-workflow-designer
OUT=.context/runme/220-upgrade-aef-be116
KEY=/opt/832-Workflow-designer/.context/secrets/termlink-identity.key

preflight() {
    check "on bleeding-edge" '[ "$(git rev-parse --abbrev-ref HEAD)" = bleeding-edge ]'
    check "nothing staged" '[ -z "$(git diff --cached --name-only)" ]'
    check "no uncommitted edits under .agentic-framework/ (runtime state under its .context/working aside) or in .framework.yaml" 'git diff --quiet -- .agentic-framework ":(exclude).agentic-framework/.context/working" .framework.yaml'
    check "re-vendor gate installed (T-1000)" 'bash tools/_t1000-install-hook.sh --check'
    check "framework is v1.8.16-be.115 at b01821b01 (.framework.yaml version_sha)" '[ "$(sed -n "s/^version_sha: *//p" .framework.yaml)" = "$FROM" ]'
    check ".fwvendor-preserve.yaml committed as-is" 'git ls-files --error-unmatch .fwvendor-preserve.yaml && git diff --quiet -- .fwvendor-preserve.yaml'
    check "upstream tag $TAG still points at 032d0cba8 (annotated tag: its ^{} entry)" '[ "$(git ls-remote "$UPSTREAM" "refs/tags/$TAG^{}" | cut -f1)" = "$SHA" ]'
    check "estate review backends declared and committed (ESTATE ring20, .context/estate/review-backends.yaml)" 'grep -qx "ESTATE: ring20" .framework.yaml && git ls-files --error-unmatch .context/estate/review-backends.yaml && git diff --quiet -- .context/estate/review-backends.yaml'
    check "832 TermLink settings present before (settings env, .mcp.json env)" 'identity_settings_ok'
    check "room for the clone on disk (/var/tmp, at least 2G free; a partial clone needs far less)" '[ "$(df --output=avail -k /var/tmp | tail -1)" -gt 2097152 ]'
    check "git 2.35+ (sparse-checkout --no-cone, AEF T-5655)" '[ "$(printf "%s\n2.35\n" "$(git version | cut -d" " -f3)" | sort -V | head -1)" = 2.35 ]'
}

steps() {
    step "Capture fw doctor BEFORE" 'do_doctor before'
    step "Upgrade to $TAG (partial + sparse clone to /var/tmp at the tag, timed and sized, fw upgrade --allow-delete-locals with CONTEXT_DIR/TASKS_DIR cleared, re-install the re-vendor gate)" 'do_upgrade'
    step "Check the upgrade kept 832's TermLink key settings (settings env, .mcp.json env, RAIL_IDENTITY_FILE)" 'do_identity_check'
    step "Check the upgrade reinstalled the pinned designer: fw designer says PRESENT" 'do_designer_check'
    step "Pristine commit: .agentic-framework/ exactly as the upgrade wrote it (names the owners of deleted paths)" 'do_pristine_commit'
    step "Advance the divergence baseline to that commit (commit it alone)" 'do_baseline'
    step "Check the crontab still points at the vendored framework" 'do_cron_check'
    step "Task templates the upgrade synced: commit the identical ones, name the rest (T-1192)" 'do_templates'
    step "Check your settings survived the upgrade: RELEASE_ARTIFACT_PATHS and HOST 0.0.0.0 still in .framework.yaml" 'do_settings_check'
    step "Check the review seats survived: ESTATE ring20 set, the estate file unchanged, and be.116 lists the same 7 backends with no estate refusal" 'do_estate_check'
    step_outward "Restart Watchtower so it runs the new framework (HOST 0.0.0.0, as set in .framework.yaml), then check it answers at this machine's LAN address, port 3013" 'do_watchtower_restart'
    step "Capture fw doctor AFTER" 'do_doctor after'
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
    src=$(mktemp -d /var/tmp/t1607-v1816be116.XXXXXX) || return 1
    t0=$(date +%s)
    # AEF T-5656's recipe: partial (no file contents until checkout), no checkout yet, at the tag.
    git clone -q --filter=blob:none --no-checkout --branch "$TAG" "$UPSTREAM" "$src/fw" || { rm -rf "$src"; return 1; }
    [ "$(git -C "$src/fw" rev-parse HEAD)" = "$SHA" ] || { echo "the tag gives $(git -C "$src/fw" rev-parse HEAD), expected $SHA"; rm -rf "$src"; return 1; }
    git -C "$src/fw" merge-base --is-ancestor "$FROM" "$SHA" || { echo "$FROM is not an ancestor of $SHA"; rm -rf "$src"; return 1; }
    # Phase 1: only what 'fw vendor --print-includes --upgrade' needs to run. Phase 2: exactly the list it prints (T-5655).
    git -C "$src/fw" sparse-checkout set --no-cone /bin/ /lib/ || { rm -rf "$src"; return 1; }
    git -C "$src/fw" -c advice.detachedHead=false checkout -q || { rm -rf "$src"; return 1; }
    inc=$(cd "$src/fw" && env -u PROJECT_ROOT -u CONTEXT_DIR -u TASKS_DIR FRAMEWORK_ROOT="$src/fw" bin/fw vendor --print-includes --upgrade | sed '/^$/d; s|^|/|')
    [ -n "$inc" ] || { echo "fw vendor --print-includes --upgrade printed nothing (phase 1 lacks what it needs?)"; rm -rf "$src"; return 1; }
    # shellcheck disable=SC2086
    git -C "$src/fw" sparse-checkout set --no-cone $inc || { rm -rf "$src"; return 1; }
    git -C "$src/fw" -c advice.detachedHead=false checkout -q || { rm -rf "$src"; return 1; }
    t1=$(date +%s)
    {
        echo "recipe: clone --filter=blob:none --no-checkout --branch $TAG; sparse-checkout set --no-cone (bin/ lib/, then the $(wc -w <<<"$inc") paths of fw vendor --print-includes --upgrade); checkout"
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
    git commit -q -m "T-1607: pristine vendor commit — AEF v1.8.16-be.116 (032d0cba8) as fw upgrade wrote it (re-vendor protocol step 1, T-1000)" \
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
s = s.replace('baseline_commit: %s' % sha, 'baseline_commit: %s\nbaseline_note: "T-1607/T-1000 — pristine vendor commit of AEF v1.8.16-be.116 (032d0cba8; re-vendor protocol step 1). Every declared local fix the upgrade overwrote now shows STALE in tools/_t517; resolve each via tools/_t1000-revendor-worklist.py."' % sha, 1)
yaml.safe_load(s)
open(path, "w").write(s)
PY
    git add -- "$DIV" .framework.yaml && git commit -q -m "T-1607: advance the divergence baseline to the pristine AEF v1.8.16-be.116 commit, and record the upgrade in .framework.yaml (re-vendor protocol step 2, T-1000)" -- "$DIV" .framework.yaml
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
    bash tools/_t1192-upgrade-templates.sh --commit --task T-1607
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
