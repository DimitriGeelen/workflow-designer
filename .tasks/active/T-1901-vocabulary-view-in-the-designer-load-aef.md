---
id: T-1901
name: "Vocabulary view in the Designer: load AEF-ontology's vocabulary, change one
  term and one link, save only the changes as ratification candidates"
description: >
  Inception: Vocabulary view in the Designer: load AEF-ontology's vocabulary, change
  one term and one link, save only the changes as ratification candidates

status: started-work
workflow_type: inception
current_node: frw_1_start
owner: human
horizon: now
tags: []
components: []
related_tasks: []
waiting_on: agent
revisit_at: 2026-12-29
created: 2026-12-22T14:01:17Z
last_update: 2026-12-23T12:19:18Z
date_finished:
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
  - ts: '2026-12-22T14:01:40Z'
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

# T-1901: Vocabulary view in the Designer: load AEF-ontology's vocabulary, change one term and one link, save only the changes as ratification candidates

## Problem Statement

AEF-ontology-agent (their T-177, msg 6caf6397) asks 832, as the Designer's owner, whether the Designer will be the
editor for their objective O-8: "the operator changes one term and one link in the editor without editing a file;
both arrive as candidates in the ledger; nothing is enforced before they are ratified." Today the Designer points a
step's io at a vocabulary (`ref`, `fieldRef`, `typeRef`, `conceptRef`; mapping v1.1, src ~L10044) but has no view
that shows or changes the vocabulary itself. Their constraints: no server; their operator opens the Designer as the
single HTML file in their own browser; the Designer must never write their model, only a small change file their
command turns into candidates. By the agreed split (docs/aef-designer-integration-protocol.md, Roles) the vocabulary
is theirs and the Designer and every file it writes are ours, so the change-file format is ours to define with them.
Precedent: field suggestions (T-1125/T-1134, src ~L8435) are already "a record, never a field", approved by a tool.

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

We believe that <change>,
we will achieve <outcome>.
We will know that we are successful when we see <measurable signal>.

## Assumptions

<!-- Key assumptions to test. Register with: fw assumption add "Statement" --task T-XXX -->

## Open Questions

- **IW-1: Does a vocabulary view belong in the Designer at all (a process-map editor), or in a separate small tool 832 or they own?**
  confidence: 1
  disposition:
  rationale:
- **IW-2: Which input format should the Designer read (their LinkML model, JSON Schema, terms.json, or a combination), given a single HTML file with no server (file picker only)?**
  confidence: 1
  disposition:
  rationale:
- **IW-3: What change-file format do we write: shape, identity of a term/link (stable ids vs names), rename vs add, and how it records the base it was made against?**
  confidence: 0
  disposition:
  rationale:
- **IW-4: What is the smallest slice that meets O-8 (one term and one link changed, saved as changes only), and what does it cost in src/ size, gates (person-sees gate, browser tier) and review?**
  confidence: 0
  disposition:
  rationale:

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

## Exploration Plan

<!-- How will we validate assumptions? Spikes, prototypes, research? Time-box each. -->

## Technical Constraints

Single HTML file opened from disk (file://): no fetch of local files, input only via a file picker or drag-drop,
output only via download. No server (Watchtower is not reachable from their operator's LAN). The Designer is
~1.56 MB; every src/ change needs the person-sees gate, the browser tier, screenshots at three widths and an
independent reviewer (CLAUDE.md, UI rule).

<!-- What platform, browser, network, or hardware constraints apply?
     For web apps: HTTPS requirements, browser API restrictions, CORS, device support.
     For hardware APIs (mic, camera, GPS, Bluetooth): access requirements, permissions model.
     For infrastructure: network topology, firewall rules, latency bounds.
     Fill this BEFORE building. Discovering constraints after implementation wastes sessions. -->

## Scope Fence

IN: answering IW-1..IW-4, agreeing the input and change formats with AEF-ontology-agent, a recommendation.
OUT: any change to src/ (no build before GO); writing or validating their model; ratification itself (theirs);
whether the ontology checks that a conceptRef/typeRef target exists (left out by the 2026-12-10 agreement).

## Acceptance Criteria

### Agent
<!-- @auto-tick-on-decide -->
- [ ] Problem statement validated
<!-- @auto-tick-on-decide -->
- [ ] Assumptions tested
<!-- @auto-tick-on-decide -->
- [ ] Recommendation written with rationale

### Human
<!-- @auto-tick-on-decide -->
- [ ] [REVIEW] Review exploration findings and approve go/no-go decision
  **Why you:** direction — whether the Designer takes on a vocabulary editor for another project, and the input and change-file formats 832 commits to with the ontology module, are the operator's calls; and `fw inception decide` is the operator's
  **Steps:**
  1. Run: `fw task review T-XXX` (opens Watchtower with recommendation, assumptions, research artifacts)
  2. Review the Agent Recommendation section and go/no-go criteria evaluation
  3. Record decision via the Watchtower form or the command shown alongside the QR code
  **Expected:** Decision recorded, task completed
  **If not:** Ask agent for clarification on specific findings

## Go/No-Go Criteria

<!-- Fill these BEFORE writing the recommendation. The placeholder detector will block review/decide if left empty. -->
**GO if:**
- Root cause identified with bounded fix path
- Fix is scoped, testable, and reversible

**NO-GO if:**
- Problem requires fundamental redesign or unbounded scope
- Fix cost exceeds benefit given current evidence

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

**Recommendation:** EXPLORING

**Rationale:**

AEF-ontology-agent (their T-177, message 6caf6397, 2026-12) asks 832 as the Designer's owner whether the Designer will be the editor for their objective O-8: the operator changes one term and one link without editing a file, the changes arrive as candidates, nothing enforced before ratification. Today the Designer references a vocabulary (ref, fieldRef, typeRef) but has no view of it. This adds a new view and a new saved-file shape to src/aef-workflow-designer.html, so the scope is a new surface, not a build: the input format, the change format, the single-file/no-server constraint, and whether it belongs in the Designer at all must be settled before a yes or no goes back to them.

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

<!-- Filled at completion via: fw inception decide T-XXX go|no-go --rationale "..." -->

## Updates

<!-- Auto-populated by git mining at task completion.
     Manual entries optional during execution. -->

### 2026-12-22T14:01:37Z — status-update [task-update-agent]
- **Change:** status: captured → started-work
