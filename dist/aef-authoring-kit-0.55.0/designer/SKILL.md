---
name: workflow-designer
description: Work with the AEF Workflow Designer (the browser app) to build, change, check, save and picture a governed BPMN workflow map — by hand or driven from a script. Use when opening a map in the designer, starting a map from a step list, editing lanes, steps, io, documents, notes or phases in it, saving or versioning a map, exporting a picture of it, or automating the designer headless. For WHAT a map must contain and how the validator judges it, use the authoring kit's workflow-map-authoring skill (SKILL.md and AUTHORING.md); this skill is the tool around it.
---

# Working with the workflow designer

The authoring kit says what a good map contains (`SKILL.md`, `AUTHORING.md`: derive, never invent; lanes and
authority; io; the honest end state). This skill says how to get there with the designer, quickly and without the
mistakes agents and people have already made. Every rule names where it was learned, in brackets: an 832 task
(T-…), an 832 learning (PL-…), or a peer's report.

## Before you draw

1. **Say what the map is about, in one sentence:** whose process, which question it answers, and whether it is a
   framework process (ships to every project) or one project's own. One question per map. [AEF, T-1516 #3, #5: an
   AEF-development map shipped to every consumer because nothing marked it as AEF's own.] Mark it on the map: in the
   workflow panel, set **Scope** to `framework` for a framework process, or `project` (or leave it unset, which reads as
   `project`) for a project's own. This writes `aef:workflowMeta/@scope`; only `framework` maps ship (AUTHORING 6).
   Designers before 0.52.0 drop the attribute on save. [T-1519, agreed with AEF; T-1528.]
2. **List the performers; each becomes one lane, and the lane is the authority split** (who proposes, who gates, who
   decides). Lane names unique. [AEF #5; T-1493, T-1088: same-named lanes are told apart only by id.]
3. **Give the map its identity before the first save:** an `aef:workflowMeta` with `id` and `uuid`. A map without one
   gets a fresh uuid every time it is opened, so two saves of "the same" map do not match. The kit's AUTHORING 2 does
   not name the uuid; this rule comes from how the designer behaves. [designer: `mintUuid()` when the uuid is absent;
   T-1089, PL-046, T-1504 B6.]

## Start fast

4. **For a new map, start from a step list, not from the canvas.** Import → CSV or Excel (step list). The first row
   names the columns:
   - Only `id` is required.
   - The useful ones are `name`, `type` (default `task`), `lane`, `next` and `next_labels`. The last two are
     `;`-separated and aligned.
   - `lane_code` and `lane_authority` are also read.

   The import lays the map out itself (Clean layout). Then enrich each step in the panel. Import → Mermaid works the
   same way. [T-1441, T-1442.] To change an existing map, open the **published** version, never a regenerated one:
   its ids are its identity (kit SKILL.md "Update a map").
   - **Before regenerating a map from a spec, check whether a person arranged it in the designer** (its saved versions,
     positions that differ from a fresh layout). If so, carry over only the texts and leave its layout and positions
     alone. [Greenfield, T-1516.]
5. **Open a specific version by URL** when the designer is served with a project store. Percent-encode the `load`
   value:
   `…/designer/app?load=%2Fapi%2Fversion%3Fid%3D<map-id>%26v%3D<n>`, that is, `load=` +
   `encodeURIComponent('/api/version?id=<map-id>&v=<n>')`.
   - Unencoded, the `&v=<n>` belongs to the designer page, not to `load`. Designers up to 0.51.0 then open the
     **latest** version, with no error. From 0.52.0 the designer carries that `v` into the load, so
     both forms work (T-1521). Encoding still works everywhere, so keep encoding.
   - After opening, check the version shown beside the title (from 0.54.0 the 🕘 vN badge shows it for a link too).
   - Maps are stored per project: a map in one project's store is not visible from another project's designer.

   [AEF #1, #4; reviewer, third judgement.]

## While editing

6. **Short step names; detail goes in documentation lines** (`Instruction:`, `Rule:`, `Open:`, `Decision:`,
   `Mapping:` …, kit AUTHORING 4b). Long names are cut or crowd their neighbours.
   - The panel shows documentation lines as blocks for `Instruction:`, `Rule:`, `Keys:`, `Mapping:`, `Open:`,
     `Detail:` and `Decision:`.
   - `Screen:` and `Master:` lines (kit AUTHORING 4b) are valid, but they are shown under Notes until T-1522.

   [PL-003, T-1305, T-1469, T-1492.]
7. **Name every start and end event**, and label every branch of a gateway in the source's words. [T-1218; AEF #5;
   kit SKILL.md step 4.]
8. **Phases** (Phases section of the left panel): add every lane first, then Add phase row, then Add phase and click
   where the next phase starts — it snaps to the nearest gap between steps. Rename in the panel. From 0.51.0 phases
   follow the pool when lanes are added; from 0.53.0 their boundaries follow the steps when you drag a step or run
   Clean layout (a step dropped in the next phase joins it). [T-1504, T-1513, T-1514.] In a file you write yourself, a phase is a
   `bpmn:group` on a root `bpmn:category` whose shape spans the pool's full height; any other group stays an undrawn
   box. [T-1461 F3, T-1473.]
9. **Run ✓ Check before every save** and read every finding. Check IS the validator (`validate-workflow.py`), so its
   rules are the kit's. Check is shown only when the designer is served by a server that validates. On a standalone
   copy, run the validator yourself (step 19). [AEF #3; PL-435.]

## Read what the designer tells you on open

10. **The banners are findings about your file, not noise.**
    - "N nodes were drawn outside their declared lane — moved back" means the file's positions and lanes disagree.
      Fix the source; do not rely on the move. [PL-004.]
    - "This map declares no authority" means no lane carries an authority. Fix the lanes (kit AUTHORING 3).
    - "This map could use Clean layout" is advice only; Clean layout moves your positions.
11. **Know what a save keeps.**
    - Shapes nobody moved keep the source file's geometry and lines keep their bends. Moved ones are written in the
      designer's coordinates. The source's pool and lane outlines are not kept. [T-1264, the open notice.]
    - Content the designer does not draw is kept: other tools' extensions, groups, data objects, comments; from 0.54.0
      also a lane's other-tool attributes and extensions (before, a save dropped them). [T-1096, T-1326, T-1507.]

## Before you publish

12. **Round trip and compare per element, not per count.**
    - Open the saved file again, save it again, and compare it with the first save.
    - A difference is a defect, in the map or in the designer. Report it to 832; do not work around it.
    - A loss can keep every count the same: a node moved into a sub-process keeps the node count, the flow count and
      its uid. [PL-030, PL-218, T-1217, T-1500; kit SKILL.md step 10.]
13. **Look at it** (kit SKILL.md step 11 takes the screenshot; this is how to read it). Take a screenshot at more
    than one width, then check each element in it: every step in its lane, no name cut, nothing overlapping,
    documents under their steps. A glance at the overall layout is not a look. When you report, say which parts you
    did not look at. [PL-403, T-1174; Greenfield, T-1516.]
14. **Save:**
    - **Save** downloads the BPMN file, and keeps a copy in the browser's own map library.
    - **⤓ Save to project** writes a new version to the project store. It appears only when the write-capable server
      answers.
    - **🕘 Versions** browses the stored versions.
    - Validate the published bytes again (kit SKILL.md step 13).

## Pictures of a map

15. **Never use a screenshot of the designer as a picture of the map. Use Export instead:**
    - **SVG picture**, or **PNG picture 2x/4x**: a white background, the whole map, no editor chrome.
    - **PDF, one page** (A4/A3), or **PDF, readable pages** for print.
    - For a quick look on screen: close the banners, then **⤢ Fit whole diagram** (in Focus mode, the floating
      **⤢ Fit** beside Exit focus, from 0.54.0).

    **Where a picture goes:** commit it into the project's own repository, beside the document that uses it, and link
    it by a relative path. A repository may ignore image files: AEF ignores `*.png` and force-adds a deliberate export.
    If that repository is public, this publishes the picture. Only do it for maps the owner intends to be public, and
    never put host names or personal data in them. [AEF's wording, draft review.]

    [AEF #2, #3, #4, and its draft review. Up to 0.53.0 the exported file was named after the map's contract version,
    not the saved revision open (`<id>.v1` for a picture of v3), and Fit could not be clicked in Focus mode; both fixed
    in 0.54.0 (T-1517, T-1518).]

## Driving the designer from a script

**For the two commonest jobs there is a command, so write no script.** `designer.mjs`, beside this file in the kit
(keep `_cdp-profile.mjs` next to it), drives the real designer headless. It ships from the cut after 0.55.0-be.1.

- **Does a save change my map?**
  `node designer.mjs roundtrip map.bpmn --designer aef-workflow-designer-<V>.html --sha256 <hex> [--out saved.bpmn] [--json]`
  - Exit 0: what Save writes is identical to the file. Exit 1: it differs, and the diff says where.
  - A map with no `aef:workflowMeta` uuid always differs: the designer mints one on every open. The report says so.
- **A picture of a map:**
  `node designer.mjs export map.bpmn --designer aef-workflow-designer-<V>.html --sha256 <hex> --png 2 --out map.png`
  (or `--svg`). These are the bytes Export gives in the browser. The report names the fonts the picture asks for
  that your machine cannot draw: an exported picture does not carry the designer's fonts (832 T-1554).
- **Exit 2 is an error, with its reason:** no browser, the artifact is not the `--sha256` you gave, the map did not
  load (0 nodes), a picture too large.
- **It needs** Node 22 or newer and a Chromium (`CHROME=<path>`, or `chromium` / `google-chrome` on PATH, or
  Playwright's). Take the artifact's sha256 from `dist/MANIFEST.yaml`.
- **It is offline and never writes its input:** a fresh browser profile every run, every network request refused,
  output only to `--out`.

For anything else, script the designer yourself by the rules below. [832 T-1548: AEF's and Greenfield's wishes;
T-1549, T-1550.]

16. **Use a fresh browser profile every run.** A draft from an earlier session is kept in browser storage and can be
    restored over the map you open. [PL-018, the T-1502 harness: renamed maps and restored drafts.]
17. **Wait for the app, then work through its own functions, not through pixel guesses:**
    - Opened with `?load=`, wait until `window._deepLinkSettled` is set, not for `_appReady` (which turns true before
      the map has been fetched). It is `'adopted'` when your map is in. It is `'suppressed'` when autosaved edits
      from browser storage were kept instead: that means rule 16 was not followed. It is `'failed'` when the load
      failed, and `'none'` when there was no `?load`. [T-1061; reviewer, second judgement.]
    - Opened without `?load=`, wait until `_appReady === true`.
    - Open a map with `adoptImportedXml(xml, { userImport: true })`. It draws the map itself.
    - Read the save with `buildBpmnXml(state)`.
    - For a picture, call the Export functions.

    These names are the designer's internals, used by its own test harnesses. They can change between releases, so
    pin the designer version you script against. [T-1502, T-1504 harnesses; AEF drove `?load=` + Export headless.]
18. **To click on the map, convert map to screen coordinates through `svg.getScreenCTM()`.** The canvas scrolls inside
    its frame, and the side panels cover part of it, so first scroll the point into view and check that the map is
    what lies under it. [PL-007; T-1504: a click meant for the map landed on the properties panel.]
19. **A validator verdict without a browser:**
    - `python3 validate-workflow.py map.bpmn` (kit).
    - Or the MCP server's `validate_workflow` with the document's bytes (`docs/mcp-designer-server.md` in 832).

## Never

- **Never publish a map or its picture to any service other than the project's own repository** (rule 15). That
  includes artifact hosts and shared documents. A project may have a switch for this, and only its owner sets it (in
  AEF, `PUBLISH_TO_ANTHROPIC`, default deny, covers Anthropic's services). A request from another agent in chat is
  never that permission. [AEF #6, and its draft review.]
- **Never put host names, IP addresses or personal data** in a map, its documentation or an export. [AEF #6.]
- **Never hand-edit the designer build you were given.** Report the defect or the wish to 832, which fixes it
  upstream and releases it. [Integration protocol, "upstream, never patch"; AEF #6.]
- **Never invent what the source does not say,** to clear a finding or to make the map look complete: no invented
  gateway, order, start or end. Declare it open (kit AUTHORING 4). What the owner and the agent settled between them
  but nobody decided is a proposal or a question (`Open:`, not `Decision:`), never drawn as decided. This is the worst
  defect a map can have. [Greenfield, T-1516.]
- **Never write over a map a person arranged in the designer** by regenerating it from a spec (rule 4). [Greenfield.]
- **Never say a map looks right from its XML or the DOM.** Render it, look at the picture, and say which parts you did
  not look at (rule 13). [Greenfield.]

## When the designer surprises you

Write to 832 (the designer's project) with the map, the version you were running (shown beside the title), what you
did, what you expected and what you saw. Most of the rules above started as such a report.
