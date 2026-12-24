===VERDICT===
format: verdict/1
task: T-1911
reviewer: reviewer-judge-t-1911-r3-da67b53077ec:reviewer
round: 1
vote: amber
failed: [1]

## AC1 Covered arrowheads are whole and nothing else changed
Vote: amber
Evidence: image: .context/working/judge-evidence/T-1911/context-memory-arrowhead-before-after.png region 500,21,1460,500
Location: .context/working/judge-evidence/T-1911/context-memory-arrowhead-before-after.png region 500,21,1460,500
Evidence: image: .context/working/judge-evidence/T-1911/harvest-pipeline-arrowhead-before-after.png region 500,21,480,500
Location: .context/working/judge-evidence/T-1911/harvest-pipeline-arrowhead-before-after.png region 500,21,480,500
Evidence: image: .context/working/judge-evidence/T-1911/release-pipeline-arrowhead-before-after.png region 500,21,970,500
Location: .context/working/judge-evidence/T-1911/release-pipeline-arrowhead-before-after.png region 500,21,970,500
Evidence: image: .context/working/judge-evidence/T-1911/verification-gate-arrowhead-before-after.png region 10,21,480,500
Location: .context/working/judge-evidence/T-1911/verification-gate-arrowhead-before-after.png region 10,21,480,500
Evidence: image: .context/working/judge-evidence/T-1911/session-capture-arrowhead-before-after.png region 1708,393,32,16
Location: .context/working/judge-evidence/T-1911/session-capture-arrowhead-before-after.png region 1708,393,32,16
Rule: criterion: "the AFTER arrowhead is a whole triangle where the BEFORE one was cut by a label's box", for each pair, with each sheet holding a crop "per width where the region changed"
Conclusion: The 21 panels that contain a change show the arrowhead repaired with nothing else altered (for example session-capture fit-1920), but the other 7 panels are pixel-identical before and after, so the repaired arrowheads at those widths are not shown and "every" is not evidenced.
Guidance: Re-crop the 7 panels whose BEFORE and AFTER are pixel-identical so that each is centred on an arrowhead that changed at that width (one crop per changed arrowhead if there are several), or drop a panel if nothing changed at that width: context-memory 1440, 1920 and fit-1920; harvest-pipeline fit-1920; release-pipeline 1920 and fit-1920; verification-gate 1440. No defect was seen in the fix itself: all 21 panels that contain a change show a repaired arrowhead and nothing else changed.

## Counter-search
Searched: all 28 BEFORE/AFTER panel pairs by eye and by a pixel diff at native scale, for any change away from an arrowhead and for any arrowhead still cut
Found: no change away from an arrowhead marker and no label-cut arrowhead in the 21 changed panels; zero differing pixels in the other 7

## Change-my-mind
Re-cropped panels for those 7 map and width pairs in which a cut BEFORE arrowhead is a whole triangle AFTER with nothing else changed, or proof that nothing changed at that width.
===END===

Notes: cannot reproduce the captures (images judged as given; designer not run). The context-memory 1440, 1920 and fit-1920 panels contain no arrowhead at all.
The escalation-map 1024 AFTER arrowhead is cut by the side panel edge, not by a label box; this is the same before and after.
The source diff (20857d31d, 12101dfee) paints the markers above the label background for every labelled flow, which fits the images, but the criterion is judged on the sheets.
