# T-1556 Human AC#1: evidence report, panel seat claude-code (rung 5)

Reviewer dispatch: judge-t-1556-r5-claude-code-5a91daf33d6a
Revision reviewed: a0edf0ebc37ea302f0b75feffe651607d799ad52
Method: opened the supplied screenshots in docs/reports/T-1556-evidence/ and judged them as given.
Cannot reproduce: the harness, app and capture were not re-run (the brief says to judge the images).
Besides reading the shots, I made enlarged crops and a pixel-difference bounding box of each
before/after pair (to see where the two differ at all).

## What was opened

All 18 "stack" shots and all 18 "fit" shots (3 maps x 3 widths x before/after), plus
audit-after-stacklow-1024.png. Full-size: every stack shot of the three maps and the 1920 fit shots;
the 1440 and 1024 fit shots as before/after pairs cropped to the canvas and enlarged.

## Step 2: ids under stacked steps

| map | before-stack (defect) | after-stack |
|-----|-----------------------|-------------|
| audit 1024/1440/1920 | frw_1_compliance, frw_5_traceability, frw_2_discovery, frw_3_enforcement cut by the box below; frw_4_learning whole | all five ids whole, clear space above the next box (1440, 1920). At 1024 the fifth id is at the lower window edge in this scroll position; audit-after-stacklow-1024.png shows frw_4_learning whole |
| ladder 1024/1440/1920 | agt_3_doctrine, agt_4_doctrine cut by the box below | agt_3, agt_4 whole under A and B; agt_5 and agt_6 whole, right of the bottom of C and D (as in before) |
| inception 1024/1440/1920 | frw_5_complete, frw_6_complete cut | frw_5, frw_6, frw_4_complete whole |

No id or step name lies under another box in any after-stack shot.

## Step 3: fit shots, before against after

Pixel differences lie inside the canvas only (toolbar, palette, properties panel, Mode badge identical).
- audit: only the five checks' vertical positions and the bends of their flows differ. Fan-out flows each
  reach their step; join, Aggregate, Worst-finding gateway, three end events and their flows unchanged.
- ladder: A-D spaced wider; "defer" end event lower; lane taller; pool taller; resolve step and
  "resolved" end event moved with the lane. All seven flow labels sit on their flows. The "worth
  codifying" flow now runs above D and turns down into D's top (before it ran along D's top edge):
  a bend, no crossing that was not there before. Nothing outside the pool or a lane.
- inception: Framework lane slightly taller, rows below moved with it; the GO flow has one bend where
  it had two. All flows reach their steps; three end events and their names as before.

Observation, not a finding: in ladder "after" the name of the "defer" end event ("[DOCTRINE] defer -
not yet worth codifying") stands right-below its circle (name top about 10 px under the circle's centre
line at 113%), where in "before" the name block was centred on the circle. The name and its id
agt_end_doctrine are whole, touch nothing, and stay clear of the lane line; it follows from D's id
agt_6_doctrine now standing lower, next to where the name would be. Readable; I do not count it worse.

## Step 4: round 1's three findings, on the retaken shots

1. audit join: five arrowheads on five lines at the join in audit-after-stack-1024, -1440 and -1920,
   the same as in the before-stack shots (enlarged crops: audit-after-stack-1920-enlarged,
   audit-stack-1024-join-before-after-enlarged). No flow lies on another.
2. inception frw_4_complete: stands above the Framework lane's lower line with a visible gap at 1024,
   1440 and 1920 (inception-stack-1920-before-after-enlarged), not on it.
3. audit-after-stacklow-1024.png shows frw_4_learning whole under "Learning / episodic completeness
   checks", with frw_2_discovery and frw_3_enforcement also whole.

## Not judged (as the criterion says)

agt_1_file, agt_2_conduct, frw_end_defer at their lane's bottom line in inception (not stacked, same in
before); C's id close above the "worth codifying" flow in ladder (same in before).

## Verdict

green. Every id under a stacked step is readable in every "after"; nothing that was right in "before"
is worse in "after".

## Cited copies (this directory)

audit-before-stack-1920-judge-t-1556-r5-claude-code-5a91daf33d6a.png, audit-after-stack-1920-judge-t-1556-r5-claude-code-5a91daf33d6a.png, audit-after-stacklow-1024-judge-t-1556-r5-claude-code-5a91daf33d6a.png,
ladder-before-stack-1920-judge-t-1556-r5-claude-code-5a91daf33d6a.png, ladder-after-stack-1920-judge-t-1556-r5-claude-code-5a91daf33d6a.png, ladder-after-fit-1920-judge-t-1556-r5-claude-code-5a91daf33d6a.png,
inception-before-stack-1440-judge-t-1556-r5-claude-code-5a91daf33d6a.png, inception-after-stack-1440-judge-t-1556-r5-claude-code-5a91daf33d6a.png,
audit-stack-1024-join-before-after-enlarged-judge-t-1556-r5-claude-code-5a91daf33d6a.png, audit-after-stack-1920-enlarged-judge-t-1556-r5-claude-code-5a91daf33d6a.png,
ladder-after-fit-1920-enlarged-judge-t-1556-r5-claude-code-5a91daf33d6a.png, inception-stack-1920-before-after-enlarged-judge-t-1556-r5-claude-code-5a91daf33d6a.png
