# Field evidence for Workflow Designer 0.55.0

The stable `designer-v0.55.0` is cut only when every fix in its bleeding-edge cuts is verified in the field, or the
operator decides for the rest (T-1539). This file collects that evidence as it arrives (832 T-1553). The stable job's
preflight needs it committed.

**State: not ready.** One of the five fixes in be.1 has a field test. Two more items wait for the next cut.

## Cuts

| cut | tag | on origin | artifact sha256 |
|---|---|---|---|
| 0.55.0-be.1 | `designer-v0.55.0-be.1` (commit 71d47ec8b) | 2026-12-04 | cf2f7352803ef78a315e7686f8422ac6603e18eeaf1f4187c3a5206e817ac0ce (1517430 bytes) |

## Evidence per fix

| fix | in cut | field test | result |
|---|---|---|---|
| T-1544: a name under an event or a gateway takes the mouse | be.1 | Greenfield, msg c7eed960, 2026-12-05 | **holds** (name under an event); under a gateway and double-click not tested |
| T-1534: clean layout then undo gives the save from before | be.1 | none yet | open |
| T-1535: phases up to 10 px apart move as one edge; a row that cannot follow says so | be.1 | none yet | open |
| T-1537: the notice dock no longer covers a scrolled map | be.1 | none yet | open |
| T-1520: the authoring kit carries `designer/SKILL.md` | be.1 | none yet | open |
| T-1554: an exported picture carries its fonts | next cut (not cut yet) | none yet | open |
| T-1549, T-1550, T-1551: the designer command (roundtrip, export) in the kit | next cut (not cut yet) | none yet | open |
| T-1556: Clean layout leaves the id under a stacked step its room | next cut (not cut yet) | none yet | open |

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

1. A field test of T-1534, T-1535 and T-1537 (Greenfield's maps are where they were found), or the operator's decision.
2. A field statement on T-1520 from a consumer who used `designer/SKILL.md` from the kit (AEF asked for it), or the
   operator's decision.
3. T-1544's untested parts (a name under a gateway, the double-click), or the operator's decision that the start-event
   test covers the fix.
