# Reviewer evidence — T-1565 AC#2

- dispatch: `judge-t-1565-r5-codex-8f020fdce86a`
- worker kind: `codex` (vendor `openai`, model `gpt-6-astra`)
- seat: `codex`
- reviewed revision: `c5569036c007c2f7c8f795b40ced50d70f387870`
- recorded by: the dispatch runtime on the worker's behalf (T-3582)
- result.jsonl sha256: `a59a1982c919722a6fef55b8b644d4fdfb1d0c21994ae8168d103f26c73d56a5`
- result.md sha256: `36ece0ac88777c44b6256358571267bffe660d457b9b1fea0b6847bcf57d7b08`

## The worker's verdict block

```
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
Evidence: image: docs/reports/dogfood/0.55.0-be.2/task-lifecycle-fit-1920.png region 1440,220,160,60
Location: docs/reports/dogfood/0.55.0-be.2/task-lifecycle-fit-1920.png region 1440,220,160,60
Evidence: image: docs/reports/dogfood/0.55.0-be.2/session-handover-fit-1920.png region 1440,230,160,90
Location: docs/reports/dogfood/0.55.0-be.2/session-handover-fit-1920.png region 1440,230,160,90
Rule: All twelve maps must read clearly with complete pools and lanes and no defects beyond the named exceptions, including checking the specified end-caption regions.
Conclusion: The twelve maps show no additional visual defect, resume-status has clear separation around its branches and labels, and the task-lifecycle and session-handover end elements remain within their required boundaries.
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
Evidence: image: docs/reports/dogfood/0.55.0-be.2/healing-loop-fit-1920.png region 1440,250,160,60
Location: docs/reports/dogfood/0.55.0-be.2/healing-loop-fit-1920.png region 1440,250,160,60
Rule: All twelve maps must have readable steps, names, IDs and flow labels, complete pools and lanes, and no defects beyond the explicitly listed exceptions.
Conclusion: All twelve displayed maps meet the visual requirement after the named exceptions are excluded, with no additional collision or clipping visible in the re-cleaned maps and the healing-loop end caption contained inside its pool.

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
Evidence: image: docs/reports/dogfood/0.55.0-be.2/task-lifecycle-fit-1920.png region 1440,220,160,60
Location: docs/reports/dogfood/0.55.0-be.2/task-lifecycle-fit-1920.png region 1440,220,160,60
Evidence: image: docs/reports/dogfood/0.55.0-be.2/session-handover-fit-1920.png region 1440,230,160,90
Location: docs/reports/dogfood/0.55.0-be.2/session-handover-fit-1920.png region 1440,230,160,90
Rule: All twelve maps must read clearly with complete pools and lanes and no defects beyond the named exceptions, including checking the specified end-caption regions.
Conclusion: The twelve maps show no additional visual defect, resume-status has clear separation around its branches and labels, and the task-lifecycle and session-handover end elements remain within their required boundaries.

## AC3 All 24 maps opening at 1024
Vote: green
Evidence: image: .context/working/judge-evidence/T-1565/open1024-1-arc-lifecycle..git-commit-flow.png region 40,40,2060,904
Location: .context/working/judge-evidence/T-1565/open1024-1-arc-lifecycle..git-commit-flow.png region 40,40,2060,904
Evidence: image: .context/working/judge-evidence/T-1565/open1024-2-harvest-pipeline..review-emission.png region 40,40,2060,904
Location: .context/working/judge-evidence/T-1565/open1024-2-harvest-pipeline..review-emission.png region 40,40,2060,904
Evidence: image: .context/working/judge-evidence/T-1565/open1024-3-revisit-due-scan..verification-gate.png region 40,40,2060,904
Location: .context/working/judge-evidence/T-1565/open1024-3-revisit-due-scan..verification-gate.png region 40,40,2060,904
Rule: Each opening view must show intact toolbar, palette and inspector, readable visible map content, and no restored-unsaved-work toast; the authority notice and version badge are permitted.
Conclusion: All twenty-four opening views show consistently arranged controls and readable visible map portions without a restored-unsaved-work toast or an additional defect beyond the stated exceptions.

## Counter-search
Searched: All fifteen supplied sheets for unlisted text collisions, truncated labels, incomplete pool boundaries, missing controls and restoration toasts; full-size details for arc-lifecycle, assumption-validation, harvest-pipeline and resume-status; the supplied full-size healing-loop, task-lifecycle and session-handover boundary regions.
Found: The listed lane-line collisions, gateway badge clipping, shortened lane names and context-memory notice remain visible; no additional defect was identified, and the three disputed end regions remain inside their boundaries.

## Change-my-mind
An image showing a specific unlisted label or ID intersecting a line or shape, an end caption outside its pool, or a 1024 opening view with a clipped toolbar control or restored-unsaved-work toast would change the corresponding green verdict.
===END===
```
