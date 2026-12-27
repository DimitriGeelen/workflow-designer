===VERDICT===
format: verdict/1
task: T-1958
reviewer: judge-t-1958-r3-be3e5b3ca423
round: 1
vote: green
failed: []

## AC1 The stale-draft offer reads clearly and its two buttons are reachable
Vote: green
Evidence: image: docs/reports/T-1958-evidence/offer-1024.png region 256,792,512,90
Location: docs/reports/T-1958-evidence/offer-1024.png region 256,792,512,90
Evidence: image: docs/reports/T-1958-evidence/offer-1440.png region 360,828,720,54
Location: docs/reports/T-1958-evidence/offer-1440.png region 360,828,720,54
Evidence: image: docs/reports/T-1958-evidence/offer-1920.png region 480,828,960,54
Location: docs/reports/T-1958-evidence/offer-1920.png region 480,828,960,54
Evidence: "timeout: 20000,"
Location: src/aef-workflow-designer.html:19598
Rule: criterion: "the message says the served map was opened and why the draft was not restored; "Restore draft" and "Discard draft" are fully visible, not clipped or overlapping, and nothing important on the map is hidden for long"
Conclusion: At 1024, 1440 and 1920 the toast says the map was opened as the server serves it and that the draft was made on an older version, both buttons are whole, on one line and separate, and the toast covers no map element and leaves after 20 seconds.

## Counter-search
Searched: all three captures for clipped text, wrapped or overlapping buttons and covered map elements; the toast code at src/aef-workflow-designer.html:19594-19645 for its duration and button styling
Found: at 1024 the toast covers most of the mode chip, the left part of the current-map row in Recently opened and part of the Tips panel; these are panel items and not map content, and it is temporary. The button labels are muted grey but readable. The other wording, for a draft with no recorded base, is not in the captures and was read in code only.

## Change-my-mind
A capture at 1024, 1440 or 1920 in which either button is cut off, wrapped or overlapped, or in which the toast covers a map node.
===END===
Notes: judged from the supplied images; the capture harness was not re-run. store-evidence refused these images as outside this seat's own directories, so they are cited by their repository paths.
sha256: offer-1024 1349f225289fc80b18d724f4761b67ca828a5e2a7c3a558804006c5765482953; offer-1440 6b8d2e8b71f2819a79aea3b7f882cb3a7eb497639aabbf0708d19d86de34bd8f; offer-1920 101039b65883a2f1af78668ef06e604c5fc173c35c52e3bbf5c4efca98d8d136
