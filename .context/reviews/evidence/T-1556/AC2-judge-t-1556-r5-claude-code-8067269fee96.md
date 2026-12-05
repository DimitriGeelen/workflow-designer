# T-1556 Human AC#2 — evidence report (seat claude-code, dispatch judge-t-1556-r5-claude-code-8067269fee96)

Revision reviewed: 80ea9d65f878bcb7b8c9ea44a43d1dcd5c58f1af. Judged on the supplied images only
(`docs/reports/T-1556-evidence/<map>-uncleaned-{before,after}-<w>.png`, 18 files). Cannot reproduce: nothing was re-run, per the brief.

## What I opened
- Full image: audit before+after 1440, before+after 1024; ladder before+after 1440, after 1024, after 1920; inception before+after 1440, after 1024.
- Stack crop enlarged x3: audit after 1024/1440/1920, before 1920; ladder after 1024/1440/1920, before 1024/1920; inception after 1024/1440/1920, before 1024/1920.
- Pixel diff of all nine before/after pairs (changed regions listed); glyph rows of each moved id against its box's border rows (1440).

## Step 2 — "before" shows the defect: MET
- audit (3 widths): frw_1_compliance, frw_5_traceability, frw_2_discovery, frw_3_enforcement cut by the box below; frw_4_learning whole.
- ladder (3 widths): agt_3_doctrine, agt_4_doctrine cut by B and C; agt_5_doctrine and agt_6_doctrine off the lower right corner.
- inception (3 widths): frw_5_complete, frw_6_complete cut; frw_4_complete whole.

## Step 3 — "after": MET in all nine shots
Whole: every id of a stacked step is drawn complete, inside the window (at 1024 none under the lane header, the properties panel or the Mode badge; audit-uncleaned-after-1024 shows all five, frw_4_learning included).
Beside / above / below its own step (1440, screen px; same geometry at 1024 and 1920):

| map | id | place | own box rows | id rows | next box top |
|-----|----|-------|--------------|---------|--------------|
| audit | frw_1_compliance | centred above Compliance | 262-335 | ends 258 | — |
| audit | frw_5_traceability | directly right of Traceability, lower edge | 347-421 | about 407-417 | 433 |
| audit | frw_2_discovery | directly left of Discovery, lower edge | 433-507 | about 477-487 | 519 |
| audit | frw_3_enforcement | directly left of Enforcement, lower edge | 519-593 | about 580-589 | 605 |
| audit | frw_4_learning | centred under Learning | 605-678 | under | — |
| ladder | agt_3_doctrine | directly right of A, lower edge | 131-204 | about 192-202 | 217 |
| ladder | agt_4_doctrine | directly left of B, lower edge | 217-290 | about 278-288 | 303 |
| ladder | agt_5_doctrine | directly right of C, lower edge | 303-376 | about 364-374 | 389 |
| ladder | agt_6_doctrine | centred under D, whole, above the end event | 389-462 | 466-476 | (end event 481) |
| inception | frw_5_complete | centred above Complete GO | 375-440 | ends 371 | — |
| inception | frw_6_complete | directly left of Complete NO-GO, lower edge | 451-516 | about 504-513 | 527 |
| inception | frw_4_complete | centred under Complete DEFER | 527-592 | under | — |

Every moved id lies inside its own box's height and 12 px or more above the next box's top: none can be taken for the next step's (the round-1 finding is gone).
Not on a flow line, arrowhead, flow label or another id: met. Nearest: frw_5_traceability about 4 px under Traceability's outgoing flow and 9 px left of its down-turn; frw_2_discovery about 2 px under the arrowhead into Discovery; agt_6_doctrine about 5 px above the end event's circle. None touches.

## Step 4 — "nothing else differs except what Visual Verification names": NOT fully met (ladder only)
- audit, 3 widths: the only changed regions are the ids' old and new places. Met.
- inception, 3 widths: ids, plus the three flows out of "Decision?" re-ordered with their "go"/"defer" labels: named in Visual Verification (row "ladder, inception uncleaned-after | flows", T-1459). Met.
- ladder: ids, "worth codifying -> Level D" now entering D's left with its label below the line, "defer" leaving the gateway's bottom (both named), AND two differences Visual Verification does not name:
  1. **ladder-uncleaned-after-1920.png: the name and id of the gateway agt_gw_doctrine ("[DOCTRINE] mine episodic -> codification value?")** stand to the RIGHT of the gateway; in ladder-uncleaned-before-1920.png they stand upper-left of it (partly under the lane header). A NAME moved, where the section says "0 names" / "no name". It reads well and is whole in "after"; it evidently follows from "worth codifying" no longer leaving the gateway's right side (T-1459), but it is not named.
  2. **ladder-uncleaned-after-1440 and -1920: a third flow, "same class 2+ times"**, leaves the "which rung?" gateway 5 px further left (vertical segment x 574 -> 569 at 1920, 334 -> 329 at 1440) and its label stands 2 px left. The criterion says two flows.
  Neither harms anything I can see; both are simply outside what the record names, and step 4 is written as "nothing else".
  Also seen, a scroll matter and not counted: at 1440 the label "worth codifying -> Level D" begins under the lane header ("codifying -> Level D" shows); at 1920 it is whole.

## Verdict: amber
The ids (the criterion's Expected) are met in every "after". Step 4 as written is not: two differences in the ladder shots are not named in Visual Verification.

Screenshots cited (copies here): audit-/ladder-/inception-uncleaned-after-1440-stack-x3-judge-t-1556-r5-claude-code-8067269fee96.png, audit-uncleaned-after-1024-judge-t-1556-r5-claude-code-8067269fee96.png,
ladder-uncleaned-before-1920-judge-t-1556-r5-claude-code-8067269fee96.png, ladder-uncleaned-after-1920-judge-t-1556-r5-claude-code-8067269fee96.png, ladder-uncleaned-1920-flows-before-over-after-enlarged-judge-t-1556-r5-claude-code-8067269fee96.png (before above, after below, x2).
