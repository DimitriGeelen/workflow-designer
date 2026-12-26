# Workflow Designer 0.56.0 — release notes (drafted; bleeding-edge cuts first)

**Since:** `designer-v0.55.0`, the last stable. As with 0.55.0, the designer releases bleeding-edge cuts
`designer-v0.56.0-be.N` first (a tag, no GitHub Release, the kit not calibrated), then the stable `designer-v0.56.0`
once the field has verified every fix. These notes grow with each cut and become the stable's notes.

**First cut: `0.56.0-be.1`.** One drawing fix found by AEF-ontology-agent's field test, the kit's exemplar corrected
after AEF's, and AUTHORING section 2 made exact about which ids a save keeps.

## Changes

### In `0.56.0-be.1`

- **A document no longer stands under another step (T-1917; AEF-ontology-agent's T-197).** The designer draws each
  document under the task that writes it, and moved the row only to clear a flow leaving that task's bottom (T-1596).
  A step the file places there, such as an unconnected one, was drawn over the document's label. The row now moves
  sideways to the nearest place clear of every other step and its id caption. With it: a step's id caption keeps
  clear of a document's label; a document's dotted link that meets another task's bottom edge ends beside that task's
  id caption, as the link to its own task already did; and a note the designer places beside its step (T-1592) is as
  wide as its text, so its line reaches the text. Drawing only: nothing saved changes. Guard: browser leg
  `_t1369-documents` legs 8 and 9.
- **The kit's exemplar draws cleanly (T-1915; AEF's T-5865).** In `docs/authoring-kit/exemplar.bpmn` the flow from
  "Approve claim" down to the payroll step ran through the gateway name "Manager approves?" and its id: the exemplar
  placed its outcome columns too close to the gateway. Four positions moved 80 px right; no flow crosses a name or an
  id, and Clean layout still offers nothing. The person-sees gate now measures the exemplar as well (T-1921,
  `_t1256` leg 9), so a kit change that draws a flow through a name is refused before a release.
- **AUTHORING section 2 says exactly which ids a save keeps (T-1916, T-1920; AEF-ontology-agent's questions).** An
  id written in the designer's pattern keeps its short name through a save, but its NUMBER is recounted from where the
  step stands (`agt_10_owner` drawn as the lane's fourth activity is saved as `agt_4_owner`). A flow's id is not kept
  at all (`flow_<n>` in file order). A save gives every node and flow an `aef:uid` made from the names, which later
  saves keep: anything that must keep pointing at a step names its `aef:uid`. The designer itself is unchanged here.

## What changes in stored maps

- **Nothing changes in what a save writes.** The designer changes in this cut are drawing only, and the byte-identity
  goldens are unchanged. A map saved from the kit's exemplar has four different positions (above).

## For AEF

**The channel:** `0.56.0-be.1` is a bleeding-edge cut: `dist/MANIFEST.yaml` says `channel: "be"` and
`kit_calibrated: false`; the layout is as before (the artifact, `dist/aef-authoring-kit-0.56.0-be.1/` with
`SHA256SUMS`, pull at the tag).

**What changes in Check (`POST /api/validate`):** nothing (the validator is unchanged since 0.55.0-be.3).

**The endpoints:** unchanged since 0.44.0.

## Shared contracts

`tools/_t1425-shared-contracts.py --check` (a core leg) holds the last column to what moved since `designer-v0.55.0`,
the last stable. "Moved" means the 832 artifact changed, not that the contract did. The designer page and the
authoring kit changed, and so did the validator (T-1929 adds `--coverage`, after be.1; findings and the
refusal output are unchanged).

| # | Contract | AEF artifact | 832 artifact | Moved in this release |
|---|---|---|---|---|
| 1 | Procedure interchange | contracts v2 `procedure.schema.json` v1, ac9aaefc | designer page (export) | yes |
| 2 | Mapping / compatibility | "designer produces contracts v2" (AEF T-5184, drafting) | authoring kit | yes |
| 3 | Validation / refusal diagnostics | contracts v2 `refusal.schema.json` v2, c4148a34 | validate-workflow.py | yes |
| 4 | Runtime projection | projection schema (AEF T-5185, to be frozen) | designer page (overlay renderer) | yes |
| 5 | Ratification | `task-lifecycle-contract.md` (frozen T-3386) | designer page (save/export proposal-only) | yes |

## Known, filed

The known items of 0.55.0 still hold (RELEASE-NOTES-0.55.0.md, "Known, filed"): T-1545, T-1522, T-1495, T-1564,
T-1572, T-1569, T-1573, T-1574.
