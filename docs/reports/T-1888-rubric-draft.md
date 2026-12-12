<!-- DRAFT for operator approval (T-1888, RA-336). Not in force: the scorer reads
     policy/prompts/bvp-references/task-scoring-drivers.md, and this text is moved there only on approval.
     D1-D4, F-RECALL and F2: the vendored rubric's sections, unchanged (their worked examples are AEF tasks, kept
     as anchors). F1, F3, F4: new sections for 832's drivers; each level is policy/value-drivers.yaml's own rubric
     text, and the worked examples are the drafter's judgement of 832 tasks (that is what to review).
     F-AUTONOMY is not in 832's driver set and is left out. -->

# BVP task scoring — per-driver rubric

Companion to `../bvp-task-scoring.md` (T-5557). One section per active driver in
`policy/value-drivers.yaml`. Each section says what the driver measures, what a 0, a 3 and
a 5 look like with a worked example from this repo's completed tasks, and the mistakes
specific to that driver. The worked examples are judgements of the finished work; they are
anchors, not a lookup table — a new task is scored by comparing its outcome to them.

The section heading carries the driver id in the form `## <id> — <name>`; the loader checks
that every active driver has one.

---

## D1 — Antifragility

**Measures:** whether the work turns a failure into standing protection, so the same class
of failure is caught or prevented next time. Fixing one instance is little; making the class
detectable or impossible is the point.

- **0 — no failure context.** A new feature or a cosmetic change with no failure behind it.
  Example: T-1487 (Watchtower nav: add a Reviewer Audit link, rename a menu entry).
- **3 — the class is caught within one component.** A regression test, lint or audit check
  that catches the same failure class in that component from now on. Example: T-1890
  (the focus-drift bypass flag was rejected by downstream parsers; fixed in each consumer and
  pinned by an end-to-end test per mechanism).
- **5 — a new mechanism that converts incidents into standing protection framework-wide.**
  Example: T-1550 (`## RCA` template plus a completion gate: bug-class tasks can no longer
  close without a root cause; 99% had shipped without one). Also T-1671 (closure of an arc
  refused from agent sessions after four premature-closure incidents).

**Driver-specific mistakes:** a unit test for the one bug fixed is D2-ish, not D1 3, unless
it targets the class. Defensive code without a test or gate is at most 1.

## D2 — Reliability

**Measures:** predictable, observable, auditable execution — removing silent failures, making
a path visible, making behaviour deterministic.

- **0 — nothing observable changes.** Example: T-1487 (navigation link and label).
- **3 — a silent-failure mode removed in one component.** Example: T-2290 (doctor's MCP
  manifest stale check compared mtimes and fired on identical content; it now compares
  content, so the warning means drift).
- **5 — a silent-failure class removed, so regressing needs a structural change.**
  Example: T-1771 (cron registry, generated file and deployed crontab drifted silently for
  days; doctor and audit now fail on the drift and cron-touching tasks must verify it).

**Driver-specific mistakes:** a try/except that swallows errors is negative reliability (0).
A new log line nobody reads is 1, not 3.

## D3 — Usability

**Measures:** how clear, fast and unsurprising the framework is for the people and agents
using it — defaults, error messages, discoverability, fewer repeated steps.

- **0 — no human- or agent-facing surface.** Example: T-1081 (internal rename left over in
  `fw gaps`, gaps.yaml to concerns.yaml).
- **3 — friction removed at component level.** Example: T-1144 (session-end protocol and the
  handover agent push automatically, so the operator no longer pushes by hand).
- **5 — a new way of working.** Example: T-4907 (every task carries a plain-language context —
  background, problem, goal, expected outcome — enforced before work starts, so a reader no
  longer needs the chat that produced the task).

**Driver-specific mistakes:** renaming internal identifiers is not usability. A long help text
is not better than a short one.

## D4 — Portability

**Measures:** freedom from lock-in to one machine, path, provider, language or environment.

- **0 — no environment assumption changes.** Example: T-1487.
- **3 — a component works across a class of environments, or a new abstraction over a
  locked-in concept.** Example: T-1257 (the instructions told consumer projects to run
  `bin/fw`, which only exists in the framework repo; the path rule became context-aware).
- **5 — a framework layer becomes environment-neutral.** Example: T-1633 (`fw upgrade` no
  longer depends on the developer's filesystem layout; a fresh-machine simulation guards the
  whole consumer-facing class).

**Driver-specific mistakes:** removing one hard-coded value is 1 unless the value becomes
resolved per project or per provider.

## F-RECALL — Recall Leverage

**Measures:** durable, retrievable knowledge — work after which future sessions stop
rediscovering what is already known. Rewards better retrieval and synthesis, not more capture.

- **0 — knowledge dies with the session.** Example: T-1487.
- **3 — a reusable artefact future sessions can find.** Example: T-074 (decisions and
  learnings promoted from episodic summaries into project memory, where `fw recall` and the
  handover read them).
- **5 — the retrieval or synthesis layer itself improves, so every later task benefits.**
  Example: T-005 (the Context Fabric: working, project and episodic memory as files that every
  later session reads).

**Driver-specific mistakes:** writing more logs or longer handovers is not recall leverage;
volume competes for the context budget.

## F2 — V_COMPONENT_FABRIC

**Measures:** the topology layer — component cards, dependency edges, blast radius, drift
detection — and its use in audits and cost estimates.

- **0 — no fabric or topology touched.** Example: T-1487.
- **3 — drift detection or enrichment for a subsystem.** Example: T-1436 (fourteen edgeless
  component cards given their dependency edges, so blast radius for that area is computable).
  Contrast T-1044 (cards registered for new test files, no edges): 1.
- **5 — the fabric substrate itself: a new edge type, drift class or fabric-fed audit
  dimension.** Example: T-1754 (`fw fabric enrich` learns a new source of edges, a `.bats`
  parser, so a whole file class gains dependency edges automatically from then on) is a 4;
  a task that adds a new drift class to `fw fabric drift` or feeds the fabric into an audit
  dimension is the clean 5.

**Driver-specific mistakes:** "touched a file that has a card" is 0. A card without edges is 1.

## F1 — V_SDLC_ENABLEMENT

**Measures:** the authoring-to-running path. Does the work make a drawn workflow more able to
drive a software development process, from the designer through the contracts AEF compiles
and runs? (Operator directive 2026-08-16.)

- **0: nothing touching the authoring-to-running path.** Example: T-1606 (arcs record which
  objectives they support; no authoring or running behaviour changes).
- **1: mentions the designer or BPMN authoring incidentally.**
- **2: improves the authoring surface**, meaning editor behaviour, import/export, or validation
  feedback a human author sees. Example: T-1592 (a note the file gives no position is drawn
  beside its step, so the author sees why a step has no order).
- **3: adds or repairs a capability an SDLC step depends on**, meaning compile, promote,
  create, or a producer/consumer contract between them.
- **4: closes a loop from workflow to running software.** A drawn workflow reaches an
  executable or deployed artifact, or a break in that chain is detected mechanically.
- **5: extends the enablement substrate**, meaning a new stage in the workflow-to-app chain,
  or collaboration/tenancy that lets more than one author drive it.

**Driver-specific mistakes:** a test-harness fix (for example T-1608, a probe's pipefail
race) touches no authoring or running path: 0, however useful. A designer change is 2 only
when an author sees the difference.

## F3 — V_AEF_INTEGRATION

**Measures:** the seam between the designer and AEF, meaning shared contracts, the rendered
corpus, the mapping standard and the exchange that proves both sides agree. (Operator
directive 2026-08-16.)

- **0: no AEF seam touched.** Example: T-1608.
- **1: references AEF or the counterparty without changing the seam.** Example: a framework
  upgrade that only takes AEF's new build (T-1607's re-vendor itself).
- **2: consumes something across the seam**, such as reading a standard or a rendered
  artifact.
- **3: changes a seam artifact both sides depend on**, such as the rendered corpus, mapping
  standard conformance or a posted contract. Example: T-1597 (the aefo ontology namespace and
  the three-role split written into docs/aef-designer-integration-protocol.md, which AEF and
  the ontology agent read).
- **4: closes a seam loop.** A round trip is proven, or a divergence between the two sides
  is detected mechanically rather than by inspection.
- **5: extends the seam itself**, with a new shared contract, a new transport, or a
  conformance dimension neither side previously had.

**Driver-specific mistakes:** telling AEF about a change (a message) is not a seam change: 1
at most. A validator rule only 832 runs is F4 or F1, not F3, unless AEF consumes its result.

## F4 — V_WORKFLOW_ROUTING

**Measures:** how workflows route and how clean they are as drawn and as checked: lanes,
pools, gateways, sequence flows and the layout and validation rules over them.
(Operator directive 2026-08-16.)

- **0: no routing or workflow-shape concern touched.** Example: T-1606.
- **1: mentions routing structure** (lane, pool, gateway, sequence flow) **incidentally.**
- **2: changes how one workflow routes or renders**, in a single map or a single rule.
  Example: T-1592 (one kind of shape, a note without DI, placed by its step: drawing only).
- **3: fixes or adds a routing RULE that applies corpus-wide**, such as a validator check, a
  layout rule or lane/pool resolution. Example: T-1596 (the document row under a task moves
  sideways clear of flows leaving its bottom edge, for every map).
- **4: closes a routing loop.** Unroutable input is detected and refused rather than
  silently reassigned, or clean layout is enforced rather than nudged.
- **5: extends the routing substrate itself**, with new node/edge semantics, a new routing
  dimension or cross-workflow dependency routing.

**Driver-specific mistakes:** a rendering fix that changes no routing (colours, fonts) is
F1 2 at most, not F4. A rule only reported, not enforced, is 3, not 4.
