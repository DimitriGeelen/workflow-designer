===VERDICT===
format: verdict/1
task: T-1581
reviewer: reviewer-judge-t-1581-r3-a8ab4d1c9783:reviewer
round: 1
vote: green
failed: []

## AC1 README's four new pictures show the designer and our maps well
Vote: green
Evidence: image: docs/images/designer-editor.png region 0,0,2880,1800
Location: docs/images/designer-editor.png region 0,0,2880,1800
Evidence: image: docs/images/map-inception-lifecycle.png region 2550,130,1662,1020
Location: docs/images/map-inception-lifecycle.png region 2550,130,1662,1020
Evidence: image: docs/images/map-upgrade-process.png region 2550,500,1142,800
Location: docs/images/map-upgrade-process.png region 2550,500,1142,800
Evidence: image: docs/images/map-review-emission.png region 1300,300,900,500
Location: docs/images/map-review-emission.png region 1300,300,900,500
Evidence: "![The designer with AEF's review-emission process open: lanes, gateways, flow labels, a step selected and its properties](docs/images/designer-editor.png)"
Location: README.md:11
Evidence: "![AEF upgrade process: dry-run reports planned changes; apply takes a snapshot, merges settings, installs hooks and verifies; a failed check rolls back](docs/images/map-upgrade-process.png)"
Location: README.md:45
Rule: criterion: "four pictures a reader would take as a fair, clean showcase of the designer, captions matching" (every step name, id, event and gateway caption and flow label whole, legible, clear of lines and shapes; lanes and pool whole; toolbar, palette and properties panel unclipped)
Conclusion: Viewed whole and at full resolution in the densest regions (gateway fan-outs, the Check/rejoin loop, the rollback branch, the editor toolbar and properties panel), every label, id and flow label is whole and legible and clear of lines and shapes, pools and lanes are whole, the editor chrome is unclipped, and all four alt texts and captions describe what the pictures show.

## Counter-search
Searched: full-resolution crops of review-emission around inception?/Check/rejoin/standard and Links resolve?; upgrade-process around Upgrade verified OK?, verified and failed-to-compensate labels, Snapshot and Apply steps; inception-lifecycle Decision? fan-out (go, no-go, defer), the three Complete steps and their end events, the lower Agent/Framework lanes; the editor's right edge (Save button), properties panel and the Check/rejoin region under the dark theme; 3x zooms of the task-type icon next to the names Complete NO-GO, Complete DEFER and Cleanup; README lines 11, 30-49 and the Get it section
Found: no overlap or clipping; the task-type icon sits a few pixels from the first letter of Complete NO-GO, Complete DEFER and Cleanup but does not touch them; Complete GO uses a smaller font that is still legible at 2x; the editor palette list continues below the viewport (TYPED EVENTS header at the bottom), which is the panel scrolling, not a clipped panel; the Get it section has no picture: the editor picture is in the README's intro at line 11

## Change-my-mind
A region in any of the four pictures where a label, id or flow label is cut off or crossed by a line or shape, or the task-type icon actually overlaps a step name's glyphs, or a caption that names a step or branch the picture does not show.
===END===

Notes:
- Step 3 says to read the sections "Maps made with it" and "Get it". The editor picture is not in "Get it": it is in the README's intro, at README.md:11. I judged its alt text there. This only affects where step 3 says to look. The criterion's title and Expected clause are not affected.
- Nit, not a defect: on the narrow Complete NO-GO and Complete DEFER steps (inception-lifecycle) and Cleanup (upgrade-process), the task-type icon sits very close to the first line of the step name. There is a gap; they do not overlap.
- Known, not defects, as the criterion says: the editor shows only the left part of review-emission; the Human lane in upgrade-process is empty; the badge reads v0.55.0-be.2.
- cannot reproduce: I did not re-run readme-shots.mjs. I judged the pictures as supplied.
