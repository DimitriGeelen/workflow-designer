# T-1559 Human AC#1 — independent review (judge-t-1559-r3-99db6cb5abc8)

Revision reviewed: d88ae6e818fbca757bb91720562185dc395c6ef0. Judged on the supplied images in
docs/reports/T-1559-evidence/ (did not re-run shots.mjs; not needed).

## Opened (after, and before where it mattered)
1024 @100 % caption shots: release n_commits_gate, n_dry_gate, n_tag_gate, n_gh_gate, n_gh, n_remote;
promotion n_dup_gate, n_apps_gate, n_ready_gate, n_promote; crosshost n_valid_gate, n_exit_gate, n_receive;
session n_start, n_capture, n_inbox; gitcommit n_start, n_reminder; healing n_classify, n_lookup, n_suggest,
n_apply; inception n_expl01, n_reco01; ladder n_capture (before+after). Fit shots: release-after-1920,
promotion-after-1440; 2x crop of release before/after 1920 gate row (copied here).

## Moved captions (step 2)
- release "Commits since tag > 0?": above-right of its diamond, clear of the "> 0" arrowhead; "> 0" stays under
  its flow. Before, it sat on the lane line. "--dry-run?" and "Any v* tag?": below-right of their diamonds,
  clear of the down flow; "dry-run"/"no tags" labels stay left of their flows. (release-gates-*-crop)
- promotion "Already promoted?": below-right of its diamond; "already promoted" stays beside its down flow (round 1
  finding resolved).
- crosshost "missing flag" is beside its down flow again (round 1 finding resolved); "Remote exit 0?" below-left,
  clear of the "≠ 0" flow.
- gitcommit start name+id: one line above the event, clear of the lane line and agt_1_parse.
- task ids (hum_2_reminder, frw_1_capture, frw_2_triage, agt_1..4 healing, agt_1_file, agt_2_conduct,
  ext_1_remote(s), ext_2_create, hum_1_human, frw_1_code): each touches its own box's side, off every line/arrowhead,
  legible at 1024. Sides vary (left/right) but each is adjacent to its own box only, not mid-way to another.

## Kept on purpose (step 3)
release "gh CLI available?", promotion "≥3 applications?" / "≥3 apps & not already promoted?", crosshost
"All required flags present? …": after == before; each is centred over its own diamond, legible, no flow label
displaced — better than round 1's moves (id on the diamond, midway between two diamonds, flow label driven off).
session start: id agt_start_session sits on the lane line (still readable); it is unambiguous and room is the
real fix (T-1564 filed). Acceptable.

## Lane label (step 4)
ladder "AUTHORITY (HE…" -> "(H…": confirmed in before/after n_capture; accepted in round 1.

## Conclusion
Every moved caption is clearly its own step's, nothing it moved to is cut or crowded, no lane label lost words that
matter. GREEN.
