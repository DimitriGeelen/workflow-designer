===VERDICT===
format: verdict/1
task: T-1923
reviewer: reviewer-judge-t-1923-r3-7d833021afbd:reviewer
round: 1
vote: green
failed: []

## AC1 All 24 maps read well at Fit 1920 and in the 1024 opening state
Vote: green
Evidence: image: .context/working/judge-evidence/T-1923/fit-12-upgrade-process+verification-gate.png region 750,1055,180,50
Location: .context/working/judge-evidence/T-1923/fit-12-upgrade-process+verification-gate.png region 750,1055,180,50
Evidence: image: .context/working/judge-evidence/T-1923/fit-07-promotion-pipeline+release-pipeline.png region 400,125,790,150
Location: .context/working/judge-evidence/T-1923/fit-07-promotion-pipeline+release-pipeline.png region 400,125,790,150
Evidence: image: .context/working/judge-evidence/T-1923/fit-05-harvest-pipeline+healing-loop.png region 1070,190,130,40
Location: .context/working/judge-evidence/T-1923/fit-05-harvest-pipeline+healing-loop.png region 1070,190,130,40
Evidence: image: .context/working/judge-evidence/T-1923/open1024-1-arc-lifecycle..git-commit-flow.png region 40,40,512,40
Location: .context/working/judge-evidence/T-1923/open1024-1-arc-lifecycle..git-commit-flow.png region 40,40,512,40
Evidence: "['promotion-pipeline n_ready_gate', 'T-1564: gateway in the first lane between the count step and the present step;"
Location: tools/_t1559-ids-off-lane-lines-cdp.mjs:48
Rule: criterion: "no defect beyond the known T-1564, T-1569, T-1572, T-1573, T-1574"
Conclusion: Every step, event and gateway is in its lane, the 1024 toolbar shows its controls, and each covered, crossed or shortened text I found belongs to one of the five known items.

## Counter-search
Searched: all 15 sheets in full, enlarged crops of the crowded regions of the Fit sheets and of all 24 opening states, the five known tasks' text, and whether the shots really come from the candidate source
Found: known defects only, plus legible near-touches I judged not to be defects (see notes); a re-shoot of the candidate source gave the same maps

## Change-my-mind
A region of one of the 15 sheets where a label, step or arrowhead is unreadable, crossed or cut off and none of the five known tasks covers that element.
===END===

Notes
- Known items seen: T-1564 (session-capture start; cross-host-dispatch frw_gw_all; promotion-pipeline frw_gw_apps and frw_gw_applications; release-pipeline frw_gw_gh; task-gate frw_gw_active), T-1569 (harvest-pipeline, tier0-escalation, verification-gate), T-1572 (git-commit-flow, healing-loop, task-gate, task-lifecycle, tier0-escalation), T-1573 (context-memory, error-escalation-ladder, harvest-pipeline, release-pipeline), T-1574 (git-commit-flow, tier0-escalation, verification-gate).
- T-1564's task text does not name promotion-pipeline frw_gw_apps; the KNOWN list quoted above assigns it to T-1564, so I count it as known. The task text should name it.
- Judged not to be defects, all legible: harvest-pipeline 'new items' touches the top corner of its arrowhead (fit-05). The type icon touches the first letter of the name in inception-review 'Record NO-GO' and 'Record DEFER' (fit-06), promotion-pipeline 'Human promotes a' (fit-07) and task-lifecycle 'Partial-complete' (fit-11). context-memory '(agent judgement)' stands right beside a flow without crossing it (fit-02). Some id backgrounds interrupt a lane line; the id text is clear of it. These touches are filed under none of the five tasks.
- At 1024 the map continues under the properties panel and the side panels continue below the window. I took this as the scrolling opening state, not as cut off.
- The badge on all 24 opening states reads v0.55.0, not 0.56.0-be.1. The source is not version-bumped yet: src/aef-workflow-designer.html (sha256 f62431da...) has APP_VERSION '0.55.0' and contains T-1917.
- Origin checked: I re-shot all 96 images from that source with tools/_t1565-dogfood-shots.mjs into a temporary directory. 88 are pixel-identical to docs/reports/dogfood/0.56.0/; the other 8 differ only within small strips in the toolbar. Rebuilding the 15 sheets from the committed shots gave byte-identical files.
- Compare with 0.55.0-stable re-run: all 96 differ only in the toolbar, no map pixel. At 1024 (24 shots) the difference spans the toolbar (x 14..1009, y 6..67), and in 4 others it reaches x 1720, so the task's "one region (279..491 x 10..34)" is too narrow; the badge width shifting the toolbar controls is the likely cause at 1024.
- I read one earlier T-1919 evidence report (green) after my own pass over the sheets and crops, before voting.
- bin/fw does not exist in this repository; .agentic-framework/bin/fw was used to record.
