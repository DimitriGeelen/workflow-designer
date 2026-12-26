===VERDICT===
format: verdict/1
task: T-1945
reviewer: reviewer-judge-t-1945-r1-fa2d4aa4d17e:reviewer
round: 1
vote: green
failed: []

## AC1 The io panel reads as object, fields, checks on AEF's maps
Vote: green
Evidence: image: .context/reviews/evidence/blobs/c981ed3a4679ad1f56943177f355d9bfe4119a39e301df802950b644dd26c604.webp region 17,765,290,225
Location: .context/reviews/evidence/blobs/c981ed3a4679ad1f56943177f355d9bfe4119a39e301df802950b644dd26c604.webp region 17,765,290,225
Evidence: image: .context/reviews/evidence/blobs/c975569104afcb49058078589b76367ba3be7efdb29ceb07268953209b3c5258.webp region 17,225,290,150
Location: .context/reviews/evidence/blobs/c975569104afcb49058078589b76367ba3be7efdb29ceb07268953209b3c5258.webp region 17,225,290,150
Evidence: image: .context/reviews/evidence/blobs/6c268c811311815b5c9495ae5c7ad6fde32e215c12cfdd34e0902ed039a8860f.webp region 17,730,290,670
Location: .context/reviews/evidence/blobs/6c268c811311815b5c9495ae5c7ad6fde32e215c12cfdd34e0902ed039a8860f.webp region 17,730,290,670
Evidence: "{'steps': 41, 'io': 165, 'field': 700, 'when': 0, 'expect': 88}"
Location: command: python3 /tmp/rv1945/cmp.py
Evidence: "problems 0"
Location: command: python3 /tmp/rv1945/cmp.py
Rule: criterion: "every io in AEF's maps reads correctly; no check, condition or key is missing or garbled"
Conclusion: All 116 shots show verb, object and system heads, field rows with roles and checks, and unclipped raw attributes, and a live render of all 165 io matches the map XML with no missing item, overlap or split system phrase.

## Counter-search
Searched: all 116 shots (46 closed, 70 with Technical details open), index.json against the folder, and a live render of every step compared with the XML (heads, roles, expects, raw attributes, text past its column or panel, overlapping cells, split system phrases)
Found: nothing against the vote; index.json lists exactly the 116 files, and the maps carry no aef:when, so no condition pill can appear

## Change-my-mind
An io in one of the seven maps whose field, check or raw attribute is absent from its shot, or a shot in which text runs over its neighbour or past the panel edge.
===END===

Notes
- The four-up sheets I read were made from the PNGs under docs/reports/T-1945-evidence/ at 1:1 scale.
- cmp.py and probe.mjs were my own throwaway scripts in /tmp/rv1945. The probe reuses the task's shots tool to drive the committed src/aef-workflow-designer.html.
- No AEF io lacks a system, so the "system not named" wording is not exercised by these maps either.
- Cosmetic, not a failure of the criterion: in Technical details a long raw path wraps inside a word (for example aef.dispatch_outcome.ac_tota / l). All characters are present and stay in their column.
- A part boundary can cut a text line; the 60 px overlap shows that line whole in the adjacent part.
