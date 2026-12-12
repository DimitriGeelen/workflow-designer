# Operator job for tools/runme-launcher.sh (T-1055). DEFINITIONS ONLY.
JOB_TITLE="Read and remove the split/shadow DIFFER marker from the 13e905808 round (every browser gate refuses until a person does)"
JOB_TASK="T-1608"
JOB_WHY="The 13e905808 round's pool shard 3/4 was cut off on pool-w2 after 6 legs (126 s). Its split run then covered 153 of the
195 browser legs, so the split/shadow compare wrote a DIFFER marker (C1 coverage FAIL; C2-C4 PASS: every leg that ran agreed with
the full run). The full unsplit run was GREEN (199 passed, 0 failed, 1 quarantined), and the next round (a551cb68d) was green on
all 4 shards. The agent's reading is in T-1608. T-1462 asks a PERSON to read the marker and remove it; until then every browser
gate refuses (it stopped the be.118 round at 753757ea8). Step 1 shows the marker; step 2 removes it if you agree. Answer y or N."
MARK=/opt/832-Workflow-designer/build/tiergate/split-shadow/DIFFER-13e905808df0-20261212T135629Z

preflight() {
    check "the marker is still there" '[ -f "$MARK" ]'
    check "it is the only DIFFER marker" '[ "$(ls /opt/832-Workflow-designer/build/tiergate/split-shadow/DIFFER-* | wc -l)" = 1 ]'
}

steps() {
    step "Show the marker's content (read it)" 'cat "$MARK"'
    step_outward "Remove the marker (your call after reading: the full run was green, the gap is the cut-off shard)" 'rm -v "$MARK"'
}
