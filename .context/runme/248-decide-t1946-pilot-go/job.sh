# Operator job for tools/runme-launcher.sh. DEFINITIONS ONLY: the launcher refuses a job that runs
# anything when loaded. Steps run from the project root, each after the operator's y/N.
# A verb only the operator may run (fw inception decide, …), which refuses in the agent's session, is
# `step_operator "<what>" '<cmd>'` (T-1324): listed as operator only, never rehearsed, run for real like any step.
JOB_TITLE="Record your GO on T-1946: a pilot of v1.1 io, state and grounded conditions on three of our own maps"
JOB_TASK="T-1946"
JOB_WHY="You said (2026-12-27) 'yes, go ahead with the pilot'. Recording an inception decision is yours alone, so it is
this job. T-1946's recommendation: GO, pilot first, on task-lifecycle, inception-lifecycle and tier0-escalation (AEF's
field catalog names their objects: Task, Inception, Tier-0 approval), v1.1 io from the catalog, expectations on state
values, conditions rewritten against field refs; the pilot measures what that does to our corpus tests before any
roll-out. After the decision the agent files the pilot as its own build task."

preflight() {
    check "on bleeding-edge" '[ "$(git rev-parse --abbrev-ref HEAD)" = bleeding-edge ]'
    check "T-1946 is open and recommends GO (pilot first)" 'grep -q "^\*\*Recommendation:\*\* GO (pilot first)" .tasks/active/T-1946-*.md'
}

steps() {
    step_operator "fw inception decide T-1946 go (pilot on three maps first)" '.agentic-framework/bin/fw inception decide T-1946 go --rationale "Operator 2026-12-27: go ahead with the pilot. Our 24 maps carry no v1.1 io (7/110 system-lane steps with any io) and conditions tied to no field; AEF field catalog names the objects of most maps. Pilot first on task-lifecycle, inception-lifecycle, tier0-escalation (one build task), measuring the effect on the corpus tests before a map-by-map roll-out."'
}
