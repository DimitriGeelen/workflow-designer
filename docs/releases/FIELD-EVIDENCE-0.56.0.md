# Field evidence for Workflow Designer 0.56.0

The stable `designer-v0.56.0` is cut only when every fix in its bleeding-edge cuts is verified in the field, or the
operator decides for the rest (T-1539). The stable job's preflight needs this file committed. Release task: T-1950.

**State: ready — the operator decided for the untested changes (2026-12-27, T-1950).** AEF's operator asked for the
stable cut (msg cc0f9008, 2026-12-27): AEF v1.8.16 refuses a pre-release designer pin, and AEF's field tests of
`0.56.0-be.2` hold (below). Bleeding-edge also carries four changes no be cut carried (T-1943, T-1947, T-1948,
T-1949). Asked whether to cut `0.56.0-be.3` first for AEF to field-test, or the stable now, our operator chose, verbatim,
**"stable now, cut 0.56.0"**: those four ship untested in the field, on our own tests, the dogfood pass on our 24 maps
(T-1951) and the reviewer's green on the io hierarchy over AEF's seven maps (T-1945, V-20261226-02b66dd9).

## Cuts

| cut | tag | on origin | artifact sha256 |
|---|---|---|---|
| 0.56.0-be.1 | `designer-v0.56.0-be.1` (commit 21fcd2e0f) | 2026-12-25 | b0575773a4576c7bad43fe46696e4423ff785d052d8f82c176e88e5dae5b4de1 (1565752 bytes) |
| 0.56.0-be.2 | `designer-v0.56.0-be.2` (commit 7c8d683f3) | 2026-12-26 | 905da71d0c7d63d3e0c7c9f6eb53dfc7d43311967523bd129a34d074a67c8e5e (1566277 bytes) |

## Evidence per change

| change | in cut | field test | result |
|---|---|---|---|
| T-1917: a document no longer stands under another step | be.1 | AEF, msg a7c40fa5, on be.2 (their 18 maps) | **holds** as far as tested (18 maps open and validate, 0 errors); the drawing case itself not reported |
| T-1915: the kit's exemplar draws cleanly | be.1 | AEF, msg a7c40fa5, on be.2 (kit SHA256SUMS b009006e…) | **holds** (kit verified at the tag) |
| T-1916, T-1920: AUTHORING section 2 on which ids a save keeps | be.1 | AEF, msg a7c40fa5 (kit at the tag) | **holds** (kit verified; text, no behaviour) |
| T-1929: `validate-workflow.py --coverage` | be.2 | AEF, msg a7c40fa5 | **holds** (aef-task-lifecycle v7: branches 8/8; io and state "not measurable", as designed) |
| T-1930: `keyRole: "state"` in the field catalog | be.2 | AEF, msg a7c40fa5 | **holds** as far as tested (read by `--coverage`) |
| T-1931: `null="true"` and the two expect-conflict errors | be.2 | AEF, msg a7c40fa5 (18 maps, 0 errors) | **holds** (no false error on AEF's maps) |
| T-1932: `W-XML-IO-TYPE-UNKNOWN` | be.2 | AEF, msg a7c40fa5 | **holds** (fired 6 times on three maps, correctly: Pattern, Episodic, ResearchReport missing from their catalog, their T-5970) |
| T-1925: the exemplar's status transition and io rules | be.2 | AEF, msg a7c40fa5 (kit at the tag) | **holds** (kit verified) |
| T-1939: a step's io badge counts unnamed io | be.2 | none | open, shipped by the operator's decision |
| T-1943: v1.1 io as object -> fields -> rules (io panel, display only) | none (bleeding-edge after be.2) | none in the field; our dogfood on AEF's seven maps (T-1945, reviewer green V-20261226-02b66dd9) | shipped by the operator's decision |
| T-1947: a field path repeating its object shows what follows it | none | none in the field; found and verified on AEF's maps (T-1945) | shipped by the operator's decision |
| T-1948: an unedited `aef:io` block keeps its source bytes through open and save | none | none in the field; `_t1249` leg b on AEF's seven maps, byte for byte | shipped by the operator's decision |
| T-1949: io block text no longer overflows its column | none | none in the field; `_t1249` leg j, every step of AEF's seven maps (0 clipped) | shipped by the operator's decision |
| T-1934, T-1936: test fixes | be.2 | n/a (tests only) | n/a |
