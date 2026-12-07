===VERDICT===
format: verdict/1
task: T-1565
reviewer: reviewer-judge-t-1565-r5-claude-code-d94f8041f96f:claude-code
round: 2
vote: red
failed: [1]

## AC1 Our 24 maps read well in the 0.55.0-be.2 candidate
Vote: red
Evidence: image: docs/reports/dogfood/0.55.0-be.2/git-commit-flow-1920.png region 685,400,410,30
Location: docs/reports/dogfood/0.55.0-be.2/git-commit-flow-1920.png region 685,400,410,30
Evidence: image: docs/reports/dogfood/0.55.0-be.2/healing-loop-1920.png region 1118,315,100,22
Location: docs/reports/dogfood/0.55.0-be.2/healing-loop-1920.png region 1118,315,100,22
Evidence: image: docs/reports/dogfood/0.55.0-be.2/task-gate-1920.png region 1138,189,120,18
Location: docs/reports/dogfood/0.55.0-be.2/task-gate-1920.png region 1138,189,120,18
Evidence: image: docs/reports/dogfood/0.55.0-be.2/task-lifecycle-1920.png region 598,405,66,18
Location: docs/reports/dogfood/0.55.0-be.2/task-lifecycle-1920.png region 598,405,66,18
Evidence: image: docs/reports/dogfood/0.55.0-be.2/tier0-escalation-1920.png region 783,95,245,20
Location: docs/reports/dogfood/0.55.0-be.2/tier0-escalation-1920.png region 783,95,245,20
Evidence: "a caption with a lane line through it, no clear place | known: T-1564"
Location: docs/reports/dogfood/0.55.0-be.2.md:27
Rule: criterion step 2: "is every step, name, id and flow label legible and clear of lines, flows and other shapes" / Expected: "no defect beyond the known ones"
Conclusion: Six flow labels on five maps have a lane line or the pool's header line through them, the same fault T-1564 counts for five captions, and none of them is in the known list (T-1564 names captions only, T-1569 names labels under shapes only), so there are defects beyond the known ones.
Guidance: Six flow labels sit on a lane line or the pool header line. Their halo hides the line under the text, so they stay legible, but the line runs into both sides of each label. This is the same fault T-1564 counts as "a lane line runs through" for captions, and clearFlowLabels does not count lane lines as obstacles. The six labels, the same in the 1920, 1440 and Fit shots: (1) git-commit-flow, "no ref (P-002 block)" and (2) "blocked", both on the FRAMEWORK/AGENT INITIATIVE lane line. (3) healing-loop, "advisory only", on the HUMAN SOVEREIGNTY/FRAMEWORK AUTHORITY lane line. (4) task-gate, "agent remediates", on the HUMAN SOVEREIGNTY/FRAMEWORK lane line. (5) task-lifecycle, "re-check", on the FRAMEWORK/AGENT INITIATIVE lane line. (6) tier0-escalation, "approve (fw tier0 approve) + re-issue", on the line under the pool header. Either fix them (lane and pool lines as obstacles for flow labels) and retake the shots, or file them and name them in the criterion's known list, as was done for harvest-pipeline in round 1. Round 1's fixes check out: none of the 96 shots shows a restore toast; harvest-pipeline's "has context" is now in T-1569; the badge is explained.

## Counter-search
Searched: all 24 opening-state shots at 1920 (zoomed crops of each dense area); all 1024 canvases (16 of them differ from 1920, so I viewed them on sheets); a pixel comparison of the 1440 shots with the 1920 shots (same apart from the right edge and context-memory's notice, which I viewed); all 24 Fit views; the halo treatment of T-1564's known cross-host-dispatch caption; and clearFlowLabels in src/aef-workflow-designer.html:5648 for a rule that keeps flow labels off lane lines
Found: no restore toast in any shot; every known item as described (verification-gate, tier0 and harvest-pipeline labels under shapes; the T-1564 captions; the context-memory notice); the four re-cleaned maps read cleanly with ids clear; toolbar whole at every width (two rows at 1024). The T-1564 caption shows the same halo-over-lane-line look as the six flow labels, so the project already counts this look as a fault. clearFlowLabels checks flows, labels, notes and node boxes, but not lane or pool lines.

## Change-my-mind
Either the operator rules that a flow label whose halo sits on a lane line or pool line is not "a line through" it (unlike captions under T-1564), or the six labels are named in the criterion's known list and filed, or the shots are retaken with those labels off the lines.
===END===
Notes: The fixed "Mode: select" chip at the bottom left overlaps the canvas corner in every opening-state shot (for example, it covers part of audit-process's start event at 1920). It is app chrome that existed before this candidate, and the content can be scrolled into view, so I did not count it. git-commit-flow's purple marker badge on frw_gw_pre and tier0's badge on frw_gw_valid are intended markers.
