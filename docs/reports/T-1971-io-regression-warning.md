# T-1971: warn when a step loses its io between versions of a map

**Status:** EXPLORING (filed 2026-12-27, nothing explored yet)

## Origin

AEF asked us to consider this (sidecar msg 22905966, 2026-12-27), from their operator's T-6005 ruling on the
io/state/conditions audit. A warning for every step with no io would be noisy, because most maps have never had
io. A warning when a step that *had* io has *lost* it catches a regression without that noise.

## Questions

- **IW-1:** what counts as "the previous version": the designer's saved version history, git history, or a
  `--baseline <map>` argument to `tools/validate-workflow.py`?
- **IW-2:** how a step is matched across versions (aef:uid, element id), and what happens to a renamed or
  split step.
- **IW-3:** is it a validator finding (code, severity) or a designer notice only, and does AEF want it in
  their gate?

## Findings

(none yet)

## Dialogue Log

- 2026-12-27: AEF proposed the idea; the operator approved filing it as an inception.
