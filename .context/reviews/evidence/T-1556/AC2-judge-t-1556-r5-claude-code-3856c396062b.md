# T-1556, Human AC#2: evidence report

Reviewer: judge-t-1556-r5-claude-code-3856c396062b (rung-5-panel:claude-code), revision 122ff4bf0e2ca89e3efa7c77c86c85dcc2900c57.
Outcome: **amber**. The ids (steps 1-3 and the Expected clause) are met in all nine "after" shots.
Step 4 as written is not met: one difference in the ladder shots is not named in the row it points to,
and the step's own count of flow labels does not match that row.

## What I did

Opened the 18 screenshots `docs/reports/T-1556-evidence/<map>-uncleaned-{before,after}-{1024,1440,1920}.png`
(not re-run: judged as supplied). Read the stack in each, at full size and enlarged 2-3x. To find every
difference between a "before" and its "after" I also subtracted the two images of each pair and listed the
regions that differ.

## Step 2: "before" shows the defect (met)

- audit (1024, 1440, 1920): frw_1_compliance, frw_5_traceability, frw_2_discovery, frw_3_enforcement are each
  cut through the middle by the box below; frw_4_learning is whole.
- ladder: agt_3_doctrine and agt_4_doctrine cut by the box below; agt_5_doctrine stands off C's lower right corner.
- inception: frw_5_complete and frw_6_complete cut by the box below.

## Step 3: every id whole, attributable, on nothing (met, all nine shots)

- audit: frw_1_compliance above its box; frw_5_traceability directly right of Traceability at the box's lower
  edge, under that step's outgoing flow and clear of it and of the flow's bend to its right;
  frw_2_discovery and frw_3_enforcement directly left of their boxes at the lower edge, under the incoming
  flow and clear of it; frw_4_learning under its box. At 1024 all five are inside the window
  (`audit-uncleaned-after-1024-judge-t-1556-r5-claude-code-3856c396062b.png`).
- ladder: agt_3_doctrine right of A, agt_4_doctrine left of B, agt_5_doctrine right of C, each level with its
  own box's lower edge and inside its height, clearly above the next box; agt_6_doctrine under D, whole,
  clear of the end event below (`ladder-uncleaned-after-1920-stack-x2-judge-t-1556-r5-claude-code-3856c396062b.png`).
- inception: frw_5_complete above Complete GO; frw_6_complete directly left of Complete NO-GO at its lower
  edge, under the "no-go" flow and clear of it; frw_4_complete under Complete DEFER, above the lane line
  (`inception-uncleaned-after-1440-judge-t-1556-r5-claude-code-3856c396062b.png`).
- No id lies on a flow line, an arrowhead, a flow label or another id. None could be taken for a
  neighbouring step's: each moved id is inside its own box's height.

## Step 4: nothing else differs (not met as written)

Image subtraction, regions that differ:

- audit, all three widths: eight regions, the old and new place of four ids. Nothing else.
- inception: the old and new place of frw_5_complete and frw_6_complete; the three flows out of "Decision?";
  the labels "go" and "defer". Matches the row (three flows, two labels).
- ladder: the old and new place of agt_3, agt_4, agt_5, agt_6; the flow "worth codifying" and its label; the
  flow "defer"; the flow "same class 2+ times" and its label (about 2 px left); the name and id of the
  "mine episodic" gateway. All named in the row. **Also: the label "defer" stands about 2 px further left**
  (measured at 1440 and 1920; `ladder-uncleaned-1920-defer-label-before-over-after-enlarged-judge-t-1556-r5-claude-code-3856c396062b.png`, before on
  top, after below). It moved with its flow, whose vertical run moved about 5 px left. The row names the flow
  ("defer" leaves the gateway's bottom) but not its label, while it does name the same 2 px for the
  "same class 2+ times" label.
- Step 4 says "in ladder three flows, one flow label". The row itself names two labels (worth codifying,
  same class 2+ times); the shots show three.

All of this is T-1459's drawing and harmless to the ids. It is a difference between the criterion's text and
the shots, not a defect in the drawing.

## What is needed

No code and no new screenshots. In the row "ladder, inception uncleaned-after | flows, and what moved with
them" add that the label "defer" moved about 2 px left with its flow, and correct step 4's count to three
flow labels in ladder.

PROPOSED RESTATEMENT: see the verdict's guidance.

Cited copies: `ladder-uncleaned-before-1920-judge-t-1556-r5-claude-code-3856c396062b.png`, `ladder-uncleaned-after-1920-judge-t-1556-r5-claude-code-3856c396062b.png`,
`ladder-uncleaned-after-1920-stack-x2-judge-t-1556-r5-claude-code-3856c396062b.png`, `ladder-uncleaned-1920-defer-label-before-over-after-enlarged-judge-t-1556-r5-claude-code-3856c396062b.png`,
`audit-uncleaned-after-1024-judge-t-1556-r5-claude-code-3856c396062b.png`, `inception-uncleaned-after-1440-judge-t-1556-r5-claude-code-3856c396062b.png`.
