---
id: T-1554
name: "An exported picture does not carry the designer's fonts: PNG text is drawn
  with the host's fallback fonts"
description: >
  Found building T-1550 (2026-12-05), by looking at an exported PNG: the map on screen
  is drawn with the designer's embedded fonts (Outfit, JetBrains Mono, @font-face
  data URIs in the page), but Export > PNG draws buildExportSvg()'s SVG as an image,
  and an image sees only the host's fonts. On a host without Outfit (this one; most
  consumers' machines) every label comes out in the host's sans and every id in its
  monospace, while the text was laid out by measuring Outfit: other letter widths
  than the boxes were sized for. Export > SVG has the same gap in any viewer without
  the fonts. The same in a browser by hand as through designer.mjs export (byte-identical,
  T-1550). Likely fix: embed the used @font-face rules in the exported SVG (a change
  of exported bytes: goldens, UI review on screenshots). Until then designer.mjs export
  says which fonts the host lacks.

status: work-completed
workflow_type: build
current_node: frw_end_task
owner: agent
horizon: null
tags: [designer, export, bug]
components: [src/aef-workflow-designer.html, tests/run-bridge-tests.sh, tests/test_t1550_export.py, tools/_t1554-export-fonts-cdp.mjs, tools/designer.mjs]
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
created: 2026-12-05T01:23:06Z
last_update: 2026-12-05T15:48:38Z
date_finished: 2026-12-05T15:48:38Z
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
  - ts: '2026-12-05T03:28:05Z'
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
      F1: 2
    rationale: 'D1=1 (body:fix-without-learning); D2=0 (no-signal); D3=0 (no-signal);
      D4=0 (no-signal); F-RECALL=0 (no-signal); F2=0 (no-signal); F4=0 (basis: task
      body — no hypothesis, so this score has no claim to be wrong about,L0: no signal);
      F3=0 (basis: task body — no hypothesis, so this score has no claim to be wrong
      about,L0: no signal); F1=2 (basis: task body — no hypothesis, so this score
      has no claim to be wrong about,L2:keyword=export)'
    rubric_sha: e4a00f38e801
---

# T-1554: An exported picture does not carry the designer's fonts: PNG text is drawn with the host's fallback fonts

## Context

<!-- All four parts are required before source edits (T-4907). Plain language; link design docs for substantial tasks. -->
**Background / trigger:** found building T-1550 (2026-12-05) by looking at an exported PNG of
tests/fixtures/aef-bpmn/s4-exemplar.bpmn: the labels are in the host's sans and the ids in its monospace, not in the
designer's Outfit and JetBrains Mono. Greenfield exports PNGs several times a week for Word documents (msg b55b0792).

**Problem / hypothesis:** the page embeds its fonts as `@font-face` data URIs (14 rules; variable fonts, so each
family's data is the same file at every weight). `buildExportSvg()` (T-1440) inlines each element's computed
`font-family` but not the fonts. Export > PNG draws that SVG as an image, and an image sees only the fonts inside it and
the host's: on a host without the two families (most consumers') every text is drawn in a fallback, while the designer
sized boxes and wrapped names by measuring Outfit. Export > SVG has the same gap in any viewer without them; the PDF
sheet is drawn inside the page and has the fonts.

**Goal:** an exported picture carries the fonts its text uses, so SVG and PNG look like the map on screen on any host.

**Expected outcome:** `buildExportSvg()` adds the `@font-face` rules its own text needs (by family and by the
characters used, one rule per font file), from the page's own rules; a PNG drawn from it shows Outfit and JetBrains
Mono on a host that has neither; pictures grow by the font data only (about 85 KB for Latin text); the PDF sheet is
unchanged in look; `designer.mjs export` reports the fonts as carried.

## Acceptance Criteria

### Agent
<!-- Criteria the agent can verify (code, tests, commands). P-010 gates on these. -->
- [x] `buildExportSvg()` embeds, from the page's own `@font-face` rules, exactly the font files its text needs: by first family of each text element and the characters drawn in it (unicode-range), one rule per distinct font file with the weight range it serves; a map with only Latin text carries 2 files, one with extended-Latin names also their ext files; no text, no fonts
- [x] A PNG exported on a host WITHOUT the two families is drawn in them: measured (the text's pixels equal a reference drawn with the page's fonts, and differ from the fallback drawing) and looked at; the PNG is complete on the first draw (no race between the image's load and its fonts: 20 exports in a row are byte-identical)
- [x] The exported SVG stays standalone (no external reference), parses as XML, and is deterministic (two exports of one map are byte-identical); size growth is the font data only and is reported in the task
- [x] The PDF sheets (one page, readable pages) look as before: the inline copy's font rules do not change what is printed — measured on the A4 sheet: its 17 texts are laid out at the same widths with and without the picture's own font rules (F7; they repeat the page's rules); T-1440's PDF legs (step names in the printed PDF, arrowheads resolve inside the sheet) pass unchanged; the readable-pages sheet uses the same `buildExportSvg()` output and was not measured separately
- [x] `tools/designer.mjs export`: a picture that carries a family does not report it as missing (`fonts: {asked, carried, missing}`); through 0.55.0-be.1 it still reports them missing; `tests/test_t1550_export.py` covers both
- [x] Tested (`tools/_t1554-export-fonts-cdp.mjs`, a browser leg): the criteria above with teeth (dist 0.55.0-be.1 fails the font legs)
- [x] `bash tools/person-sees-gate.sh` exits 0; browser tier and core green before the push; the release notes for 0.55.0 say what changed in exported pictures (bytes and size) — the gate exit 0 twice (after the change, and after the catch fix, 244 s); browser and core green on the pool AND here at 99df31bc1 (a quiet-host run); notes under "Waiting for the next cut"

### Human
- [x] [REVIEW] Exported pictures show the designer's fonts and nothing else changed
  **Judged by:** the independent reviewer (`fw reviewer judge T-1554 --criterion 1`), on the pictures listed in `## Visual Verification`
  **Steps:**
  1. Open the before/after PNG pairs listed in this task's `## Visual Verification` (three maps, 1x and 2x)
  2. In each "after": labels are in Outfit (geometric, round `a` and `g`), ids in JetBrains Mono; no text overflows its box, and no label is cut or covered that was whole in "before"; arrowheads and colours are as in "before"
  3. Compare each "after" with the screenshot of the same map on screen in the designer (`s4-`, `audit-`, `greenfield-screen-1440.png`): the same letter shapes
  **Not judged here:** labels that are covered in "before" and "after" alike (four ids in the audit map, two "(task)" tags in the Greenfield map). They are a defect, not accepted: 832 T-1556 fixes them, and the next cut waits for it (operator, 2026-12-05: "we need to find a solution for that… we don't want to accept it"). The wording was revised after round 1, where the codex seat read "no label is cut" literally.
  **Expected:** every "after" picture has the designer's two fonts, text fits its boxes as on screen, nothing that was right in "before" is worse in "after"
  **If not:** name the map, the element and what is wrong (cut, overflow, wrong font, missing glyph)
  **Reviewer verdict:** green V-20261205-c8f013e7 — reviewer-judge-t-1554-r5-antigravity-317ef4d5e857:antigravity (rung rung-5-panel:antigravity), digest bd54b474c506; dispatch judge-t-1554-r5-antigravity-317ef4d5e857; evidence: .context/reviews/evidence/T-1554/AC1-judge-t-1554-r5-antigravity-317ef4d5e857.md; ledger .context/reviews/verdicts.jsonl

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
node tools/_t1554-export-fonts-cdp.mjs
node tools/_t1440-picture-export-cdp.mjs
python3 tests/test_t1550_export.py
grep -q '^leg browser "_t1554-export-fonts-cdp" _leg_t1554$' tests/run-bridge-tests.sh
grep -q 'An exported picture carries its fonts (T-1554' docs/releases/RELEASE-NOTES-0.55.0.md

## Visual Verification

What changed is the exported picture, not the screen (the person-sees gate covers the screen). Pictures made on this
host, which has neither Outfit nor JetBrains Mono installed (measured: `fonts.missing` through 0.55.0-be.1), with
`node tools/designer.mjs export`: "before" through `dist/aef-workflow-designer-0.55.0-be.1.html`, "after" through
`src/aef-workflow-designer.html`. Three maps, 1x and 2x, in `docs/reports/T-1554-evidence/`:

- `s4-before-1x.png`, `s4-after-1x.png`, `s4-before-2x.png`, `s4-after-2x.png` (tests/fixtures/aef-bpmn/s4-exemplar.bpmn)
- `greenfield-before-1x.png`, `greenfield-after-1x.png`, `greenfield-before-2x.png`, `greenfield-after-2x.png` (Greenfield's sample, Dutch labels, phase rows)
- `audit-before-1x.png`, `audit-after-1x.png`, `audit-before-2x.png`, `audit-after-2x.png` (examples/aef-processes/rendered/audit-process.bpmn, the longest step names)
- on screen, for the letter shapes: `s4-screen-1440.png`, `audit-screen-1440.png`, `greenfield-screen-1440.png` (the designer at 1440x900, 2x pixels; each in its own fresh browser profile)

| picture | what was read | before | after | note |
|---------|---------------|--------|-------|------|
| s4 2x | pool title, lane names, 3 handoff labels, task name, 5 ids | host sans / host mono | Outfit / JetBrains Mono | "ff" ligature in "handoff" and "workflow", single-storey a: Outfit; ids with JetBrains Mono's underscore and zero |
| s4 2x | boxes, flows, arrowheads, lane bands, colours | ok | ok | identical positions; nothing but text differs |
| greenfield 1x | 19 task names in their boxes, 2 phase rows (9 names), pool title, flow labels (trigger, wel, niet), gateway name, end event name | fits, close to the edge in 3-line names | fits with margin | no name cut, none over its box; line breaks as before (the designer wrapped for Outfit) |
| greenfield 1x | ids under each step | host mono | JetBrains Mono | the two Novis steps' "(task)" tags lie under the boxes above them in BOTH: the map's own layout, not this change |
| audit 1x | 7 task names (up to 4 lines), 2 gateway names, 3 end event names, flow labels | fits | fits | the 4-line names fill their boxes in both; ids under the stacked steps are half behind the next box in BOTH (the map's layout) |
| audit: after vs on screen | the same step names | - | same letter shapes and the same line breaks as `audit-screen-1440.png` | "Compliance / checks (task / refs, gates, / structure)" in four lines in both |

Measured beside the reading (`tools/_t1554-export-fonts-cdp.mjs`): the PNG's pixels equal a drawing of the same SVG
with all 14 of the page's font rules and differ from one with none (F3); the first PNG after opening equals each of 20
(F4); an SVG grows by exactly the font data, 85,574 bytes for each of the three maps (39,654 to 125,228; 158,203 to
243,777; 86,122 to 171,696), a PNG stays about the same size.

| greenfield: after vs on screen | the first six step names, the two phase rows, the pool title | - | same letter shapes and the same line breaks as `greenfield-screen-1440.png` | "Knop “Tacton” / (status: Needs / Analysis)" in three lines in both; the notices above the map are the designer's own for a map from another tool |

**Review, round 1 (2026-12-05, `fw reviewer judge T-1554 --criterion 1`, rung 5, revision 1a17423e8): split.**
- claude-code seat: **green**.
- codex seat: **red**, on two points, neither about the fonts (it found Outfit and monospaced ids in every "after",
  letter shapes equal to the screen, and boxes, connectors, arrowheads and colours unchanged):
  1. "no label is cut" fails literally: the four audit ids and the two Greenfield "(task)" tags are partly covered, in
     "before" and "after" alike. The criterion did not exempt what was already so. Filed as its own defect, T-1556.
  2. no on-screen shot of the Greenfield map was supplied. Now supplied (`greenfield-screen-1440.png`); the first
     take of the two others showed a "Restored your unsaved work" banner from the shot script (two maps in one
     profile), so all three were taken again, each in a fresh profile.
- Open with the operator: the criterion's wording (cut labels that were already cut before this change), then round 2.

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

**Symptom:** a PNG exported from the designer showed every label in the machine's fallback sans and every id in its
fallback monospace, not in Outfit and JetBrains Mono as on screen, on any machine without the two fonts installed.
Text sat in boxes sized for other letter widths. An exported SVG had the same gap in any viewer without the fonts.

**Root cause:** `buildExportSvg()` (T-1440) made the picture standalone for PAINT (it inlines each element's computed
fill, stroke and `font-family`) and not for FONTS: the font files live in the page's `@font-face` rules, which the
copy did not carry. Export > PNG draws that SVG through an `<img>`, and an image document sees only the fonts inside
itself and the host's, never the embedding page's.

**Why structurally allowed:** every check of the export measured structure and colour, never the typeface:
T-1440's legs assert that the SVG parses, has the step names, no remote reference, the paper palette and the right
PNG size. They ran on hosts without the fonts and passed, because a fallback font satisfies all of them. The
person-sees gate looks at the screen, where the page's fonts apply, not at exported files. And T-1440's own review
read its pictures for layout and colour (the spike's "black bars"), on the machine that made them. Blind since
0.44.0 (eleven releases); found only when a picture was looked at for another reason (T-1550).

**Prevention:** browser leg `_t1554-export-fonts-cdp` compares the PNG's pixels with a drawing that has all the
page's font rules and with one that has none, so a picture in a fallback font is red on any host without the fonts
(F3), and it says so, not passes, on a host that has them. `designer.mjs export` reports `fonts: {asked, carried,
missing}` for every picture, so a consumer's own export names a font it does not carry. Learning recorded: an
artifact made "standalone" must be checked on what it LOOKS like without its origin, not only on what it references.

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

### 2026-12-05T01:23:06Z — task-created [task-create-agent]
- **Action:** Created task via task-create agent
- **Output:** /opt/832-Workflow-designer/.tasks/active/T-1554-an-exported-picture-does-not-carry-the-d.md
- **Context:** Initial task creation

### 2026-12-05T03:28:04Z — status-update [task-update-agent]
- **Change:** status: captured → started-work
- **Change:** horizon: next → now (auto-sync)

### 2026-12-05T15:48:38Z — status-update [task-update-agent]
- **Change:** status: started-work → work-completed

## Reviewer Verdict (v1.5)

- **Scan ID:** R-560d2bc7
- **Timestamp:** 2026-12-05T15:49:21Z
- **Catalogue:** v1.3-seed
- **Overall:** CONCERN
- **Scope:** static anti-pattern scan; PASS means no anti-pattern was found, not that the criteria hold
- **Needs Human:** no
- **Findings:** 2

**Per-AC findings:**

- **AC#5 (Agent)** — `tools/designer.mjs export`: a picture that carries a family does not report it as missing (`fonts: {asked, carried, missing}`); through 0.55.0-be.1 it still reports them missing; `tests/test_t1550_ex
  - **AC-verify-mismatch** (narrow, heuristic) — `path=tools/designer.mjs in: `tools/designer.mjs export`: a picture that carries a family does not report it as missing (`fonts: {asked, carried, missing}`); through 0.55.0-be.1 i`
- **AC#7 (Agent)** — `bash tools/person-sees-gate.sh` exits 0; browser tier and core green before the push; the release notes for 0.55.0 say what changed in exported pictures (bytes and size) — the gate exit 0 twice (afte
  - **AC-verify-mismatch** (narrow, heuristic) — `path=tools/person-sees-gate.sh in: `bash tools/person-sees-gate.sh` exits 0; browser tier and core green before the push; the release notes for 0.55.0 say what changed in exported pictu`
