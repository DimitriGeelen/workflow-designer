# Job 229: read and remove the split/shadow DIFFER marker left by the 849224985 browser round (2026-12-13).
JOB_TITLE="Read and remove the split/shadow DIFFER marker from the 849224985 round (every browser gate refuses until a person does)"
JOB_TASK="T-1903"
JOB_WHY="The first be.120 round (849224985, 2026-12-13) ran the browser tier split over 4 pool-w2 shards. Shard 2/4 was RED on one
leg, _t1069-authority-marker-clearance-cdp, which printed 'DRIVER ERROR: Error: editor load timeout': the designer page did not
load within the probe's wait, so nothing was measured (recorded on T-1893). The full unsplit run was GREEN on all 195 legs, the
other three shards were green, and the next round (011d492de) was green. The compare wrote a DIFFER marker (C3: full green /
shard red; C1, C2, C4 PASS). T-1462 asks a PERSON to read it and remove it; until then every browser gate refuses (it stopped
today's T-1903 round at once). Step 1 shows the marker; step 2 removes it if you agree. Answer y or N."
MARK=/opt/832-Workflow-designer/build/tiergate/split-shadow/DIFFER-849224985eb2-20261213T162725Z

preflight() {
    check "the marker is still there" '[ -f "$MARK" ]'
    check "it is the only DIFFER marker" '[ "$(ls /opt/832-Workflow-designer/build/tiergate/split-shadow/DIFFER-* | wc -l)" = 1 ]'
}

steps() {
    step "Show the marker's content (read it)" 'cat "$MARK"'
    step_outward "Remove the marker (your call after reading: the full run was green; the red shard measured nothing)" 'rm -v "$MARK"'
}
