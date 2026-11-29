# T-1540 AC1 — independent review (revision 1bcefa4cfbe6c662ba6ca57c9f142ca01ddf3a10)

## README read as a first-time visitor
86 lines, clear structure (what / what it does / maps / get it / for agents / how developed / layout / license). Readable.

## Claims checked against source at the revision
- Paths exist: src/aef-workflow-designer.html, tools/validate-workflow.py, skills/workflow-designer/SKILL.md, docs/designer/schema.md, docs/authoring-kit, docs/releases, examples/aef-processes/rendered (holds inception-lifecycle.bpmn), LICENSE, NOTICE — all present.
- "62 releases since the first (0.1.0, 2026-07-10)": 62 tags designer-v*, 62 dist/aef-workflow-designer-*.html; designer-v0.1.0 dated 2026-07-10. TRUE.
- Authoring kit "since 0.15.0": dist/aef-authoring-kit-0.15.0 is the first; kit 0.54.0 holds SKILL.md, AUTHORING.md, RUBRIC.md, exemplar.bpmn, validate-workflow.py. TRUE. Kit has no designer/SKILL.md yet — README says "from the next release on". TRUE.
- Export PNG 1x/2x/4x ("PNG picture" hints 1x/2x/4x), PDF one page A4/A3, Mermaid, CSV/XLSX import, Clean layout, Save to project: all present in the source. TRUE.
- "about 190 checks" core: tests/shard-plan-core-2.tsv lists 201 core legs; tests/.run-history.tsv latest core runs show 234. "about 190" is low; nit, not blocking.
- No client or personal data seen; only the public project GitHub URLs.

## Pictures
- docs/images/designer-editor.png (2880x1800): sharp; shows palette, task-lifecycle map, inspector with aef: extensions. Map cut at right by the inspector (normal editor viewport). OK.
- docs/images/map-cross-host-dispatch.png (3212x986): sharp, whole. Minor: "ERROR — cannot connect to host" ends against the frw_3_pipe connector (cross-host-label-*.png). Nit.
- docs/images/map-inception-lifecycle.png (4212x1418): sharp, BUT the ID labels "frw_5_complete" and "frw_6_complete" are cut in half by the box below them (only top half of the glyphs visible); the GO box text is also shrunk smaller than its neighbours. See inception-cut-labels-*.png. Fails "pictures ... whole".

## Verdict: amber
