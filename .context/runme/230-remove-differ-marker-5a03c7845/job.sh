# Job 230: read and remove the split/shadow DIFFER marker left by the 5a03c7845 browser round (2026-12-23).
JOB_TITLE="Read and remove the split/shadow DIFFER marker from the 5a03c7845 round (every browser gate refuses until a person does)"
JOB_TASK="T-1907"
JOB_WHY="The T-1907 round at 5a03c7845 ran the browser tier split over 4 pool-w2 shards. Shard 1/4 stopped after 27 legs with
no tally (exit 1, no failed leg recorded: the 'pool shard dies without a result' class, T-1575), so the shards covered 174 of
the 195 legs and the compare wrote a DIFFER marker (C1 coverage FAIL; C2-C4 PASS: every leg that ran agreed with the full
run). The full unsplit run's one red was the _t1211 guard, the agent's own mistake in that commit, fixed in 45a857a36; the
next round cannot start while the marker is there. T-1462 asks a PERSON to read it and remove it. Step 1 shows the marker;
step 2 removes it if you agree. Answer y or N."
MARK=/opt/832-Workflow-designer/build/tiergate/split-shadow/DIFFER-5a03c78456f6-20261223T225705Z

preflight() {
    check "the marker is still there" '[ -f "$MARK" ]'
    check "it is the only DIFFER marker" '[ "$(ls /opt/832-Workflow-designer/build/tiergate/split-shadow/DIFFER-* | wc -l)" = 1 ]'
}

steps() {
    step "Show the marker's content (read it)" 'cat "$MARK"'
    step_outward "Remove the marker (your call after reading: every leg that ran agreed; the gap is the shard that died)" 'rm -v "$MARK"'
}
