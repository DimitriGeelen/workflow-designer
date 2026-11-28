# Operator job for tools/runme-launcher.sh (T-1055). DEFINITIONS ONLY.
# Job 189 (0.54.0) stopped at step 3 (GLM-5.3 calibration: COULD NOT MEASURE, the reviewer wrote no REVIEW.json);
# this job carries on from there. Job 188's steps, same order: the browser tier runs on the pool, split, after the LOCAL tag and
# before the push (the T-396 tag-state leg cannot measure before the version's tag exists; job 122).
# Step 1 (the version bump) is rehearsed in a clone. Steps 2-3 call live reviewers (model time) and every later step
# needs their result (the gate reads their record), so steps 2-10 are `step_outward`; the browser tier also starts
# the pool. Commits name only T-1533.
JOB_TITLE="Finish release 0.54.0 (job 189 stopped at the GLM calibration): void the unmeasured GLM run, calibrate GLM again, then gate, cut, commit, tag, browser tier, core tier, push"
JOB_TASK="T-1533"
JOB_WHY="Job 189 stopped at step 3: the GLM-5.3 reviewer read the kit and ran the validator, then ended without writing
its REVIEW.json, so the calibration COULD NOT MEASURE (agents.log in .context/runme/189-…/calibrate-glm-5.3/planted).
Steps 1-2 of 189 stand: VERSION is 0.54.0 (committed) and codex PASSed on these exact kit bytes.
The gate passes only if every recorded reviewer PASSed, so the unmeasured row must leave 'reviewers'. Step 1 moves it,
unchanged, to 'voided_runs' with the reason (it stays in the record; nothing is deleted). That is your call: answer n
and nothing changes. Then GLM-5.3 calibrates again (step 2); if it does not PASS, nothing is released.
Steps 3-9 are job 188/189's: gate, cut, commit, tag locally, browser tier on the pool, core tier, push.
Afterwards the agent tells AEF and Greenfield."

V=0.54.0
PREV=0.53.0
TAG="designer-v$V"
ART="dist/aef-workflow-designer-$V.html"
KIT="dist/aef-authoring-kit-$V"
OUT=.context/runme/190-release-designer-0.54.0-resume
REC=docs/authoring-kit/calibration-records/$V.yaml
INPUTS="VERSION src/aef-workflow-designer.html scripts/release-designer.sh tools/build-authoring-kit.py docs/authoring-kit tools/validate-workflow.py tests/test_rule_dialect_axis.py"
NODEBIN="$HOME/.nvm/versions/node/v22.22.1/bin"
OCBIN="$HOME/.opencode/bin"
CODEX_CMD='codex exec --skip-git-repo-check --sandbox workspace-write'
GLM_CMD='opencode run -m zai-coding-plan/glm-5.3'

preflight() {
    check "on bleeding-edge" '[ "$(git rev-parse --abbrev-ref HEAD)" = bleeding-edge ]'
    check "./VERSION is $V (job 189 step 1 bumped and committed it)" '[ "$(tr -d "[:space:]" < VERSION)" = "$V" ] && git diff --quiet HEAD -- VERSION src/aef-workflow-designer.html'
    check "APP_VERSION in src matches VERSION (T-808)" 'bash tools/_t808-version-parity.sh >/dev/null'
    check "release notes for $V exist, are committed and are not a draft" 'git ls-files --error-unmatch docs/releases/RELEASE-NOTES-$V.md >/dev/null && git diff --quiet HEAD -- docs/releases/RELEASE-NOTES-$V.md && ! grep -q DRAFT docs/releases/RELEASE-NOTES-$V.md'
    check "the index holds nothing staged" '[ -z "$(git diff --cached --name-only)" ]'
    check "tag $TAG does not exist locally" '! git rev-parse -q --verify "refs/tags/$TAG" >/dev/null'
    check "tag $TAG does not exist on origin" '! git ls-remote --exit-code --tags origin "$TAG" >/dev/null 2>&1'
    check "no $V artifact or kit in dist/ yet" '[ ! -e "$ART" ] && [ ! -e "$KIT" ]'
    check "/tmp has at least 4 GB free" '[ "$(df --output=avail -k /tmp | tail -1)" -gt 4194304 ]'
    check "opencode is installed and lists zai-coding-plan/glm-5.3" 'PATH="$OCBIN:$PATH" timeout 60 opencode models 2>/dev/null | grep -qx "zai-coding-plan/glm-5.3"'
}

steps() {
    # Not preflight checks / rehearsed steps: the record is uncommitted (job 189 wrote it), so a clone of HEAD has none.
    step_operator "Check: the calibration record for $V holds codex PASS and the unmeasured glm-5.3 row, for these kit bytes" 'python3 -c "import yaml,sys,subprocess; d=yaml.safe_load(open(\"$REC\")); r=d[\"reviewers\"]; h=subprocess.run([\"python3\",\"tools/kit-calibration-gate.py\",\"kit-hash\",\"--version\",\"$V\"],capture_output=True,text=True).stdout.strip().split()[-1]; sys.exit(0 if d[\"kit_sha256\"]==h and any(x[\"reviewer\"]==\"codex\" and x[\"result\"]==\"PASS\" for x in r) else 1)"'
    step_operator "Move the unmeasured glm-5.3 row (job 189) from reviewers to voided_runs, unchanged, with its reason" 'do_void'
    step_outward "Calibrate with GLM-5.3 (Z.AI, opencode) again: build the $V kit, loop.sh --calibrate, record the result" 'do_calibrate glm-5.3 zai "$GLM_CMD"'
    step_outward "Release gate: the $V kit carries a PASS calibration of its exact bytes" 'do_gate'
    step_outward "Cut release $V: scripts/release-designer.sh (render gate ON, announce ON; writes dist/)" 'do_cut'
    step_outward "Commit $ART, $KIT, dist/MANIFEST.yaml and the calibration record" 'do_commit'
    step_outward "Tag $TAG (annotated) on the release commit, locally only" 'do_tag'
    step_outward "Browser tier on the pool, split (T1467_POOL_ONLY=1; about 7-12 min): stops here if red or no result, nothing pushed" 'do_browser'
    step_outward "Core tier (about 20 minutes, or cached), so the push finds it green" 'do_core'
    step_outward "Push bleeding-edge and $TAG to origin" 'do_push'
}

do_void() {
    python3 - "$REC" <<'PY' || return 1
import sys, yaml
p = sys.argv[1]
d = yaml.safe_load(open(p))
keep, gone = [], []
for r in d.get("reviewers") or []:
    (gone if (r.get("reviewer") == "glm-5.3" and r.get("result") == "COULD NOT MEASURE") else keep).append(r)
if len(gone) != 1:
    sys.exit("expected exactly one unmeasured glm-5.3 row, found %d" % len(gone))
d["reviewers"] = keep
v = d.get("voided_runs") or []
v.append({"kit_sha256": d["kit_sha256"],
          "note": "job 189 step 3: the GLM-5.3 reviewer read the kit and ran the validator, then ended without writing "
                  "REVIEW.json (COULD NOT MEASURE, not a FAIL); voided by the operator's y in job 190 step 1 and "
                  "measured again in step 2 (T-1533)",
          "runs": gone})
d["voided_runs"] = v
with open(p, "w", encoding="utf-8") as f:
    f.write("# Calibration record for kit %s (tools/kit-calibration-gate.py, T-1008). Bound to the\n"
            "# kit bytes by kit_sha256; any change to the kit voids it.\n" % d["version"])
    yaml.safe_dump(d, f, sort_keys=False)
print("ok  moved 1 unmeasured glm-5.3 row to voided_runs; reviewers now: %s" % ", ".join(r["reviewer"] + " " + r["result"] for r in keep))
PY
}

do_calibrate() {
    local name="$1" vendor="$2" cmd="$3" kit wd res rc
    kit=$(mktemp -d /tmp/t1533-kit-$name.XXXXXX) || return 1
    python3 tools/build-authoring-kit.py --version "$V" --out "$kit/kit" >/dev/null || { echo "kit build failed"; rm -rf "$kit"; return 1; }
    wd="$OUT/calibrate-$name"; res="$OUT/calibrate-$name.out"
    mkdir -p "$wd"
    echo "kit: $kit/kit (sha256 of SHA256SUMS $(sha256sum "$kit/kit/SHA256SUMS" | cut -c1-16)...), reviewer: $cmd"
    ( export PATH="$NODEBIN:$OCBIN:$PATH" KIT_REVIEWER_CMD="$cmd"; bash "$kit/kit/loop.sh" --calibrate "$PWD/$wd" ) 2>&1 | tee "$res"
    python3 tools/kit-calibration-gate.py record --version "$V" --reviewer "$name" --vendor "$vendor" --result-file "$res"
    rc=$?
    rm -rf "$kit"
    grep -E 'CALIBRATION: (PASS|FAIL|COULD NOT MEASURE)' "$res" | tail -1
    [ "$rc" = 0 ] || { echo "$name did not PASS (recorded); nothing is released — the agent brings it to you"; return 1; }
}

do_gate() {
    cat "$REC"
    python3 tools/kit-calibration-gate.py check --version "$V"
}

do_cut() {
    PATH="$NODEBIN:$PATH" scripts/release-designer.sh || { echo "release-designer.sh failed (see above); dist/ may need a look"; return 1; }
    { [ -f "$ART" ] && cmp -s src/aef-workflow-designer.html "$ART"; } || { echo "$ART missing or differs from src"; return 1; }
    (cd "$KIT" && sha256sum -c SHA256SUMS --quiet) || { echo "the kit does not verify against its SHA256SUMS"; return 1; }
    [ -f "$KIT/SKILL.md" ] || { echo "the kit has no SKILL.md (T-1376)"; return 1; }
    grep -q 'Expense claim' "$KIT/exemplar.bpmn" || { echo "the kit does not ship the T-1418 exemplar"; return 1; }
    echo "ok  artifact == src, kit verifies, ships SKILL.md and the new exemplar"
}

do_commit() {
    git add "$ART" "$KIT" dist/MANIFEST.yaml "$REC" || return 1
    git commit -q -m "T-1533: release designer $V — lanes keep other tools' attributes and extensions; exports named after the open revision; Fit in Focus mode; kit calibrated on its bytes" \
        -m "Notes: docs/releases/RELEASE-NOTES-$V.md" -- "$ART" "$KIT" dist/MANIFEST.yaml "$REC" || return 1
    echo "ok  release commit $(git rev-parse --short HEAD)"
}

do_tag() {
    local rel sha
    rel=$(git log -1 --format=%H -- "$ART")
    [ -n "$rel" ] || { echo "no commit carries $ART"; return 1; }
    sha=$(sha256sum "$ART" | awk '{print $1}')
    git tag -a "$TAG" "$rel" -m "designer $V (sha256 $sha) + authoring kit" || return 1
    echo "ok  tagged $TAG on $(git rev-parse --short "$rel") (local; pushed in the last step)"
}

do_browser() {
    PATH="$NODEBIN:$PATH" T1467_POOL_ONLY=1 bash tools/pool/tier-gate.sh browser || { echo "browser tier RED or no pool result (build/tiergate/tier-browser.runs.log); nothing pushed, the tag is local only — the agent brings it to you"; return 1; }
    echo "ok  browser tier green on the pool (split) for the release tree"
}

do_core() {
    PATH="$NODEBIN:$PATH" bash tools/_t1288-prepush-gate.sh || { echo "core tier RED (see .context/working/prepush-core.log); nothing pushed — the agent brings it to you"; return 1; }
    echo "ok  core tier green for this tree; the push hook will find it cached"
}

do_push() {
    git push origin bleeding-edge || { echo "push of bleeding-edge failed"; return 1; }
    git push origin "$TAG" || { echo "push of $TAG failed"; return 1; }
    echo "DONE: release $V committed, tagged $TAG, browser (pool, split) and core tiers green, pushed."
}
