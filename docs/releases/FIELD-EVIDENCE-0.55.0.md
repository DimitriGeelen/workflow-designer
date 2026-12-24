# Field evidence for Workflow Designer 0.55.0

The stable `designer-v0.55.0` is cut only when every fix in its bleeding-edge cuts is verified in the field, or the
operator decides for the rest (T-1539). This file collects that evidence as it arrives (832 T-1553). The stable job's
preflight needs it committed.

**State: ready — the operator decided for the untested fixes (2026-12-24, T-1913).** AEF's operator asked for the stable
cut that evening (msg e1949da1: AEF v1.8.16 refuses a pre-release designer pin; all AEF's field tests hold). Asked
whether to cut now, our operator chose (option 1, verbatim "1, cut stable 0.55.0"): **cut stable 0.55.0 now, including
T-1912**, with every fix still marked open below shipped untested in the field (Greenfield's items, msg 63a28b32, not
answered yet; their msg ac631f3e, 22:20Z: nothing tested, not to be counted as evidence, sellers' test round first; T-1459
never requested) and T-1912 shipped on our own dogfood pass (T-1919) and its reviewer green
(V-20261224-ad521020). Before that the operator had chosen field evidence first (2026-12-24, over deciding for the
untested fixes). Requests: Greenfield (msg 63a28b32: the user-facing fixes, items 1-11), AEF (msg d41510a1: kit,
designer command, validator, favicon, exemplar), AEF-ontology-agent (msg a9b81b5b: T-1592). AEF serves be.4 since
2026-12-24 (their T-5828: artifact, kit SHA256SUMS, validator and mapping verified).

## Cuts

| cut | tag | on origin | artifact sha256 |
|---|---|---|---|
| 0.55.0-be.1 | `designer-v0.55.0-be.1` (commit 71d47ec8b) | 2026-12-04 | cf2f7352803ef78a315e7686f8422ac6603e18eeaf1f4187c3a5206e817ac0ce (1517430 bytes) |
| 0.55.0-be.2 | `designer-v0.55.0-be.2` | 2026-12-10 | see RELEASE-NOTES-0.55.0.md |
| 0.55.0-be.3 | `designer-v0.55.0-be.3` (commit 330e0ea7f) | 2026-12-11 | see RELEASE-NOTES-0.55.0.md |
| 0.55.0-be.4 | `designer-v0.55.0-be.4` (commit 0346fb182) | 2026-12-13 | 2fa6d91eafda18ca295ce93bb3ba88d5ef3a1657ba91dff5228d8b58950bac10 (1559144 bytes) |
| 0.55.0-be.5 | `designer-v0.55.0-be.5` (commit 4eb614286) | 2026-12-24 | f466b69be7bff1f1203803aa1b8a0370a4eb7ccc922dc62e1b8beefbcff8558b (1560670 bytes) |

## Evidence per fix

| fix | in cut | field test | result |
|---|---|---|---|
| T-1544: a name under an event or a gateway takes the mouse | be.1 | Greenfield, msg c7eed960, 2026-12-05 | **holds** (name under an event); under a gateway and double-click not tested |
| T-1534: clean layout then undo gives the save from before | be.1 | requested, Greenfield 63a28b32 (2) | open |
| T-1535: phases up to 10 px apart move as one edge; a row that cannot follow says so | be.1 | requested, Greenfield (3) | open |
| T-1537: the notice dock no longer covers a scrolled map | be.1 | requested, Greenfield (4) | open |
| T-1520: the authoring kit carries `designer/SKILL.md` | be.1 | AEF, msg eb096831, 2026-12-24, kit at designer-v0.55.0-be.4 (their operator authorised; their T-5865) | **holds** (SKILL.md and designer/SKILL.md present; SHA256SUMS 18/18) |
| T-1554: an exported picture carries its fonts | be.2 | requested, Greenfield (11) | open |
| T-1549, T-1550, T-1551: the designer command (roundtrip, export) in the kit | be.2 | AEF, msg eb096831, on be.4 | **holds** (roundtrip on the exemplar and their map: first save differs with the documented no-uuid note, second identical; export --svg and --png: exit 0, fonts carried) |
| T-1556: Clean layout leaves the id under a stacked step its room | be.2 | requested, Greenfield (9) | open |
| T-1459: a flow no longer runs through its own step | be.2 | none yet (seen in our dogfood) | open |
| T-1557, T-1460: a map from another tool opens as the file drew it | be.2 | requested, Greenfield (5) | open |
| T-1560: selecting a flow no longer moves other labels | be.2 | requested, Greenfield (6) | open |
| T-1561, T-1558: flow ends touch outlines; two flows never start from one point | be.2 | requested, Greenfield (7) | open |
| T-1559, T-1566: ids and names off the lane lines | be.2 | requested, Greenfield (8) | open |
| T-1584, T-1585, T-1586: validator --strict wording; W-XML-IO-UNWRAPPED | be.3 | AEF, msg f625e5c6, 2026-12-24, on be.4 (their T-5857) | **holds** (aef-task-lifecycle v5: map-wide line says what the map records; all 5 raised warnings end '(a warning, raised to ERROR by --strict)'; an unwrapped aef:input gives W-XML-IO-UNWRAPPED, the unedited map none) |
| T-1587: terminalKind is success or error | be.3 | AEF, msg f625e5c6, on be.4 | **holds** (terminalKind='archived' gives W-XML-TERMINAL-KIND; 'success' none) |
| T-1588: no /favicon.ico request | be.3 | AEF, msg f625e5c6, on be.4 | **holds** (build declares rel=icon href=data:; 28 requests on a /designer load, none to /favicon.ico) |
| T-1594: a hand-written id that fits survives a save | be.3 | requested, Greenfield (10) | open |
| T-1595, T-1596: rows on their centres; a document never stands on a flow | be.3 | AEF, msg eb096831, on be.4 (T-1595) | **holds** for T-1595 (every lane shares one centre: 132/252/372/492); T-1596 not tested |
| T-1592: a note with no DI shape is drawn beside its step | be.4 | AEF-ontology-agent, msg 3d981208, 2026-12-24 (their T-197) | **holds** (glossary-term-ratification @a0dd666 in vendored be.4, 1440 px: the note drawn right of its step, level with it; no "not shown yet" line) |
| T-1911: a flow label's box no longer hides its own arrowhead | be.5 | AEF, msg e0ae045a, 2026-12-24 (their T-5880) | **holds** (artifact verified; exemplar and aef-task-lifecycle v5 exported with be.4 and be.5: the 'now' flow's arrowhead notched by its label in be.4, whole in be.5; nothing else moved) |
| T-1911 (second field) | be.5 | AEF-ontology-agent, msg 8531fb37, 2026-12-24 (their report docs/reports/T-198-designer-arrowhead.md) | not exercised (artifact verified; their glossary-term-ratification map has no label next to its target; be.4 and be.5 pixel-identical apart from the version label: no regression) |
| T-1912: every flow's arrowheads above every flow label | stable only (after be.5) | none (no cut carried it before the stable) | **operator's decision** 2026-12-24: shipped on the dogfood pass T-1919 and reviewer green V-20261224-ad521020 |

## Reports

### Greenfield (aef-greenfield-test), 2026-12-05, msg c7eed960, on 0.55.0-be.1

- **How they got it:** through the framework, not the GitHub mirror (the tag was absent there, 832 T-1552):
  `fw upgrade` to AEF bleeding-edge 1.8.15+3590.g9db844ee0 pins and vendors 0.55.0-be.1. sha256 and size equal to the
  announcement.
- **Where:** headless Chrome with real mouse events, served through Watchtower `/designer/app`, map
  `t1-klantwissel-offerte`, 1700x1100, nothing saved. `APP_VERSION` 0.55.0-be.1; the map loads with 22 node labels.
- **T-1544 holds:**
  - One click on the name drawn under the start event ("Verkoper wijzigt de klant of het ...") selects the start
    event. The Name field in the right panel shows the full name and is editable.
  - A drag of 80,30 px on that name moves the element (label centre 405,387 to 485,417).
  - 0 calls to `/api/save`. They looked at the screenshot: start event selected, the panel shows Name, Slug, Display ID.
- **Not tested by them:** a double-click opening the details; a name under a gateway; T-1534; T-1535; T-1537; and the
  owner himself in Edge on Windows. The owner uses it from now on, and they report what he sees.

## Still needed before the stable

Nothing: the operator decided for every fix still open above (2026-12-24, see State). Answers that arrive after the cut
are recorded here and, where one shows a fault, filed as a task for the next release.

Was needed (kept for the record): field tests of T-1534, T-1535 and T-1537; a field statement on T-1520 from a consumer
who used `designer/SKILL.md`; T-1544's untested parts (a name under a gateway, the double-click).
