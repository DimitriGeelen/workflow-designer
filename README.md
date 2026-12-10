# AEF Workflow Designer

A visual editor for **workflow maps**: who does what, in which order, under whose authority. One self-contained HTML
file that runs in any modern browser. It reads and writes **BPMN 2.0** (with an `aef:` extension namespace), so the same
file is a picture for people and a typed, validated document for agents.

It is the designer of the [Agentic Engineering Framework](https://github.com/DimitriGeelen/agentic-engineering-framework)
(AEF): AEF serves it to every project it runs, and its own processes (task lifecycle, inception, release, review, …)
are drawn with it.

![The designer with AEF's review-emission process open: lanes, gateways, flow labels, a step selected and its properties](docs/images/designer-editor.png)

## What it does

- **Lanes are authority.** Each lane says who acts: a person (Sovereignty), the framework (Authority) or an agent
  (Initiative), or an outside system. Steps, decisions (gateways), start and end events, and handoffs to other maps.
- **Check** runs the same validator agents use (`tools/validate-workflow.py`) and lists its findings on the map. It is
  there when the designer is served by a project server that validates (as in AEF); on a standalone copy, run the
  validator yourself (below).
- **Phases** across the whole pool, **notes**, and **documents** (data objects and stores) linked to the steps that
  make or use them.
- **Clean layout** tidies rows, columns and lane heights in one step; one undo puts it back.
- **Import**: BPMN 2.0 / Camunda (`.bpmn`, `.xml`), Mermaid, and step lists from CSV or Excel.
- **Export**: BPMN, SVG, PNG (1x, 2x, 4x), PDF (one A4 or A3 page, or readable A4 pages) and Mermaid.
- **Versions and Save to project** when it runs behind a project server (as in AEF); on its own, **Save** downloads
  the `.bpmn`.
- **Keeps what it does not draw.** Elements and attributes from other tools are kept and saved back; open a save again
  and compare when a map comes from another tool.

## Maps made with it

These are AEF's own processes, from this repository's
[`examples/aef-processes/rendered/`](examples/aef-processes/rendered/): written as BPMN, laid out by the designer's
**Clean layout**, and pictured exactly as **Export › PNG picture 2x** makes them (with the 0.55.0-be.2 designer, by
[`tools/readme-shots.mjs`](tools/readme-shots.mjs)). Every release is first tried on all 24 of these maps and its
screenshots reviewed before it is cut.

**Inception lifecycle**: an exploration that ends in a person's go, no-go or defer decision, each with its own close.

![AEF inception lifecycle: the framework files and starts the inception, an agent explores, the human records go, no-go or defer, and the framework closes each outcome](docs/images/map-inception-lifecycle.png)

**Upgrade process**: a framework upgrade, as a dry run or applied, verified, and rolled back from its snapshot if the
check fails.

![AEF upgrade process: dry-run reports planned changes; apply takes a snapshot, merges settings, installs hooks and verifies; a failed check rolls back](docs/images/map-upgrade-process.png)

**Review emission**: the steps behind `fw review`, with an inception branch and two early exits.

![AEF review emission: resolve the task file, the arc-parent check, an inception check, link validation, then the review card, QR and mark](docs/images/map-review-emission.png)

## Get it

- **Download** the designer from [Releases](https://github.com/DimitriGeelen/workflow-designer/releases): one HTML
  file, open it in a browser. Each release lists its sha256.
- **Two channels**, as AEF has: **stable** releases (`designer-vX.Y.Z`, a GitHub Release, on `master`) and
  **bleeding-edge** cuts (`designer-vX.Y.Z-be.N`, a tag on the `bleeding-edge` branch, no GitHub Release), which
  carry each fix as soon as it is done and become the next stable once the field has verified them.
- **Or from this repository:** `src/aef-workflow-designer.html` (in development, on `bleeding-edge`), `dist/`
  (released builds, each with its authoring kit).
- **Check a map from the command line:** `python3 tools/validate-workflow.py <map.bpmn>` (`--json` for agents).

## For agents writing maps

The **authoring kit** (`dist/aef-authoring-kit-<version>/`, released with the designer since 0.15.0) holds what an
agent needs to write a good map without the editor: `SKILL.md`, the authoring guide, a rubric, an example map and the
validator. The skill for working *with* the designer is
[`skills/workflow-designer/SKILL.md`](skills/workflow-designer/SKILL.md); the kit carries it as `designer/SKILL.md`,
with `designer/designer.mjs`, a command that drives the real designer headless: open a map as **File › Open** does,
round-trip it, or export it as SVG or PNG.

## How it is developed

- **Every change is a task**, under the Agentic Engineering Framework's governance (`CLAUDE.md`): nothing gets done
  without one, and each task records its criteria, its evidence and its decisions.
- **Every push runs the core test suite** (about 200 checks). A change to the designer or the validator also runs the
  **browser tier**: real Chrome sessions that drive the designer and compare saved files byte for byte. Both run on a
  pool of machines, and high-risk changes run on two machines side by side.
- **What a person sees is checked too.** A gate measures cut names, overlaps, contrast and reachability at three widths,
  and an independent reviewer judges screenshots of every visible change before it closes.
- **Dogfooded first:** before a release is cut, it re-lays out and screenshots AEF's 24 process maps in this
  repository, and an independent review of those screenshots must come back green; the release job refuses otherwise.
- **Releases:** 62 stable since the first (0.1.0, 2026-07-10), plus bleeding-edge cuts since 0.55.0-be.1. AEF pins each
  release; another project tests them in the field and its findings become tasks. The release notes are in
  [`docs/releases/`](docs/releases/).

## Repository layout

| Path | What |
|---|---|
| `src/aef-workflow-designer.html` | the designer (single file) |
| `dist/` | released designer builds and authoring kits |
| `tools/validate-workflow.py` | the validator behind **Check** |
| `docs/designer/` | architecture, file format (`schema.md`), user guide |
| `docs/authoring-kit/`, `skills/` | the authoring kit and the designer skill |
| `docs/releases/` | release notes |
| `examples/` | example maps (AEF's processes) |
| `tests/`, `tools/_t*` | the test suite and its browser harnesses |
| `.tasks/`, `.context/` | the task system and project memory (AEF) |

## License

Apache-2.0, see [`LICENSE`](LICENSE) and [`NOTICE`](NOTICE).
