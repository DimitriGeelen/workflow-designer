# T-1556 Human AC#1 — evidence report (judge-t-1556-r3-9da9bea268f8)

Revision reviewed: 8d4563e651383eab44e8dc6deeba5e477bd80fcf. Verdict: **amber**.

Judged on the supplied images in `docs/reports/T-1556-evidence/` only (cannot reproduce: nothing was re-run).
All 36 images the criterion names were opened: `<map>-{before,after}-{stack,fit}-{1024,1440,1920}.png` for
audit, ladder, inception. Two details were also measured on the pixels of the supplied PNGs.

## Step 2 — ids under stacked steps

| map | before-stack (defect) | after-stack |
|-----|----------------------|-------------|
| audit | frw_1_compliance, frw_5_traceability, frw_2_discovery, frw_3_enforcement cut by the box below at 1024/1440/1920; frw_4_learning whole | 1440, 1920: all five whole, clear space to the next box. 1024: four whole; the fifth (frw_4_learning) is **not shown**, it is under the "Mode" badge / below the window |
| ladder | agt_3_doctrine, agt_4_doctrine cut at all widths | agt_3, agt_4, agt_5, agt_6_doctrine whole at all widths; agt_5 stands right of the short bend of "worth codifying" into D, not on it |
| inception | frw_5_complete, frw_6_complete cut at all widths | frw_5, frw_6, frw_4_complete whole and readable at all widths (see finding 2 for frw_4) |

No id or step name lies under another box in any "after-stack". This half of the criterion is met.

## Step 3 — the rest of the map (before-fit vs after-fit)

Ladder: "defer" end event lower, lane taller, start events and "resolved" end a little lower, bends follow; every
flow reaches its step, flow labels each on their flow, nothing outside pool or lane. The name of the "defer" end
event now sits lower-right of its circle instead of level with it; whole, not counted against.
Inception: flows and end events as before. Audit: fan-out flows as before.

### Finding 1 (audit, all widths) — a new overlap of flows into the join

`audit-after-stack-1920` vs `audit-before-stack-1920` (same at 1440; visible in the fit shots too).
Measured on the PNGs, the vertical run right of the five checks (x = 996–997 px at 1920):

- before: three separate pieces, y 324–384 (Compliance), 410–430 (Traceability), 457–668 (the lower three)
- after: one unbroken piece, y 306–686

and the lines arriving at the join "Join — all sections complete":

- before: five (y 443, 450, 457, 463, 470), one per check
- after: four (y 443, 457, 463, 470)

So in "after" the flows out of Compliance and Traceability lie on one line with each other and with the lower
three, and two of the five flows arrive at the join on the same line. In "before" Compliance's and Traceability's
flows could each be followed on their own. The criterion says "no new overlap or crossing". All five end in the
same join, so the map does not read wrongly, but as written this is a new overlap.
Images: `audit-before-stack-1920-join-enlarged-judge-t-1556-r3-9da9bea268f8.png`, `audit-after-stack-1920-join-enlarged-judge-t-1556-r3-9da9bea268f8.png`
(3x enlargements of the supplied shots), `audit-before-stack-1920-judge-t-1556-r3-9da9bea268f8.png`, `audit-after-stack-1920-judge-t-1556-r3-9da9bea268f8.png`.

### Finding 2 (inception, all widths) — frw_4_complete now sits on the lane's lower border

`inception-after-stack-1440`: the id's text occupies rows y 605–613; the lower border of the lane
"Framework · Authority" is at y 613–614, and the id's dark backing interrupts that line for the width of the id.
In `inception-before-stack-1440` the id stood about 12 px clear of the border. The lane did not grow here (in
ladder it did, 389 to 411). The id is whole and readable; its backing lies on the lane border where it did not
before. The id of the end event beside it (frw_end_defer) interrupts the same border in "before" too, so the
look is not new to this map, but for frw_4_complete it is new.
Images: `inception-after-stack-1440-defer-enlarged-judge-t-1556-r3-9da9bea268f8.png`, `inception-before-stack-1440-judge-t-1556-r3-9da9bea268f8.png`,
`inception-after-stack-1440-judge-t-1556-r3-9da9bea268f8.png`.

### Finding 3 (evidence gap) — audit-after-stack-1024 does not show the fifth id

`audit-after-stack-1024-judge-t-1556-r3-9da9bea268f8.png`: frw_4_learning is hidden by the Mode badge. The same positions show it whole at
1440 and 1920, so this is a gap in the shot, not a defect seen.

## What is needed

1. Audit: the flows from Compliance and Traceability to the join each on their own line again (five arrivals at
   the join), or the operator accepts the shared line as "what follows from the spacing".
2. Inception: frw_4_complete clear of the lane's lower border (the lane a little taller, as in ladder), or accepted.
3. A 1024 audit shot that shows frw_4_learning.
