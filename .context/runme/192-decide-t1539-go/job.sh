# Operator job for tools/runme-launcher.sh. DEFINITIONS ONLY: the launcher refuses a job that runs
# anything when loaded. Steps run from the project root, each after the operator's y/N.
# --dry-run rehearses every `step` in a clone of HEAD; a step that acts outside the repo (push, tag push, /etc,
# model calls, host services), or needs such a step's result, is `step_outward "<what>" '<cmd>'` instead.
# A verb only the operator may run (fw inception decide, …), which refuses in the agent's session, is
# `step_operator "<what>" '<cmd>'` (T-1324): listed as operator only, never rehearsed, run for real like any step.
JOB_TITLE="Record your GO on T-1539: the designer adopts AEF's bleeding-edge / stable release train"
JOB_TASK="T-1539"
JOB_WHY="You said 'ja, GO op T-1539' (2026-11-29). This records it with fw inception decide, the operator's verb.
What GO means: bleeding-edge cuts are designer-vX.Y.(Z+1)-be.N tags (no GitHub Release); a stable designer-vX.Y.Z
only on field evidence (AEF/Greenfield) or your yes after the dry-run, with master fast-forwarded and a GitHub Release;
0.54.0 is the first stable; a shared 'latest stable' helper comes before the first be-tag. AEF keeps following every
designer release (their operator, msg cd49a607). One step. Nothing is pushed."

T=T-1539
RATIONALE="Operator GO 2026-11-29. Adopt AEF's release-train model as AEF wrote it down (msg 04217cda; report docs/reports/T-1539-release-channels.md): bleeding-edge cuts designer-vX.Y.(Z+1)-be.N, annotated tags, no GitHub Release; stable designer-vX.Y.Z only on field evidence (every fix verified by another project and recorded, or the operator's yes after the dry-run), browser tier and core green, notes committed; the stable job fast-forwards master and publishes the GitHub Release; nothing commits on master. First stable 0.54.0 (AEF serves it, Greenfield tested it). Before the first be-tag: one shared latest-stable helper excluding *-be.* for the five tag readers; MANIFEST, kit SHA256SUMS and pull-at-tag layout identical on both channels. AEF keeps following every designer release (msg cd49a607)."

preflight() {
    check "on bleeding-edge" '[ "$(git rev-parse --abbrev-ref HEAD)" = bleeding-edge ]'
    check "$T is an active inception" 'f=$(ls .tasks/active/$T-*.md) && grep -q "^workflow_type: inception" "$f"'
    check "$T has no decision recorded yet" '! grep -qE "^\*\*Decision\*\*: (GO|NO-GO)" .tasks/active/$T-*.md'
    check "the agent recommendation is GO" 'grep -q "^\*\*Recommendation:\*\* GO" .tasks/active/$T-*.md'
    check "the hypothesis is in the three-part form the decide gate requires" 'grep -q "^we will achieve" .tasks/active/$T-*.md'
    check "the research report is committed" 'git ls-files --error-unmatch docs/reports/T-1539-release-channels.md >/dev/null && git diff --quiet HEAD -- docs/reports/T-1539-release-channels.md'
}

steps() {
    step_operator "Record GO on $T: fw inception decide $T go --rationale '…'" 'do_decide'
}

do_decide() {
    .agentic-framework/bin/fw inception decide "$T" go --rationale "$RATIONALE"
}
