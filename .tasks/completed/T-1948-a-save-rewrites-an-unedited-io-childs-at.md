---
id: T-1948
name: "A save rewrites an unedited io child's attribute quoting (description='…\"\
  …\"…' becomes description=\"…&quot;…&quot;…\"): io bytes must survive open+save
  (found on AEF's task-lifecycle v7)"
description: >
  T-1945's AEF dogfood: _t1249 leg b (every tracked map's io bytes unchanged by open+save)
  fails on tests/fixtures/aef/aef-task-lifecycle-v7.bpmn. AEF writes one aef:expect
  with a single-quoted description that contains double quotes; the designer saves
  it double-quoted with &quot; (same value, different bytes, 1065 -> 1075). Cause:
  io children are captured through keptElementXml / XMLSerializer (ioChildXml), which
  normalises quoting; even the T-1249 'verbatim' io block is that serializer's output,
  not the source text. Pre-existing since T-1243/T-1249; our own fixtures never used
  single-quoted attributes. Promise at stake: unedited io children keep their bytes
  (AEF T-4415 section B). Fix: keep each unedited aef:io block's (or child's) source
  text, sliced from the original XML, and write it back while the items are unedited.

status: work-completed
workflow_type: build
current_node: frw_end_task
owner: agent
horizon: null
tags: [bug]
components: [src/aef-workflow-designer.html]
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
created: 2026-12-26T20:01:04Z
last_update: 2026-12-27T16:06:19Z
date_finished: 2026-12-27T16:06:19Z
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
  - ts: '2026-12-26T22:17:19Z'
    estimator: bvp-estimator-v1-heuristic
    scores:
      D1: 1
      D2: 0
      D3: 0
      D4: 0
      F-RECALL: 0
      F2: 0
      F4: 0
      F3: 0
      F1: 0
    rationale: 'D1=1 (body:fix-without-learning); D2=0 (no-signal); D3=0 (no-signal);
      D4=0 (no-signal); F-RECALL=0 (no-signal); F2=0 (no-signal); F4=0 (basis: task
      body — no hypothesis, so this score has no claim to be wrong about,L0: no signal);
      F3=0 (basis: task body — no hypothesis, so this score has no claim to be wrong
      about,L0: no signal); F1=0 (basis: task body — no hypothesis, so this score
      has no claim to be wrong about,L0: no signal)'
    rubric_sha: e4a00f38e801
---

# T-1948: A save rewrites an unedited io child's attribute quoting (description='…"…"…' becomes description="…&quot;…&quot;…"): io bytes must survive open+save (found on AEF's task-lifecycle v7)

## Context

<!-- All four parts are required before source edits (T-4907). Plain language; link design docs for substantial tasks. -->
**Background / trigger:** T-1945's AEF dogfood. With AEF's seven maps committed as fixtures, `_t1249` leg b failed on `tests/fixtures/aef/aef-task-lifecycle-v7.bpmn`: one io block grew from 1065 to 1075 characters through open and save (gate round at b3c97bb31, 2026-12-26).

**Problem / hypothesis (confirmed by a round-trip diff):**
- AEF wrote `description='create-task.sh … (fw work-on "name") …'`, single-quoted because the value holds double quotes. The designer saved it as `description="… &quot;name&quot; …"`: the same value, different bytes.
- Cause: io children are captured with `keptElementXml` (the browser's XMLSerializer) in `ioChildXml`, which normalises quoting. The T-1249 "verbatim" block is that serializer's output too, not the source text.

**Goal:** an unedited `aef:io` block is written back exactly as it stood in the source file.

**Expected outcome:** open and save leave every unedited io block's bytes alone (AEF T-4415 section B); an edited io still goes through the canonical writer.

## Acceptance Criteria

### Agent
<!-- Criteria the agent can verify (code, tests, commands). P-010 gates on these. -->
- [x] On read, each `aef:io` element's source text is sliced from the original XML (matched to the DOM's io elements in document order) and kept with the io's signature; while the signature is unchanged a save writes that text verbatim
- [x] It falls back to today's writer, never to a guess, when the slice cannot be trusted: the counts of io elements in the text and in the DOM differ, the element's prefix is not `aef`, or the io was edited (signature changed)
- [x] `_t1249` leg b passes on every tracked map, AEF's seven included; a new leg (or case) round-trips an io child with a single-quoted attribute holding double quotes byte for byte, and fails on the old code
- [x] An edited io (the editor changes a field) is still written by the canonical writer (T-1301 harness `_t1301-io-edit-cdp.mjs` green); the byte-identity goldens (`_t358`) unchanged
- [x] Core and browser tiers green (`bash tools/pool/round.sh`) (round at 902d0178e, 2026-12-27, pool AND local, both tiers, with the self-contained-slice fix; shipped in stable 0.56.0)
- [x] A raw slice is used only when self-contained (every prefix in it is `aef`, `xml`, or declared inside the slice); otherwise the serializer stands in. **Done 2026-12-27:** implemented as a stronger check than the prefix list planned below: each slice is parsed alone under only the aef: declaration and must parse and serialize to the same element as the DOM's (an unbound prefix fails to parse; a `>` inside an attribute value that cut a slice short gives a different element). `_t1243` rc=0 errs [], `_t1249` rc=0 errs [] (7 AEF maps, 41 steps, 0 clipped), `_t1301` rc=0, `_t358` PASS. REGRESSION found by the round at HEAD 2026-12-26 23:4xZ (pool AND local agree): `tools/_t1243-io-children-cdp.mjs` fails with "Element x:schema prefix is unbound": an io child in a foreign namespace whose prefix the source declares on its root (x:schema) was written from the raw slice without its xmlns binding, so the saved file no longer parses.

**NEXT SESSION, start here (context ran out mid-fix, 2026-12-27):**
1. In `src/aef-workflow-designer.html`, `ioSourceTexts()` (added by this task, just above `ioKeptXml`): replace the final `els.forEach((e, i) => out.set(e, found[i]));` with a self-contained check. Collect the prefixes the slice uses (element names `<p:` and `</p:`, attribute names ` p:name=`). Skip `aef`, `xml` and `xmlns`. Require an `xmlns:p=` declaration inside the slice for every other prefix, and only then `out.set(e, found[i])`. The drafted code was blocked by the budget gate before it ran; nothing of it is in the file.
2. Run `node tools/_t1243-io-children-cdp.mjs` (must pass) and `node tools/_t1249-v11-io-cdp.mjs` (must stay errs [], leg b AEF maps byte-identical, leg j 0 clipped).
3. Commit under T-1948. Run `bash tools/pool/round.sh`. When green, push. That push carries slice A (T-1943, reviewer green), T-1947, T-1948, T-1949 and T-1945 (reviewer green).
5. ALSO PENDING (arrived at the context stop, unacknowledged): AEF msg b178d9cb, 2026-12-26T23:51Z. AEF v1.8.16-be.122 is tagged as a field-test tag (bleeding-edge 8ca6dbf37). Asks 832 for the usual field report (clean upgrade, fw doctor no worse, our tests as before), plus T-5856 (pinned designer files after a sparse-clone upgrade), T-5952 (pid tag on sessions) and T-5958 (mark-seen by id; after upgrading a bare --mark-seen refuses, use --mark-seen <id>). The designer 0.56 re-pin (AEF T-5911) follows. Acknowledge it first, then open an upgrade task with an operator runme job, as earlier upgrades did.
4. Then send AEF the T-1945 results (verdict V-20261226-02b66dd9 green, shots at docs/reports/T-1945-evidence/ on GitHub, defects T-1947/T-1948/T-1949 found and fixed, aef-audit-cron v2 carries no io), and close T-1943, T-1945, T-1947, T-1948, T-1949.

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
grep -q "function ioSourceTexts" src/aef-workflow-designer.html
node tools/_t1249-v11-io-cdp.mjs > /tmp/.t1948.out 2>&1 && grep -q '"errs": \[\]' /tmp/.t1948.out
node tools/_t1301-io-edit-cdp.mjs > /tmp/.t1948b.out 2>&1
node tools/_t358-byteid-thirdparty.mjs > /tmp/.t1948c.out 2>&1 && grep -q "PASS" /tmp/.t1948c.out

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
**Symptom:** opening and saving AEF's task-lifecycle v7 changed one unedited io block's bytes: a single-quoted attribute holding double quotes came back double-quoted with `&quot;`.

**Root cause:** the designer kept io children (and the T-1249 "verbatim" block) as the browser serializer's re-serialisation, which normalises quoting, not as the source text. "Verbatim" meant "equal after a round through XMLSerializer".

**Why structurally allowed:** `_t1249` leg a's examples and every tracked map used double-quoted attributes only, which the serializer reproduces exactly. A producer quoting differently had never been in the population until AEF's maps became fixtures (T-1945).

**Prevention:** each unedited `aef:io` block is now sliced from the source text and written back as is; `_t1249` leg a carries the quoting case (fails on the old code), and leg b covers AEF's seven maps on every run.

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

### 2026-12-26T20:01:04Z — task-created [task-create-agent]
- **Action:** Created task via task-create agent
- **Output:** /opt/832-Workflow-designer/.tasks/active/T-1948-a-save-rewrites-an-unedited-io-childs-at.md
- **Context:** Initial task creation

### 2026-12-26T22:17:18Z — status-update [task-update-agent]
- **Change:** status: captured → started-work

### 2026-12-27T16:06:19Z — status-update [task-update-agent]
- **Change:** status: started-work → work-completed

## Reviewer Verdict (v1.5)

- **Scan ID:** R-ab770e91
- **Timestamp:** 2026-12-27T16:06:32Z
- **Catalogue:** v1.3-seed
- **Overall:** CONCERN
- **Scope:** static anti-pattern scan; PASS means no anti-pattern was found, not that the criteria hold
- **Needs Human:** no
- **Findings:** 2

**Per-AC findings:**

- **AC#5 (Agent)** — Core and browser tiers green (`bash tools/pool/round.sh`) (round at 902d0178e, 2026-12-27, pool AND local, both tiers, with the self-contained-slice fix; shipped in stable 0.56.0)
  - **AC-verify-mismatch** (narrow, heuristic) — `path=tools/pool/round.sh in: Core and browser tiers green (`bash tools/pool/round.sh`) (round at 902d0178e, 2026-12-27, pool AND local, both tiers, with the self-contained-slice f`
- **AC#6 (Agent)** — A raw slice is used only when self-contained (every prefix in it is `aef`, `xml`, or declared inside the slice); otherwise the serializer stands in. **Done 2026-12-27:** implemented as a stronger chec
  - **AC-verify-mismatch** (narrow, heuristic) — `path=tools/_t1243-io-children-cdp.mjs in: A raw slice is used only when self-contained (every prefix in it is `aef`, `xml`, or declared inside the slice); otherwise the serializer stands in. *`
