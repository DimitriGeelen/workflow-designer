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

## The consumers' answers (2026-12-03)

| | Greenfield (msg b55b0792, agent's view) | AEF (msg eef7c915, agent's view; their operator may adjust) |
|---|---|---|
| headless today | PNG export of every map they build (to look before reporting, and for Word documents; several times a week), Check, and ~25 one-off probe scripts after each release (load, read state, save a scratch copy, compare); each repeats ~30 lines to start Chrome and wait for the map | only validation (POST /api/validate in process) and corpus lint; page screenshots (fw ux shots); no export, layout or round trip headless |
| wanted, in order | 1 export (PNG at a scale, SVG), 2 roundtrip (open, save to a NEW file, report the diff), 3 layout to a new file | 1 roundtrip as a check over the whole corpus in audit and tests (T-1507-class loss would show at once), 2 export SVG/PNG for reports, 3 layout rarely |
| where | their host (headless Chromium present); a file path, optionally a served base URL; maps never leave the host without the owner | their host, against the exact pinned artifact (path plus sha check: the browser's bytes); refuse clearly when no headless browser ("no headless browser found"); an endpoint later, not first |
| never | write in place or call /api/save unless an explicit flag says so (default beside it or --out); touch another map id; network beyond the given base URL; exit 0 on a map that did not load (a silent empty PNG) | write in place unless --write (default stdout or --out); touch the input on roundtrip; fetch from the network (offline); save into a project store or .context/designer |
| extra | print the designer version and the node count on every run | stable exit codes (0 same, 1 differs, 2 error); a machine-readable diff for roundtrip |

**Read together:** both want **roundtrip** and **export** first, layout last. Both run on their own host against a
local file, never writing in place without an explicit flag, offline (Greenfield allows one given base URL). The
command must fail loudly: no browser found, map did not load (0 nodes), artifact sha mismatch.

## Dialogue log

- 2026-11-29 operator: MCP for skills? Then: CLI? Agent: skills via MCP no; CLI as an inception asking the consumers.
- 2026-12-03 operator: "can we please do that". Inception filed; AEF and Greenfield consulted.
- 2026-12-03 Greenfield (b55b0792) and AEF (eef7c915) answered; table above.
