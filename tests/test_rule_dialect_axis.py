#!/usr/bin/env python3
"""T-325 (T-309 IW-1b) — every validator rule is classified UNIVERSAL /
DIALECT-RELATIVE / PRESENTATIONAL, and the classification is DERIVED from the
frozen standard rather than asserted.

WHY THIS EXISTS
---------------
`W-XML-GW-AMBIGUOUS` fires on 47 of AEF's 48 live gateways and on 0 of ours.
It is not measuring gateway correctness; it is measuring which toolchain wrote
the file. A rule like that cannot be surfaced to an author as-is: it would show
47 warnings on a map that is correct by the conventions it was written under,
and by AEF's L-527 a rule that gets tuned out is weaker than no rule, because
its silence stops meaning anything.

So before findings can reach the designer (T-309), each rule needs to say which
kind of claim it is making.

THE DISCRIMINATOR, AND WHY IT IS NOT A CORPUS COUNT
---------------------------------------------------
T-323 is the cautionary tale directly upstream of this file. The T-320 census
classified rules OUT-OF-SCOPE on the evidence that no file in the corpus carried
the construct — and was wrong, because absence from a corpus is not
inexpressibility. The corrected rule: **a corpus count is PRIORITY, never
CLASSIFICATION.** The same trap is available here, one level up, and it is more
tempting because a firing-rate table looks so much like evidence.

The classification is therefore derived from `docs/standards/aef-bpmn-mapping-v1.md`:

  - **PRESENTATIONAL** — every carrier the predicate reads is in the standard's
    Presentational class (§1). §1 is normative: "A change to a presentational
    attribute alone MUST be a no-op for the task graph." A rule reading only
    those carriers therefore cannot be reporting a task-graph defect, whatever
    else it is usefully reporting.

  - **DIALECT-RELATIVE** — the predicate fires on the ABSENCE of a carrier the
    standard does not mandate. Absence is conformant, so firing separates
    authoring convention from correctness. The load-bearing case: mapping-v1 §5
    defines an exclusiveGateway's branches as "outgoing edges = branches; edge
    label = condition", and forward-compile §3.1 admits "branch label /
    `conditionExpression`". Both carriers are standard-admitted. A rule that
    demands `conditionExpression` therefore fires on documents that satisfy the
    frozen standard — that is a defect in the rule, not a quirk of the peer.

  - **CONVENTIONAL** (T-1200, T-1165 GO) — the predicate reads STRUCTURE
    carriers only (plain graph shape) and nothing normative backs the property:
    no mapping-v1 text that REQUIRES it, no well-formedness ground. mapping-v1 §6
    is silent on connectivity, start/end events, reachability and gateway
    balance, so those rules state our house style. Derived from RULE_BASIS,
    whose every entry is checked against its source.

  - **UNIVERSAL** — everything else: the predicate rests on structure any
    conformant document must satisfy (with a basis that resolves), or it
    constrains a carrier only WHEN PRESENT, or the carrier is MUST-emit (in which
    case absence is itself the violation — PL-035).

POLARITY IS THE HINGE, and it is mechanical. `W-GW-AMBIGUOUS` fires when
`condition` is ABSENT (REQUIRES) and is dialect-relative. `W-PGW-CONDITION`
reads the same carrier but fires when it is PRESENT on a parallel branch
(CONSTRAINS) and is universal — a map that never writes a condition can never
trip it. Same carrier, opposite polarity, opposite class.

WHAT THIS DOES NOT PROVE, stated because a guard that overstates its reach is
the failure this arc keeps finding. The per-rule carrier declaration is checked
behaviourally only for the rules that carry a polarity probe. For the rest, that
a rule really reads the carrier it claims rests on having read the code. A
mis-declaration among the unprobed rules would be caught only if it happened to
land on a carrier of a different class -- and the classification would then be
wrong while the guard stayed green. The probed set is exactly the set whose
class is not UNIVERSAL, plus same-carrier controls; widening it is cheap and
should follow any new rule over an optional carrier.

Runnable standalone (exit 0 = pass) and under pytest. Wired into
tests/run-bridge-tests.sh.
"""
import importlib.util
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STANDARD = os.path.join(ROOT, "docs", "standards", "aef-bpmn-mapping-v1.md")

# ---- the axis --------------------------------------------------------------
UNIVERSAL = "UNIVERSAL"
DIALECT_RELATIVE = "DIALECT-RELATIVE"
PRESENTATIONAL = "PRESENTATIONAL"
# T-1200 (T-1165 GO, OBS-467): a rule over STRUCTURE carriers only, with no normative basis. The standard is silent
# on the property it checks (graph shape: connectivity, start/end events, reachability, gateway balance), so the
# rule states a house convention, not something "any conformant document satisfies". Derived from RULE_BASIS below.
CONVENTIONAL = "CONVENTIONAL"

# ---- carrier classes (derived from the standard, see _standard_partition) ---
SEMANTIC_MUST = "semantic-must"          # standard says MUST emit; absence IS the violation
SEMANTIC_OPTIONAL = "semantic-optional"  # governance-bearing, but conformant to omit
PRESENTATION = "presentational"          # standard §1 Presentational class
STRUCTURE = "structure"                  # no aef: carrier -- plain BPMN/YAML graph shape

# ---- predicate polarity ----------------------------------------------------
STRUCTURAL = "structural"    # reads graph shape only
REQUIRES = "requires"        # fires when the carrier is ABSENT / insufficient
CONSTRAINS = "constrains"    # fires when the carrier is PRESENT but malformed


# --------------------------------------------------------------------------
# Carrier -> class.
#
# Entries marked UNRATIFIED are carriers §1 does not actually place in either
# of its two classes, even though §1 opens by asserting "Every `aef:` datum is
# exactly one of two classes". That is a real hole in the frozen standard, not
# a modelling convenience here: it is COUNTED and PRINTED every run (see
# EXPECTED_UNRATIFIED) so it stays visible until ratified, rather than being
# quietly absorbed by whichever class made the arithmetic work.
# --------------------------------------------------------------------------
CARRIER_CLASS = {
    # -- structure: no aef: datum is read at all ---------------------------
    "document":                 STRUCTURE,
    "lanes":                    STRUCTURE,
    "nodes":                    STRUCTURE,
    "nodes/@type":              STRUCTURE,
    "nodes/@lane":              STRUCTURE,
    "edges":                    STRUCTURE,
    "element/@id":              STRUCTURE,
    "flow-node element":        STRUCTURE,
    "sequenceFlow":             STRUCTURE,
    "flowNodeRef":              STRUCTURE,
    # T-1377: plain BPMN elements, no aef: datum. A document and its data associations are graph shape; a step's
    # documentation is free BPMN text, whose prefix convention is ours (W-XML-DOC-PREFIX says so in its message).
    "dataObjectReference":      STRUCTURE,
    "documentation":            STRUCTURE,
    # T-330: the XML form's spelling of the YAML carrier "lanes" above. Named
    # for the element rather than reusing "lanes" because every other XML-form
    # carrier in this table is named for its element (sequenceFlow,
    # flowNodeRef); a carrier key that silently spans both forms would hide
    # which form a classification was actually measured on.
    "bpmn:lane":                STRUCTURE,

    # -- semantic, MUST-emit -----------------------------------------------
    # §4: "Every node and edge MUST carry a stable `aef:uid`."
    "aef:uid":                  SEMANTIC_MUST,
    # §3 / O-3 (v1.1): the lane's authority is the sole authority-of-record and
    # an inception's go/no-go boundary MUST sit in a sovereignty lane. Not in
    # §1's enumeration (see UNRATIFIED below) but normatively mandated in §3.
    "aef:laneMeta/@authority":  SEMANTIC_MUST,
    # T-889 (T-888 ruling clause 2): the element's own authority. SEMANTIC_MUST for the
    # same reason the lane carrier is -- it is a governance fact the compiler reads, not
    # a presentational hint. Under clause 2 this is now THE semantic carrier and the lane
    # one is being demoted; both are listed while the corpus migration (T-895) is pending.
    "aef:meta/@authority":      SEMANTIC_MUST,
    # T-890/T-894 (T-888 clause 3): the lane's AUTHORING DEFAULT. PRESENTATIONAL, and
    # that classification is the design rather than a convenience — frozen standard §1
    # says "a change to a presentational attribute alone MUST be a no-op for the task
    # graph", which is structurally what stops this becoming a SECOND stored claim about
    # authority. Proved under T-890: validator output is byte-identical with and without
    # it, while the same comparison over a semantic change differs.
    "aef:laneMeta/@authoringDefault": PRESENTATIONAL,

    # -- semantic, conformant to omit --------------------------------------
    # mapping-v1 §5 defines the branch condition carrier as the EDGE LABEL;
    # forward-compile §3.1 admits "branch label / conditionExpression". Two
    # standard-admitted carriers, so demanding this one is a dialect demand.
    "edge condition":           SEMANTIC_OPTIONAL,
    "conditionExpression":      SEMANTIC_OPTIONAL,
    # §1 semantic class, but nothing mandates their presence on a node.
    "aef:io":                   SEMANTIC_OPTIONAL,
    "aef:constituents":         SEMANTIC_OPTIONAL,
    # §2: an editor metaKey explicitly OUTSIDE the frozen v1 contract, which
    # "MAY change without a standard bump".
    "aef:meta/@scopeOf":        SEMANTIC_OPTIONAL,

    # -- presentational (§1) ------------------------------------------------
    "aef:position":             PRESENTATION,

    # -- UNRATIFIED: §1 places these in neither class -----------------------
    "aef:laneMeta/@height":     PRESENTATION,      # UNRATIFIED
    "aef:laneMeta/@abbr":       SEMANTIC_OPTIONAL,  # UNRATIFIED
    # T-903: the diagram-kind marker (T-213/T-875), both forms. SEMANTIC_MUST because a
    # compiler MUST read it — its whole purpose is to stop `fw bpmn promote` minting real
    # owner:human tasks from illustrative nodes, a defect AEF measured live (their L-504).
    # UNRATIFIED because T-875 measured that `aef:workflowMeta` appears ZERO times in the
    # frozen standard: §1's two-class partition enumerates NODE-level attributes and §6's
    # conformance clauses never reach document-level metadata. The standard has no
    # document-level class at all, so this reading is ours and is declared as such.
    "workflowMeta.kind":            SEMANTIC_MUST,  # UNRATIFIED
    "aef:workflowMeta/@kind":       SEMANTIC_MUST,  # UNRATIFIED
    # T-972: the workflowMeta ELEMENT itself, as opposed to its kind. SEMANTIC_OPTIONAL
    # because the frozen standard never names it, so a conformant document may omit it.
    # That makes W-XML-NO-WORKFLOWMETA DIALECT-RELATIVE, which is the truthful label:
    # the rule states house convention, and calling it universal would be the 47-of-48
    # mistake (W-XML-GW-AMBIGUOUS) made on purpose.
    "aef:workflowMeta":             SEMANTIC_OPTIONAL,  # UNRATIFIED
    # T-1303: mapping v1.1's io attributes (operation, fieldRef / typeRef / conceptRef, aef:field, aef:prefixes),
    # read by R1-R3. Semantic (they say what a step does to which instance and field) and optional (a map need not
    # carry them). UNRATIFIED because they come from AEF's v1.1 spec (T-4415), not the frozen v1 standard here.
    "aef:io v1.1":                  SEMANTIC_OPTIONAL,  # UNRATIFIED
    # T-1528: the scope marker (T-1519, agreed with AEF). Semantic (it says whose map it is, and AEF's vendoring
    # reads it) and optional (absent is read as project). UNRATIFIED for the same reason as kind: the frozen standard
    # has no document-level class.
    "workflowMeta.scope":           SEMANTIC_OPTIONAL,  # UNRATIFIED
    "aef:workflowMeta/@scope":      SEMANTIC_OPTIONAL,  # UNRATIFIED
    # T-1587: an end's terminalKind, both forms (AEF T-5696 item 4: the closed list success | error).
    "aef.terminalKind":             SEMANTIC_OPTIONAL,  # UNRATIFIED
    "aef:meta/@terminalKind":       SEMANTIC_OPTIONAL,  # UNRATIFIED
}

# Carriers whose class above is this file's reading rather than the standard's
# ruling. Printed every run; the count is asserted, so a new one cannot join
# silently. `aef:laneMeta/@authority` is deliberately NOT here: §1 omits it but
# §3/O-3 mandates it in normative language, so the standard does rule on it.
UNRATIFIED_CARRIERS = {
    "aef:laneMeta/@height": "§1 lists neither laneMeta nor its attributes; read "
                            "as layout because the forward compile never reads it",
    "aef:laneMeta/@abbr":   "§1 lists neither; read as governance-bearing because "
                            "it is an identity key the compile surfaces",
    # T-903: measured under T-875 with a control — `aef:workflowMeta` appears 0 times in
    # the standard while aef:uid appears 8, aef:meta 7, aef:position 1 in the same grep
    # shape and run. §1 partitions NODE-level attributes; there is no document-level
    # class to belong to. Read SEMANTIC_MUST because the forward compile must honour it.
    "workflowMeta.kind":      "§1 has no document-level class at all; read as "
                              "governance-bearing because promote must not mint tasks "
                              "from a map marked documentation (T-213/T-875)",
    "aef:workflowMeta/@kind": "§1 has no document-level class at all; XML-form twin of "
                              "workflowMeta.kind, same reading (T-213/T-875)",
    # T-972: same measurement as the two above. 0 occurrences in the standard.
    "aef:workflowMeta":       "§1 has no document-level class at all; read as optional "
                              "because nothing in the standard mandates it, so firing on "
                              "its absence is a house demand, declared as one (T-972)",
    # T-1303: 5 -> 6, a decision. The v1.1 attributes are AEF's mapping v1.1 (vendored spec T-4415), which names
    # R1-R3 as lint; docs/standards/aef-bpmn-mapping-v1.md is v1 and does not contain them yet.
    "aef:io v1.1":            "mapping v1.1 (AEF T-4415) is not in the frozen v1 standard; read as semantic and "
                              "optional because the v1.1 spec says what each attribute means and mandates none (T-1303)",
    # T-1528: 6 -> 8, a decision. The scope marker agreed with AEF under T-1519 (msg ab4c1d03), both forms.
    "workflowMeta.scope":     "§1 has no document-level class at all; read as semantic and optional: it says whose "
                              "map it is, AEF's vendoring reads it, absent is read as project (T-1519/T-1528)",
    "aef:workflowMeta/@scope": "§1 has no document-level class at all; XML-form twin of workflowMeta.scope, same "
                               "reading (T-1519/T-1528)",
    # T-1587: 8 -> 10, a decision. terminalKind is named in the forward-compile standard (it "records the terminal
    # semantics") but not in mapping v1's frozen §2 key list; its values were ruled by AEF's operator (T-5696 item 4).
    "aef.terminalKind":       "not in the frozen v1 §2 key list; read as semantic and optional: it says whether the "
                              "process ran to its end, absent is legal; values ruled by AEF (T-5696, T-1587)",
    "aef:meta/@terminalKind": "XML-form twin of aef.terminalKind, same reading (T-5696, T-1587)",
}
EXPECTED_UNRATIFIED = 10


# --------------------------------------------------------------------------
# Per-rule: (carrier(s), polarity). The classification is COMPUTED from these
# by classify() -- it is deliberately not written down per rule, so that a
# wrong classification has to come from a wrong carrier or a wrong polarity,
# both of which are checkable claims about the code.
# --------------------------------------------------------------------------
RULE_CARRIERS = {
    # ---- YAML form -------------------------------------------------------
    "E-NOT-MAPPING":            (("document",), STRUCTURAL),
    "E-TOPLEVEL-MISSING":       (("document",), STRUCTURAL),
    "E-LANES-EMPTY":            (("lanes",), STRUCTURAL),
    "E-LANE-FIELD":             (("lanes",), STRUCTURAL),
    "E-AUTHORITY":              (("aef:laneMeta/@authority",), CONSTRAINS),
    "E-ABBR-DUP":               (("aef:laneMeta/@abbr",), CONSTRAINS),
    "E-NODE-FIELD":             (("nodes",), STRUCTURAL),
    "E-NODE-TYPE":              (("nodes/@type",), STRUCTURAL),
    "E-NODE-LANE":              (("nodes/@lane",), STRUCTURAL),
    "E-UID-DUP":                (("aef:uid",), CONSTRAINS),
    "E-EDGE-FIELD":             (("edges",), STRUCTURAL),
    "E-EDGE-DANGLING":          (("edges",), STRUCTURAL),
    "W-GW-OUTGOING":            (("edges",), STRUCTURAL),
    "W-GW-AMBIGUOUS":           (("edge condition",), REQUIRES),
    "W-PGW-CONDITION":          (("edge condition",), CONSTRAINS),
    "W-PGW-NOOP":               (("edges",), STRUCTURAL),
    "W-PGW-UNBALANCED":         (("edges",), STRUCTURAL),
    "E-CONST-SHAPE":            (("aef:constituents",), CONSTRAINS),
    "E-CONST-DUP":              (("aef:constituents",), CONSTRAINS),
    "W-CONST-FIELD":            (("aef:constituents",), CONSTRAINS),
    "E-SCOPEOF-SELF":           (("aef:meta/@scopeOf",), CONSTRAINS),
    "E-SCOPEOF-DANGLING":       (("aef:meta/@scopeOf",), CONSTRAINS),
    "W-SCOPEOF-TYPE":           (("aef:meta/@scopeOf",), CONSTRAINS),
    "W-UNREACHABLE":            (("edges",), STRUCTURAL),
    "W-DEADEND":                (("edges",), STRUCTURAL),
    # T-993 (K1, L7): fire once per map when no start (resp. end) event exists, i.e. on
    # the ABSENCE of a node type. Derived UNIVERSAL (REQUIRES over a STRUCTURE carrier), and
    # left so for the reason given at W-XML-DISCONNECTED: BPMN admits a process without
    # events, and the standard is silent on it -- the OBS-467 model gap, not a forced label.
    "W-NO-START-EVENT":         (("nodes/@type",), REQUIRES),
    "W-NO-END-EVENT":           (("nodes/@type",), REQUIRES),
    # fires when a node's REQUIRED input has no upstream `io.outputs` entry
    # matching by name -- i.e. it demands an optional carrier be present on
    # nodes OTHER than the one being checked. Conformant to omit, so a corpus
    # that declares io only where it is consumed lights up.
    "W-IO-INPUT":               (("aef:io",), REQUIRES),
    # PL-035: authority is MUST-emit, so its ABSENCE is the violation and this
    # is universal despite firing on absence.
    "E-INCEPTION-NOT-SOVEREIGN": (("aef:laneMeta/@authority",), REQUIRES),
    "W-TYPE-LANE-MISMATCH":     (("aef:laneMeta/@authority",), CONSTRAINS),
    # T-331. CONSTRAINS, not REQUIRES: the carrier IS present (the lane declares
    # an authority); what is absent is a compiled outcome for the value it
    # declares. Constraining which values carry meaning is a governance
    # question, not a dialect one -- the same reading that makes its neighbour
    # universal.
    "W-LANE-NO-OWNER":          (("aef:laneMeta/@authority",), CONSTRAINS),

    # ---- XML form --------------------------------------------------------
    "E-XML-STRUCTURE":          (("document",), STRUCTURAL),
    "E-XML-ID-DUP":             (("element/@id",), STRUCTURAL),
    "E-XML-UID-DUP":            (("aef:uid",), CONSTRAINS),
    "E-XML-NODE-TYPE":          (("flow-node element",), STRUCTURAL),
    "E-XML-FLOW-DANGLING":      (("sequenceFlow",), STRUCTURAL),
    "E-XML-LANEREF-DANGLING":   (("flowNodeRef",), STRUCTURAL),
    # T-330. Same carrier class and same polarity as the YAML form's
    # E-LANES-EMPTY above ("lanes", STRUCTURAL) -- deliberately, because the
    # two rules are the same claim about the same construct expressed on two
    # forms. A divergence here would mean the pair T-328 now reports as
    # AGREE agrees on the verdict while disagreeing on what kind of claim it is.
    "E-XML-LANES-EMPTY":        (("bpmn:lane",), STRUCTURAL),
    # T-329: same carrier and same polarity as the YAML form's E-AUTHORITY
    # (CONSTRAINS over aef:laneMeta/@authority, SEMANTIC_MUST) -- it must land
    # UNIVERSAL for the same reason. A different class here would mean the two
    # forms agree on the verdict while disagreeing on what kind of claim it is.
    "E-XML-AUTHORITY":          (("aef:laneMeta/@authority",), CONSTRAINS),
    # T-889 (T-888 ruling clause 2): the ELEMENT-level counterpart. Same polarity as the
    # lane rule above and for the same reason -- it fires when the carrier is PRESENT but
    # carries a value outside AUTHORITIES. Different CARRIER (aef:meta, not aef:laneMeta),
    # which is the whole content of clause 2: the fact moved homes.
    "E-XML-META-AUTHORITY":     (("aef:meta/@authority",), CONSTRAINS),
    # T-902: the YAML twin. Same polarity, same vocabulary, and the SAME carrier in this
    # table's vocabulary: carriers are named by their standard path whichever form reads
    # them (E-AUTHORITY above names aef:laneMeta/@authority from the YAML side too). The
    # YAML spelling is a node's own aef.authority, which the bridge projects onto it.
    "E-META-AUTHORITY":         (("aef:meta/@authority",), CONSTRAINS),
    # T-890 (T-888 clause 3): the lane's AUTHORING DEFAULT. Same CONSTRAINS polarity —
    # it refuses a value outside AUTHORITIES — but a different carrier again, and
    # deliberately a PRESENTATIONAL one. It pre-fills new elements and is never read by
    # the compiler, so it constrains the vocabulary without carrying the fact.
    # T-903: the diagram-kind marker refuses a value outside {documentation, work-plan}
    # on both forms — same predicate, two carriers, so a genuine PAIR rather than a gap.
    "E-WORKFLOW-KIND":          (("workflowMeta.kind",), CONSTRAINS),
    "E-XML-WORKFLOW-KIND":      (("aef:workflowMeta/@kind",), CONSTRAINS),
    # T-1528: the scope marker (T-1519), same predicate on both carriers, so a PAIR.
    "W-WORKFLOW-SCOPE":         (("workflowMeta.scope",), CONSTRAINS),
    "W-XML-WORKFLOW-SCOPE":     (("aef:workflowMeta/@scope",), CONSTRAINS),
    # T-1587: a terminalKind that is PRESENT and outside the closed list; absent draws nothing.
    "W-TERMINAL-KIND":          (("aef.terminalKind",), CONSTRAINS),
    "W-XML-TERMINAL-KIND":      (("aef:meta/@terminalKind",), CONSTRAINS),
    "E-XML-LANE-AUTHORING-DEFAULT": (("aef:laneMeta/@authoringDefault",), CONSTRAINS),
    # T-894 (T-888 clause 4, CI half): reports an element authority that DIFFERS from its
    # lane default. Two carriers, because the finding is about their RELATION — which is
    # why it is a WARN: differing is a legitimate override, and clause 4 wants it visible
    # rather than refused.
    "W-XML-AUTHORITY-DEFAULT-MISMATCH": (("aef:meta/@authority", "aef:laneMeta/@authoringDefault"), CONSTRAINS),
    # T-816: same carrier and same polarity as the YAML-form E-ABBR-DUP above — the pair
    # must agree on the axis, or the two forms would classify one fact two ways. Declared
    # rather than hand-classified: classify() computes the class from the carrier map, so
    # adding a rule here cannot quietly assert a class the carrier does not support.
    "E-XML-ABBR-DUP":           (("aef:laneMeta/@abbr",), CONSTRAINS),
    "W-XML-GW-OUTGOING":        (("sequenceFlow",), STRUCTURAL),
    "W-XML-GW-AMBIGUOUS":       (("conditionExpression",), REQUIRES),
    "W-XML-GW-DEFAULT-NOT-OWN": (("sequenceFlow",), STRUCTURAL),   # T-1284: default vs the gateway's own flows
    # T-1303: R1-R3, CONSTRAINS: each fires on v1.1 attributes that are PRESENT and malformed (an update with no match
    # field, a prefix the map does not declare, a match field naming nothing). A map without them draws none, so no
    # rule demands an optional carrier: derived UNIVERSAL, not DIALECT-RELATIVE.
    "E-XML-IO-MATCH-MISSING":     (("aef:io v1.1",), CONSTRAINS),
    "E-XML-IO-PREFIX-UNDECLARED": (("aef:io v1.1",), CONSTRAINS),
    "W-XML-IO-MATCH-UNRESOLVED":  (("aef:io v1.1",), CONSTRAINS),
    # T-1370: C1-C4, the io against the project's field catalog (only with --field-catalog). CONSTRAINS like R1-R3: each
    # fires on a fieldRef / aef:expect that is PRESENT and disagrees with the catalog; a map without them draws none.
    "W-XML-IO-FIELD-UNKNOWN":      (("aef:io v1.1",), CONSTRAINS),
    "W-XML-IO-FIELD-ENTITY":       (("aef:io v1.1",), CONSTRAINS),
    "E-XML-IO-EXPECT-CONTRADICTS": (("aef:io v1.1",), CONSTRAINS),
    "W-XML-IO-EXPECT-REDUNDANT":   (("aef:io v1.1",), CONSTRAINS),
    # T-1931: an aef:expect that is PRESENT and contradicts itself (absent or null with a value, null with absent);
    # a map without such an expect draws none. CONSTRAINS like C3.
    "E-XML-IO-EXPECT-ABSENT-CONFLICT": (("aef:io v1.1",), CONSTRAINS),
    "E-XML-IO-EXPECT-NULL-CONFLICT":   (("aef:io v1.1",), CONSTRAINS),
    # T-1932: fires on a typeRef that is PRESENT and not an entity of the catalog; a map without one draws none.
    "W-XML-IO-TYPE-UNKNOWN":           (("aef:io v1.1",), CONSTRAINS),
    # T-1377: the general map rules. IO-INCOMPLETE, DOC-PREFIX and POSITION-DI fire on a carrier that is PRESENT and
    # incomplete or disagreeing (CONSTRAINS). IO-MISSING and BRANCH-UNCONDITIONED demand an optional carrier (an io on
    # a step, a condition on a branch): REQUIRES, so DIALECT-RELATIVE, house convention stated as such, like
    # W-XML-GW-AMBIGUOUS. DATA-UNLINKED is graph shape over plain BPMN elements (STRUCTURAL).
    "W-XML-IO-INCOMPLETE":           (("aef:io v1.1",), CONSTRAINS),
    "W-XML-IO-MISSING":              (("aef:io v1.1",), REQUIRES),
    # T-1586: an aef:input / aef:output that is PRESENT and outside its aef:io wrapper: CONSTRAINS, a map without io
    # draws none.
    "W-XML-IO-UNWRAPPED":            (("aef:io v1.1",), CONSTRAINS),
    "W-XML-GW-BRANCH-UNCONDITIONED": (("conditionExpression",), REQUIRES),
    "W-XML-DOC-PREFIX":              (("documentation",), CONSTRAINS),
    "W-XML-DATA-UNLINKED":           (("dataObjectReference",), STRUCTURAL),
    "W-XML-POSITION-DI":             (("aef:position",), CONSTRAINS),
    # T-891: promoted WARN -> ERROR and renamed. Same carrier, same axis — what changed is
    # severity, because the editor no longer silently repairs the state (it used to default
    # an unclaimed node to lanes[0]).
    "E-XML-NODE-UNASSIGNED":    (("flowNodeRef",), STRUCTURAL),
    "W-XML-PGW-CONDITION":      (("conditionExpression",), CONSTRAINS),
    "W-XML-PGW-NOOP":           (("sequenceFlow",), STRUCTURAL),
    "W-XML-PGW-UNBALANCED":     (("sequenceFlow",), STRUCTURAL),
    "W-XML-UNREACHABLE":        (("sequenceFlow",), STRUCTURAL),
    "W-XML-DEADEND":            (("sequenceFlow",), STRUCTURAL),
    # T-993 (K1, L7): fire once per map when no start (resp. end) event exists, i.e. on
    # the ABSENCE of a node type. Derived UNIVERSAL (REQUIRES over a STRUCTURE carrier), and
    # left so for the reason given at W-XML-DISCONNECTED: BPMN admits a process without
    # events, and the standard is silent on it -- the OBS-467 model gap, not a forced label.
    "W-XML-NO-START-EVENT":     (("flow-node element",), REQUIRES),
    "W-XML-NO-END-EVENT":       (("flow-node element",), REQUIRES),
    # T-967. Entered as REQUIRES because the rule fires when a CONNECTING sequenceFlow
    # is ABSENT, and mapping-v1 §6 mandates connectivity nowhere — so a disconnected
    # document is conformant and firing on it separates our authoring convention from
    # correctness. I expected DIALECT-RELATIVE.
    #
    # THE DERIVATION SAYS UNIVERSAL, AND IT IS LEFT THAT WAY. Measured: 49 universal
    # before this entry, 50 after; dialect-relative stays 3. The classification is
    # derived from the §1 CARRIER partition, and `sequenceFlow` is STRUCTURE — plain
    # BPMN graph shape, not an aef: governance carrier — so REQUIRES polarity over a
    # structure carrier still lands UNIVERSAL. Overriding that to match my prose is
    # precisely the move this file was built to prevent (T-323: a classification must
    # be derived, never asserted because it looks right).
    #
    # The disagreement is real and is a gap in the MODEL, not in either answer: the
    # three classes key on what the standard SAYS about a carrier, and this rule rests
    # on a global graph property the standard is SILENT about. Silence is neither
    # "every conformant document satisfies it" nor "an optional carrier is absent".
    # Filed as OBS-467 rather than resolved by forcing a label.
    "W-XML-DISCONNECTED":       (("sequenceFlow",), REQUIRES),
    # T-972. REQUIRES over a SEMANTIC_MUST carrier -> UNIVERSAL, derived: §3 makes the
    # lane the sole authority-of-record, so a lane without one is the violation itself
    # (PL-035). Sibling of W-LANE-NO-OWNER above, which is CONSTRAINS on the same carrier
    # because it fires on a PRESENT value of "none". Same carrier, opposite polarity.
    "W-XML-LANE-NO-AUTHORITY":  (("aef:laneMeta/@authority",), REQUIRES),
    # T-972. REQUIRES over an optional carrier -> DIALECT-RELATIVE, derived, and probed.
    "W-XML-NO-WORKFLOWMETA":    (("aef:workflowMeta",), REQUIRES),
    "W-XML-LANE-GEOMETRY":      (("aef:position",), CONSTRAINS),
    "I-XML-LANE-GEOMETRY-SKIP": (("aef:position",), REQUIRES),
    "W-XML-LANE-CAPACITY":      (("aef:position", "aef:laneMeta/@height"), CONSTRAINS),
    "I-XML-LANE-CAPACITY-SKIP": (("aef:position", "aef:laneMeta/@height"), REQUIRES),
}


# --------------------------------------------------------------------------
# T-1200: the BASIS of a structure-only rule. Carrier class and polarity cannot say whether the standard backs a
# STRUCTURAL property at all -- which is how W-XML-DISCONNECTED derived UNIVERSAL on a property mapping-v1 never
# mentions (OBS-467). So every rule whose carriers are all STRUCTURE declares what backs it, and failures() checks
# the declaration against the source, so a class still cannot be asserted by typing a label (T-323):
#
#   ("mapping-v1", "<quote>")  the quote must occur in the frozen standard (whitespace-normalised) AND carry a
#                              requirement keyword: MUST, MUST NOT, SHALL or REQUIRED. SHOULD does not qualify --
#                              UNIVERSAL promises that "any conformant document satisfies it", which a SHOULD
#                              cannot promise (T-1200 decision).
#   ("ground", "<name>")       a well-formedness ground outside mapping-v1, from the CLOSED list GROUNDS.
#
# No basis -> CONVENTIONAL. WHAT THIS DOES NOT PROVE: that a quote is APT. The check proves the cited text exists
# and requires something; whether it requires THIS property is still a reading (T-1165 F3).
# --------------------------------------------------------------------------
GROUNDS = {
    "xml-wellformed": "the document must parse as XML (XML 1.0 well-formedness)",
    "xml-id": "an ID value must be unique within the document (XML 1.0 validity constraint: ID)",
    "xml-idref": "an IDREF must match an ID in the document (XML 1.0 validity constraint: IDREF)",
    "bpmn-schema": "the BPMN 2.0 XSD's element vocabulary and required structure (definitions > process)",
    "yaml-form-schema": "the YAML form's own schema: it is 832's format, so its required keys and node types are "
                        "the format, not a convention about it",
    "yaml-form-ref": "a reference in the YAML form (an edge endpoint) must resolve to a node uid",
}
_OWNER_IS_LANE = ("mapping-v1", "a node's `owner` MUST be its lane")
RULE_BASIS = {
    # -- YAML form ---------------------------------------------------------
    "E-NOT-MAPPING":          ("ground", "yaml-form-schema"),
    "E-TOPLEVEL-MISSING":     ("ground", "yaml-form-schema"),
    "E-LANES-EMPTY":          _OWNER_IS_LANE,
    "E-LANE-FIELD":           ("ground", "yaml-form-schema"),
    "E-NODE-FIELD":           ("ground", "yaml-form-schema"),
    "E-NODE-TYPE":            ("ground", "yaml-form-schema"),
    "E-NODE-LANE":            _OWNER_IS_LANE,
    "E-EDGE-FIELD":           ("ground", "yaml-form-schema"),
    "E-EDGE-DANGLING":        ("ground", "yaml-form-ref"),
    # -- XML form ----------------------------------------------------------
    "E-XML-STRUCTURE":        ("ground", "bpmn-schema"),
    "E-XML-ID-DUP":           ("ground", "xml-id"),
    "E-XML-NODE-TYPE":        ("ground", "bpmn-schema"),
    "E-XML-FLOW-DANGLING":    ("ground", "xml-idref"),
    "E-XML-LANEREF-DANGLING": ("ground", "xml-idref"),
    "E-XML-LANES-EMPTY":      _OWNER_IS_LANE,
    "E-XML-NODE-UNASSIGNED":  _OWNER_IS_LANE,
    # NOT declared, deliberately: W-GW-OUTGOING / W-XML-GW-OUTGOING (an exclusive gateway needs >= 2 outgoing
    # flows unless it converges). mapping-v1 §3 says "outgoing edges = branches", with no requirement keyword, and
    # BPMN admits the shape, so they derive CONVENTIONAL. Until T-1212 they carried ERROR severity (E-GW-OUTGOING /
    # E-XML-GW-OUTGOING), pinned below as the two uncited errors; the operator ruled them warnings on 2026-10-19.
    # Nor the 13 graph-shape WARNs (T-1165 tiers A+B): nothing backs them.
    # Nor W-XML-GW-DEFAULT-NOT-OWN (T-1284): BPMN 2.0 describes a gateway's default as the flow that receives the
    # token when no other outgoing condition holds, which implies its own flow, but mapping-v1 states no MUST for it and
    # no closed GROUND covers it. So it derives CONVENTIONAL, like W-XML-GW-OUTGOING, rather than asserting a basis no
    # quote backs.
}
_REQUIREMENT_RE = re.compile(r"\b(MUST|SHALL|REQUIRED)\b")
# Pinned so a basis added or dropped is a decision, not drift (T-1165: 13 graph-shape WARNs + the 2 gateway rules,
# warnings since T-1212; + W-XML-GW-DEFAULT-NOT-OWN, T-1284, a deliberate 15 -> 16 with the reason above).
# T-1377, 16 -> 18, deliberately: W-XML-DATA-UNLINKED and W-XML-DOC-PREFIX read only plain BPMN (a data object and its
# associations; a step's documentation) and no standard text requires either: a document no step uses, and the prefix
# list, are 832's authoring conventions (the kit's rules D and C), stated as conventions, never as spec.
EXPECTED_CONVENTIONAL = 18
# T-1212: none left. An ERROR that rests on no basis refuses documents the standard admits; a new one is a decision.
EXPECTED_UNCITED_ERRORS = ()


def _structure_only(carriers):
    return all(CARRIER_CLASS[c] == STRUCTURE for c in carriers)


def _norm(s):
    return " ".join(s.split())


def basis_text(rid):
    """One line naming what backs a rule's class -- for the kit's basis column (T-1200)."""
    carriers, _pol = RULE_CARRIERS[rid]
    if not _structure_only(carriers):
        return "carrier: " + ", ".join("%s (%s)" % (c, CARRIER_CLASS[c]) for c in carriers)
    b = RULE_BASIS.get(rid)
    if not b:
        return "none: the standard is silent on this property (house convention)"
    kind, ref = b
    return ('mapping-v1: "%s"' % ref) if kind == "mapping-v1" else ("%s: %s" % (ref, GROUNDS.get(ref, "?")))


def basis_failures(standard_text):
    """Every declared basis must resolve; only structure-only rules may declare one; counts are pinned."""
    fails = []
    std = _norm(standard_text)
    for rid, b in sorted(RULE_BASIS.items()):
        if rid not in RULE_CARRIERS:
            fails.append("RULE_BASIS names '%s', which RULE_CARRIERS does not declare" % rid)
            continue
        if not _structure_only(RULE_CARRIERS[rid][0]):
            fails.append("RULE_BASIS names '%s', but its class is derived from its carriers; a basis applies to "
                         "structure-only rules only" % rid)
            continue
        kind, ref = b
        if kind == "mapping-v1":
            if _norm(ref) not in std:
                fails.append("basis of '%s' quotes mapping-v1 %r, which the standard does not contain -- a citation "
                             "that does not resolve is an asserted class (T-323)" % (rid, ref))
            elif not _REQUIREMENT_RE.search(ref):
                fails.append("basis of '%s' quotes %r, which carries no requirement keyword (MUST/SHALL/REQUIRED); "
                             "text that describes is not text that requires" % (rid, ref))
        elif kind == "ground":
            if ref not in GROUNDS:
                fails.append("basis of '%s' names ground %r, which is not in the closed list GROUNDS" % (rid, ref))
        else:
            fails.append("basis of '%s' has kind %r; only 'mapping-v1' and 'ground' exist" % (rid, kind))
    cls = classification()
    conv = sorted(r for r, c in cls.items() if c == CONVENTIONAL)
    if len(conv) != EXPECTED_CONVENTIONAL:
        fails.append("%d rules derive CONVENTIONAL, expected %d: %s. A basis added or dropped changes what the kit "
                     "tells authors; pin the new count deliberately." % (len(conv), EXPECTED_CONVENTIONAL, conv))
    errors = tuple(r for r in conv if r.startswith("E-"))
    if errors != tuple(sorted(EXPECTED_UNCITED_ERRORS)):
        fails.append("uncited ERROR-severity rules are %s, expected %s: an ERROR that rests on no basis refuses "
                     "documents the standard admits" % (list(errors), list(EXPECTED_UNCITED_ERRORS)))
    return fails


def classify(carriers, polarity, basis=None):
    """The whole discriminator, in one place, with no corpus term in it."""
    classes = [CARRIER_CLASS[c] for c in carriers]
    # §1 is normative: a change to presentational data alone MUST be a no-op for
    # the task graph, so a rule reading only those cannot report a graph defect.
    if all(c == PRESENTATION for c in classes):
        return PRESENTATIONAL
    # T-1200: plain graph shape with nothing normative behind it is a house convention.
    if all(c == STRUCTURE for c in classes) and not basis:
        return CONVENTIONAL
    # fires on the absence of something the standard does not mandate
    if polarity == REQUIRES and any(c == SEMANTIC_OPTIONAL for c in classes):
        return DIALECT_RELATIVE
    return UNIVERSAL


# --------------------------------------------------------------------------
# the standard, read as the source of the partition
# --------------------------------------------------------------------------
def _bullet(src, label):
    """Text of the §1 bullet introduced by `label`, anchored on the bold run.

    Anchored on `**<label>:**` -- a structural literal, not a loose word match.
    The bullet ends at the next top-level bullet or heading.
    """
    m = re.search(r"^- \*\*%s[^*]*\*\*(.*?)(?=^- \*\*|^#)" % re.escape(label),
                  src, re.S | re.M)
    if not m:
        raise RuntimeError(
            "could not locate the '%s' bullet in %s. §1 is the source of the "
            "carrier partition; if it has been renamed or restructured this "
            "guard cannot derive anything, and an empty carrier set would make "
            "every rule look universal -- which reads as a clean bill of health."
            % (label, STANDARD))
    return m.group(1)


def _standard_partition():
    """-> (semantic_tokens, presentational_tokens, must_meta_keys) from §1/§2."""
    if not os.path.isfile(STANDARD):
        raise RuntimeError(
            "frozen standard missing at %s -- unevaluable, not clean" % STANDARD)
    src = open(STANDARD, encoding="utf-8").read()
    sem = set(re.findall(r"`(aef:[A-Za-z]+)`", _bullet(src, "Semantic")))
    pres = set(re.findall(r"`(aef:[A-Za-z]+)`", _bullet(src, "Presentational")))
    block = re.search(r"```conformance-governance-meta-keys\n(.*?)```", src, re.S)
    if not block:
        raise RuntimeError(
            "the ```conformance-governance-meta-keys fenced block is gone from "
            "%s -- it is the machine-readable list of MUST-emit meta keys" % STANDARD)
    must = {l.strip() for l in block.group(1).splitlines() if l.strip()}
    if not sem or not pres or not must:
        raise RuntimeError(
            "parsed %d semantic / %d presentational tokens and %d must-keys from "
            "the standard -- a zero on any of these trivially satisfies the drift "
            "checks below" % (len(sem), len(pres), len(must)))
    return sem, pres, must


def _root_token(carrier):
    """`aef:laneMeta/@height` -> `aef:laneMeta`; non-aef carriers -> None."""
    if not carrier.startswith("aef:"):
        return None
    return carrier.split("/")[0]


# --------------------------------------------------------------------------
def failures(quiet=False):
    fails = []

    # rule enumeration is single-sourced from the parity guard's extractor, so
    # the two axes can never disagree about WHICH rules exist.
    spec = importlib.util.spec_from_file_location(
        "_t325_parity", os.path.join(ROOT, "tests", "test_rule_form_parity.py"))
    parity = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(parity)
    y, x = parity.extract_rules()
    emitted = dict(y)
    emitted.update(x)

    sem_tokens, pres_tokens, must_keys = _standard_partition()

    # (1) completeness, both ways. An emitted rule with no carrier declaration
    #     is a rule whose claim-kind nobody decided; a declaration for a rule
    #     nobody emits is dead weight that skews the counts below.
    for rid in sorted(set(emitted) - set(RULE_CARRIERS)):
        fails.append(
            "rule '%s' is emitted by the validator but declares no carrier in "
            "RULE_CARRIERS. Until it does, nothing knows whether surfacing it to "
            "an author states a correctness fact or a house convention." % rid)
    for rid in sorted(set(RULE_CARRIERS) - set(emitted)):
        fails.append(
            "RULE_CARRIERS declares '%s' but no validator emits it -- renamed or "
            "removed; drop the entry (it currently skews the class counts)" % rid)

    # (2) every declared carrier must have a class. A carrier missing from
    #     CARRIER_CLASS would raise in classify(); catching it here names the
    #     rule instead of dying with a KeyError.
    for rid, (carriers, _pol) in sorted(RULE_CARRIERS.items()):
        for c in carriers:
            if c not in CARRIER_CLASS:
                fails.append(
                    "rule '%s' declares carrier %r, which has no class in "
                    "CARRIER_CLASS" % (rid, c))

    # (3) the carrier map must agree with the frozen standard, BOTH ways.
    #     One direction alone is the T-321 trap: agreement with one side is not
    #     agreement.
    mapped_pres = {_root_token(c) for c, cls in CARRIER_CLASS.items()
                   if cls == PRESENTATION and _root_token(c)}
    for tok in sorted(pres_tokens & {_root_token(c) for c in CARRIER_CLASS
                                     if _root_token(c)}):
        if tok not in mapped_pres:
            fails.append(
                "standard §1 lists %s as Presentational, but CARRIER_CLASS "
                "classifies it otherwise -- the standard rules on this, not "
                "this file" % tok)
    for tok in sorted(mapped_pres):
        if tok in sem_tokens:
            fails.append(
                "CARRIER_CLASS calls %s presentational but standard §1 lists it "
                "as Semantic (governance-bearing)" % tok)
        elif tok not in pres_tokens and tok not in {
                _root_token(c) for c in UNRATIFIED_CARRIERS}:
            fails.append(
                "CARRIER_CLASS calls %s presentational but standard §1 lists it "
                "in neither class, and it is not declared UNRATIFIED. §1 claims "
                "the partition is total; an uncovered carrier must be declared, "
                "not absorbed" % tok)
    # ...and semantic carriers the standard explicitly names must not be
    # demoted here either.
    for c, cls in sorted(CARRIER_CLASS.items()):
        tok = _root_token(c)
        if tok and tok in sem_tokens and cls == PRESENTATION:
            fails.append("CARRIER_CLASS demotes %s to presentational; §1 lists "
                         "it as Semantic" % c)

    # (4) the MUST-emit meta keys parsed from the standard must actually be
    #     treated as mandatory wherever a rule reads them.
    for c, cls in sorted(CARRIER_CLASS.items()):
        m = re.match(r"aef:meta/@(\w+)$", c)
        if m and m.group(1) in must_keys and cls != SEMANTIC_MUST:
            fails.append(
                "carrier %s is in the standard's frozen MUST-emit meta-key block "
                "but CARRIER_CLASS calls it %s -- a MUST carrier's absence is the "
                "violation (PL-035), so no rule reading it can be dialect-relative"
                % (c, cls))

    # (5) counted tolerance for carriers §1 does not place in either class.
    #     Printed every run; one more fails the build.
    declared_unratified = set(UNRATIFIED_CARRIERS)
    if len(declared_unratified) != EXPECTED_UNRATIFIED:
        fails.append(
            "UNRATIFIED_CARRIERS holds %d entries, expected %d. These are places "
            "the frozen standard's supposedly-total partition does not actually "
            "rule; a new one is a standard question, not a bookkeeping update."
            % (len(declared_unratified), EXPECTED_UNRATIFIED))
    if not quiet:
        for c in sorted(declared_unratified):
            print("NOTE (unratified, T-325): carrier %s -- %s"
                  % (c, UNRATIFIED_CARRIERS[c]))

    # (5b) T-1200: every structure-only rule's basis resolves against its source, and the CONVENTIONAL count
    #      is pinned. Run only on a coherent table (a missing carrier class would raise inside classification()).
    if not fails:
        fails.extend(basis_failures(open(STANDARD, encoding="utf-8").read()))

    # (6) polarity is a behavioural claim, not a label. Only runnable once the
    #     declarations above are complete and coherent -- running it on a
    #     half-declared table produces confusing secondary failures.
    if not fails:
        fails.extend(probe_failures())

    return fails


# --------------------------------------------------------------------------
# POLARITY PROBES -- the part that makes the classification checkable.
#
# Everything above derives a class from a declared (carrier, polarity) pair.
# Those two declarations are still hand-written, and a hand-written label that
# nothing tests is exactly the unfalsifiable-PAIRED trap T-323 had to repair:
# the guard would faithfully compute a wrong class from a wrong premise and
# report it green.
#
# So polarity is made falsifiable BEHAVIOURALLY, against the tree's real
# fixtures. For a REQUIRES rule, ADDING the carrier must silence it. For a
# CONSTRAINS rule, REMOVING the carrier must silence it. Swap the two labels
# and both probes fail.
#
# SCOPE, stated rather than implied (G-013): probes cover all 3 rules the axis
# calls DIALECT-RELATIVE, plus 2 CONSTRAINS rules reading the SAME carrier on
# both forms -- the pairs that prove polarity discriminates rather than the
# carrier alone. The remaining CONSTRAINS rules over optional carriers
# (constituents x3, scopeOf x3, abbr) are classified but NOT behaviourally
# probed. A new DIALECT-RELATIVE rule cannot join unprobed -- that is asserted.
# --------------------------------------------------------------------------
POLARITY_PROBES = {
    "W-GW-AMBIGUOUS": (
        "warn/W-GW-AMBIGUOUS.yaml",
        "- {uid: e_b, source: n_g, target: n_b}",
        '- {uid: e_b, source: n_g, target: n_b, condition: "yes"}'),
    "W-PGW-CONDITION": (
        "warn/W-PGW-CONDITION.yaml",
        ', condition: "${x == true}"',
        ""),
    "W-IO-INPUT": (
        "warn/W-IO-INPUT.yaml",
        "- {uid: n_a, type: startEvent, name: Start, lane: framework, x: 100, y: 100}",
        "- {uid: n_a, type: startEvent, name: Start, lane: framework, x: 100, y: 100,"
        " io: {outputs: [{name: bundle, type: ref}]}}"),
    "W-XML-GW-AMBIGUOUS": (
        "warn/W-XML-GW-AMBIGUOUS.xml",
        '<bpmn:sequenceFlow id="f1" name="code" sourceRef="n_g" targetRef="n_a"/>\n'
        '    <bpmn:sequenceFlow id="f2" name="design" sourceRef="n_g" targetRef="n_b"/>',
        '<bpmn:sequenceFlow id="f1" name="code" sourceRef="n_g" targetRef="n_a">'
        '<bpmn:conditionExpression>${t == "code"}</bpmn:conditionExpression>'
        '</bpmn:sequenceFlow>\n'
        '    <bpmn:sequenceFlow id="f2" name="design" sourceRef="n_g" targetRef="n_b">'
        '<bpmn:conditionExpression>${t == "design"}</bpmn:conditionExpression>'
        '</bpmn:sequenceFlow>'),
    "W-XML-PGW-CONDITION": (
        "warn/W-XML-PGW-CONDITION.xml",
        '<bpmn:sequenceFlow id="f1" sourceRef="n_f" targetRef="n_a">\n'
        '      <bpmn:conditionExpression>${x == true}</bpmn:conditionExpression>\n'
        '    </bpmn:sequenceFlow>',
        '<bpmn:sequenceFlow id="f1" sourceRef="n_f" targetRef="n_a"/>'),
    # T-972: adding the element must silence the rule — and nothing else about the map
    # changes, so the probe isolates the carrier.
    "W-XML-NO-WORKFLOWMETA": (
        "warn/W-XML-NO-WORKFLOWMETA.xml",
        '  <bpmn:process id="Pool_t" name="t">\n',
        '  <bpmn:process id="Pool_t" name="t">\n'
        '    <bpmn:extensionElements><aef:workflowMeta id="t"/></bpmn:extensionElements>\n'),
    # T-1377: the two REQUIRES rules. A condition on the bare branch, and an io on the bare step, must each silence
    # their rule; nothing else in the fixture changes.
    "W-XML-GW-BRANCH-UNCONDITIONED": (
        "warn/W-XML-GW-BRANCH-UNCONDITIONED.bpmn",
        '<bpmn:sequenceFlow id="f_small" name="small" sourceRef="g" targetRef="T2"/>',
        '<bpmn:sequenceFlow id="f_small" name="small" sourceRef="g" targetRef="T2">'
        '<bpmn:conditionExpression>amount &lt;= 1000</bpmn:conditionExpression></bpmn:sequenceFlow>'),
    "W-XML-IO-MISSING": (
        "warn/W-XML-IO-MISSING.bpmn",
        '<bpmn:serviceTask id="T2" name="Store"/>',
        '<bpmn:serviceTask id="T2" name="Store"><bpmn:extensionElements><aef:io><aef:output name="order" '
        'typeRef="ex:Order" operation="update"><aef:field fieldRef="ex:Order.Number" role="match"/></aef:output>'
        '</aef:io></bpmn:extensionElements></bpmn:serviceTask>'),
}


def _validator():
    path = os.path.join(ROOT, "tools", "validate-workflow.py")
    if not os.path.isfile(path):
        raise RuntimeError("validator missing at %s -- unevaluable" % path)
    spec = importlib.util.spec_from_file_location("_t325_validator", path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


# Text form of each probe-able carrier, for counting how the transform moved it.
# Counted on a COMMENT-STRIPPED copy: W-XML-GW-AMBIGUOUS.xml explains itself by
# naming `bpmn:conditionExpression` in its header comment, and a count that
# includes prose is the G-009 class -- here it would be satisfied by the
# explanation rather than by the bytes.
CARRIER_TOKEN = {
    "edge condition":      "condition:",
    "conditionExpression": "conditionExpression",
    "aef:io":              "io:",
    "aef:workflowMeta":    "aef:workflowMeta",
    "aef:io v1.1":         "<aef:io>",   # T-1377
}


def _strip_comments(text, is_xml):
    if is_xml:
        return re.sub(r"<!--.*?-->", "", text, flags=re.S)
    return "\n".join(l for l in text.splitlines() if not l.lstrip().startswith("#"))


def _fires(mod, text, rule_id, is_xml):
    findings = mod.run_xml(text) if is_xml else mod.run_yaml(text)
    return any(f.rule == rule_id for f in findings)


def probe_failures():
    fails = []
    mod = _validator()
    cls = classification()

    # every dialect-relative rule must be probed -- a new one may not arrive
    # carrying only an assertion.
    for rid, c in sorted(cls.items()):
        if c == DIALECT_RELATIVE and rid not in POLARITY_PROBES:
            fails.append(
                "rule '%s' is classified DIALECT-RELATIVE but has no polarity "
                "probe. That classification is the one that decides whether a "
                "finding is shown to an author, so it may not rest on a label."
                % rid)

    for rid, (rel, before, after) in sorted(POLARITY_PROBES.items()):
        path = os.path.join(ROOT, "tests", "fixtures", rel)
        if not os.path.isfile(path):
            fails.append("probe fixture %s is missing -- probe unevaluable" % rel)
            continue
        original = open(path, encoding="utf-8").read()
        if before not in original:
            fails.append(
                "probe for '%s': the anchor text is no longer present in %s. "
                "The transform would be a no-op, and a no-op transform produces "
                "output indistinguishable from a passing probe (T-321)." % (rid, rel))
            continue
        mutated = original.replace(before, after, 1)
        if mutated == original:
            fails.append("probe for '%s': transform did not change %s" % (rid, rel))
            continue

        is_xml = rel.endswith((".xml", ".bpmn"))   # T-1377: newer fixtures use .bpmn (T-1303, T-1370)
        carriers, polarity = RULE_CARRIERS[rid]

        # The transform's DIRECTION must be the one the declared polarity
        # implies -- REQUIRES is silenced by ADDING the carrier, CONSTRAINS by
        # REMOVING it. Without this the probe would pass under either label and
        # the polarity would be believed rather than checked, which is the whole
        # defect this file exists to avoid.
        token = next((CARRIER_TOKEN[c] for c in carriers if c in CARRIER_TOKEN), None)
        if token is None:
            fails.append(
                "probe for '%s': no carrier of %s has a text token in "
                "CARRIER_TOKEN, so the transform direction cannot be checked"
                % (rid, list(carriers)))
            continue
        n_before = _strip_comments(original, is_xml).count(token)
        n_after = _strip_comments(mutated, is_xml).count(token)
        wanted = "more" if polarity == REQUIRES else "fewer"
        got = "more" if n_after > n_before else ("fewer" if n_after < n_before
                                                else "the same")
        if got != wanted:
            fails.append(
                "probe for '%s': declared polarity %s implies the silencing "
                "transform %s the carrier %r, so the mutated document should "
                "carry %s occurrences -- it carries %s (%d -> %d). Either the "
                "polarity label or the transform is wrong."
                % (rid, polarity,
                   "ADDS" if polarity == REQUIRES else "REMOVES",
                   token, wanted, got, n_before, n_after))
            continue

        fired_before = _fires(mod, original, rid, is_xml)
        fired_after = _fires(mod, mutated, rid, is_xml)

        if not fired_before:
            fails.append(
                "probe for '%s': the fixture that exists to demonstrate this rule "
                "does not fire it. Either the rule or the fixture moved; the "
                "probe below would then prove nothing." % rid)
            continue
        if fired_after:
            fails.append(
                "probe for '%s': declared polarity %s, but %s the carrier did NOT "
                "silence it. The declared polarity is what makes this rule %s, so "
                "the classification is wrong or the carrier is misidentified."
                % (rid, polarity,
                   "adding" if polarity == REQUIRES else "removing", cls[rid]))

    return fails


def classification():
    """-> {rule_id: class}. Raises if any carrier is unclassified."""
    return {rid: classify(carriers, pol, RULE_BASIS.get(rid))
            for rid, (carriers, pol) in RULE_CARRIERS.items()}


# --------------------------------------------------------------------------
# Negative controls -- run every time, not only under a teeth harness.
#
# A control only proves as much as its own discriminator (T-323): each one below
# breaks a DIFFERENT premise, because a control that shares the premise it is
# defending will agree with a wrong rule and report green.
# --------------------------------------------------------------------------
def _control(name, mutate, fails, expect="fails"):
    """Apply `mutate` to module globals, assert the guard reacts, restore."""
    saved = {k: globals()[k] for k in
             ("RULE_CARRIERS", "CARRIER_CLASS", "UNRATIFIED_CARRIERS",
              "EXPECTED_UNRATIFIED", "STANDARD", "POLARITY_PROBES",
              "RULE_BASIS", "EXPECTED_CONVENTIONAL")}
    try:
        mutate()
        if expect == "fails":
            if not failures(quiet=True):
                fails.append(
                    "negative control '%s' did not fail -- the check it targets "
                    "is decorative" % name)
        else:  # expect a raise
            try:
                failures(quiet=True)
            except RuntimeError:
                pass
            else:
                fails.append(
                    "negative control '%s' did not RAISE -- an unevaluable "
                    "premise must be RED, not quiet (T-312)" % name)
    finally:
        globals().update(saved)


def negative_controls():
    fails = []

    def _no_declaration():
        globals()["RULE_CARRIERS"] = {k: v for k, v in RULE_CARRIERS.items()
                                      if k != "W-GW-OUTGOING"}
    _control("an emitted rule with no carrier declaration", _no_declaration, fails)

    def _unclassified_carrier():
        globals()["CARRIER_CLASS"] = {k: v for k, v in CARRIER_CLASS.items()
                                      if k != "edges"}
    _control("a declared carrier with no class", _unclassified_carrier, fails)

    def _demote_standard_token():
        globals()["CARRIER_CLASS"] = dict(CARRIER_CLASS,
                                          **{"aef:position": SEMANTIC_OPTIONAL})
    _control("a §1-Presentational token classified otherwise",
             _demote_standard_token, fails)

    def _absorb_unratified():
        globals()["UNRATIFIED_CARRIERS"] = {}
        globals()["EXPECTED_UNRATIFIED"] = 0
    _control("a carrier §1 does not cover, absorbed silently rather than declared",
             _absorb_unratified, fails)

    def _unprobed_dialect_rule():
        globals()["POLARITY_PROBES"] = {
            k: v for k, v in POLARITY_PROBES.items() if k != "W-GW-AMBIGUOUS"}
    _control("a DIALECT-RELATIVE rule whose polarity is only asserted",
             _unprobed_dialect_rule, fails)

    def _missing_standard():
        globals()["STANDARD"] = os.path.join(ROOT, "docs", "standards", "__none__.md")
    _control("an unreadable frozen standard", _missing_standard, fails, expect="raise")

    # T-1200: each way a basis could be asserted rather than derived must go red.
    def _fabricated_quote():
        globals()["RULE_BASIS"] = dict(RULE_BASIS, **{
            "W-XML-DISCONNECTED": ("mapping-v1", "every process MUST be connected")})
    _control("a basis quoting text the standard does not contain", _fabricated_quote, fails)

    def _descriptive_quote():
        globals()["RULE_BASIS"] = dict(RULE_BASIS, **{
            "W-XML-GW-OUTGOING": ("mapping-v1", "outgoing edges = branches")})
    _control("a basis quoting real but non-requiring text (no MUST/SHALL/REQUIRED)", _descriptive_quote, fails)

    def _unknown_ground():
        globals()["RULE_BASIS"] = dict(RULE_BASIS, **{"W-XML-DEADEND": ("ground", "common-sense")})
    _control("a basis naming a ground outside the closed list", _unknown_ground, fails)

    def _dropped_basis():
        globals()["RULE_BASIS"] = {k: v for k, v in RULE_BASIS.items() if k != "E-XML-ID-DUP"}
    _control("a basis silently dropped (the CONVENTIONAL count moves)", _dropped_basis, fails)

    def _basis_on_carrier_rule():
        globals()["RULE_BASIS"] = dict(RULE_BASIS, **{"W-GW-AMBIGUOUS": ("ground", "xml-id")})
    _control("a basis on a rule whose class comes from its carriers", _basis_on_carrier_rule, fails)

    return fails


def test_rule_dialect_axis():
    fails = failures(quiet=True)
    assert not fails, "rule dialect-axis drift:\n" + "\n".join(fails)


def test_negative_controls():
    fails = negative_controls()
    assert not fails, "dialect-axis controls:\n" + "\n".join(fails)


def main():
    fails = failures() + negative_controls()
    if fails:
        for f in fails:
            sys.stderr.write("FAIL: %s\n" % f)
        sys.stderr.write("\n%d dialect-axis failure(s)\n" % len(fails))
        return 1
    cls = classification()
    counts = {k: sum(1 for v in cls.values() if v == k)
              for k in (UNIVERSAL, DIALECT_RELATIVE, PRESENTATIONAL, CONVENTIONAL)}
    for rid in sorted(cls):
        if cls[rid] != UNIVERSAL:
            print("  %-28s %s" % (rid, cls[rid]))
    for rid in EXPECTED_UNCITED_ERRORS:
        print("NOTE (uncited ERROR, T-1200): %s refuses a document on a property no basis requires -- severity "
              "is the validator's call, the class is honest" % rid)
    # G-013: the summary names its SUBJECT, not just its numbers.
    print("rule dialect axis: %d validator rules classified from the frozen "
          "standard's carrier partition -- %d universal, %d dialect-relative, "
          "%d presentational, %d conventional (structure-only, no normative basis; %d structure-only rules cite "
          "one) (%d carriers unratified by §1). %d polarity probes "
          "run against real fixtures, covering %d/%d dialect-relative rules plus "
          "%d same-carrier CONSTRAINS controls; %d CONSTRAINS rules over optional "
          "carriers are classified but not behaviourally probed. No corpus term "
          "participates in this classification."
          % (len(cls), counts[UNIVERSAL], counts[DIALECT_RELATIVE],
             counts[PRESENTATIONAL], counts[CONVENTIONAL], len(RULE_BASIS), len(UNRATIFIED_CARRIERS),
             len(POLARITY_PROBES),
             sum(1 for r in POLARITY_PROBES if cls[r] == DIALECT_RELATIVE),
             counts[DIALECT_RELATIVE],
             sum(1 for r in POLARITY_PROBES if cls[r] != DIALECT_RELATIVE),
             sum(1 for r, (c, p) in RULE_CARRIERS.items()
                 if p == CONSTRAINS and r not in POLARITY_PROBES
                 and any(CARRIER_CLASS[k] == SEMANTIC_OPTIONAL for k in c))))
    return 0


if __name__ == "__main__":
    sys.exit(main())
