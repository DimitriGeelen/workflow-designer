---
id: T-1943
name: "io panel slice A: v1.1 io as a read-only hierarchy (READS/WRITES, object, system;
  one row per field with its rules in plain words; Technical details toggle)"
description: >
  Builds T-1937 (GO, operator 2026-12-26, commit 7fde4af03), slice A. Per io carrying
  v1.1 attributes: a coloured verb (READS blue, WRITES green) with object and system
  on the first line, the operation in words; one row per field (local name in a 96
  px column) with its rules as phrases (T-1937 IW-2 table), conditions and example
  under the same field; each rule's raw XML as a tooltip; typeRef/conceptRef/ref/dataType/raw
  systems behind a per-io Technical details toggle. Plain v1 io keep today's row.
  Display only: nothing saved changes. Reference: docs/reports/T-1937-prototype/index.html.
  Evidence from the v1.1 fixtures (tools/_t1249-v11-io-shots.mjs), the kit exemplar
  and Greenfield's fixture (our 24 maps carry no v1.1 io).

status: started-work
workflow_type: build
current_node: frw_1_start
owner: agent
horizon: now
tags: []
components: []
related_tasks: []
# write_set:                      # T-3512: optional — globs (relative to PROJECT_ROOT)
#                                 # naming the files this task intends to write. Declared
#                                 # at CAPTURE, unlike components: which the framework
#                                 # resolves from git history at close. Feeds TWO things:
#                                 #   1. `fw write-set check T-A T-B` — without it the
#                                 #      comparison has nothing to compare and every real
#                                 #      pair exits 2 (undecidable). 0 of 3032 tasks
#                                 #      declared it, so that gate has never had an input.
#                                 #   2. BVP blast_radius before close — the 0.6-weighted
#                                 #      cost term, unavailable for 85% of rankable tasks
#                                 #      because components: only exists once the task is
#                                 #      finished (T-3471).
#                                 # Example: write_set: ["lib/bvp.sh", "tests/unit/t*_bvp*"]
#                                 # An EMPTY list is a real declaration ("writes nothing"),
#                                 # which is not the same as omitting the field. Omitted
#                                 # means unknown, and unknown must never score as cheap.
# arc_id:                         # T-1849: optional — slug (e.g. "arc-grooming") OR arc-NNN (e.g. "arc-005")
#                                 # When set, must resolve to .context/arcs/<id>.yaml; PreToolUse hook
#                                 # (check-arc-id) blocks save under agent control if it doesn't resolve.
#                                 # Empty/missing → unassigned (allowed). See CLAUDE.md §Task System.
# demo_target: true               # T-2286: optional — marks task as reserved for an orchestrated demo
#                                 # worker (e.g. arc-010 HM-A dispatches via mcp__fw__work_on). When set,
#                                 # `fw work-on T-XXX` refuses unless --i-am-demo-orchestrator (CLI) or
#                                 # FW_I_AM_DEMO_ORCHESTRATOR=1 (env) is passed. Prevents the parent
#                                 # session from consuming the captured→started-work transition the demo
#                                 # worker expects to drive. Origin OBS-057.
created: 2026-12-26T16:29:41Z
last_update: 2026-12-27T16:05:35Z
date_finished:
# revisit_at: YYYY-MM-DD          # T-1451: set on DEFER decisions to enable G-053 daily revisit scan
# revisit_evidence_needed:        # T-1451: one-line description of what evidence makes the revisit actionable
# ── BVP scoring fields (T-1918, arc-006). See docs/reports/T-1915-bvp-inception.md for semantics. ──
# bvp_scores:                     # confirmed per-driver scores 0-5, set by `fw bvp confirm` (T-1924).
#                                 # Sovereignty boundary — only set after human or agent confirmation.
#                                 # Shape: {D1: <int 0-5>, D2: <int 0-5>, D3: <int 0-5>, D4: <int 0-5>, [<free-driver-id>: <int>]...}
# bvp_scores_proposed:            # estimator-proposed scores (T-1922 worker). Persists when ≥2 delta
#                                 # from bvp_scores: on any driver (M3 v2-delta). Shape: list of timestamped entries.
# cost_estimate:                  # F8 composite: 0.6×blast_radius + 0.3×tier + 0.1×effort.
#                                 # Q2 fallback: T-shirt S/M/L/XL mapped to 2/4/6/8 when blast_radius is not yet computable.
bvp_scores_proposed:
  - ts: '2026-12-26T18:25:48Z'
    estimator: bvp-estimator-v1-heuristic
    scores:
      D1: 0
      D2: 0
      D3: 0
      D4: 0
      F-RECALL: 0
      F2: 0
      F4: 0
      F3: 0
      F1: 0
    rationale: 'D1=0 (no-signal); D2=0 (no-signal); D3=0 (no-signal); D4=0 (no-signal);
      F-RECALL=0 (no-signal); F2=0 (no-signal); F4=0 (basis: task body — no hypothesis,
      so this score has no claim to be wrong about,L0: no signal); F3=0 (basis: task
      body — no hypothesis, so this score has no claim to be wrong about,L0: no signal);
      F1=0 (basis: task body — no hypothesis, so this score has no claim to be wrong
      about,L0: no signal)'
    rubric_sha: e4a00f38e801
---

# T-1943: io panel slice A: v1.1 io as a read-only hierarchy (READS/WRITES, object, system; one row per field with its rules in plain words; Technical details toggle)

## Context

<!-- All four parts are required before source edits (T-4907). Plain language; link design docs for substantial tasks. -->
**Background / trigger:** operator's GO on T-1937 (2026-12-26, commit 7fde4af03), slice A; reference prototype `docs/reports/T-1937-prototype/index.html` (F1), answers IW-1..IW-4 in `.tasks/completed/T-1937-*.md`.

**Problem / hypothesis:** `ioV11Block` (src, about 77 lines) shows a v1.1 io as one flat list of keyword lines (`typeRef …`, `field …`, `expect … minimum 10000`), which the operator found clunky, hard to scan and hard to interpret. T-1938's cosmetic-only trial confirmed the structure is the problem.

**Goal:** the same data as a hierarchy: what the io does to which object in which system, then one row per field with its rules in plain words, technical attributes behind a toggle.

**Expected outcome:** on the v1.1 test step, each io's first line reads like "READS Opportunity from crm" or "WRITES Account to salesforce", and each field's checks sit under it as operators ("≥ 10000 & < 1e9"), with the raw XML one hover away. Nothing a save writes changes.

## Acceptance Criteria

### Agent
<!-- Criteria the agent can verify (code, tests, commands). P-010 gates on these. -->
- [x] A v1.1 io's block opens with a head: a coloured verb (READS on an input, WRITES on an output), the object, and always the system's direction ("from X" / "to X", or "— system not named"; a derived system's origin in its tooltip and Technical details: review round 1 and the operator, 2026-12-26). The head is one line where it fits; a long object (style A's `ref`, which T-1304 keeps visible) pushes the system phrase whole onto the next line, never split, and the verb never sits alone (review round 3); then a line in words for cardinality, operation and the io's own role (T-1937 IW-2 table)
- [x] The object is the typeRef's local name, else the fieldRef's, else a ref read as fieldRef, else `ref` as written (T-1304: a producer's ontology link stays visible), else the io's name
- [x] One row per field key (path, or the fieldRef's local name less the object), in a fixed left column; its role words (key / written / set when created / read), list and required marks, conditions with a `condition` pill ("when K = V"), its checks on one line as operators joined by `&` (= ≥ ≤ > <, `|` between values, `matches`, is_missing / is_null / is_present; the operator's choice, 2026-12-26) and example ("e.g. V") stacked on the right. A rule, condition, key or example is never behind the toggle
- [x] Every phrased rule carries its raw XML as a tooltip; "Technical details" (closed by default) lists typeRef, schemaRef, conceptRef, ref, dataType, operation, cardinality, the raw systems with where a derived one came from, and each field's full fieldRef
- [x] A plain v1 io (no v1.1 attribute or child) shows no block, exactly as today; while the attributes editor is open (T-1301/T-1302) the fields stay in the editor and the block keeps expectations and examples; the T-1303 findings and the editor toggle are unchanged
- [x] `_t1249` legs d, f and g assert the new display (head lines, phrases, field rows, tooltips; technical details present and closed; style-A ref visible once); they fail on the old code; legs a/b/c (bytes) and e (v1 rows) unchanged and green
- [x] `bash tools/person-sees-gate.sh` exits 0; shots of the v1.1 step (closed and with Technical details open), the style-A step and the attribute editor open (`fields-edit`) at 1024/1440/1920 read per control (the kit exemplar's io use only constructs the v1.1 step already shows: typeRef, operation, a match key, written fields, a const expectation)
- [x] Core and browser tiers green (`bash tools/pool/round.sh`) (round at 902d0178e, 2026-12-27, pool AND local, both tiers; shipped in stable 0.56.0)

### Human
- [x] [REVIEWER] The io panel reads as object → fields → rules, and nothing it showed before is lost
  **Steps:**
  1. Open `docs/reports/T-1943-evidence/` (after shots per width, with today's shots `docs/reports/T-1931-evidence/v11-step-*-panel.png` for comparison)
  2. For each io check: the head names the verb, the object and the system's direction ("from X" on an input, "to X" on an output, or "— system not named" when the map names none, as the operator chose on 2026-12-26), on one line where it fits; where a long object leaves no room (style A's long `ref`), the "from/to …" phrase moves whole to the next line, unsplit, and the verb stays with the object; each field's checks sit under that field as operators (`=`, `≥`, `≤`, `>`, `<`, values joined by `|`, checks joined by `&`, `matches` for a pattern, `is_missing` / `is_null` / `is_present` for states; the operator's choice), conditions marked with a `condition` pill; nothing overlaps or is clipped; "Technical details" is closed and its text is complete when opened (the `-tech` and `-tech-end` shots)
  **Expected:** each of the step's io is scannable on its first line; every check and condition is visible and means what the before shot's keyword meant; no information from the before shot is missing (it is either visible or in Technical details)
  **If not:** name the image, the io and what is wrong
  Judged by the independent reviewer: fw reviewer judge T-1943 --criterion 1
  **Reviewer verdict:** green V-20261226-4871fca6 — reviewer-judge-t-1943-r1-209f3b808c98:antigravity (rung rung-1-same-vendor-independent), digest 47f33654d0a4; dispatch judge-t-1943-r1-209f3b808c98; evidence: .context/reviews/evidence/T-1943/AC1-judge-t-1943-r1-209f3b808c98.md; ledger .context/reviews/verdicts.jsonl

### Human
<!-- Criteria requiring human verification (UI/UX, subjective quality). Not blocking.
     Remove this section if all criteria are agent-verifiable.
     Each criterion MUST include Steps/Expected/If-not so the human can act without guessing.

     ── Prefix routing (T-1811, T-1878): default to [REVIEWER] if Expected is grep-able ──
     If your Expected clause is grep-able / file-exists / structural (a deterministic
     shell check), prefer [REVIEWER] — that AC should be an Agent AC with the reviewer
     command in `## Verification` instead of a Human AC here. Only keep [REVIEW] if
     verification genuinely needs human taste (tone, feel, layout rhythm).
     See CLAUDE.md §AC Classification Guidance for the conversion rule.

     [REVIEW] example (genuine human judgment):
       - [ ] [REVIEW] Dashboard renders correctly
         **Steps:**
         1. Open https://example.com/dashboard in browser
         2. Verify all panels load within 2 seconds
         3. Check browser console for errors
         **Expected:** All panels visible, no console errors
         **If not:** Screenshot the broken panel and note the console error

     [REVIEWER] example (static-scan-verifiable — convert to Agent AC + Verification):
       - [ ] [REVIEWER] Block message names both bypass mechanisms
         **Steps:**
         1. Run `bin/fw reviewer T-XXX`
         **Expected:** Verdict: PASS; no findings on `block-message-completeness`
         **If not:** Inspect hook block-message string and add missing mechanism
       Conversion: this AC should be moved to ### Agent and
       `bin/fw reviewer T-XXX 2>&1 | grep -q "Overall:.*PASS"` added to ## Verification.
-->

<!--
  Render-touching build tasks (web/templates, web/static, web/blueprints, web/shared.py,
  web/app.py …) add a section headed "Visual Verification" (level-2 heading) after
  Verification, with one checklist table — the check-visual-verification gate reads it
  at commit time (T-4213; T-4202 GO):

    | state | control | 1024 | 1440 | 1920 | note |
    |-------|---------|------|------|------|------|
    | toolbar | Load | ok | ok | ok | |

  Cells: ok / clipped / hidden / overlap / unreachable (non-ok needs a note). Each
  listed state needs screenshots at every UX_SHOT_WIDTHS width:
  fw ux shots <T-ID> <state>=<URL>. This comment is inert: the gate ignores it.
-->

## Verification

<!-- T-4906: guidance is an HTML comment so GitHub does not render its `#` lines as
     headings; the completion gate strips HTML comments before running anything.
     Write your commands BELOW this comment, one per line.
# Shell commands that MUST pass before work-completed. One per line.
# Lines starting with # are comments (skipped). Empty lines ignored.
# The completion gate runs each command — if any exits non-zero, completion is blocked.
# End a line with `# needs: fixture` if it must not be re-run unattended later by the audit (CTL-013, verify-queue); the gate still runs it (T-5268).
# Build/refactor/decommission tasks with NO command here are refused. If nothing can be
# run, add the line `# verification: none — <why nothing can be run>`; it is serviced
# (queued for review: add a check / other evidence / accept). See docs/reports/T-4024-servicing-loop.md.
#
# Toolchain hint (L-291): if you edited *.vbproj/*.csproj/*.xaml add `dotnet build`;
# *.go → `go build ./...`; Cargo.toml → `cargo check`; tsconfig.json → `tsc --noEmit`;
# pom.xml → `mvn -q compile`. P-011 runs only what you write — broken builds slip
# past otherwise (origin: 003-NTB-ATC-Plugin T-077, broken WPF DLL on master 5 days).
#
# ── Mutable-corpus anchor (T-3326) ────────────────────────────────────────────
# Do NOT anchor a verification line (or a unit test it runs) to MUTABLE corpus
# state — an exact live count, or a grep of live `fw audit`/`fw doctor` output
# for a specific corpus entity (a named arc, a task count, a census number).
# The corpus moves under the check, and the line rots: it goes red (or vanishes
# its pattern) for reasons unrelated to the code under test, blocking closes.
# Pin the INVARIANT (categories sum, count > 0, property holds) or run the code
# against a COMMITTED FIXTURE — never the live count or a live-audit line.
# Origin: T-2969 line grepping live audit for one arc's status; T-2871's census
# test pinning exact live counts (56→74 files) — both blocked closes (OBS-377).
#
# ── Pipefail/SIGPIPE: grepping a command's output (L-387, T-2090, T-2743, T-2738) ──
#
# THE DEFAULT — redirect to a file, then grep the file:
#     cmd > /tmp/.out 2>&1 && grep -q "PATTERN" /tmp/.out
#     curl -sf "$(bin/fw watchtower url)/page" -o /tmp/.out && grep -q "PAT" /tmp/.out
# Correct at any output size, and `&&` keeps the PRODUCING command's exit code in
# the verdict. Reach for this first; the alternative below is the special case.
#
# Why not `cmd | grep -q PAT` (L-387): P-011 runs each line with PIPEFAIL LIVE
# (errexit is not — see below). When grep matches it exits and closes stdin while cmd is still
# writing, cmd takes SIGPIPE, the pipeline exits 141 — verification "fails" with
# the pattern present. Captured 4× (T-1716, T-1838, T-1862, T-1863).
#
# THE EXCEPTION — capture first, grep the capture with a HERE-STRING:
#     out=$(cmd 2>&1); grep -q "PATTERN" <<<"$out"
# No pipe, so no SIGPIPE at any size. Do NOT write `echo "$out" | grep -q PAT`:
# it is not safe "below 64 KB" as this file used to say (T-4921, 832 T-1340). The
# builtin writes a multi-line value line by line, so grep -q can exit before the
# last write at ANY size (measured 4 in 3,000 for a 40-line value), and above the
# pipe buffer it fails every time (T-2743: 146,366-byte page, 3/3). In a gate that
# allows on "no match" that is a fail-OPEN (T-4920: the Tier 0 pre-filter).
# The capture still discards cmd's exit code, so a 404 yields an empty capture that
# grep merely fails to match rather than a failed line — prefer THE DEFAULT above.
#
# TEST RUNNERS need a guard either way (T-2738). `set -e` is suppressed inside the
# `if` condition the gate runs each line in, so in `cmd1; cmd2` only cmd2 is the
# verdict — and the pass marker you grep for survives a partial failure: a suite
# printing "3 failed, 9 passed" satisfies `grep -q "9 passed"`, and generalising
# to `grep -qE "[0-9]+ passed"` matches the same output. Keep the exit code:
#     python3 -m pytest <file> -q > /tmp/.out 2>&1 && grep -q passed /tmp/.out
# or add the guard the exit code used to supply:
#     out=$(python3 -m pytest <file> -q 2>&1); grep -q passed <<<"$out" && ! grep -q failed <<<"$out"
#     out=$(bats <file> 2>&1); grep -q '^ok 1 ' <<<"$out" && ! grep -q '^not ok' <<<"$out"
# The close gate refuses the unguarded form. Bypass: FW_ALLOW_UNJUDGED_TEST_RUN=1.
#
# ── A SKIPPED BATS TEST REPORTS `ok` (T-3217) ─────────────────────────────────
#
# `! grep -q "^not ok"` does NOT mean the suite ran. Bats emits a skip as
#     ok 6 <name> # skip <reason>
# which is not a `not ok`, so the gate passes and the report says ok while the
# thing the test covers was measured NOWHERE. Origin: T-3213 guarded a test with
# `[ "$(id -u)" -eq 0 ] && skip` — the suite runs as root here and in CI, so it
# skipped on every run that mattered, for as long as it existed.
#
# Add a skip clause to any bats verification line. `# skip` is the marker bats
# writes; counting it is the whole check:
#     timeout 300 bats <file> > /tmp/.out 2>&1 && ! grep -q "^not ok" /tmp/.out
#     test "$(grep -c '# skip' /tmp/.out)" -eq 0
# Two lines, because they answer different questions — "did anything fail" and
# "did everything run". If some skips are legitimate on your host (an optional
# dependency is genuinely absent), assert the COUNT you expect rather than zero,
# and say in the task why that number is right.
#
# Corpus-wide, the same check runs from `bin/fw test lint`
# (tools/bats-silent-skip-lint.py): static mode flags guards that are fixed for
# a deployment rather than probing an optional dependency, and `--tap FILE`
# reports the skips a real run actually fired.
#
# REHEARSING A LINE BY HAND DOES NOT REHEARSE THE GATE (T-2743). Your interactive
# shell has no pipefail. A line has returned 0 by hand and 141 under P-011, from
# the same directory, the same second. To rehearse for real:
#     bash -c 'set -o pipefail; <your verification line>'
#
# NOTE THE MISSING `-e` — it is not a typo (T-3203). This file used to prescribe
# `set -eo pipefail` here, which is NOT the gate: it adds errexit the gate does
# not have, so it FAILS lines the gate PASSES. Measured, 10 lines, 3 diverged:
#     line                            gate    set -eo (old)   set -o (this)
#     false; true                     PASS    FAIL  wrong     PASS  ok
#     cd /nonexistent; echo ok        PASS    FAIL  wrong     PASS  ok
#     grep -q MISS file; true         PASS    FAIL  wrong     PASS  ok
# The divergence is one-directional and that is the trap: the old rehearsal only
# ever fails lines the gate accepts, so it produces false REDS, and an author
# who "fixes" a line to satisfy it is fixing something that was never broken —
# while the line that actually is broken (`cmd1; cmd2` where cmd1 fails) passes
# both. Re-derive rather than trust this table — it is pinned, not asserted:
#     bats tests/unit/t3203_p011_gate_semantics.bats
#
# ── `cmd1; cmd2` IS JUDGED ONLY ON cmd2 (T-3203) ──────────────────────────────
#
# The gate runs each line as the CONDITION of an `if` (update-task.sh:1215), and
# POSIX suppresses errexit for a compound command in an `if` condition — through
# the subshell. So pipefail applies and `set -e` does not, and in a sequence only
# the LAST command's status reaches the verdict. `cd /nonexistent; echo ok` passes.
# 2,644 of 10,997 verification lines in this corpus contain `;` (re-derive with
# the query in docs/reports/T-3203-p011-gate-semantics.md).
#
# SAFE SHAPES — both verified biting, each against a passing control:
#   A. one command whose own status is the verdict (prefer this):
#        out=$(cmd 2>&1); echo "$out" | grep -q PAT && ! echo "$out" | grep -q BAD
#      the leading assignments are setup; the trailing `&&` chain is the verdict.
#   B. an explicit sub-shell, whose errexit the outer `if` cannot reach into:
#        bash -c 'set -eo pipefail; cmd1; cmd2'
#      use when you genuinely need every command in the sequence to count.
#
# The rule of thumb: put the assertion LAST, and make sure it is an assertion.
#
# Enforcement-baseline hint (L-398, T-1886): if you edited `.claude/settings.json`
# (added/removed/reorganised hooks), add `bin/fw enforcement baseline` to your
# Verification block. Otherwise the canonical hash diverges and `fw doctor`
# reports a FAIL ("Enforcement baseline CHANGED") that accumulates silently.
# Origin: T-1849/T-1730/T-1731 each added a legitimate hook without refreshing
# the baseline — FAIL sat for multiple sessions until T-1886 cleaned up.
#
# Vendored-path hint (T-3236, T-4419): if you edited bin/fw, lib/, agents/, policy/,
# web/, tools/ or .tasks/templates/, run `bin/fw vendor self` and add
#     bin/fw vendor self --check --task T-XXXX
# (your own task id). It checks only the files your commits changed, so another
# worker's uncommitted edit does not block your close; that drift is listed as
# "in flight, not this task". The whole-tree `--check` stays for audit/pre-push.
-->
grep -q "io-v11-head" src/aef-workflow-designer.html
node tools/_t1249-v11-io-cdp.mjs > /tmp/.t1943.out 2>&1 && grep -q '"errs": \[\]' /tmp/.t1943.out
node tools/_t1301-io-edit-cdp.mjs > /tmp/.t1943b.out 2>&1
node tools/_t1303-io-findings-cdp.mjs > /tmp/.t1943c.out 2>&1

## Visual Verification

`bash tools/person-sees-gate.sh` exit 0 (334 s, 2026-12-26) before the shots. Shots by `node tools/_t1249-v11-io-shots.mjs` (it now also writes `-panel-tech.png`, every Technical details opened). Kept in `docs/reports/T-1943-evidence/`: v11-step, stylea-step and fields-edit at 1024/1440/1920 (`-panel`, `-panel-tech`, `-panel-end`). Before: `docs/reports/T-1931-evidence/v11-step-*-panel.png`.

| state | control | 1024 | 1440 | 1920 | note |
|-------|---------|------|------|------|------|
| v11-step | head lines (READS/WRITES, object, system) | ok | ok | ok | one line each (checked by `_t1249`); always the system: "READS Opportunity from crm", "WRITES Account to salesforce", "WRITES Opportunity to — system not named" |
| v11-step | field rows and rules | ok | ok | ok | operators (operator, 2026-12-26): Amount "≥ 10000 & < 1e9 & matches ^[0-9]+$" breaking only at &; Status "= Won \| Closed Won"; LineItems[] list + [condition] "when Kind = TradeIn"; ClosedReason is_missing; Horizon is_null |
| v11-step | Technical details (closed / open) | ok | ok | ok | closed by default; open, a grid of raw attributes that wraps long values (no clipping: `_t1249` leg d measures it) |
| v11-step | edit attributes, + add input/output | ok | ok | ok | unchanged, below each block |
| stylea-step | head lines | ok | ok | ok | the ref is the object ("READS nid:attr-opportunity-id"); role in words |
| fields-edit | editor open | ok | ok | ok | head and op line stay; the fields are in the editor, not repeated |

Read per shot: no overlap or clipping; the verb colour marks every io start; each block has two disclosure lines ("Technical details", "edit attributes"), which slice B (T-1944) merges. `-panel-tech-end` shows the last outputs' open details (reviewer round 1 asked for it).

Round 1 of the review (amber, V on 2026-12-26) found two head lines wrapping and the open-details evidence incomplete; fixed: the head carries the short system only (derivation in tooltip and Technical details), the schema object is its file name, and `_t1249` now fails a wrapping head line. The operator then asked for: the system always shown with from/to ("system not named" when absent), conditions labelled, and operators (= ≥ ≤ > <, | and &, is_missing/is_null/is_present), all built and shown to the operator before the commit ("Yes, this is great").

## RCA

<!-- REQUIRED for bug-class tasks (workflow_type=build with bug-tag, OR title matches
     fix/bug/rca/broken/crash/error/regression/fail/hotfix).
     Non-bug-class tasks may leave this section empty or remove it.

     For bug-class, fill in:
       **Symptom:** what was observed (the user-facing manifestation).
       **Root cause:** the specific structural/logical gap — not "the code was wrong".
       **Why structurally allowed:** what in the framework/code/tooling let this go undetected.
       **Prevention:** what catches the next instance (test/lint/gate/doc/learning) — distinct from the fix itself.

     The completion gate (T-1550, G-019) blocks --status work-completed when
     bug-class AND this section is empty/template-only. Use --skip-rca to bypass (logged).
-->

## Evolution

<!-- REQUIRED for arc-tagged build tasks (tags include arc:*). Captures how
     understanding evolved during build — what was learned that wasn't known at
     filing, what in the original plan no longer fits, what triggered pivots
     or new sub-tasks. Mandatory at slice boundaries (when applicable) and
     before --status work-completed.

     Origin: T-1717 grill Q4 — "the understanding of what we need and want
     evolves with the process of materialisation." Structural counter to §ACD:
     spec-vs-build divergence is logged as soon as it happens, not lost as
     folklore.

     Format (one entry per slice boundary or significant insight):
       ### YYYY-MM-DD — [topic]
       - **What changed:** [what we learned that we didn't know at filing]
       - **Plan impact:** [what in the plan no longer fits]
       - **Triggered:** [new sub-task / pivot / scope cut, with task ID if filed]

     The completion gate (T-1718) blocks --status work-completed when this
     section exists but is empty/template-only. Use --skip-evolution to bypass
     (logged Tier-2). Non-arc tasks may leave this empty.
-->

## Recommendation

<!-- T-2945: same shape as inception.md's block — the gate that reads it
     (audit_inception_recommendation, lib/task-audit.sh:117) is shared, so the
     shape is copied rather than reinvented.

     REQUIRED once this task reaches partial-complete: Agent ACs done, at least
     one `### Human` AC still unticked. `lib/review.sh:205-211` (T-2421) BLOCKS
     `fw task review` emission for build/refactor/test/decommission tasks in that
     state with no substantive block here — the operator would otherwise open
     /review/<id> to a blank Recommendation card and be asked to approve a form.

     Not required while every Human AC is ticked or the task has none: the gate
     only fires on the partial-complete transition. It is here from the start so
     you write it while you still have the evidence, not when the gate refuses.

     Format (the parser wants the `**Recommendation:**` line at the start of a
     line; a leading `-` or `*` bullet is also accepted):
     **Recommendation:** GO / NO-GO / DEFER
     **Rationale:** Why (cite evidence — what shipped, what was proven, what remains)
     **Evidence:**
     - Finding 1
     - Finding 2

     DEFER is for evidence gaps, not confidence gaps (CLAUDE.md §Presenting Work
     for Human Review). If the artefact is complete and you still don't want to
     commit, that is a calibration failure — recommend GO or NO-GO.
-->

## Decisions

<!-- Record decisions ONLY when choosing between alternatives.
     Skip for tasks with no meaningful choices.
     Format:
     ### [date] — [topic]
     - **Chose:** [what was decided]
     - **Why:** [rationale]
     - **Rejected:** [alternatives and why not]
-->

## Decision

<!-- Filled at completion of inception tasks via:
     fw inception decide T-XXX go|no-go|defer --rationale "..."

     For non-inception tasks this section is ignored. Kept in template
     so `fw inception decide` (lib/inception.sh) finds the anchor heading
     without auto-creating; T-1832 added auto-create as fallback for
     legacy tasks lacking this section. -->

## Updates

### 2026-12-26T16:29:41Z — task-created [task-create-agent]
- **Action:** Created task via task-create agent
- **Output:** /opt/832-Workflow-designer/.tasks/active/T-1943-io-panel-slice-a-v11-io-as-a-read-only-h.md
- **Context:** Initial task creation

### 2026-12-26T18:25:46Z — status-update [task-update-agent]
- **Change:** status: captured → started-work
- **Change:** horizon: next → now (auto-sync)
