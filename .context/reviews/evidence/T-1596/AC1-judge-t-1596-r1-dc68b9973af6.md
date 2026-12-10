===VERDICT===
format: verdict/1
task: T-1596
reviewer: reviewer-judge-t-1596-r1-dc68b9973af6:reviewer
round: 1
vote: green
failed: []

## AC1 Decision sheet beside the downward flow, nothing else moved, no overlap or clipping
Vote: green
Evidence: image: .context/working/judge-evidence/T-1596/export-after.png region 1361,184,196,236
Location: .context/working/judge-evidence/T-1596/export-after.png region 1361,184,196,236
Evidence: image: .context/working/judge-evidence/T-1596/export-before.png region 1361,184,196,236
Location: .context/working/judge-evidence/T-1596/export-before.png region 1361,184,196,236
Evidence: image: .context/working/judge-evidence/T-1596/after-fit-1920.png region 970,195,120,215
Location: .context/working/judge-evidence/T-1596/after-fit-1920.png region 970,195,120,215
Evidence: image: .context/working/judge-evidence/T-1596/after-1920.png region 0,0,1920,900
Location: .context/working/judge-evidence/T-1596/after-1920.png region 0,0,1920,900
Evidence: image: .context/working/judge-evidence/T-1596/after-1440.png region 0,0,1440,900
Location: .context/working/judge-evidence/T-1596/after-1440.png region 0,0,1440,900
Evidence: image: .context/working/judge-evidence/T-1596/after-1024.png region 0,0,1024,900
Location: .context/working/judge-evidence/T-1596/after-1024.png region 0,0,1024,900
Rule: criterion: "the decision sheet stands to the right of the flow going down to the operator; the other five documents unchanged; no overlap or clipping in the window at 1024, 1440 or 1920"
Conclusion: In export-after.png the decision sheet sits right of the downward flow from agt_7_write (which ran through it in export-before.png) with a short dotted association from that task, a pixel diff of the two exports is confined to the box 1361,184 to 1557,420 so the other five documents did not move, and the 1920, 1440 and 1024 captures show no chrome overlapping or clipped.

## Counter-search
Searched: the decision sheet region in both exports and in after-fit-1920.png for a flow line crossing the document or its label; a full-image pixel diff of export-before.png against export-after.png; the 1024, 1440 and 1920 captures for overlapping banners, panels or wrapped and clipped toolbar items
Found: in before, the downward flow runs through the sheet and its label, but in after it clears them (downward flow at about x=1104 export and upward flow at about x=1247, sheet about x=1137-1167); the diff bounding box is (1361,184,1557,420), covering only the sheet, its label, the two associations and the moved link; at 1024 the toolbar wraps cleanly to two rows; the canvas continues under the right panel at 100% zoom, which is the scrollable viewport, also in before-*.png, not clipping of a control

## Change-my-mind
A pixel difference outside the decision sheet area between the two exports, a flow line crossing the decision sheet's icon or label in an after image, or a toolbar or panel element that is cut off or covered at 1024, 1440 or 1920 px.
===END===
Notes: after-1024.png and before-1024.png are byte-identical in size (the decision sheet is off-screen at that width), which is consistent with "nothing else moved". The right-hand collapse handle (x about 690-705 at 1024) sits on the canvas edge in both before and after; it is a fixed control, not a regression.
