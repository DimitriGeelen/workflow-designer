# Reviewer evidence — T-1945 AC#1

- dispatch: `judge-t-1945-r1-2464ee5eecfe`
- worker kind: `codex` (vendor `openai`, model `gpt-6-astra`)
- seat: `codex`
- reviewed revision: `7703c224344d0eb74ebb92e61d9324139cde2d2e`
- recorded by: the dispatch runtime on the worker's behalf (T-3582)
- result.jsonl sha256: `a6355caf807f9d1324f410ed47b813fcb407c4c1f373d3e60cb273d0c38ff530`
- result.md sha256: `500f2c350d66e2528c377755b34598ca960bff14886574586f7492f67d765697`

## The worker's verdict block

```
## AC1 IO panels preserve readable objects, fields and checks
Vote: red
Evidence: image: docs/reports/T-1945-evidence/aef-dispatch-loop-v6-01-dl_resolve-tech.png region 0,850,320,270
Location: docs/reports/T-1945-evidence/aef-dispatch-loop-v6-01-dl_resolve-tech.png region 0,850,320,270
Rule: “nothing overlaps or is clipped; Technical details holds the raw attributes” and “no check, condition or key is missing or garbled”
Conclusion: In map aef-dispatch-loop-v6, step dl_resolve, the workflow-file Technical details field labels overlap their values, garbling task_type, inline, prompt_strategy, prompt_template, worker_kind and other raw references.
Guidance: Make long Technical details labels wrap within their column or stack labels above values; regenerate the screenshots and verify that every raw reference remains readable without overlap.
```

## The worker's full output (result.md)

```
===VERDICT===
format: verdict/1
task: T-1945
reviewer: T-3580
round: 1
vote: red
failed: [1]

## AC1 IO panels preserve readable objects, fields and checks
Vote: red
Evidence: image: docs/reports/T-1945-evidence/aef-dispatch-loop-v6-01-dl_resolve-tech.png region 0,850,320,270
Location: docs/reports/T-1945-evidence/aef-dispatch-loop-v6-01-dl_resolve-tech.png region 0,850,320,270
Rule: “nothing overlaps or is clipped; Technical details holds the raw attributes” and “no check, condition or key is missing or garbled”
Conclusion: In map aef-dispatch-loop-v6, step dl_resolve, the workflow-file Technical details field labels overlap their values, garbling task_type, inline, prompt_strategy, prompt_template, worker_kind and other raw references.
Guidance: Make long Technical details labels wrap within their column or stack labels above values; regenerate the screenshots and verify that every raw reference remains readable without overlap.

## Counter-search
Searched: Compared the same step’s closed Technical details screenshot, its open screenshot at enlarged resolution, the source BPMN attributes, and the Technical details grid CSS.
Found: The closed panel shows readable object and system headings; the open panel has actual overlapping text, consistent with long labels overflowing the fixed 96-pixel label column.

## Change-my-mind
A replacement dl_resolve Technical details screenshot showing all workflow-file labels and raw values separately readable without overlap, followed by verification of every supplied step and required width.
===END===
```
