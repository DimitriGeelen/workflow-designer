# Workflow Designer 0.54.0 — release notes

**Since:** `designer-v0.53.0`. Three fixes. A lane keeps what other tools wrote on it (before, a save dropped it). An
export is named after the saved revision that is open. Focus mode keeps a Fit button.

## Changes

- **A lane keeps other tools' attributes and extensions on save (T-1507; data loss).** Before, the designer read only
  a lane's id, name, documentation (T-1500) and `aef:laneMeta`, so every save dropped any other attribute on
  `<bpmn:lane>` (for example `camunda:candidateGroups`, a Signavio colour) and every other child of the lane's
  `extensionElements`.
  - **Now:** they are kept verbatim and written back in place, namespaces included, as nodes, flows, the process and
    the pool already were (T-1325/T-1326).
  - **When a lane is edited:** renaming a lane or changing its authority keeps them; an added lane has none; a deleted
    lane takes its own with it.
  - **Guard:** browser leg `test_t1507_lane_kept` (L1-L4). It adds foreign lane data to Greenfield's sample and the
    kitchen-sink, and checks that a map without such data saves byte-identically to 0.53.0. 0.53.0 fails L1 and L3.
- **An export is named after the open saved revision (T-1517; AEF).** "vN" in the UI is the saved revision (the 🕘 badge,
  Versions). An export used the map's contract version ("Workflow version", 1 on every AEF map), so a picture of
  revision 3 was saved as `<id>.v1@2x.png`.
  - **Now:** revision 3 exports as `<id>.v3.svg` / `<id>.v3@2x.png`; after Save to project, as the new revision.
  - **A deep link to a revision** (`?load=/api/version?id=X&v=N`) now records it too, so the 🕘 vN badge shows it, as
    after Versions -> open.
  - **A map with no saved revision open** (a new map, an imported file) is named as before: `<id>.v<workflow version>`.
  - **Guard:** browser leg `test_t1517_export_name_version` (E1-E4). 0.53.0 fails E1 and E3.
- **Fit whole diagram in Focus mode (T-1518; AEF).** Focus mode hides the header, and the Fit button was in it, so in
  Focus mode it could be reached only by script.
  - **Now:** Focus mode shows a small floating bar at the top right, "⤢ Fit" beside "⛶ Exit focus". Both are opaque,
    with their text dimmed until hovered.
  - **The notice card** starts below that bar in Focus mode.
  - **Guard:** browser leg `test_t1518_focus_fit` (F1-F2 at 1024/1440/1920: a real click on each control's own centre).
    0.53.0 fails.

## What changes in stored maps

- **Maps whose lanes carry other tools' attributes or extensions:** they are kept on save; before, they were dropped.
- **Nothing else changes.** A map without such data saves byte-identically to 0.53.0 (L4), and the byte-identity goldens
  are unchanged. Export file names change only where a saved revision is open.

## For AEF

**What changes in what you store:** nothing is dropped any more from your lanes (none of the maps you checked carry
such data, T-5408).

**What changes in Check (`POST /api/validate`):** nothing; the validator is unchanged since 0.52.0.

**What you get without any change on your side:**
- your exports of a revision say its number (your report, T-1516 consult);
- Fit can be clicked in Focus mode (your Playwright runs can click `#vc-fit`).

**The refusal mapping:** 832's pinned copy is your be.75 file byte-for-byte (c839ceb9; 832 T-1532).

The endpoints, unchanged since 0.44.0 (as you confirmed them: msg adadee0b, 2026-11-08; msg 219d838b, 2026-11-15):

| Endpoint | Feature (task) | In AEF |
|---|---|---|
| `POST /api/validate` | **Check**: validator findings on the map (T-962), under the io (T-1303); catalog checks need the catalog passed (T-1370); `--strict` needs it passed (T-1377); your wrapper passes neither (your choice) | served (your T-4830, T-4845, T-5058) |
| `GET /api/instances?template=<id>` | **Instance overlay** (T-884); recorded route from projection v2 (T-1428); counts per step (T-1438) | served (your T-4831, T-5193) |
| `GET /api/field-catalog` | **Ref picker** (T-1312); **value rules** (T-1365); extra keys passed through (pinned by your test) | served |
| `GET/PUT /api/field-profile[?id=<id>]` | **Project field profile** (T-1125, T-1128) | not served by design (your T-4737 IW-3): its settings are hidden (T-1391) |
| `GET/POST /api/field-suggestions` | **"Suggest as a field"** (T-1126) | not served by design (your T-4737 IW-3): the button is hidden (T-1391) |

## Shared contracts

`tools/_t1425-shared-contracts.py --check` (a core leg) holds the last column to what moved since `designer-v0.53.0`.
"Moved" means the 832 artifact changed, not that the contract did. Here only the designer page changed; the
authoring kit and the validator did not.

| # | Contract | AEF artifact | 832 artifact | Moved in this release |
|---|---|---|---|---|
| 1 | Procedure interchange | contracts v2 `procedure.schema.json` v1, ac9aaefc | designer page (export) | yes |
| 2 | Mapping / compatibility | "designer produces contracts v2" (AEF T-5184, drafting) | authoring kit | no |
| 3 | Validation / refusal diagnostics | contracts v2 `refusal.schema.json` v2, c4148a34 | validate-workflow.py | no |
| 4 | Runtime projection | projection schema (AEF T-5185, to be frozen) | designer page (overlay renderer) | yes |
| 5 | Ratification | `task-lifecycle-contract.md` (frozen T-3386) | designer page (save/export proposal-only) | yes |

## Known, filed

- T-1522: `Screen:` and `Master:` documentation lines are shown under Notes, not as their own blocks.
- T-1495: an io field shows its raw reference where the field catalog has a readable name (Greenfield).
