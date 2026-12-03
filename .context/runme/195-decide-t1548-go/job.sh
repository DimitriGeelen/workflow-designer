# Operator job for tools/runme-launcher.sh. DEFINITIONS ONLY: the launcher refuses a job that runs
# anything when loaded. Steps run from the project root, each after the operator's y/N.
# --dry-run rehearses every `step` in a clone of HEAD; a step that acts outside the repo (push, tag push, /etc,
# model calls, host services), or needs such a step's result, is `step_outward "<what>" '<cmd>'` instead.
# A verb only the operator may run (fw inception decide, …), which refuses in the agent's session, is
# `step_operator "<what>" '<cmd>'` (T-1324): listed as operator only, never rehearsed, run for real like any step.
JOB_TITLE="Record your GO on T-1548: a designer command line (roundtrip and export first)"
JOB_TASK="T-1548"
JOB_WHY="You said 'ja, GO op T-1548' (2026-12-03). This records it with fw inception decide, the operator's verb.
What GO means: 'designer roundtrip <map>' (open, save to a new file, report the difference; exit 0 same, 1 differs,
2 error) and 'designer export <map> --png <scale> | --svg' first, layout later. It runs on the consumer's host against
the pinned designer file (checked by sha256), offline, fails loudly (no browser, map not loaded, sha mismatch), never
writes a map in place without --write, and ships in the authoring kit. AEF and Greenfield both asked for it in this
order. The job shows you the review first (as for T-1539) and then asks y/N. Nothing is pushed."

T=T-1548
RATIONALE="Operator GO 2026-12-03. Both consumers want it (report docs/reports/T-1548-designer-cli.md; Greenfield msg b55b0792, AEF msg eef7c915): roundtrip and export first, layout later. On the consumer's host against the pinned artifact (sha256 checked), offline (one served base URL allowed for Greenfield), never in place without --write, never another map, loud failures (no headless browser, 0 nodes loaded, sha mismatch), stable exit codes and a machine-readable diff, version and node count printed; shipped in the authoring kit; each verb tested to give the browser's bytes. Build tasks: roundtrip, export, shipping in the kit."

preflight() {
    check "on bleeding-edge" '[ "$(git rev-parse --abbrev-ref HEAD)" = bleeding-edge ]'
    check "$T is an active inception" 'f=$(ls .tasks/active/$T-*.md) && grep -q "^workflow_type: inception" "$f"'
    check "$T has no decision recorded yet" '! grep -qE "^\*\*Decision\*\*: (GO|NO-GO)" .tasks/active/$T-*.md'
    check "the agent recommendation is GO" 'grep -q "^\*\*Recommendation:\*\* GO" .tasks/active/$T-*.md'
    check "the hypothesis is in the three-part form the decide gate requires" 'grep -q "^we will achieve" .tasks/active/$T-*.md'
    check "the research report is committed" 'git ls-files --error-unmatch docs/reports/T-1548-designer-cli.md >/dev/null && git diff --quiet HEAD -- docs/reports/T-1548-designer-cli.md'
}

steps() {
    step_operator "Record GO on $T: fw inception decide $T go --rationale '…'" 'do_decide'
}

do_decide() {
    .agentic-framework/bin/fw inception decide "$T" go --rationale "$RATIONALE"
}
