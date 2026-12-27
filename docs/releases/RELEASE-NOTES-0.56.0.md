# Workflow Designer 0.56.0 — release notes

**Since:** `designer-v0.55.0`, the last stable. Two bleeding-edge cuts (`0.56.0-be.1`, `0.56.0-be.2`) came first;
AEF field-tested be.2 (docs/releases/FIELD-EVIDENCE-0.56.0.md). The stable adds four changes no be cut carried (the io
panel's hierarchy and three fixes found on AEF's maps), shipped untested in the field by the operator's decision of
2026-12-27 ("stable now, cut 0.56.0"), on our tests, our dogfood pass and an independent review on AEF's seven maps.

**In the stable, after be.2.** The io panel shows a v1.1 io as object, fields and rules in words, and an unedited io
block keeps its exact bytes through open and save.

**First cut: `0.56.0-be.1`.** One drawing fix found by AEF-ontology-agent's field test, the kit's exemplar corrected
after AEF's, and AUTHORING section 2 made exact about which ids a save keeps.

**Second cut: `0.56.0-be.2`.** The validator learns what AEF asked for in its map-data work (their T-5912 to T-5917):
a completeness figure, the `null` state, two self-contradiction errors and an unknown-object warning. The kit's
exemplar shows a status transition, and a step's io badge counts unnamed io. It is the first release since GitHub
became the designer's origin (T-1928), with OneDev as ring20's pull mirror.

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

### In `0.56.0-be.2`

- **`validate-workflow.py --coverage` (T-1929; AEF's T-5914).** Three figures after the report, and a `coverage`
  object in `--json`: steps in a system's lane with io; decision branches with a condition or as the default; steps
  touching a state field with an `aef:expect` on it. A figure with nothing to count says "not measurable" and why,
  never 0/0. It never changes findings or the exit code.
- **`keyRole: "state"` in the field catalog (T-1930).** The contract (docs/reports/T-1312-field-catalog-contract.md)
  names the one field per object that holds its state; `--coverage` reads it, the designer does not.
- **`null="true"`, and expectations that contradict themselves (T-1931; AEF's T-5912).** `<aef:expect … null="true"/>`
  means the key is present and its value is null (what AEF's archive step writes); mapping v1.1 counts a null member as
  present, so it is not `absent="true"` (the key is missing) and not `const=""` (the empty text). New ERRORs:
  `E-XML-IO-EXPECT-ABSENT-CONFLICT` (absent with a value or `present="true"`) and `E-XML-IO-EXPECT-NULL-CONFLICT`
  (null with absent or a value), read across all the `aef:expect` on one field of one io (v1.1 joins them with AND).
  The io panel shows `null` beside `absent`.
- **`W-XML-IO-TYPE-UNKNOWN` (T-1932; AEF's T-5917).** With `--field-catalog`: an io whose `typeRef` is not an
  object of the catalog, on a system the catalog covers. Other systems' objects stay silent.
- **The kit's exemplar shows a status transition (T-1925).** "Approve claim" expects the claim to be `Approved`, and
  "Pay claim" reads only approved claims; AUTHORING 4b points at it and states eight io rules settled with AEF (an
  io's name is its role, composite keys, many-cardinality io, `present`, unchanged-status branches, branch-dependent
  results, objects no step reads, one field in two roles).
- **A step's io badge counts unnamed io (T-1939).** The badge counted only named io rows, so a step whose v1.1 io
  carried no name read `→0`. It now counts every row that carries a name, an attribute or a child; a blank new row
  still does not count. Drawing only.
- **Test fixes:** `_t1447` no longer lets the 0.44.0 page's autosave reach the page under test (T-1934); `_t629`
  checks its message without `printf | grep -q`, which a busy host read as missing (T-1936).

### In the stable `0.56.0` (after be.2)

- **The io panel reads a v1.1 io as object -> fields -> rules (T-1943; T-1937 GO).** Per io carrying v1.1
  attributes: a coloured verb (READS blue, WRITES green) with the object and its system on the first line (always: a
  missing system reads "system not named"), the operation in words; one row per field with its rules as phrases
  (operators `= ≥ ≤ > <`, `|` and `&`, is missing / is null / is present), conditions labelled under their field; each
  rule's raw XML as a tooltip; `typeRef`, `conceptRef`, `ref`, `dataType` and raw systems behind a per-io Technical
  details toggle, closed by default. A plain v1 io keeps its row. Display only: nothing saved changes.
- **A field path that repeats its object shows what follows it (T-1947; found on AEF's maps, T-1945).** AEF writes
  fields as `aef.<object>.<field>`; under an io whose object is `WorkerRun`, `aef.worker_run.model_used` shows as
  `model_used`, the full path in Technical details. A name still too long breaks at `.` or `_`, never mid-word.
- **io text stays in its column (T-1949; T-1945's review).** A check with several values wraps between values (an
  operator stays with its value); Technical details keys break after `.` or `_`. Measured on every step of AEF's seven
  maps (`_t1249` leg j: 58 clipped before, 0 now).
- **An unedited `aef:io` block keeps its bytes (T-1948; found on AEF's task-lifecycle v7).** The browser's serializer
  rewrote attribute quoting (`description='… "name" …'` came back as `description="… &quot;name&quot; …"`, the same
  value in other bytes). The designer now writes an unedited io block back as the file's own text, when that text
  stands on its own (parsed alone it gives the same element; otherwise the serializer's copy, as before). An edited io
  goes through the canonical writer, as before.

## What changes in stored maps

- **A save keeps more of the source's bytes, never fewer (T-1948).** An unedited `aef:io` block is written back as it
  stood in the file; before, its attribute quoting and entity choice could change (the same value). A map the designer
  wrote saves exactly as before: the byte-identity goldens are unchanged. Everything else in the designer changes the
  drawing or the io panel only. A map saved from the kit's exemplar has four different positions (be.1) and two
  `aef:expect` plus one input more (be.2).

## For AEF

**The channel:** `0.56.0` is stable: `dist/MANIFEST.yaml` says `channel: "stable"`, the kit is calibrated, and a GitHub
Release carries the HTML, the kit tar.gz and `SHA256SUMS`. The layout is as before (the artifact,
`dist/aef-authoring-kit-0.56.0/` with `SHA256SUMS`, pull at the tag). The tag is pushed to GitHub, the origin; OneDev
gets it from ring20's pull mirror within 15 minutes. The be cuts before it were tags only (`channel: "be"`).

**What changes in Check (`POST /api/validate`):** in be.1 nothing; after be.2 nothing more. In be.2, three codes:
`E-XML-IO-EXPECT-ABSENT-CONFLICT` and `E-XML-IO-EXPECT-NULL-CONFLICT` (ERROR, no catalog needed) and
`W-XML-IO-TYPE-UNKNOWN` (WARN, with a catalog only). The validator–refusal mapping (T-5189) maps all three; its sha256
is `1a74e147a488aac64a7eb77665da128ac5b87265694f5c325982019c16f5e249` (your T-5911 pins it). `--coverage` is new and
leaves findings and exit codes alone.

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
