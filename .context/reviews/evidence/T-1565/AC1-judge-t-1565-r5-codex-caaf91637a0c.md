# Reviewer evidence — T-1565 AC#1

- dispatch: `judge-t-1565-r5-codex-caaf91637a0c`
- worker kind: `codex` (vendor `openai`, model `gpt-6-astra`)
- seat: `codex`
- reviewed revision: `a61f4efde6297372a84e534182b2570f32403853`
- recorded by: the dispatch runtime on the worker's behalf (T-3582)
- result.jsonl sha256: `7c963e397b93d70498c46b4266f8ad25f450f54ef4c6e57f0346d384e8c98277`
- result.md sha256: `9dc72bb1ba1cbf0a935a2db1d118cd34260af3f263e0762d72fa45e00c3f770e`

## The worker's verdict block

```
## AC1 First 12 maps at Fit 1920
Vote: green
Evidence: image: .context/working/judge-evidence/T-1565/fit-01-arc-lifecycle+assumption-validation.png region 40,40,1370,1686
Location: .context/working/judge-evidence/T-1565/fit-01-arc-lifecycle+assumption-validation.png region 40,40,1370,1686
Evidence: image: .context/working/judge-evidence/T-1565/fit-02-audit-process+context-memory.png region 40,40,1370,1686
Location: .context/working/judge-evidence/T-1565/fit-02-audit-process+context-memory.png region 40,40,1370,1686
Evidence: image: .context/working/judge-evidence/T-1565/fit-03-cross-host-dispatch+error-escalation-ladder.png region 40,40,1370,1686
Location: .context/working/judge-evidence/T-1565/fit-03-cross-host-dispatch+error-escalation-ladder.png region 40,40,1370,1686
Evidence: image: .context/working/judge-evidence/T-1565/fit-04-fabric-blast-radius+git-commit-flow.png region 40,40,1370,1686
Location: .context/working/judge-evidence/T-1565/fit-04-fabric-blast-radius+git-commit-flow.png region 40,40,1370,1686
Evidence: image: .context/working/judge-evidence/T-1565/fit-05-harvest-pipeline+healing-loop.png region 40,40,1370,1686
Location: .context/working/judge-evidence/T-1565/fit-05-harvest-pipeline+healing-loop.png region 40,40,1370,1686
Evidence: image: .context/working/judge-evidence/T-1565/fit-06-inception-lifecycle+inception-review.png region 40,40,1370,1686
Location: .context/working/judge-evidence/T-1565/fit-06-inception-lifecycle+inception-review.png region 40,40,1370,1686
Rule: All twelve maps must have readable steps, names, ids and flow labels, complete lanes and pools, and no defect beyond the explicitly listed exceptions.
Conclusion: Inspection of all six sheets, supplemented by full-size captures of arc-lifecycle, assumption-validation, audit-process, harvest-pipeline and healing-loop, shows complete diagrams and readable labels without additional collisions or clipping beyond the named exceptions.
```

## The worker's full output (result.md)

```
===VERDICT===
format: verdict/1
task: T-1565
reviewer: codex
round: 1
vote: green
failed: []

## AC1 First 12 maps at Fit 1920
Vote: green
Evidence: image: .context/working/judge-evidence/T-1565/fit-01-arc-lifecycle+assumption-validation.png region 40,40,1370,1686
Location: .context/working/judge-evidence/T-1565/fit-01-arc-lifecycle+assumption-validation.png region 40,40,1370,1686
Evidence: image: .context/working/judge-evidence/T-1565/fit-02-audit-process+context-memory.png region 40,40,1370,1686
Location: .context/working/judge-evidence/T-1565/fit-02-audit-process+context-memory.png region 40,40,1370,1686
Evidence: image: .context/working/judge-evidence/T-1565/fit-03-cross-host-dispatch+error-escalation-ladder.png region 40,40,1370,1686
Location: .context/working/judge-evidence/T-1565/fit-03-cross-host-dispatch+error-escalation-ladder.png region 40,40,1370,1686
Evidence: image: .context/working/judge-evidence/T-1565/fit-04-fabric-blast-radius+git-commit-flow.png region 40,40,1370,1686
Location: .context/working/judge-evidence/T-1565/fit-04-fabric-blast-radius+git-commit-flow.png region 40,40,1370,1686
Evidence: image: .context/working/judge-evidence/T-1565/fit-05-harvest-pipeline+healing-loop.png region 40,40,1370,1686
Location: .context/working/judge-evidence/T-1565/fit-05-harvest-pipeline+healing-loop.png region 40,40,1370,1686
Evidence: image: .context/working/judge-evidence/T-1565/fit-06-inception-lifecycle+inception-review.png region 40,40,1370,1686
Location: .context/working/judge-evidence/T-1565/fit-06-inception-lifecycle+inception-review.png region 40,40,1370,1686
Rule: All twelve maps must have readable steps, names, ids and flow labels, complete lanes and pools, and no defect beyond the explicitly listed exceptions.
Conclusion: Inspection of all six sheets, supplemented by full-size captures of arc-lifecycle, assumption-validation, audit-process, harvest-pipeline and healing-loop, shows complete diagrams and readable labels without additional collisions or clipping beyond the named exceptions.

## AC2 Other 12 maps at Fit 1920
Vote: green
Evidence: image: .context/working/judge-evidence/T-1565/fit-07-promotion-pipeline+release-pipeline.png region 40,40,1370,1686
Location: .context/working/judge-evidence/T-1565/fit-07-promotion-pipeline+release-pipeline.png region 40,40,1370,1686
Evidence: image: .context/working/judge-evidence/T-1565/fit-08-resume-status+review-emission.png region 40,40,1370,1686
Location: .context/working/judge-evidence/T-1565/fit-08-resume-status+review-emission.png region 40,40,1370,1686
Evidence: image: .context/working/judge-evidence/T-1565/fit-09-revisit-due-scan+session-capture.png region 40,40,1370,1686
Location: .context/working/judge-evidence/T-1565/fit-09-revisit-due-scan+session-capture.png region 40,40,1370,1686
Evidence: image: .context/working/judge-evidence/T-1565/fit-10-session-handover+task-gate.png region 40,40,1370,1686
Location: .context/working/judge-evidence/T-1565/fit-10-session-handover+task-gate.png region 40,40,1370,1686
Evidence: image: .context/working/judge-evidence/T-1565/fit-11-task-lifecycle+escalation-map.png region 40,40,1370,1686
Location: .context/working/judge-evidence/T-1565/fit-11-task-lifecycle+escalation-map.png region 40,40,1370,1686
Evidence: image: .context/working/judge-evidence/T-1565/fit-12-upgrade-process+verification-gate.png region 40,40,1370,1686
Location: .context/working/judge-evidence/T-1565/fit-12-upgrade-process+verification-gate.png region 40,40,1370,1686
Rule: All twelve maps must have readable steps, names, ids and flow labels, complete lanes and pools, and no defect beyond the explicitly listed exceptions.
Conclusion: Inspection of all six sheets, supplemented by full-size resume-status, task-lifecycle and session-handover captures, shows complete diagrams with no additional label obstruction or border clipping beyond the named exceptions.

## AC3 All 24 maps opening at 1024
Vote: green
Evidence: image: .context/working/judge-evidence/T-1565/open1024-1-arc-lifecycle..git-commit-flow.png region 40,40,2060,904
Location: .context/working/judge-evidence/T-1565/open1024-1-arc-lifecycle..git-commit-flow.png region 40,40,2060,904
Evidence: image: .context/working/judge-evidence/T-1565/open1024-2-harvest-pipeline..review-emission.png region 40,40,2060,904
Location: .context/working/judge-evidence/T-1565/open1024-2-harvest-pipeline..review-emission.png region 40,40,2060,904
Evidence: image: .context/working/judge-evidence/T-1565/open1024-3-revisit-due-scan..verification-gate.png region 40,40,2060,904
Location: .context/working/judge-evidence/T-1565/open1024-3-revisit-due-scan..verification-gate.png region 40,40,2060,904
Rule: Every opening view must retain the toolbar, palette and inspector, show legible visible map content, and have no restored-unsaved-work toast; the authority notice and version badge are permitted.
Conclusion: All 24 opening views show intact toolbar and side-panel layouts with readable visible map content and no restored-unsaved-work toast, with only the permitted authority notice and version badge.

## Counter-search
Searched: All fifteen supplied sheets for text intersecting connectors, lane boundaries, shapes or pool borders; the dense gateway and branch regions; all 24 opening views for missing controls and restoration toasts; full-size captures for the re-cleaned maps and the three disputed end-caption regions.
Found: The listed lane-line overlaps, shortened lane names and gateway-badge clipping remain visible, but no additional defect was found; healing-loop and task-lifecycle end captions remain inside their pools, and session-handover's end caption and id remain inside the Framework lane.

## Change-my-mind
An identifiable label, id or caption outside the listed exceptions that intersects a connector, shape or boundary in these captures, or an opening view showing a restoration toast, clipped control or unreadable visible map text, would change the corresponding green verdict.
===END===
```
