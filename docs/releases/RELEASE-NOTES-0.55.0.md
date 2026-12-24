# Workflow Designer 0.55.0 — release notes

**Since:** `designer-v0.54.0`. The designer now releases on two channels (T-1539), as AEF does: **bleeding-edge cuts**
`designer-v0.55.0-be.N` (a tag, no GitHub Release; the kit is not calibrated) and the **stable** `designer-v0.55.0`
once the field has verified every fix (then the kit is calibrated, `master` moves and a GitHub Release is published).
These notes grew with each cut and are the stable's notes.

**Stable `0.55.0` (2026-12-24)** is `0.55.0-be.5` plus one drawing fix, T-1912. Field evidence: every fix AEF and
AEF-ontology-agent were asked to test holds; Greenfield's field tests of the user-facing fixes had not come back, and the
operator decided to cut without them (docs/releases/FIELD-EVIDENCE-0.55.0.md, per fix). The release was tried on our 24
maps first (dogfood pass T-1919, reviewed by the independent reviewer).

**First cut: `0.55.0-be.1`.** Five fixes, four from Greenfield's field tests of 0.53.0 and 0.54.0. The kit now also
carries the skill for working with the designer.

## Changes

- **A name under an event or a gateway can be clicked (T-1544; Greenfield's owner: "I cannot change labels").** Names
  drawn outside their shape ignored the mouse, so a click on the name under a start event landed on the lane: nothing
  was selected, a drag moved nothing.
  - **Now:** a click on such a name selects its element (the panel shows the name to edit). A drag on it moves the
    element, and a double-click opens its details. Names inside a task's box, and clicks beside a name, are unchanged.
  - **Guard:** browser leg `test_t1544_outside_label` (O1-O6, real mouse, AEF's task lifecycle). 0.54.0 fails O1-O4.
- **Clean layout, then undo, gives the save from before (T-1534; Greenfield).** A direct `cleanLayout()` followed by
  `undo()` (the in-place undo, the path scripts take) stretched phases that ended above the drawn pool (680 to 689),
  and left a phase boundary that Clean had moved sideways.
  - **Now:** Clean layout keeps the phases with its undo record, and the undo puts them back. A click on Clean layout
    followed by Ctrl+Z was already right.
  - **Guard:** browser leg `test_t1534_clean_undo_phases` (C1-C5). 0.54.0 fails C1 and C5.
- **Phases with a small gap move as one edge, and a phase row that cannot follow says so (T-1535; Greenfield).**
  - **Small gaps:** two phases of a row up to 10 px apart (Greenfield's "Fase in Salesforce" row: 6 px) now move as one
    edge when steps move. The gap keeps its width.
  - **A row that cannot follow:** for example when a dragged step now overlaps the next phase's first step. The row
    stays as it was, and a card in the notice dock names the row and the reason. It has its own ✕ and goes away on undo
    or on an edit after which every row follows. There is no card for a row that was already like that.
  - **Guard:** browser leg `test_t1535_phase_gap_notice` (G1-G5). 0.54.0 fails G1, G2 and G4.
- **The notice dock no longer covers a scrolled map (T-1537).** The notice cards were pinned to the top of the view,
  while the space kept for them scrolled away with the map. Scrolled down, the top of the map lay under them.
  - **Now:** the canvas keeps a strip as high as the dock, outside its scroll area. The cards sit in that strip, so
    nothing of the map is ever under them. Zooming with the buttons keeps the middle of the visible canvas.
  - **Guard:** measured at three widths, scrolled and unscrolled, in `test_t1535_phase_gap_notice` (G2, G5). The
    existing dock legs (`_t1078` with a new check, `_t1384`, `_t1092`) stay green.
- **The authoring kit carries the designer skill (T-1520; AEF's review of T-1516).** The kit adds
  `designer/SKILL.md`, the skill for working with the designer, byte for byte (`skills/workflow-designer/SKILL.md`,
  in `SHA256SUMS`). The kit's `SKILL.md` points to it.

### In `0.55.0-be.2` (cut 2026-12-10)

- **An exported picture carries its fonts (T-1554; found by looking at a PNG).** Export > SVG and Export > PNG named
  the designer's fonts (Outfit, JetBrains Mono) and did not carry them. A PNG is drawn from the SVG as an image, which
  sees only the fonts inside it and the machine's own, so on a machine without the two fonts every label came out in
  a fallback font, while the boxes were sized for ours.
  - **Now:** the SVG holds the font files its text needs, taken from the page: two for Latin text, a third when a name
    uses extended-Latin letters. A PNG is drawn in them on any machine. Geometry is unchanged.
  - **Exported bytes change:** an SVG grows by the font data (85.6 KB for Latin text); a PNG has other pixels where
    there is text and about the same size. The PDF sheets are unchanged.
  - **Guard:** browser leg `_t1554-export-fonts-cdp` (F1-F7: the PNG's pixels equal a drawing with all the page's font
    rules and differ from one with none). 0.55.0-be.1 fails F1, F2, F3 and F6.
- **The designer command, in the kit (T-1549, T-1550, T-1551; AEF's and Greenfield's wishes, T-1548).** The kit adds
  `designer/designer.mjs` with `designer/_cdp-profile.mjs` beside it (both in `SHA256SUMS`), and `designer/SKILL.md`
  says when to use it. It drives the real designer headless, offline, and never writes its input:
  - `node designer.mjs roundtrip <map> --designer <artifact> [--sha256 <hex>] [--out <file>] [--json]`: does a save
    change the map? Exit 0 identical, 1 differs (with the diff), 2 error.
  - `node designer.mjs export <map> --designer <artifact> (--svg | --png [scale]) --out <file>`: the bytes the Export
    menu gives.
  - It needs Node 22 or newer and a Chromium.
- **Clean layout leaves the id under a stacked step its room (T-1556; named by a reviewer on T-1554).** Parallel
  steps stacked by Clean layout stood 12 px apart (6 at the compact setting), while the id under a step needs about
  15: the next box covered the id's lower part, on screen and in every export.
  - **Now:** stacked steps stand 16 px apart at compact, 18 at auto (the default) and 28 at roomy. A stacked step's id
    keeps the same room toward its lane's bottom line.
  - **A stack with no room for that** (another element right below it) takes the tightest spacing that still keeps
    its ids whole. Before, it was left cramped.
  - **One press settles the map:** Clean layout repeats its passes until nothing moves. Before, such a map could move
    again on a second press.
  - **An id under another step's box moves beside its step:** where a step's id would still lie under another step
    (a neighbour that is not part of the stack, or a map nobody has cleaned), the id is drawn at a clear place beside
    its step, as it already was when a flow crossed it. Drawing only; no position changes.
  - **Known beside it, filed:** from 20 px the router can put two flows on one line into a join (T-1558; the roomy
    setting does today), which is why auto is 18; the id of a step that is not stacked can still stand on its lane's
    bottom line (T-1559).
  - **Guard:** browser leg `_t1556-stack-room-cdp` (S0-S9) and leg 8 of the label-clearance check in the "what a
    person sees" gate (no id or type tag under another step's box, on every corpus map). 0.55.0-be.1 fails S9, S1,
    S2, S4 and S8.
- **A flow no longer runs through its own step (T-1459; found by a routing measure, and again when T-1556 moved a
  step).** Five flows in three of AEF's maps ran through the step they start from or end in. The box hid that part
  of the line and the arrowhead: upgrade-process "dry-run", task-gate "agent remediates" and its flow from "Log Tier-2
  bypass" to "Allow", error-escalation-ladder "worth codifying" and "defer".
  - **Now:** when a flow's route would pass through its own source or target, the flow is drawn on the sides where
    its route passes through no step. It ends on the step's outline, with its arrowhead.
  - **A stored port or stored bends are kept.** If they are what takes the flow through its step, the flow is drawn
    on other sides, the Routing section says so in one sentence, and they apply again when the steps are moved so
    that the route is clear. Nothing is written to the map for this.
  - **Two smaller rules, found on the same maps:** an automatic flow end keeps 8 px from a hand-routed end on the
    same side (it stood 4 px beside it, two arrowheads read as one); and two ends that leave a side on one line are
    ordered by where they turn, so they do not cross (they were ordered by their ids).
  - **What moves:** 18 of the 340 flows in AEF's 24 maps are drawn differently (in seven maps). No step is cut, no
    straight flow is bent. Flows crossing flows: 13 before, 11 after.
  - **Guard:** browser leg `test_t1456_routing_lanes_sides`, legs C2 (no flow through its own step, on every corpus
    map) and C3 (nothing written; the stored port applies again). 0.55.0-be.1 fails both.
- **A map from another tool opens as the file drew it (T-1557, T-1460; found on Greenfield's sample).** A file from
  another tool gives each lane an outline. The designer read it and did not use it: every such lane was 130 px
  high, while the steps kept the places the file gave them for its own, taller lanes. Steps hung over their lane's
  lower edge, the designer moved others "back into their lane" right under them, and a type tag lay under the box
  above.
  - **Now:** a lane with no height of ours takes the height of its own outline in the file. On Greenfield's sample
    (lanes 170 in the file) nothing is moved on open, every step is inside its lane, and both covered type tags are
    readable. On the two third-party test files 5 and 11 steps are no longer moved.
  - **Maps the designer saved** carry their lane heights and open as before. AEF's maps are unaffected.
  - **Guard:** browser leg `_t1557-foreign-lanes-cdp` (L1-L7). 0.55.0-be.1 fails five of them.
- **Selecting a flow no longer moves other labels (T-1560).** A click on a flow, and some settings and panel edits,
  redrew the flows without the passes that keep flow labels off lines and off each other. On 19 of AEF's 24 maps every
  click moved between 1 and 12 labels, often onto a line or another label.
  - **Now:** such a redraw ends with the same passes as a full one; a click moves nothing but the selection's marks.
    A map with notes also opens exactly as it is drawn on every later render (one id on Greenfield's sample moves).
  - **Guard:** browser leg `_t1560-select-moves-nothing-cdp` (K1-K4). 0.55.0-be.1 fails K1 and K3.
- **Flow ends touch a gateway's or an event's outline (T-1561; named by a reviewer of T-1459).** Where several flows
  end on one side of a gateway, all but one stood up to 8 px off the diamond (the spread treated the side as a straight
  line, as on a box). 64 of 303 such ends in AEF's maps and Greenfield's samples.
  - **Now:** every such end lies on the outline. 69 flows in 19 maps move by a few pixels at their ends; nothing else.
  - **Guard:** browser leg `_t1561-ends-on-outline-cdp` (O1, O2). 0.55.0-be.1 fails O1.
- **Two flows no longer start from one point (T-1558; found by a reviewer of T-1556).** On three of AEF's maps two
  flows left a gateway from the same point and read as one line that splits. When one of them runs straight across,
  it keeps the corner's centre and the other starts a pitch (8 px) beside it, on the outline. 17 flows in 9 maps move
  a few pixels at an end.
  - **Guard:** browser leg `test_t1456_routing_lanes_sides`, leg C4 (no two ends of one step on one point).
- **Ids and names off the lane lines (T-1559, T-1566).** The id under the lowest step in a lane stood on or over the
  lane's line (the lane fit leaves 12 px, an id needs about 15), and some event and gateway names sat on the first
  lane's top line. A line through a caption now counts as crossing it: the caption moves to a wholly clear place
  beside its step (never under another step's box, never off its step, never beside a flow label it would drive off),
  else to a place with fewer faults, else it stays. About 30 captions move on AEF's maps; drawing only.
  - **Known:** five captions have no clear place and keep their line (T-1564: they need room in the layout).
  - **Guard:** browser leg `_t1559-ids-off-lane-lines-cdp` (L1-L5). 0.55.0-be.1 fails L1.

### In `0.55.0-be.3`

Found by AEF-ontology-agent's first map (their T-106; 832's review T-1589).

- **`--strict` says what a map records (T-1584).** Its map-wide `W-XML-IO-MISSING` said "no io at all: what any step
  reads or writes is not recorded" on a map whose steps link documents. It still asks for object io (a `typeRef` or
  `aef:field`), and now says so: "N step(s) and no object io (typeRef or aef:field): M of them link documents or carry
  plain io …". A map with nothing keeps the old message. AUTHORING section 5 says strict is not for a map whose source
  names documents but no business object. Whether documents alone should satisfy strict is AEF's to rule (T-5696).
  - **Guard:** `test_t1377_general_map_checks`, leg 19.
- **A warning `--strict` raised says so (T-1585).** The line ends with "(a warning, raised to ERROR by --strict)",
  and `--json` carries `"strict_raised": true` on that finding only. The code (`W-…`) and the `SEV [CODE] location:`
  prefix are unchanged. Guard: leg 20.
- **New warning `W-XML-IO-UNWRAPPED` (T-1586).** An `aef:input` or `aef:output` written straight under a step's
  `extensionElements`, not inside `aef:io`, validated silently, but the designer reads io only inside `aef:io`. It
  kept such an element on save and neither showed nor edited it. It is now a warning on the step, and AUTHORING 4b says
  the wrapper is required. None of our 448 tracked maps has one. Guard: leg 21, `tests/fixtures/warn/W-XML-IO-UNWRAPPED.bpmn`.
- **A document no longer stands on a flow (T-1596).** A task's documents are drawn centred under it, and a flow to a
  lane below leaves through the task's bottom centre, so the ontology agent's map drew the flow through the "decision
  sheet" and its label. A task's documents now stand to the nearer side, clear of every flow meeting its bottom edge.
  This is drawing only: a document's position is never saved. None of our tracked maps with documents moves (their
  export is byte-identical); the ontology map's does. Guard: browser leg `_t1369-documents`, leg 7.
- **The exemplar and AUTHORING section 7 line rows up on their centres (T-1595).** `aef:position` is a top-left
  corner, and the exemplar put events and gateways at the tasks' top, 14 and 8 px off the row's centre. The designer
  reads that as an untidy row, so the guide's own exemplar opened with "This map could use Clean layout" (11 nodes
  counted). Section 7 now gives the sizes (task 64, gateway 48, event 36) and the offsets (+8, +14), and the exemplar
  follows them (0 counted). Guard: browser leg `_t1595-clean-offer`.
- **terminalKind is a closed list, success | error (T-1587; ruled by AEF's operator, T-5696 item 4).** An end's
  terminalKind says only whether the process ran to its end; the outcome in the source's own words goes in `state`
  (`terminalKind="success" state="not-agreed"`). A value outside the list is a new warning in both forms,
  `W-TERMINAL-KIND` (YAML) and `W-XML-TERMINAL-KIND` (XML). None of our 478 tracked maps fires it. AUTHORING section 5
  and schema.md say so. Guard: leg 22, fixtures `tests/fixtures/warn/W-TERMINAL-KIND.yaml` and `W-XML-TERMINAL-KIND.bpmn`.
- **A hand-written id that fits survives a save (T-1594; your choice, option 1).** The designer wrote every node id
  from the first word of its name, so the ontology agent's map lost all its ids on the first save (`agt_end_notagreed`
  became `agt_end_the`). An id that already follows the designer's pattern for its own lane now keeps its slug; any
  other id is renamed as before. A slug of digits only (an older designer's way of writing a name that starts with a
  task id) is still re-derived. What changes in stored maps: a map with such ids keeps them on its next save; maps the
  designer saved itself save as before (the 11 byte-identity goldens unchanged). Guard: browser leg `_t1594-fitting-ids`.
- **No `/favicon.ico` request (T-1588).** The page carries an inline empty icon, so a host no longer logs a 404 for
  it. The designer still reads a 404 from `/api/instances` or `/api/field-catalog` as "not offered"; AEF T-5697 will
  answer those without a 404.

### In `0.55.0-be.4`

- **A note with no position in the file is drawn beside its step (T-1592; AEF-ontology-agent's observation 7).**
  AUTHORING section 4 tells an author to annotate a step whose order the source does not record, and its snippet, like
  any map positioned with `aef:position`, gives the note no DI shape. The designer drew only notes with a shape, so such
  a note and its dotted line were "kept unchanged and saved back, not shown yet", and a reader saw a loose step and no
  reason. Such a note is now placed by the step its association names: right of it, else left, below or above,
  whichever covers no step or document and stays in the step's lane. Drawing only: nothing new is saved, and notes
  with a shape are drawn as before. Guard: browser leg `_t1592-loose-note`.

### In `0.55.0-be.5`

- **A flow label's box no longer hides its own arrowhead (T-1911; found by the independent reviewer of the 0.55.0
  dogfood pass).** Each flow was drawn as its line (carrying the arrowheads), then the label's opaque box, then the text,
  so a label set next to its target covered half of its own arrowhead: on 9 of our 24 maps at some width. A labelled
  flow's arrowheads are now painted above its label's box, once and at the same size; the line still runs under the
  text. Drawing only: nothing saved changes. One arrowhead under a NEIGHBOURING flow's label (verification-gate) is
  known, in T-1569; painting every arrowhead above every label is T-1912. Guard: browser leg
  `_t1911-arrowhead-above-label-cdp`.

### In `0.55.0` (stable)

- **No flow label's box hides any flow's arrowhead (T-1912; found by the independent reviewer of the 0.55.0 dogfood
  pass).** be.5 lifted a labelled flow's arrowheads above its own label's box, but each flow was still drawn after the
  ones before it, so a later flow's label box could cover an earlier flow's arrowhead (verification-gate: the flow into
  'RCA / evolution / inception gates pass?'). Every flow's arrowheads are now painted in one layer after every flow and
  every label, once, at the same size, in the selected and traversed looks too; the lines still run under the label
  text. In the instance view (a run's traversed flows) every arrowhead is solid now; be.5 drew an unlabelled flow's
  arrowhead there at 90%. Drawing only: nothing saved changes. Guard: browser leg `_t1911-arrowhead-above-label-cdp`
  (now every label, the selected and the traversed state).

## What changes in stored maps

- **`0.55.0-be.1`: nothing changes in what a save writes.** No change touches the save path of a map nobody edits,
  and the byte-identity goldens are unchanged.
- **Next cut: the waypoints of some flows (T-1459).** A save writes each flow's drawn route as `di:waypoint` lines.
  For a flow that is now drawn differently (18 in AEF's maps, see above) those lines differ on the next save, and
  only those. Positions, ids, ports and stored bends are written as before.
- **Next cut: the first save of a map from another tool (T-1557).** It writes the lane heights the file drew
  (`aef:laneMeta height`) where it wrote 130, and the file's own positions for the steps that are no longer moved on
  open; for those steps it keeps the file's own shapes and bends. A map already saved by the designer is unaffected.
- **After an edit that moves steps:** on a phase row with gaps up to 10 px, the phase boundaries can now move with the
  steps (T-1535). Before, that row stayed where it was.
- **After Clean layout (next cut):** a stack of parallel steps that stood closer than the new spacing is respaced, and
  what stands under it can move down with its lane growing (T-1556). A map nobody cleans keeps its positions.
- **Three corpus maps have new positions (next cut):** `audit-process` (5 numbers), `error-escalation-ladder` (15,
  one of them a lane height) and `inception-lifecycle` (13, one of them a lane height). Only `aef:position` and `aef:laneMeta height` values
  changed; every other byte is as before. The first two have a new version in `.editor-versions/`.
- **`0.55.0-be.3`: a hand-written node id that fits the designer's pattern for its lane keeps its slug on save
  (T-1594).** A map whose ids follow `<lane abbr>_<n|kind>_<slug>` saves them unchanged; any other id is renamed as
  before. Maps the designer saved itself are unaffected (the 11 byte-identity goldens unchanged). Nothing else in the
  save path moves: T-1596 moves only where a document is drawn, never saved. No corpus map moves (its dogfood pass,
  T-1604: 24/24 already at Clean's positions, shots pixel-identical to be.2's but for the version badge).
- **`0.55.0-be.4`: nothing changes in what a save writes.** T-1592 places a note without DI for drawing only; a save
  writes no shape for it (its browser leg checks this), and the 11 byte-identity goldens are unchanged. No corpus map
  moves (dogfood pass T-1891: 24/24 already at Clean's positions; the 96 shots differ from be.3's only in the version
  badge and 85 toolbar-edge pixels in 4 Fit shots).
- **Four more corpus maps have new positions (`0.55.0-be.2`, the dogfood pass, T-1565):** before each release the
  candidate is now tried on all 24 of our maps (re-cleaned, shot at three widths, read, reviewed). For this one,
  `arc-lifecycle` (12 numbers), `assumption-validation` (10), `harvest-pipeline` (24) and `resume-status` (10) were
  not yet at Clean layout's positions and were re-cleaned: steps 2-8 px lower, the room T-1556 gives the id line.
  Positions only, each a Clean fixpoint, a new version in `.editor-versions/`. The other 20 were already there.

## For AEF

**The channel:** `0.55.0-be.1` is a bleeding-edge cut. Your bleeding-edge follows every cut, and your stable ships only
a stable designer (your operator, msg f575bf09). Its `dist/MANIFEST.yaml` says `channel: "be"` and
`kit_calibrated: false`; every other key is as in a stable MANIFEST (T-1542). The layout is the same: the artifact,
`dist/aef-authoring-kit-0.55.0-be.1/` with `SHA256SUMS`, and pull at the tag.
The stable `0.55.0` says `channel: "stable"` and `kit_calibrated: true` (the kit calibrated with codex and GLM-5.3),
its kit is `dist/aef-authoring-kit-0.55.0/`, and it has a GitHub Release; pull at the tag as before.

**What changes in Check (`POST /api/validate`):** nothing up to `0.55.0-be.2`. In `0.55.0-be.3`: the new warning
`W-XML-IO-UNWRAPPED`, the terminalKind warnings (`W-TERMINAL-KIND`, `W-XML-TERMINAL-KIND`), and the strict wording and
`strict_raised` key above (T-1584..T-1587). A warning only: no map that validated before is refused now. In
`0.55.0-be.4`, `0.55.0-be.5` and the stable: nothing (the validator is unchanged since be.3).

**The refusal mapping:** 832's pinned copy was your file byte-for-byte (3e24a33b; 832 T-1536). For `0.55.0-be.3` 832
adds three entries, `W-XML-IO-UNWRAPPED`, `W-TERMINAL-KIND` and `W-XML-TERMINAL-KIND` (design_only, prevent nothing),
and pins dfa9c592, as T-1528 did. Please adopt them in your copy (T-5189; your T-5699).

**The endpoints:** unchanged since 0.44.0.

## Shared contracts

`tools/_t1425-shared-contracts.py --check` (a core leg) holds the last column to what moved since `designer-v0.54.0`,
the last stable. "Moved" means the 832 artifact changed, not that the contract did. The designer page and the
authoring kit changed, and since `0.55.0-be.2` the validator too (T-1584..T-1586).

| # | Contract | AEF artifact | 832 artifact | Moved in this release |
|---|---|---|---|---|
| 1 | Procedure interchange | contracts v2 `procedure.schema.json` v1, ac9aaefc | designer page (export) | yes |
| 2 | Mapping / compatibility | "designer produces contracts v2" (AEF T-5184, drafting) | authoring kit | yes |
| 3 | Validation / refusal diagnostics | contracts v2 `refusal.schema.json` v2, c4148a34 | validate-workflow.py | yes |
| 4 | Runtime projection | projection schema (AEF T-5185, to be frozen) | designer page (overlay renderer) | yes |
| 5 | Ratification | `task-lifecycle-contract.md` (frozen T-3386) | designer page (save/export proposal-only) | yes |

## Known, filed

- T-1545: on AEF's task lifecycle, a click on one flow's label does not select the flow (0.54.0 too).
- T-1522: `Screen:` and `Master:` documentation lines are shown under Notes, not as their own blocks.
- T-1495: an io field shows its raw reference where the field catalog has a readable name (Greenfield).
- T-1564: five captions on AEF's maps have no clear place and keep a lane line through them (they need room).
- T-1572: six flow labels stand on a lane line or the pool header line (git-commit-flow 2, healing-loop, task-gate,
  task-lifecycle, the tier-zero escalation map); legible under their halo, the line runs into both sides. Five are in
  0.55.0-be.1 too; **task-gate's "agent remediates" is new in this cut**: T-1459 rerouted its flow and the label
  followed onto the line.
- T-1569: a flow label runs under a shape on three of AEF's maps (verification-gate, the tier-zero escalation map,
  harvest-pipeline; six overlaps, measured over all 24): found by the dogfood pass; 0.55.0-be.1 too.
- T-1573: four long lane names are cut short with an ellipsis (error-escalation-ladder's framework lane, the external
  lanes of harvest-pipeline and release-pipeline, context-memory's episodic lane): found by the dogfood review.
- T-1574: on a gateway, the constituents badge is drawn under the diamond and cut by its edge (three gateways on AEF's
  maps: git-commit-flow, the tier-zero escalation map, verification-gate): found by the dogfood review; 0.55.0-be.1 too.
