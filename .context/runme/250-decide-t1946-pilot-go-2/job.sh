# Operator job for tools/runme-launcher.sh. DEFINITIONS ONLY: the launcher refuses a job that runs
# anything when loaded. Steps run from the project root, each after the operator's y/N.
# A verb only the operator may run (fw inception decide, …), which refuses in the agent's session, is
# `step_operator "<what>" '<cmd>'` (T-1324): listed as operator only, never rehearsed, run for real like any step.
JOB_TITLE="Record your GO on T-1946 (again: job 248 was refused for the missing hypothesis, now written)"
JOB_TASK="T-1946"
JOB_WHY="You said (2026-12-27) 'yes, go ahead with the pilot'. Job 248 stopped: the decide gate refuses a GO while the
task's Hypothesis is the template (T-866). It is now written: on task-lifecycle, inception-lifecycle and tier0-escalation,
--coverage io N/N (today 1/5, 3/6, 1/4), every branch condition on a field path an upstream io writes, 0 errors with
AEF's field catalog, and the corpus legs still green. Recording the decision is yours alone, so it is this job. After it
the agent files the pilot as its own build task."

preflight() {
    check "on bleeding-edge" '[ "$(git rev-parse --abbrev-ref HEAD)" = bleeding-edge ]'
    check "T-1946 is open and recommends GO (pilot first)" 'grep -q "^\*\*Recommendation:\*\* GO (pilot first)" .tasks/active/T-1946-*.md'
    check "T-1946 has its hypothesis written (job 248 was refused without it)" '! grep -q "We believe that <change>" .tasks/active/T-1946-*.md && grep -q "We will know that we are successful when we see, on all three maps" .tasks/active/T-1946-*.md'
}

steps() {
    step_operator "fw inception decide T-1946 go (pilot on three maps first)" '.agentic-framework/bin/fw inception decide T-1946 go --rationale "Operator 2026-12-27: go ahead with the pilot. Our 24 maps carry no v1.1 io (7/110 system-lane steps with any io) and conditions tied to no field; AEF field catalog names the objects of most maps. Pilot first on task-lifecycle, inception-lifecycle, tier0-escalation (one build task), measuring the effect on the corpus tests before a map-by-map roll-out."'
}
