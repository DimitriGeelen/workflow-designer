# T-1559 Human AC#1: "The moved captions read well at 1024, 1440 and 1920"

Reviewer: independent, rung-3-termlink-single-reviewer. Revision b4ad4de60838280fab0ef248c9948660525413ed.
Verdict: **amber**

## What I did
- Opened all 48 supplied images in `docs/reports/T-1559-evidence/` (8 maps x before/after x 1024/1440/1920; all 900 px high, all readable).
- Compared each before/after pair as a stacked crop of the canvas (before on top, after below), every map at 1920, then
  1440 and 1024 samples (gitcommit at all three, promotion 1440, release 1024), then enlarged the tight spots
  (lossless pixel enlargement for the one collision).
- Cannot reproduce: I did not re-run the app or the capture; I judged the images as given.

## Moved captions that read well (1920 and 1440)
- gitcommit: `hum_2_reminder` now right of its box (was on the lane line and on a flow). Start event name
  `git.sh commit -m "T-XXX: ..."` now one line above its circle with its id under it; legible, clear of the lane line
  and of the "parse args" box. It starts about 1 px from the lane-header strip: tight, not cut.
- session: `frw_1_capture` (left of its box, under the "items found" flow) and `frw_2_triage` (right of its box) clear.
  Start event unchanged, as the criterion says (T-1564).
- inception: `agt_1_file`, `agt_2_conduct` right of their boxes, clear.
- ladder: `frw_1_code` left of its box, clear. Last lane label "FRAMEWORK AUTHORITY (HE..." -> "(H...": the two words
  that matter are whole; the parenthesis was already cut before. Acceptable.
- healing: `agt_1_classify`, `agt_2_lookup`, `agt_3_suggest`, `agt_4_apply` beside their boxes, clear.
- release: "Any v* tag?", "Commits since tag > 0?", "--dry-run?" now below-right of their diamonds, off the lane line,
  clear of the down flows; `ext_1_remotes`, `ext_2_create` beside their boxes.
- crosshost: "All required flags present? (host, task, agent, summary)" now two lines below-right of its diamond, off the
  lane line, about 4 px right of the down flow and under the "Build JSON envelope" box without touching it;
  `ext_1_remote` right of its box.
- promotion: ">=3 apps & not already promoted?" below-right of its diamond; `hum_1_human` right of its box;
  "Already promoted?" right-aligned against its down flow, above "Rejected — duplicate practice avoided" with a visible
  gap: tight, but the grey id line separates the two names and it reads as the diamond's.
- No lane label lost a word that matters on any map.

## What is not met
1. **release-pipeline, 1440 and 1920 (same geometry at 1024): id `frw_gw_gh` of "gh CLI available?" runs into its own
   diamond.** The last letter touches the diamond's upper-left edge at 1920 and is partly under it at 1440.
   The criterion asks for "clear of every line, flow and box" and "nothing ... cut or crowded".
   Evidence: `release-frw_gw_gh-pixels-1920-1440-judge-t-1559-r3-f0dbc30cd0cc.png` (top 1920, bottom 1440, lossless),
   `release-gh-before-after-1920-judge-t-1559-r3-f0dbc30cd0cc.png`.
2. **promotion-pipeline, all widths: ">=3 applications?" is not clearly its own step's.** It now sits under the flow
   between the two diamonds, about 17 px from the "Already promoted?" down flow and about 22 px from its own diamond,
   and the flow label "already promoted" was pushed from beside its flow (about 5 px) to directly under this caption
   (about 22 px from its flow). The three lines read as one block: ">=3 applications? / frw_gw_applications /
   already promoted". Evidence: `promotion-gateways-before-after-1920-judge-t-1559-r3-f0dbc30cd0cc.png`.
3. **cross-host-dispatch, all widths: flow label "missing flag" was pushed away from its flow** (from beside it to about
   27 px left) and now sits about 10 px from the id `frw_1_parse`, on almost the same line, so it reads with the
   "Parse flags" box. Smaller cases of the same thing on release: "0 commits" now under `frw_3_count`.
   Evidence: `crosshost-allflags-before-after-1920-judge-t-1559-r3-f0dbc30cd0cc.png`.
4. **1024: the images cannot show "legible".** With Fit whole diagram at 1024 the map is about 470 px wide and no
   caption, moved or not, can be read, before or after alike (letters about 3 px). Positions match 1440/1920, so the
   placement findings above hold; legibility at 1024 is not shown by this evidence and is not a result of the rule.

## Needed
- Drawing rule: keep the id line of a gateway caption clear of the gateway's own diamond (release `frw_gw_gh`).
- Drawing rule: when a gateway caption moves, do not put it midway between two gateways, and do not push a flow label
  off its flow onto another caption (promotion ">=3 applications?" / "already promoted"; crosshost "missing flag").
- 1024: either a capture where captions can be read (panels closed or zoomed), or the operator's word that position
  alone is what is judged at 1024.
