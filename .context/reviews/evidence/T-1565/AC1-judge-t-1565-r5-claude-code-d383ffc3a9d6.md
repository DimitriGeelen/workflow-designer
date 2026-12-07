===VERDICT===
format: verdict/1
task: T-1565
reviewer: reviewer-judge-t-1565-r5-claude-code-d383ffc3a9d6:claude-code
round: 1
vote: red
failed: [1]

## AC1 Our 24 maps read well in the 0.55.0-be.2 candidate
Vote: red
Evidence: image: docs/reports/dogfood/0.55.0-be.2/harvest-pipeline-1920.png region 1100,370,130,40
Location: docs/reports/dogfood/0.55.0-be.2/harvest-pipeline-1920.png region 1100,370,130,40
Evidence: "<bpmn:sequenceFlow id=\"flow_9\" name=\"has context\" sourceRef=\"frw_gw_context\" targetRef=\"frw_3_read\">"
Location: examples/aef-processes/rendered/harvest-pipeline.bpmn:354
Evidence: image: docs/reports/dogfood/0.55.0-be.2/upgrade-process-1024.png region 280,835,455,45
Location: docs/reports/dogfood/0.55.0-be.2/upgrade-process-1024.png region 280,835,455,45
Rule: criterion: "is every step, name, id and flow label legible and clear of lines, flows and other shapes" / Expected: "no defect beyond the known ones, and the four re-cleaned maps at least as clean as before"
Conclusion: In harvest-pipeline (one of the four re-cleaned maps) the flow label "has context" starts under the frw_gw_context diamond and reads "…as context" at 1920 and in the Fit view, a defect not among the known ones (T-1569 names only verification-gate and tier0-escalation), so the criterion is not met.
Guidance: harvest-pipeline, 1920 opening state and fit-1920, flow_9 "has context" (frw_gw_context -> frw_3_read): the label's first letter is drawn under the gateway diamond. Fix it or add harvest-pipeline to T-1569 and the criterion's known list (operator call). Separately, 23 of 24 *-1024.png shots (all but arc-lifecycle) were taken with a "Restored your unsaved work (12/7/2026, 11:17-11:18 PM) / Start fresh" toast showing, so they show a restored draft and not the clean opening state. The toast also covers the bottom of the canvas: in upgrade-process-1024 it hides the "Upgrade requested" start event's id agt_start_upgrade and part of the AGENT INITIATIVE caption. Re-take the 1024 shots with a fresh browser profile or cleared localStorage. Minor: every shot's badge reads v0.55.0-be.1, not be.2. Confirm that the shots come from the be.2 candidate build.

## Counter-search
Searched: all 24 fit-1920 shots, all 24 1920 shots, contact sheets of all 1024 and 1440 shots, bottom-strip crops of the 1440/1920/fit shots for toasts, T-1569's task file for whether harvest-pipeline is covered, and the 877653c82 diff (the re-clean moved harvest nodes only in y, so the overlap is probably older, but it is not listed as known)
Found: verification-gate and tier0-escalation overlaps as known (T-1569); context-memory notice as known; the other maps showed no further defect; 1440/1920/fit shots have no toast; the harvest-pipeline "has context" overlap is not named anywhere as known

## Change-my-mind
A harvest-pipeline 1920/fit shot where "has context" starts clear of the frw_gw_context diamond, or the operator adding harvest-pipeline flow_9 to T-1569 and the criterion's known list; plus 1024 shots without the restore toast.
===END===
Notes: The four re-cleaned maps' steps and id lines otherwise read cleanly. git-commit-flow has a small purple marker badge on the frw_gw_pre diamond (an intended marker as far as I can tell; not counted).
