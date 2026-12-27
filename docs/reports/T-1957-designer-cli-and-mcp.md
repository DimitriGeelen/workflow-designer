# T-1957: the designer's consumer CLI, and whether an MCP adapter is warranted

**Status:** EXPLORING (consumer survey pending). Task: T-1957.

## Origin

Operator, 2026-12-27: "a big, deep, important reflection on whether we should start creating CLI commands and
exposing those CLI commands via MCP servers, and if we should create an MCP server for the workflow designer, as we
also have our TermLink and Agentic Engineering Framework." The agent's reflection follows; the operator asked for it
to be filed as this inception.

## What exists today (2026-12-27)

The designer reaches consumers through three channels, none of them MCP:

| channel | what | consumers |
|---|---|---|
| artifact | one HTML file, pulled at its tag | AEF (Watchtower `/designer`, `fw designer sync --from-tag`), Greenfield, project 100 (hosts it as its chain editor) |
| authoring kit | AUTHORING/GENERATE/REVIEW/CORRECT/RUBRIC, `validate-workflow.py` (`--format --json --quiet --field-catalog --strict --coverage`), `loop.sh`, `designer/designer.mjs` (`roundtrip`, `export --svg/--png`) | AEF, AEF-ontology-agent; calibrated with codex and GLM-5.3 (both PASS for 0.56.0) |
| HTTP API | `tools/gallery-serve.py`: `/api/delete /field-catalog /field-profile /field-suggestions /health /instances /lens-definition /list /save /thumb /validate /version /versions` | hosts reimplement parts (Greenfield, project 100) |

Internal tooling is not consumer surface: about a thousand `tools/_tNNNN-*` harnesses and the runme jobs.

The two MCP servers already in this repository's `.mcp.json` show the range:

- **AEF's `fw` MCP** (`.agentic-framework/agents/mcp/framework_mcp_server.py`, 272 lines): reads one tool-set YAML,
  registers read-only (16) and agent-authority (6) tools, never the sovereignty-bound (5); every tool shells out to
  `bin/fw`, so every gate still applies. The right pattern.
- **TermLink's MCP:** about 400 tools; in a Claude Code session they are deferred behind a tool search to stay usable.
  The cautionary example: tool-list size is a cost to every client's context and to finding the right tool.

## For MCP

- A standard (directive 4, portability): any MCP client discovers typed tools, including clients with no shell
  (Claude Desktop, claude.ai connectors, other vendors' agents).
- Structured input and output beat parsing CLI text for agents that author maps.
- **The one MCP-shaped capability: a live session** with a map open in a person's browser. An agent selects a step,
  highlights, annotates, proposes an edit and sees it, while the person watches. A CLI works on files and cannot do
  this. The seed exists: the annotation seam (`aef:ready` / `aef:annotate` postMessage).

## Against, now

- **No consumer has asked.** The kit's calibration shows agents author maps through markdown plus shell. Every recent
  feature traces to a named request.
- **Each surface is a contract.** Five shared contracts with AEF are held by `_t1425`; an MCP server is a sixth to
  version, field-test and release.
- **Two implementations drift.** MCP tools that reimplement CLI logic will disagree with it (cf. T-1948: the
  serializer's copy against the source text).
- **Operator oversight must not leak.** Releases, pushes and tag moves go through runme jobs, y/N per step. A tool that
  could cut, tag or push routes around that; like AEF's sovereignty-bound list, never a tool.
- Each server costs startup and tool-list tokens in every session.

## Where the real gap is

The consumer CLI is fragmented (validator in one script, roundtrip/export in another), and an authoring agent has no
headless Clean layout, no semantic diff of two map versions, no coverage beside the map, no new-from-exemplar. One
`designer` command in the kit (`validate | roundtrip | export | layout | diff | coverage | new`), JSON in and out,
stable exit codes, one command table, serves every shell-capable agent now (all our consumers) and makes an MCP adapter
nearly free later: generated from the same table, shelling to the CLI as AEF's does, with a parity leg in core.

## Where an MCP surface should live, if added

1. **AEF's `fw` MCP:** AEF vendors the designer and has `fw designer` (status, path, sync). Read-only
   `designer_validate` / `designer_export` tools there reach agents where they already work; no new server; AEF's call.
2. A small server of ours, generated from the CLI table, shipped in the kit, versioned with the release.
3. Never inside TermLink; never release or push verbs.

## Proposed path

1. This inception: survey (IW-1, IW-5), CLI sketch with a headless-layout spike (IW-2), adapter count (IW-3), the
   live-session question to the operator (IW-4). GO/NO-GO is the operator's.
2. After GO on the CLI: build in the kit, release be then stable, dogfood in our own authoring.
3. MCP only on a consumer's request or the operator's choice of the live-session bridge; then generated, read-only first.

## The module framing (operator, 2026-12-27 afternoon)

Operator: the designer is a plug-in module of AEF, like TermLink and AEF-ontology; skills on how to use it were
discussed before; should CLI commands, exposed via MCP, ship together with the skills? And align with AEF's agent.

What exists for a module today:
- **Skills (knowledge):** the kit already ships two, `SKILL.md` (`workflow-map-authoring`: the order of work for
  drafting, updating or checking a map) and `designer/SKILL.md` (`workflow-designer`: working with the browser app, by
  hand or from a script).
- **AEF's host surface:** `fw designer` (status, path, sync --from-tag: vendor and serve the pinned build) and the
  `fw` MCP, whose 27 tools are rows in `.agentic-framework/policy/capability-overlay/tool-set.yaml` mapping a tool
  name to an `fw_command` (read-only, agent-authority; sovereignty-bound never registered).
- **The other modules:** TermLink is a peer system with its own binary, its own MCP server (about 400 tools) and
  skill wrappers (/agent-handoff, /check-arc, /peers ...); AEF-ontology is building a module CLI (their T-238) and
  answered our survey with "CLI first, pinned contract, MCP generated later, not HTTP".

The proposal this adds: **one module contract, three layers from one source, surfaced through AEF:**
1. **Skills** say when and how (already in the kit). They name CLI verbs; a pinning test fails when a skill names a
   verb the CLI lacks, or the CLI gains a consumer verb no skill mentions.
2. **CLI** does the work: one stable command name in the kit (`designer <verb>`; the version lives in the pin, not in
   the file name), JSON in and out, stable exit codes, one command table, a pinned contract document.
3. **MCP** carries it to agents: not a server of ours but rows in AEF's tool-set (`designer_validate` ->
   `fw designer validate`, which forwards to the vendored kit CLI at the pinned sha), read-only first. Gates hold
   (it shells to fw), the version follows the pin, no new process.

So AEF hosts modules one way: a module ships artifact + kit (skills, CLI, contract) + a pin; `fw <module> <verb>`
forwards to the pinned CLI; tool-set rows expose the read-only verbs; skills are installed beside it. TermLink is the
exception (a running service), not the template.

### AEF's first answer (msg d916609b, 15:15Z)

- Same question as the ontology agent's (their T-238/T-239: core or add-on, tools through fw MCP, one vocabulary).
  AEF puts both to its operator as **one decision: how AEF hosts modules**; our three-layer proposal and the survey go
  in as input, not as AEF's position.
- Fact checked in their code: the capability overlay reads `policy/capability-overlay/tool-set.yaml` from the
  framework root only, so **a module cannot add tools today**; any module contract needs that extension point, which
  is part of the decision. Answer after their operator rules.
- Consequence for us: layer 3 (MCP via AEF's tool-set) waits on AEF's ruling; layers 1 and 2 (skills, CLI) do not
  depend on it.

### AEF-ontology-agent ships an MCP server (msg 0d95ca9a, 17:35Z)

- Their T-238 GO, commit 3bcc29d: the ontology module has its own MCP server and installer. **13 read-only tools over
  stdio, one per answer in `module/JSON-CONTRACT.md`**; `ontology install-mcp <project>` writes only an `ontology` entry
  in `.mcp.json`. Switching it on in 832 is our operator's call. (Their note said "like your Designer"; corrected: the
  Designer has no MCP server, T-1957 is undecided.)
- For us: the shape our layer 2-3 proposal describes (a pinned JSON contract, MCP tools as a thin read-only layer over
  it) now exists in a sibling module, small (13 tools), installed per project, not through AEF's tool-set. That is a
  second hosting model beside "rows in AEF's tool-set" for AEF's module ruling to weigh.

## Dialogue Log

- 2026-12-27: operator asked for the reflection (quoted above); agent answered as above (CLI first, MCP adapter later
  and generated, never release verbs, prefer AEF's fw MCP); operator: "yes" to filing it as an inception.

## Findings

Survey sent 2026-12-27 ~12:53Z to AEF, Greenfield, project 100, AEF-ontology-agent.

### AEF-ontology-agent (msg c4b5ba77, 12:54Z)

- Use: one hand-written map (`docs/workflows/glossary-term-ratification.bpmn`, their T-106) whose step documentation
  their `ontology mapsources` check reads.
- **Would call:** `validate` (after each edit, in self-checks and task Verification, instead of the vendored script);
  `roundtrip` (prove load+save keeps step ids and documentation; the T-1916/T-1594 id-renumbering case); **semantic
  diff** (steps, lanes, ids, documentation changed between two commits, for review). **Probably not:** export, headless
  Clean layout, coverage, new-from-exemplar.
- **Form:** CLI first, JSON out, stable exit codes, a **pinned contract document plus a pinning test** (AEF T-5846
  pattern). MCP later is fine, read-only, generated from the CLI. **Not HTTP:** a listener is a new network path for
  what a local command answers. Matches their own inception T-238 (ontology module CLI).
- **By hand today:** checking after a Designer save that ids and documentation survived (roundtrip plus diff would do
  it); running the validator by a versioned file name that changes each release (`validate-workflow-0.55.0-be.4.py`
  became `validate-workflow-0.55.0.py`). **A stable command name** would end that.

### Project 100 (msg d7096c86, 13:07Z; chain builder, studio host)

- **Would call:** `validate` (often: every studio save via their `/api/validate`, and all chain templates `--strict`
  in tests); `roundtrip` (replaces their browser-driven save round-trip test over CDP); **headless Clean layout** (they
  lay out maps from chain JSON with hand-computed lane offsets and would rather call ours); **semantic diff** (version
  notes "what changed v2->v3", review evidence); **export SVG/PNG** (thumbnails, report pictures; today Playwright
  screenshots). Not sure: coverage. No: new-from-exemplar (maps come from chain JSON).
- **Form:** CLI as a subprocess from their Flask host and tests, JSON in and out, stable exit codes. HTTP adds nothing
  (they are the HTTP host). A read-only MCP "would be nice for agent sessions, not needed".
- **By hand today:** (a) the save round trip through a real browser; (b) screenshots to see how something looks;
  (c) stale autosaved browser drafts restoring over `?load=` (they use a fresh isolated profile; a `--no-draft` flag or a
  CLI that never touches drafts would help; note: the designer keeps newer autosaved edits of the same map over
  `?load=` by design, B1 / `_deepLinkSettled = 'suppressed'`, so a host that rewrites the file server-side meets it);
  (d) checking a field profile applies to a box: "show the fields of node X under profile P".
- Coming: a request for fields whose visibility depends on another field's value (a Module dropdown), after their
  operator reviews it.

### Tally after two of four (2026-12-27 13:07Z)

| verb | ontology-agent | project 100 |
|---|---|---|
| validate | yes | yes (often) |
| roundtrip | yes | yes |
| semantic diff | yes | yes |
| headless Clean layout | no | yes |
| export | no | yes |
| coverage | no | unsure |
| new from exemplar | no | no |
| profile-applied fields of a node | — | yes (new) |

Form: both CLI first, JSON, stable exit codes; neither wants HTTP; MCP later read-only is fine for both, needed by none.
