# T-1548 — A command line for the designer

Operator, 2026-11-29, in a discussion about offering the designer skills over MCP: "or not relevant cause mcp more for
cli, do we have cli or would we want cli for workflow designer?" Agent's reading at the time: skills over MCP add
little (the consumers' agents read skill files; the kit carries them, T-1520); the gap is a CLI for what today needs the
browser. Operator, 2026-12-03: "can we please do that" (file the inception and ask the consumers).

## What exists

| command | what |
|---|---|
| `tools/validate-workflow.py` | the validator (the designer's Check); in the kit |
| `tools/yaml-to-bpmn.py` | a spec to BPMN |
| `tools/bake-clean-layout.py`, `tools/check-lane-bands.py`, `tools/set-workflow-kind.py` | small layout and metadata helpers |
| `fw bpmn claim` (`tools/bpmn-cli.py`) | one verb |
| `tools/mcp-designer-server.py` | MCP: validate_workflow, yaml_to_bpmn, describe_workflow (T-791 GO, T-792/795/796) |

## What needs the browser today

- pictures: Export > SVG, PNG 1x/2x/4x, PDF (one page A4/A3, readable pages);
- Clean layout on a file;
- a round-trip check: open, save, compare (the T-1096/T-1500 family);
- AEF exports pictures by driving `/designer/app?load=…` headless; Greenfield runs its own CDP scripts.

## Shape, if GO (to be decided by the answers)

One `designer` command that starts the real designer headless (the harnesses' CDP client) and calls its own functions,
so there is no second implementation: `export <map> --png 2x|--svg|--pdf`, `layout <map>`, `roundtrip <map>`, `check
<map>`. Each verb tested to give the same bytes as the browser. Cost: a headless Chromium where it runs.

## Dialogue log

- 2026-11-29 operator: MCP for skills? Then: CLI? Agent: skills via MCP no; CLI as an inception asking the consumers.
- 2026-12-03 operator: "can we please do that". Inception filed; AEF and Greenfield consulted.
