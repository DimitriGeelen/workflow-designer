# AEF Workflow Designer

A visual editor for **workflow maps**: who does what, in which order, under whose authority. One self-contained HTML
file that runs in any modern browser. It reads and writes **BPMN 2.0** (with an `aef:` extension namespace), so the same
file is a picture for people and a typed, validated document for agents.

It is the designer of the [Agentic Engineering Framework](https://github.com/DimitriGeelen/agentic-engineering-framework)
(AEF): AEF serves it to every project it runs, and its own processes (task lifecycle, inception, release, review, …)
are drawn with it.

![The designer with AEF's task lifecycle open](docs/images/designer-editor.png)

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

AEF's inception lifecycle (explore a question, then a person decides go or no-go), exported with
**Export › PNG picture 2x**:

![AEF inception lifecycle](docs/images/map-inception-lifecycle.png)

AEF's cross-host dispatch (an agent sends work to another machine; the framework checks it; the remote host runs it):

![AEF cross-host dispatch](docs/images/map-cross-host-dispatch.png)

More maps: [`examples/aef-processes/rendered/`](examples/aef-processes/rendered/).

## Get it

- **Download** the designer from [Releases](https://github.com/DimitriGeelen/workflow-designer/releases): one HTML
  file, open it in a browser. Each release lists its sha256.
- **Or from this repository:** `src/aef-workflow-designer.html` (in development), `dist/` (released builds).
- **Check a map from the command line:** `python3 tools/validate-workflow.py <map.bpmn>` (`--json` for agents).

## For agents writing maps

The **authoring kit** (`dist/aef-authoring-kit-<version>/`, released with the designer since 0.15.0) holds what an
agent needs to write a good map without the editor: `SKILL.md`, the authoring guide, a rubric, an example map and the
validator. The skill for working *with* the designer is
[`skills/workflow-designer/SKILL.md`](skills/workflow-designer/SKILL.md); the kit carries it as `designer/SKILL.md`
from the next release on.

## How it is developed

- **Every change is a task**, under the Agentic Engineering Framework's governance (`CLAUDE.md`): nothing gets done
  without one, and each task records its criteria, its evidence and its decisions.
- **Every push runs the core test suite** (about 190 checks). A change to the designer or the validator also runs the
  **browser tier**: real Chrome sessions that drive the designer and compare saved files byte for byte. Both run on a
  pool of machines, and high-risk changes run on two machines side by side.
- **What a person sees is checked too.** A gate measures cut names, overlaps, contrast and reachability at three widths,
  and an independent reviewer judges screenshots of every visible change before it closes.
- **Releases:** 62 since the first (0.1.0, 2026-07-10). AEF pins each release; another project tests them in the field
  and its findings become tasks. The release notes are in [`docs/releases/`](docs/releases/).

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
