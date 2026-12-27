---
id: T-1946
name: "Give our own 24 maps v1.1 io where their source supports it, so our dogfood
  exercises the io hierarchy"
description: >
  Inception: Give our own 24 maps v1.1 io where their source supports it, so our dogfood
  exercises the io hierarchy

status: work-completed
workflow_type: inception
current_node: frw_end_task
owner: human
horizon: null
tags: []
components: []
related_tasks: []
waiting_on: agent
revisit_at: 2027-01-02
created: 2026-12-26T19:03:24Z
last_update: 2026-12-27T19:32:41Z
date_finished: 2026-12-27T19:32:41Z
# revisit_at: YYYY-MM-DD          # T-1451: set on DEFER decisions to enable G-053 daily revisit scan
# revisit_evidence_needed:        # T-1451: one-line description of what evidence makes the revisit actionable
# ── Inception scoring exception (T-2186 Slice 2 / T-2188). See 050-Inceptions.md §Scoring Exception. ──
#
# T-865 (operator-directed 2026-09-26): the two values below are PLACEHOLDERS, not an assessment. The BVP
# estimator ignores any value without `<field>_source: human` and estimates it from this task's own text, so a
# 0.5 nobody chose no longer ranks as "judged middling". They stay filled because AEF's T-2188 schema hook
# refuses an edit to an inception without them (T-1178; T-865 had deleted them before that hook arrived here).
#
# TO OVERRIDE. Set the value AND its source, and it becomes sticky — no automatic pass will ever change it again:
#
#   voi_score: 0.9
#   voi_score_source: human
#
target_blast_radius: 3            # int 0..9. Anticipated component count of the build work this inception would authorise on GO.
                                  # Substitutes for the absent components: list in the F8 cost formula (040). Required.
                                  # Guide: 0=docs only, 1=single file, 3=small subsystem (S), 5=cross-subsystem (M), 7=multi-arc (L), 9=framework-wide (XL).
voi_score: 0.5                    # float 0..1. Value of Information — expected value of resolving this question,
                                  # independent of build cost. Higher when answer affects many tasks or unblocks a strategic decision. Required.
bvp_scores_proposed:
  - ts: '2026-12-26T19:03:44Z'
    estimator: bvp-estimator-v1-heuristic
    scores:
      D1: 1
      D2: 1
      D3: 1
      D4: 1
      F-RECALL: 1
      F2: 1
      F4: 1
      F3: 1
      F1: 1
    rationale: D1=1 (voi:no-leverage-signal (measured low, not unassessed)); 
      D2=1 (voi:no-leverage-signal (measured low, not unassessed)); D3=1 
      (voi:no-leverage-signal (measured low, not unassessed)); D4=1 
      (voi:no-leverage-signal (measured low, not unassessed)); F-RECALL=1 
      (voi:no-leverage-signal (measured low, not unassessed)); F2=1 
      (voi:no-leverage-signal (measured low, not unassessed)); F4=1 
      (voi:no-leverage-signal (measured low, not unassessed)); F3=1 
      (voi:no-leverage-signal (measured low, not unassessed)); F1=1 
      (voi:no-leverage-signal (measured low, not unassessed))
    rubric_sha: e4a00f38e801
---

# T-1946: Give our own 24 maps v1.1 io where their source supports it, so our dogfood exercises the io hierarchy

## Problem Statement

<!-- What problem are we exploring? For whom? Why now? -->

## Hypothesis

<!-- REQUIRED before a GO decision (T-866, arc-004). Fill the three blanks below and
     delete this comment. Keep the three phrases — the gate looks for them.

     NOT EVERY INCEPTION HAS ONE, and that is fine. "Research how X works" produces
     understanding, not a delivered outcome, and forcing it into "we will achieve
     <outcome>" would manufacture a fake claim to satisfy a gate — which teaches
     authors to write fiction and is worse than no gate at all.

     If this is that kind of inception, set in the frontmatter:

         inception_kind: research

     and delete this section. The gate then passes. Declare it NOW, while framing the
     work — not later at the decision, when you know whether the hypothesis would have
     been inconvenient. The count of research inceptions is reported, so if the
     exemption quietly becomes the default that is visible rather than silent.

     This is the form the BVP scoring method expects. Every support score in this
     task's value-driver table is an ARGUMENT ABOUT THIS SENTENCE: "support 5 on
     Reliability" means something only once the sentence says what success looks
     like. Without it a score can rank but cannot be wrong, because there is no
     claim for it to be wrong about.

     THE THIRD CLAUSE IS THE ONE THAT BITES. It has to be checkable by someone who
     was not in the room and who reads this in three months. A number, a count, a
     threshold, a named state.

       no  — "...when the system is better"
       no  — "...when the team is more productive"
       yes — "...when 5 consecutive fire-suppression tests pass at every equipped site"
       yes — "...when fw audit reports 0 failures for 3 consecutive nightly runs"
       yes — "...when the importer no longer fabricates a lane for input that has none"

     Writing it is genuinely hard. You are not expected to start from blank: the
     estimator drafts one from this task's own text, and you correct it. Your
     correction is sticky — set `hypothesis_source: human` in the frontmatter and no
     automatic pass will ever overwrite it. -->

We believe that giving task-lifecycle, inception-lifecycle and tier0-escalation v1.1 io from AEF's field catalog (object, system, fields), expectations on state values, and branch conditions written against those field paths,
we will achieve maps whose data the designer, the validator and AEF can check, instead of drawings whose io and conditions are free text.
We will know that we are successful when we see, on all three maps: `validate-workflow.py --coverage` io at N/N (every step in a system lane carries io, today 1/5, 3/6 and 1/4), every branch condition naming a field path that an upstream io writes, 0 errors under `--field-catalog .agentic-framework/policy/aef-field-catalog.json`, and the corpus round-trip, byte-golden and Clean-position legs still green.

## Assumptions

<!-- Key assumptions to test. Register with: fw assumption add "Statement" --task T-XXX -->

## Open Questions

<!-- T-2190 (T-2186 Slice 4): every IW-N question must be disposed before
     --status work-completed. Disposition gate (agents/task-create/update-task.sh
     check_disposition_gate) refuses on under-disposed inceptions.

     Per-question shape:

       - **IW-1: <question text>**
         confidence: 0-3      (your confidence in your current answer; 0=guess, 3=verified)
         disposition: answered | deferred | dissolved
         rationale: <one-line evidence — file:line, decision id, dialogue ref>

     Never bare yes/no — the gate refuses bare checkboxes. See 050-Inceptions.md
     §Disposition Gate. Bypass: --skip-disposition-gate "rationale" (direct) or
     FW_SKIP_DISPOSITION_GATE=1 (env-var, T-1890 producer/consumer parity).
-->
- **IW-1: Which of our 24 maps describe processes whose objects and systems a source names (AEF's own lifecycle: Task, Inception, Decision, ...), and which are overviews where io would be invented?**
  confidence: 2
  disposition: answered
  rationale: AEF's field catalog (.agentic-framework/policy/aef-field-catalog.json at be.123: 299 fields, 29 entities) names the objects of most maps: task (task-lifecycle, task-gate), inception/inception_decision/inception_question (inception-lifecycle, inception-review), tier0_* (tier0-escalation), session/handover (session-handover, session-capture, resume-status), learning/pattern/assumption (promotion-pipeline, assumption-validation), verdict (review-emission), dispatch* (cross-host-dispatch), arc/episodic (arc-lifecycle), bypass_entry (git-commit-flow), budget/restart_signal (context-memory). Overviews with no catalog object (error-escalation-ladder, fabric-blast-radius, harvest-pipeline, upgrade-process, release-pipeline, audit-process, healing-loop, revisit-due-scan, verification-gate) would get io only where their documentation names a record; otherwise none rather than invented
- **IW-2: What is the source for each map's objects, fields and expectations: the map's own documentation lines, AEF's field catalog (keyRole state, entities), the framework's task template, or nothing?**
  confidence: 2
  disposition: answered
  rationale: objects and fields from AEF's catalog (refs such as aef.task.status, each with its own source file in the catalog row); expectations (state values) from the catalog's value sources and the map's own documentation lines; conditions rewritten against those field refs (aef.task.status == work-completed) instead of free variables (${exempt == true}). The catalog has no keyRole "state" yet (asked of AEF, msg 3e0a42b9), so state expectations name the field directly until it does
- **IW-3: What does adding v1.1 io change for the corpus and its gates: byte goldens, the corpus round-trip legs, Clean layout positions, the dogfood comparison, and the validator under --strict?**
  confidence: 1
  disposition: deferred
  rationale: measured in the pilot rather than guessed: the pilot's three maps go through the corpus round-trip legs, the byte goldens (_t358/_t308 re-recorded deliberately if they include the maps), Clean layout (io badges may move labels), the dogfood comparison and --strict; anything that breaks becomes the full roll-out's checklist
- **IW-4: Is it one task per map, a pilot on two or three maps first, or not worth it beside AEF's maps as fixtures (T-1945)?**
  confidence: 2
  disposition: answered
  rationale: a pilot on three maps first (task-lifecycle, inception-lifecycle, tier0-escalation: richest catalog objects, mirrored by AEF's own v7/v4 maps, so the result can be compared with AEF's modelling), one build task; then one task per remaining map with a source. Worth it: AEF's maps as fixtures test the designer, but our corpus is what our gates, dogfood and README show, and today it carries no v1.1 io (7/110 system-lane steps with any io, 0 v1.1; operator's question 2026-12-27)

## Exploration Plan

<!-- How will we validate assumptions? Spikes, prototypes, research? Time-box each. -->

## Technical Constraints

<!-- What platform, browser, network, or hardware constraints apply?
     For web apps: HTTPS requirements, browser API restrictions, CORS, device support.
     For hardware APIs (mic, camera, GPS, Bluetooth): access requirements, permissions model.
     For infrastructure: network topology, firewall rules, latency bounds.
     Fill this BEFORE building. Discovering constraints after implementation wastes sessions. -->

## Scope Fence

<!-- What's IN scope for this exploration? What's explicitly OUT? -->

## Acceptance Criteria

### Agent
<!-- @auto-tick-on-decide -->
- [x] Problem statement validated
<!-- @auto-tick-on-decide -->
- [x] Assumptions tested
<!-- @auto-tick-on-decide -->
- [x] Recommendation written with rationale

### Human
<!-- @auto-tick-on-decide -->
- [x] [REVIEW] Review exploration findings and approve go/no-go decision
  **Steps:**
  1. Run: `fw task review T-XXX` (opens Watchtower with recommendation, assumptions, research artifacts)
  2. Review the Agent Recommendation section and go/no-go criteria evaluation
  3. Record decision via the Watchtower form or the command shown alongside the QR code
  **Expected:** Decision recorded, task completed
  **If not:** Ask agent for clarification on specific findings
  **Why you:** direction — what our own reference maps claim about objects and systems is the operator's call, and `fw inception decide` is the operator's

## Go/No-Go Criteria

<!-- Fill these BEFORE writing the recommendation. The placeholder detector will block review/decide if left empty. -->
**GO if:**
- A source names the objects and fields of at least the pilot maps (AEF's field catalog does: task, inception, tier0_*)
- The pilot is bounded (three maps, one build task) and its effect on the corpus gates can be measured and reverted

**NO-GO if:**
- The io would have to be invented (no source for the objects), or
- Adding it breaks the corpus gates in ways that cost more than the io gives (measured in the pilot, IW-3)

## Verification

# Shell commands that MUST pass before work-completed. One per line.
# Lines starting with # are comments (skipped). Empty lines ignored.
# For inception tasks, verification is often not needed (decisions, not code).
#
# Toolchain hint (L-291): if a GO decision will mean editing *.vbproj/*.csproj/*.xaml,
# *.go, Cargo.toml, tsconfig.json, or pom.xml in the build task, plan to add the
# matching build command (dotnet build / go build / cargo check / tsc --noEmit /
# mvn compile) to that build task's ## Verification — P-011 only runs what you write.

## Recommendation

**Recommendation:** GO (pilot first)

**Recommendation rationale (2026-12-27):** the operator asked whether our maps (and AEF's) are really populated with io, state and conditions; measured, ours are not: 7 of 110 system-lane steps carry any io, none v1.1, and all 113 branch conditions are free BPMN expressions tied to no field. AEF's field catalog names the objects of most of our maps (IW-1, IW-2), so the io need not be invented. Pilot on task-lifecycle, inception-lifecycle and tier0-escalation as one build task: v1.1 io from the catalog (object, system, fields), expectations on state values, conditions rewritten against field refs; measure what it does to the corpus gates (IW-3) before rolling out map by map. The --coverage figures before and after are the evidence (state becomes measurable once AEF marks keyRole "state", asked in msg 3e0a42b9).

**Rationale:**

Operator, 2026-12-26: our own workflows should be updated so the designer's io hierarchy (T-1943) is exercised on our maps too. Today all 43 io in our 24 maps are plain v1 (name, type, required). Adding objects, systems, fields and expectations is authoring: it must come from what each map's source says (and AEF's field catalog for AEF's own objects), never invented.

**Evidence:**

<!-- Add evidence bullets as exploration progresses (file paths,
     commit hashes, test results). The filing-time recommendation
     can be revised before fw inception decide. -->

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

**Decision**: GO

**Rationale**: Operator 2026-12-27: go ahead with the pilot. Our 24 maps carry no v1.1 io (7/110 system-lane steps with any io) and conditions tied to no field; AEF field catalog names the objects of most maps. Pilot first on task-lifecycle, inception-lifecycle, tier0-escalation (one build task), measuring the effect on the corpus tests before a map-by-map roll-out.

**Date**: 2026-12-27T19:32:40Z

## Updates

<!-- Auto-populated by git mining at task completion.
     Manual entries optional during execution. -->

### 2026-12-26T19:03:42Z — status-update [task-update-agent]
- **Change:** status: captured → started-work

### 2026-12-27T19:32:40Z — inception-decision [inception-workflow]
- **Action:** Recorded inception decision
- **Decision:** GO
- **Rationale:** Operator 2026-12-27: go ahead with the pilot. Our 24 maps carry no v1.1 io (7/110 system-lane steps with any io) and conditions tied to no field; AEF field catalog names the objects of most maps. Pilot first on task-lifecycle, inception-lifecycle, tier0-escalation (one build task), measuring the effect on the corpus tests before a map-by-map roll-out.

### 2026-12-27T19:32:41Z — status-update [task-update-agent]
- **Change:** status: started-work → work-completed
- **Reason:** Inception decision: GO

## Reviewer Verdict (v1.5)

- **Scan ID:** R-ce7229b7
- **Timestamp:** 2026-12-27T19:32:44Z
- **Catalogue:** v1.3-seed
- **Overall:** CONCERN
- **Scope:** static anti-pattern scan; PASS means no anti-pattern was found, not that the criteria hold
- **Needs Human:** no
- **Findings:** 3

**Verification-level findings:**

  1. **disposition-incomplete** (partial, heuristic) @ ## Open Questions: IW-1
     - evidence: `IW-1 disposition='answered' but rationale has no evidence citation (T-NNNN, file:line, docs/reports/, G-/L-/D-id, dialogue-log, or commit hash)`
  2. **disposition-incomplete** (partial, heuristic) @ ## Open Questions: IW-2
     - evidence: `IW-2 disposition='answered' but rationale has no evidence citation (T-NNNN, file:line, docs/reports/, G-/L-/D-id, dialogue-log, or commit hash)`
  3. **disposition-incomplete** (partial, heuristic) @ ## Open Questions: IW-4
     - evidence: `IW-4 disposition='answered' but rationale has no evidence citation (T-NNNN, file:line, docs/reports/, G-/L-/D-id, dialogue-log, or commit hash)`

## Recommendation Verdict (v1.0)

- **Scan ID:** RC-8732aad7
- **Timestamp:** 2026-12-27T19:32:44Z
- **Overall:** CONFIRMED
- **Claims:** 1

| Claim | Type | Status |
|-------|------|--------|
| `T-1943` | task | ✓ pass |
