# T-1556, Human AC#2: evidence report (seat claude-code, dispatch judge-t-1556-r5-claude-code-7b2504bc676e)

Revision reviewed: 6f730ef3335dd184e6af3823e12d2f6b97bf7abb. Judged on the supplied images only
(`docs/reports/T-1556-evidence/<map>-uncleaned-{before,after}-<w>.png`, 18 files). Cannot reproduce: the
harness and the capture were not re-run, as the brief requires.

## What I did
- Opened the full "after" shots: audit 1024/1440/1920, ladder 1024/1440, inception 1024; the "before" shot audit 1440.
- For all nine pairs: pixel difference before/after, grouped into regions; enlarged before-over-after crops
  (2x-3x) of the stack for audit 1024/1920, ladder 1024/1920, inception 1024/1440/1920, read id by id.
- Ladder 1920: the differing pixels marked on the "after" shot, to see what else moved (step 4).

## Step 2: the defect in "before"
- audit (all widths): frw_1_compliance, frw_5_traceability, frw_2_discovery, frw_3_enforcement cut in half by
  the box below; frw_4_learning whole. As the table says.
- ladder: agt_3_doctrine and agt_4_doctrine cut by the box below; agt_5_doctrine right of C off its lower corner.
- inception: frw_5_complete and frw_6_complete cut; frw_4_complete whole.

## Step 3: the ids in "after"
| map | id | where it stands | whole | on a flow / arrowhead / label / id |
|---|---|---|---|---|
| audit | frw_1_compliance | centred above its box | yes | no |
| audit | frw_5_traceability | directly right of Traceability, at its lower edge, inside its height; below the step's outgoing flow, left of that flow's next bend | yes | no (clear space on every side at 1024, 1440, 1920) |
| audit | frw_2_discovery | directly left of Discovery, lower edge, inside its height; under the incoming flow and its arrowhead | yes | no |
| audit | frw_3_enforcement | directly left of Enforcement, lower edge, inside its height | yes | no |
| audit | frw_4_learning | centred under Learning (last of the stack) | yes | no; visible at 1024 too |
| ladder | agt_3_doctrine | directly right of A, lower edge, inside its height, under A's outgoing flow | yes | no |
| ladder | agt_4_doctrine | directly left of B, lower edge, inside its height, under "technique gap" and its flow | yes | no |
| ladder | agt_5_doctrine | directly right of C, lower edge, inside its height | yes | no |
| ladder | agt_6_doctrine | centred under D, above the end event | yes | no; does not touch the end event's circle |
| inception | frw_5_complete | centred above Complete GO | yes | no |
| inception | frw_6_complete | directly left of Complete NO-GO, lower edge, inside its height, under the "no-go" flow and arrowhead | yes | no |
| inception | frw_4_complete | centred under Complete DEFER, above the lane line | yes | no |

Attribution: every id that stands beside a box lies within that box's own height and above the gap to the
next box, so none reads as the next step's id (the round-1 finding is gone). Same at all three widths: the
difference regions have the same shape and offsets at 1024, 1440 and 1920.

## Step 4: what else differs
- audit: 8 difference regions at every width = the old and the new place of the four moved ids. Nothing else.
- ladder (1920, where all of it is in the window): besides the ids agt_3/4/5/6, the differences are the flows
  "worth codifying" (now into D's left side, its label under its run), "defer" (vertical run a few px left,
  its label with it) and "same class 2+ times" (leaves the gateway a few px further left, its label with it),
  and the name and id of the gateway "[DOCTRINE] mine episodic -> codification value?" (now right of the
  gateway). "systemic", its flow, every box and every other label are pixel-identical. That is three flows,
  three flow labels, one gateway's name and id: what the row says. At 1024 and 1440 the same items, as far
  as the window shows them.
- inception: besides the ids frw_5/frw_6, the vertical runs of "go" and "defer" changed places (the flows no
  longer cross) and the labels "go" and "defer" moved with them; "no-go" is unchanged in the window. Within
  what the row names (three flows out of "Decision?", two labels).

## Screenshots cited (copies in this directory)
- audit-uncleaned-1024-before-over-after-x3-judge-t-1556-r5-claude-code-7b2504bc676e.png
- audit-uncleaned-after-1920-judge-t-1556-r5-claude-code-7b2504bc676e.png
- ladder-uncleaned-1920-before-over-after-x2-judge-t-1556-r5-claude-code-7b2504bc676e.png
- ladder-uncleaned-1920-differences-marked-judge-t-1556-r5-claude-code-7b2504bc676e.png (magenta = pixels that differ from "before")
- ladder-uncleaned-after-1024-judge-t-1556-r5-claude-code-7b2504bc676e.png
- inception-uncleaned-1440-before-over-after-x3-judge-t-1556-r5-claude-code-7b2504bc676e.png

## Verdict: green
Every id is whole and readable in all nine "after" shots and attributable to its step; nothing differs
beyond the ids and what the named row lists.
