# AEF's maps carrying mapping v1.1 io (fixtures, read-only)

Copied for 832 T-1945 (dogfood of the io panel hierarchy, T-1943) with AEF's consent (sidecar msg 88d7a2ef,
2026-12-26: "keep them as committed fixtures under tests/fixtures/aef/").

Source: github.com/DimitriGeelen/agentic-engineering-framework at commit
`97c0c32edcb262789bb7aa769bd83745ae1b8f37` (its bleeding-edge on 2026-12-26), path
`.context/designer/projects/<name>/vN.bpmn`. Each file's sha256 matched the one AEF gave.

| file | AEF path | sha256 |
|---|---|---|
| aef-task-lifecycle-v7.bpmn | aef-task-lifecycle/v7.bpmn | c6329a84235af192c7607e6ba9d78e2fd250228608d5a8febccf77c24affbb0a |
| aef-session-lifecycle-v4.bpmn | aef-session-lifecycle/v4.bpmn | 3fca414fbeac1dfd1dc47db0a150f2df27f63a3ac7cec4189648e83ae1cf1c13 |
| aef-inception-flow-v4.bpmn | aef-inception-flow/v4.bpmn | e617f6a3c766b42bc3a9c66768b5d91ed0ac3301c38d51ec16858b4d4d1cfb33 |
| aef-dispatch-loop-v6.bpmn | aef-dispatch-loop/v6.bpmn | 40819495334d8cf8ab61e2eb9682e57fdcc0904680064f58c2c83a6923c2d883 |
| aef-tier0-escalation-v4.bpmn | aef-tier0-escalation/v4.bpmn | 095aa229aeb03f9a34f00c6df454aee15ead175d7bb860b64baa580b6e37475f |
| aef-inception-lifecycle-v4.bpmn | aef-inception-lifecycle/v4.bpmn | dd8d2ca216d867d87df30e9a33549bd29ddcd9be4b62b5896be52b49c90b51ab |
| aef-audit-cron-v2.bpmn | aef-audit-cron/v2.bpmn | 2dc518911da0b29dc9b15091ed7148e4ee1c2d2f8094026169162b39b1383ab8 |

Census (2026-12-26): 41 steps with io, 165 io, all mapping v1.1 (typeRef or fields); 700 aef:field, 88 aef:expect,
no aef:when or aef:example; the longest typeRef is 20 characters. aef-audit-cron v2 carries no io (layout and lane
metadata only).

Do not edit these files: they are AEF's. A newer version is a new copy with its own commit and sha256 here.
