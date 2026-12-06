# T-1561 Human AC#1 — independent review (judge-t-1561-r3-328bcca680b8)
Revision: 0fcf332f59a2bc2e05bac961246e7cc040b3fe0a. Images opened and judged as given (no re-run of the harness or the capture).

## Step 1/2/3: 4x crops (docs/reports/T-1561-evidence/)
Pixel diff of before vs after (PIL ImageChops bbox):
- harvest-join: differs (237,197)-(416,475)
- error-upper: differs (0,101)-(407,459)
- approval-valid: differs (437,128)-(752,319)
- **fabric-card: no difference. before and after are byte-identical (md5 01e517af4728f7dbf895fac5a8e57f69 for both)**

harvest-join: before, the lower left arrowhead tip stands about 25 px (4x) left of the sloping outline, and the top and bottom pairs stand off the slopes (step 2 met). After (zoom: harvest-join-left-zoom-after-judge-t-1561-r3-328bcca680b8.png): the lower left tip reaches the lower-left slope; the top and bottom pairs reach the slopes. The two top heads overlap at their bases by the same amount as before; the left pair is less merged than before. Every flow arrives on the same side. Met.

error-upper ("which rung?"): before, the arrival from above (left head) stands off the upper-left slope, and the lower-left start mark ("same class 2+ times") hangs about 30 px (4x) below the lower-left slope (step 2 met). After (error-upper-bottom-zoom-after-judge-t-1561-r3-328bcca680b8.png): the arrival tip and the up-pointing start mark meet the top slopes; the lower-left start mark's base sits on the slope and the bottom-vertex mark sits on the vertex. There is no merging, and the sides are the same. Met.

approval-valid: before, the upper start mark on the right side stands about 30 px (4x) off the upper-right slope (step 2 met). After (approval-valid-right-zoom-after-judge-t-1561-r3-328bcca680b8.png): its base sits on the slope; the lower mark stays on the right vertex and the left arrival stays on the left vertex. There is no merging, and the sides are the same. The vertical segment of the upper flow moved left (routing; not judged here). Met.

fabric-card: before (fabric-card-before-x4-judge-t-1561-r3-328bcca680b8.png) has only the left arrival and the right start mark, both on the diamond's vertices. No end stands off the outline or inside it, so **step 2 is not met for this pair**. The after is identical, so step 3 holds trivially. The pair is in effect a no-change control: the task's own Visual Verification table claims no defect before for fabric-card (only "on the outline ... unchanged").

## Step 4: map shots at 1024/1440/1920
- fabric: before and after are pixel-identical at all three widths. Nothing is worse.
- harvest: the diff covers only the end positions at the join and at the "dry-run?" gateway. The labels "Join — all categories scanned", "Tally counts", frw_10_tally and "dry-run? ..." did not move. Checked at 1440 by zooming.
- ladder: the flow label "suggestion menu → agent decides" now wraps to two lines and sits left of the agt_2_code→gateway flow (ladder-1440-label-after-judge-t-1561-r3-328bcca680b8.png; same at 1024). It is clear of every line: the box ends left of the vertical segment, above its horizontal segment. Before, it sat on one line just left of the incoming arrowhead. This is not worse. No name or id moved onto a line.
- Side note (not a criterion item): both before and after shots show the version badge v0.55.0-be.1.

## Conclusion
The Expected clause is met for every after: flow ends touch the gateway outline, and nothing on the maps is worse. Step 2 as written ("in each before at least one end stands off") is false for fabric-card, because its before and after are identical and both correct. Verdict: amber, with a restatement that makes fabric-card an explicit no-change control.
